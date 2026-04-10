import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyToken } from "@/lib/jwt";
import PostSchedule from "@/models/PostSchedule";

export async function GET(req) {
  try {
    await connectDB();
    const token = req.headers.get("authorization")?.split(" ")[1];
    const user = verifyToken(token);
    if (!user?.id)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const schedules = await PostSchedule.find({ userId: user.id })
      .populate("postIds", "postText imageUrl platform status createdAt")
      .populate("socialAccountId", "accountName platform")
      .sort({ createdAt: -1 });
    return NextResponse.json(schedules);
  } catch (err) {
    console.error("🔥 Error fetching schedules:", err);
    return NextResponse.json(
      { error: "Failed to fetch schedules" },
      { status: 500 },
    );
  }
}
