import { NextRequest, NextResponse } from "next/server";

const API_BASE = "https://n.loilo.tv/api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "private";
  const authToken = searchParams.get("auth_token");

  if (!authToken) {
    return NextResponse.json(
      { error: "auth_token is required" },
      { status: 400 },
    );
  }

  const endpoint =
    id === "private"
      ? `${API_BASE}/document_groups/private/contents?auth_token=${authToken}`
      : `${API_BASE}/document_groups/${id}/contents?auth_token=${authToken}`;

  try {
    const res = await fetch(endpoint, {
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `API error: ${res.status}` },
        { status: res.status },
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { error: `Failed to fetch: ${(e as Error).message}` },
      { status: 500 },
    );
  }
}
