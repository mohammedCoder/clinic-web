import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server-api";

export async function GET() {
  const { user, accessToken } = await getServerSession();
  if (!user || !accessToken) {
    return NextResponse.json({ code: "UNAUTHORIZED", message: "Not authenticated" }, { status: 401 });
  }
  return NextResponse.json({ user }, { status: 200 });
}
