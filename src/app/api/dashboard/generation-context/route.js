import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyToken } from "@/lib/jwt";
import Post from "@/models/Post";

const DEFAULT_CONTEXT_LIMIT = 10;
const DEFAULT_CONTEXT_WINDOW_HOURS = 24;

function toInt(value, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(1, Math.floor(parsed));
}

function buildRecentPostContext(posts) {
  return posts.map((post) => ({
    id: post._id.toString(),
    topic: post.topic || "",
    textPreview: String(post.postText || "").slice(0, 280),
    createdAt: post.createdAt,
  }));
}

export async function GET(req) {
  try {
    await connectDB();

    const token = req.headers.get("authorization")?.split(" ")[1];
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user?.id) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const platform = (searchParams.get("platform") || "").toLowerCase();

    if (!platform) {
      return NextResponse.json(
        { error: "platform is required" },
        { status: 400 },
      );
    }

    const limit = Math.min(
      toInt(searchParams.get("limit"), DEFAULT_CONTEXT_LIMIT),
      50,
    );
    const windowHours = Math.min(
      toInt(searchParams.get("windowHours"), DEFAULT_CONTEXT_WINDOW_HOURS),
      168,
    );

    const since = new Date(Date.now() - windowHours * 60 * 60 * 1000);

    const posts = await Post.find({
      user: user.id,
      platform,
      createdAt: { $gte: since },
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("_id topic postText createdAt");

    return NextResponse.json({
      platform,
      windowHours,
      limit,
      recentPosts: buildRecentPostContext(posts),
      avoidDuplicatesInstruction:
        "Do not produce content semantically similar to recentPosts. Prefer new source angle, fresh hook, and distinct framing.",
    });
  } catch (err) {
    console.error("❌ Error fetching generation context:", err);
    return NextResponse.json(
      { error: "Failed to fetch generation context" },
      { status: 500 },
    );
  }
}
