import { NextRequest, NextResponse } from "next/server";

const API_BASE = "https://n.loilo.tv/api";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const authToken = formData.get("auth_token") as string | null;
    const groupId = (formData.get("group_id") as string) || "private";

    if (!file || !authToken) {
      return NextResponse.json(
        { error: "file and auth_token are required" },
        { status: 400 },
      );
    }

    const fileName = file.name;
    const extension = fileName.includes(".")
      ? "." + fileName.split(".").pop()
      : "";
    const nameWithoutExt = fileName.includes(".")
      ? fileName.substring(0, fileName.lastIndexOf("."))
      : fileName;

    // Step 1: Upload binary to generic_files
    const fileBuffer = await file.arrayBuffer();
    const uploadRes = await fetch(
      `${API_BASE}/generic_files?extension=${encodeURIComponent(extension)}&auth_token=${authToken}`,
      {
        method: "POST",
        body: fileBuffer,
        headers: {
          "Content-Type": "application/octet-stream",
        },
      },
    );

    if (!uploadRes.ok) {
      const text = await uploadRes.text();
      return NextResponse.json(
        { error: `File upload failed: ${uploadRes.status} - ${text}` },
        { status: uploadRes.status },
      );
    }

    const uploadData = await uploadRes.json();
    const genericFileId = uploadData.id;

    // Step 2: Create asset metadata
    const assetRes = await fetch(`${API_BASE}/assets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        generic_file_id: genericFileId,
        page_count: 1,
        metadata: '[{"duration":0}]',
        thumbnails: "[]",
        auth_token: authToken,
      }),
    });

    if (!assetRes.ok) {
      const text = await assetRes.text();
      return NextResponse.json(
        { error: `Asset creation failed: ${assetRes.status} - ${text}` },
        { status: assetRes.status },
      );
    }

    const assetData = await assetRes.json();
    const assetId = assetData.result;

    // Step 3: Create document entry
    const docBody = new URLSearchParams();
    docBody.set("group_id", groupId);
    docBody.set("asset", assetId);
    docBody.set("name", nameWithoutExt + extension);
    docBody.set("auth_token", authToken);

    const docRes = await fetch(`${API_BASE}/documents/assets`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: docBody.toString(),
    });

    if (!docRes.ok) {
      const text = await docRes.text();
      return NextResponse.json(
        { error: `Document creation failed: ${docRes.status} - ${text}` },
        { status: docRes.status },
      );
    }

    const docData = await docRes.json();
    return NextResponse.json({
      success: true,
      documentId: docData.id,
      fileName,
    });
  } catch (e) {
    return NextResponse.json(
      { error: `Upload failed: ${(e as Error).message}` },
      { status: 500 },
    );
  }
}
