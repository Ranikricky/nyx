import { NextResponse } from "next/server";
import { getLaunchCity } from "@/lib/server/city";

export async function GET() {
  const city = await getLaunchCity();
  return NextResponse.json({ city });
}
