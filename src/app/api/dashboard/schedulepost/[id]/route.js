import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyToken } from "@/lib/jwt";
import PostSchedule from "@/models/PostSchedule";

export async function DELETE(req, { params }) {
  try {
    await connectDB();

    const token = req.headers.get("authorization")?.split(" ")[1];
    const user = verifyToken(token);
    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const schedule = await PostSchedule.findOne({ _id: id, userId: user.id });

    if (!schedule) {
      return NextResponse.json(
        { error: "Schedule not found" },
        { status: 404 },
      );
    }

    await PostSchedule.deleteOne({ _id: id, userId: user.id });

    return NextResponse.json({ message: "Schedule cancelled successfully" });
  } catch (err) {
    console.error("🔥 Error cancelling schedule:", err);
    return NextResponse.json(
      { error: "Failed to cancel schedule" },
      { status: 500 },
    );
  }
}
