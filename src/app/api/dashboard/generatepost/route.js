import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyToken } from "@/lib/jwt";
import { N8N_WEBHOOKS } from "@/config/n8n";
import { v4 as uuidv4 } from "uuid";
import PostBatch from "@/models/PostBatch";
import User from "@/models/User";
import Post from "@/models/Post";

const DEFAULT_CONTEXT_LIMIT = 10;
const DEFAULT_CONTEXT_WINDOW_HOURS = 24;
const MAX_POSTS_PER_REQUEST = 5;

function buildRecentPostContext(posts) {
  return posts.map((post) => ({
    id: post._id.toString(),
    topic: post.topic || "",
    textPreview: String(post.postText || "").slice(0, 280),
    createdAt: post.createdAt,
  }));
}

function firstNonEmptyString(...values) {
  for (const value of values) {
    const normalized = String(value || "").trim();
    if (normalized) return normalized;
  }
  return "";
}

async function parseJsonSafely(response) {
  const raw = await response.text();
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return { raw };
  }
}

async function fetchRecentPostContext(userId, platform) {
  const since = new Date(
    Date.now() - DEFAULT_CONTEXT_WINDOW_HOURS * 60 * 60 * 1000,
  );
  const posts = await Post.find({
    user: userId,
    platform: String(platform).toLowerCase(),
    createdAt: { $gte: since },
  })
    .sort({ createdAt: -1 })
    .limit(DEFAULT_CONTEXT_LIMIT)
    .select("_id topic postText createdAt");

  return {
    recentPosts: buildRecentPostContext(posts),
    contextWindowHours: DEFAULT_CONTEXT_WINDOW_HOURS,
    avoidDuplicatesInstruction:
      "Do not produce content semantically similar to recentPosts. Prioritize a different angle, source, and framing.",
  };
}

export async function POST(req) {
  try {
    await connectDB();

    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    if (!token || token === "null" || token === "undefined") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let userData;
    try {
      userData = verifyToken(token);
    } catch {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 },
      );
    }

    if (!userData?.id) {
      return NextResponse.json({ error: "Invalid token" }, { status: 403 });
    }

    const {
      platform,
      topic,
      logoUrl,
      logo_url,
      postCount,
      imageUrl,
      image_url,
    } = await req.json();
    if (!platform || !topic) {
      return NextResponse.json(
        { error: "Platform and topic are required" },
        { status: 400 },
      );
    }

    const normalizedPlatform = String(platform).toLowerCase().trim();
    const resolvedImageUrl = firstNonEmptyString(
      imageUrl,
      image_url,
      logoUrl,
      logo_url,
    );
    const normalizedPostCount = Math.max(
      1,
      Math.min(MAX_POSTS_PER_REQUEST, Number(postCount) || 1),
    );

    if (Number(postCount) > MAX_POSTS_PER_REQUEST) {
      return NextResponse.json(
        {
          error: `Maximum ${MAX_POSTS_PER_REQUEST} posts can be generated per request`,
        },
        { status: 400 },
      );
    }

    const user = await User.findById(userData.id);
    if (!user)
      return NextResponse.json({ error: "User not found" }, { status: 404 });

    const generationContext = await fetchRecentPostContext(
      userData.id,
      normalizedPlatform,
    );

    // saving or modifying them here anymore.

    // ---------- Instagram ----------
    if (normalizedPlatform === "instagram") {
      const batchId = uuidv4();
      const payload = {
        platform: normalizedPlatform,
        topic,
        postCount: normalizedPostCount,
        batchId,
        userId: userData.id,
        imageUrl: resolvedImageUrl,
        image_url: resolvedImageUrl,
        logoUrl: resolvedImageUrl,
        logo_url: resolvedImageUrl,
        generationContext,
      };

      const webhookUrl = resolvedImageUrl
        ? N8N_WEBHOOKS.instagramWithLogo
        : N8N_WEBHOOKS.instagram;

      if (normalizedPostCount > 1) {
        await PostBatch.create({
          userId: userData.id,
          platform: normalizedPlatform,
          topic,
          postCountRequested: normalizedPostCount,
          postCountReceived: 0,
          batchId,
          createdAt: new Date(),
        });
      }

      const n8nRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!n8nRes.ok) {
        const errText = await n8nRes.text();
        console.error("❌ Instagram workflow error:", errText);
        return NextResponse.json(
          { error: "Failed to generate Instagram post" },
          { status: 500 },
        );
      }

      const n8nData = await parseJsonSafely(n8nRes);
      return NextResponse.json({
        message: `✅ Instagram workflow triggered successfully (${normalizedPostCount} post${normalizedPostCount > 1 ? "s" : ""})`,
        posts: n8nData ?? [],
        batchId,
      });
    }

    // ---------- Facebook ----------
    if (normalizedPlatform === "facebook") {
      const batchId = uuidv4();
      const payload = {
        platform: normalizedPlatform,
        topic,
        postCount: normalizedPostCount,
        batchId,
        userId: userData.id,
        imageUrl: resolvedImageUrl,
        image_url: resolvedImageUrl,
        logoUrl: resolvedImageUrl,
        logo_url: resolvedImageUrl,
        generationContext,
      };

      const webhookUrl = resolvedImageUrl
        ? N8N_WEBHOOKS.facebookWithUrl
        : N8N_WEBHOOKS.facebook;

      if (normalizedPostCount > 1) {
        await PostBatch.create({
          userId: userData.id,
          platform: normalizedPlatform,
          topic,
          postCountRequested: normalizedPostCount,
          postCountReceived: 0,
          batchId,
          createdAt: new Date(),
        });
      }

      const n8nRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!n8nRes.ok) {
        const errText = await n8nRes.text();
        console.error("❌ Facebook workflow error:", errText);
        return NextResponse.json(
          { error: "Failed to generate Facebook post" },
          { status: 500 },
        );
      }

      const n8nData = await parseJsonSafely(n8nRes);
      return NextResponse.json({
        message: `✅ Facebook workflow triggered successfully (${normalizedPostCount} post${normalizedPostCount > 1 ? "s" : ""})`,
        posts: n8nData ?? [],
        batchId,
      });
    }

    // ---------- Default (LinkedIn and others) ----------
    let webhookUrl = "";
    if (normalizedPlatform === "linkedin") {
      // Always use LinkedIn multipost webhook variants even for single-post requests.
      webhookUrl = resolvedImageUrl
        ? N8N_WEBHOOKS.linkedinMultipostWithLogo
        : N8N_WEBHOOKS.customApi;
    } else {
      return NextResponse.json(
        { error: `Unsupported platform: ${normalizedPlatform}` },
        { status: 400 },
      );
    }

    const payload = {
      platform: normalizedPlatform,
      topic,
      logoUrl: resolvedImageUrl,
      logo_url: resolvedImageUrl,
      imageUrl: resolvedImageUrl,
      image_url: resolvedImageUrl,
      postCount: normalizedPostCount,
      userId: userData.id,
      generationContext,
    };

    if (normalizedPostCount === 1) {
      const n8nRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!n8nRes.ok) {
        const errText = await n8nRes.text();
        console.error("❌ N8N single-post error:", errText);
        return NextResponse.json(
          { error: "Failed to generate post from workflow" },
          { status: 500 },
        );
      }

      const n8nData = await parseJsonSafely(n8nRes);
      return NextResponse.json({
        message: "✅ Single post generated! Check Review Posts to approve.",
        posts: n8nData ?? [],
      });
    }

    const batchId = uuidv4();
    await PostBatch.create({
      userId: userData.id,
      platform: normalizedPlatform,
      topic,
      postCountRequested: normalizedPostCount,
      postCountReceived: 0,
      batchId,
      createdAt: new Date(),
    });

    const multiPayload = { ...payload, batchId };
    const n8nRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(multiPayload),
    });

    if (!n8nRes.ok) {
      const errText = await n8nRes.text();
      console.error("❌ N8N multi-post trigger error:", errText);
      return NextResponse.json(
        { error: "Failed to trigger multi-post workflow" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      message: `✅ Multi-post workflow started for ${normalizedPostCount} posts!`,
      batchId,
    });
  } catch (err) {
    console.error("🔥 GeneratePost API fatal error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 },
    );
  }
}
