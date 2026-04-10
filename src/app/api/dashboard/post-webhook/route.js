import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Post from "@/models/Post";
import PostBatch from "@/models/PostBatch";
import { N8N_WEBHOOKS } from "@/config/n8n";
import crypto from "crypto";

function normalizePostText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function contentHashFor(text) {
  return crypto
    .createHash("sha256")
    .update(normalizePostText(text))
    .digest("hex");
}

function toSingleString(value) {
  if (Array.isArray(value)) {
    for (const item of value) {
      const normalized = String(item || "").trim();
      if (normalized) return normalized;
    }
    return null;
  }

  if (value && typeof value === "object") {
    const candidate = value.url || value.src || value.value;
    const normalized = String(candidate || "").trim();
    return normalized || null;
  }

  const normalized = String(value || "").trim();
  return normalized || null;
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    console.log("📩 Incoming post webhook:", body);

    const {
      userId,
      platform,
      topic,
      approvalId,
      postText,
      imageFileName,
      image_url,
      imageUrl,
      htmlMessage,
      n8nApiKey,
      batchId,
    } = body;

    const normalizedImageFileName = toSingleString(imageFileName);
    const normalizedImageUrl =
      toSingleString(imageUrl) ||
      toSingleString(image_url) ||
      normalizedImageFileName;

    if (!userId || !postText) {
      console.warn("⚠️ Missing required fields in webhook payload:", body);
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const contentHash = contentHashFor(postText);
    const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const duplicatePost = await Post.findOne({
      user: userId,
      platform: (platform || "unknown").toLowerCase(),
      contentHash,
      createdAt: { $gte: last24h },
    }).select("_id createdAt");

    if (duplicatePost) {
      console.warn(
        `⚠️ Duplicate post blocked for user ${userId} on ${platform || "unknown"}`,
      );
      return NextResponse.json(
        {
          error: "Duplicate content detected in last 24h",
          duplicateOf: duplicatePost._id,
          duplicateWindowHours: 24,
        },
        { status: 409 },
      );
    }

    //  Save post to DB
    const post = await Post.create({
      user: userId,
      platform: platform || "unknown",
      topic: topic || "general",
      approvalId: approvalId || `n8n-${Date.now()}`,
      postText,
      imageFileName: normalizedImageFileName,
      imageUrl: normalizedImageUrl,
      htmlMessage: htmlMessage || null,
      n8nApiKey: n8nApiKey || null,
      batchId: batchId || null,
      contentHash,
      status: "pending",
      createdAt: new Date(),
    });

    console.log("✅ Post saved to DB:", post._id);

    // Update batch info if batchId exists
    if (batchId) {
      const batch = await PostBatch.findOne({ batchId });
      if (batch) {
        batch.postCountReceived += 1;

        // Mark batch completed if all posts received
        if (batch.postCountReceived >= batch.postCountRequested) {
          batch.status = "completed";
        }

        await batch.save();

        // If first post received, schedule a delayed check for missing posts
        if (!batch.retryScheduled) {
          batch.retryScheduled = true;
          await batch.save();

          const maxTimePerPost = 60 * 1000; // 1 min per post, adjust if needed
          const delay = batch.postCountRequested * maxTimePerPost;

          setTimeout(async () => {
            try {
              const currentBatch = await PostBatch.findOne({ batchId });
              if (!currentBatch || currentBatch.status === "completed") return;

              const remainingPosts =
                currentBatch.postCountRequested -
                currentBatch.postCountReceived;
              if (remainingPosts > 0) {
                console.warn(
                  `⚠️ Missing ${remainingPosts} posts in batch ${batchId}, retrying...`,
                );

                // Trigger n8n for remaining posts
                await fetch(N8N_WEBHOOKS.customApi, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    platform: currentBatch.platform,
                    topic: currentBatch.topic,
                    userId: currentBatch.userId,
                    postCount: remainingPosts,
                    batchId: currentBatch.batchId,
                  }),
                });
              }
            } catch (err) {
              console.error("❌ Error retrying missing posts:", err);
            }
          }, delay);
        }
      }
    }

    return NextResponse.json({ success: true, postId: post._id });
  } catch (err) {
    console.error("❌ Post webhook error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
