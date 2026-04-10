import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyToken } from "@/lib/jwt";
import PostSchedule from "@/models/PostSchedule";
import Post from "@/models/Post";
import SocialAccount from "@/models/SocialAccount";

export async function POST(req) {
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

    const {
      platform,
      postIds,
      postsPerSchedule,
      frequency,
      startDate,
      socialAccountId,
    } = await req.json();

    if (!platform || !postIds?.length) {
      return NextResponse.json(
        { error: "Platform and posts are required" },
        { status: 400 },
      );
    }

    if (!socialAccountId) {
      return NextResponse.json(
        { error: "Please select an account for scheduling" },
        { status: 400 },
      );
    }

    const parsedPostsPerSchedule = Math.max(1, Number(postsPerSchedule || 1));

    const allowedFrequencies = [
      "daily",
      "every_2_days",
      "every_3_days",
      "weekly",
    ];
    const normalizedFrequency = allowedFrequencies.includes(frequency)
      ? frequency
      : "daily";

    const posts = await Post.find({ _id: { $in: postIds } }).select(
      "_id user platform status",
    );
    const postIdSet = new Set(posts.map((p) => p._id.toString()));
    const allIdsValid = postIds.every((id) => postIdSet.has(String(id)));

    if (!allIdsValid) {
      return NextResponse.json(
        { error: "One or more posts not found" },
        { status: 404 },
      );
    }

    const invalidPost = posts.find(
      (post) =>
        post.user.toString() !== user.id ||
        post.platform?.toLowerCase() !== String(platform).toLowerCase() ||
        post.status !== "approved",
    );

    if (invalidPost) {
      return NextResponse.json(
        {
          error:
            "All scheduled posts must be approved, owned by user, and match selected platform",
        },
        { status: 400 },
      );
    }

    let selectedSocialAccountId = null;
    const account = await SocialAccount.findOne({
      _id: socialAccountId,
      userId: user.id,
      platform: String(platform).toLowerCase(),
    }).select("_id");

    if (!account) {
      return NextResponse.json(
        { error: "Selected social account is invalid" },
        { status: 400 },
      );
    }

    selectedSocialAccountId = account._id;

    const schedule = await PostSchedule.create({
      userId: user.id,
      socialAccountId: selectedSocialAccountId,
      platform: String(platform).toLowerCase(),
      postIds,
      postsPerSchedule: Math.min(parsedPostsPerSchedule, postIds.length),
      frequency: normalizedFrequency,
      startDate: startDate ? new Date(startDate) : new Date(),
      nextRun: startDate ? new Date(startDate) : new Date(),
      totalPosts: postIds.length,
    });

    return NextResponse.json({
      message: "✅ Schedule created successfully!",
      schedule,
    });
  } catch (err) {
    console.error("🔥 Error creating schedule:", err);
    return NextResponse.json(
      { error: "Failed to create schedule" },
      { status: 500 },
    );
  }
}
