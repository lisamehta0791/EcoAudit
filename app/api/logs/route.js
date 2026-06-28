import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// Always run fresh on the server (no static caching of the feed).
export const dynamic = "force-dynamic";

// GET /api/logs  -> return all waste logs, newest first
export async function GET() {
  const { data, error } = await supabase
    .from("waste_logs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ logs: data });
}

// POST /api/logs  -> insert a new waste log
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { category, weight, latitude, longitude, image_url } = body;

  // Server-side validation so bad data never reaches the database.
  if (!category || typeof category !== "string") {
    return NextResponse.json({ error: "Category is required." }, { status: 400 });
  }

  const weightNum = Number(weight);
  if (!weightNum || weightNum <= 0) {
    return NextResponse.json(
      { error: "Weight must be a positive number." },
      { status: 400 }
    );
  }

  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    Number.isNaN(latitude) ||
    Number.isNaN(longitude)
  ) {
    return NextResponse.json(
      { error: "Valid geolocation is required. Please allow location access." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("waste_logs")
    .insert([
      {
        category,
        weight: weightNum,
        latitude,
        longitude,
        image_url: image_url || null,
      },
    ])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ log: data }, { status: 201 });
}
