import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateToken } from "@/lib/jwt";
import User from "@/models/User";
import { connectDB } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await connectDB();
  const user = await User.findOne({ email: session.user.email });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  const token = generateToken({ id: user._id.toString(), email: user.email });
  return NextResponse.json({
    token,
    user: { id: user._id.toString(), name: user.name, email: user.email },
  });
}


