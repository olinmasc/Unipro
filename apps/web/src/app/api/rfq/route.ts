import { NextResponse } from "next/server";

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".dwg",
  ".dxf",
  ".step",
  ".stp",
  ".igs",
  ".iges",
  ".png",
  ".jpg",
  ".jpeg",
]);

function generateReferenceId(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `UFPL-RFQ-${y}${m}${d}-${suffix}`;
}

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  return idx >= 0 ? filename.slice(idx).toLowerCase() : "";
}

export interface RfqSubmissionResult {
  referenceId: string;
  deliveredViaEmail: boolean;
  receivedAt: string;
  attachmentName: string | null;
  attachmentSizeKb: number | null;
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data payload." },
      { status: 400 }
    );
  }

  const readField = (key: string, maxLen = 400) => {
    const val = formData.get(key);
    return typeof val === "string" ? val.trim().slice(0, maxLen) : "";
  };

  const name = readField("name", 120);
  const company = readField("company", 160);
  const email = readField("email", 160);
  const phone = readField("phone", 60);
  const productLabel = readField("productLabel", 120) || "Custom Drawing Fastener";
  const sizeDetail = readField("sizeDetail", 160) || "To be confirmed";
  const material = readField("material", 120) || "Not specified";
  const finish = readField("finish", 120) || "Not specified";
  const quantity = readField("quantity", 80);
  const notes = readField("notes", 1500);

  if (!name || !company || !email || !phone || !quantity) {
    return NextResponse.json(
      { error: "Please complete all required contact and quantity fields." },
      { status: 400 }
    );
  }

  let attachmentName: string | null = null;
  let attachmentSizeKb: number | null = null;
  let attachmentBase64: string | null = null;

  const rawFile = formData.get("drawing");
  if (rawFile instanceof File && rawFile.size > 0) {
    if (rawFile.size > MAX_ATTACHMENT_BYTES) {
      return NextResponse.json(
        { error: "Drawing file exceeds the 10 MB upload limit." },
        { status: 400 }
      );
    }

    const ext = getExtension(rawFile.name);
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          error:
            "Unsupported file format. Please upload PDF, DWG, DXF, STEP, IGES, PNG, or JPG.",
        },
        { status: 400 }
      );
    }

    attachmentName = rawFile.name.slice(0, 160);
    attachmentSizeKb = Math.max(1, Math.round(rawFile.size / 1024));

    if (process.env.RESEND_API_KEY?.trim()) {
      const arrayBuffer = await rawFile.arrayBuffer();
      attachmentBase64 = Buffer.from(arrayBuffer).toString("base64");
    }
  }

  const referenceId = generateReferenceId();
  const receivedAt = new Date().toISOString();

  // Optional automated email dispatch via Resend when configured server-side
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const targetEmail =
    process.env.RFQ_TO_EMAIL?.trim() || "ufplalways@gmail.com";
  const fromEmail =
    process.env.RFQ_FROM_EMAIL?.trim() || "Unipro Website <onboarding@resend.dev>";

  let deliveredViaEmail = false;

  if (resendApiKey) {
    try {
      const textBody = [
        `Reference: ${referenceId}`,
        `Received: ${receivedAt}`,
        `Name: ${name}`,
        `Company: ${company}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Product: ${productLabel}`,
        `Size / Length: ${sizeDetail}`,
        `Material Grade: ${material}`,
        `Surface Finish: ${finish}`,
        `Estimated Quantity: ${quantity}`,
        attachmentName
          ? `Attached Drawing: ${attachmentName} (${attachmentSizeKb} KB)`
          : "Attached Drawing: None",
        notes ? `Engineering Notes:\n${notes}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const emailPayload: Record<string, unknown> = {
        from: fromEmail,
        to: [targetEmail],
        reply_to: email,
        subject: `[${referenceId}] RFQ: ${productLabel} — ${company}`,
        text: textBody,
      };

      if (attachmentName && attachmentBase64) {
        emailPayload.attachments = [
          {
            filename: attachmentName,
            content: attachmentBase64,
          },
        ];
      }

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(emailPayload),
      });

      deliveredViaEmail = res.ok;
    } catch {
      deliveredViaEmail = false;
    }
  }

  const result: RfqSubmissionResult = {
    referenceId,
    deliveredViaEmail,
    receivedAt,
    attachmentName,
    attachmentSizeKb,
  };

  return NextResponse.json(result, { status: 200 });
}
