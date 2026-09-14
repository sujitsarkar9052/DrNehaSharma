"use server";

import { Resend } from "resend";

export interface ContactFormData {
  name: string;
  email: string;
  organisation?: string;
  purpose: string;
  message: string;
}

export interface ContactActionResult {
  ok: boolean;
  error?: string;
}

const OWNER_EMAIL = "nvsharma@rediffmail.com";
const DEFAULT_FROM_EMAIL = "Dr. Neha Sharma Portfolio <onboarding@resend.dev>";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendContactEnquiry(
  data: ContactFormData
): Promise<ContactActionResult> {
  const name = data.name?.trim() || "";
  const email = data.email?.trim() || "";
  const organisation = data.organisation?.trim() || "";
  const purpose = data.purpose?.trim() || "General enquiry";
  const message = data.message?.trim() || "";

  if (!name) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!email || !isValidEmail(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!message) {
    return { ok: false, error: "Please enter your message." };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[resend] RESEND_API_KEY is not configured in environment.");
    return {
      ok: false,
      error:
        "The email service is not yet configured with an API key. Please contact Dr. Neha Sharma directly at " +
        OWNER_EMAIL,
    };
  }

  const resend = new Resend(apiKey);
  const fromAddress = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM_EMAIL;
  const sentAt = new Date().toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
  });

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #111312; line-height: 1.6; border: 1px solid #e6e2dc; border-radius: 12px; background-color: #fffdf9;">
      <div style="border-bottom: 2px solid #f2b50c; padding-bottom: 16px; margin-bottom: 20px;">
        <h2 style="margin: 0; color: #111312; font-size: 20px;">New Portfolio Enquiry</h2>
        <p style="margin: 4px 0 0; color: #626762; font-size: 13px;">Received via drnehasharma.in · ${sentAt}</p>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr>
          <td style="padding: 8px 0; width: 130px; font-weight: 600; color: #626762; font-size: 13px; text-transform: uppercase;">From:</td>
          <td style="padding: 8px 0; font-size: 15px; font-weight: 600;">${escapeHtml(name)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #626762; font-size: 13px; text-transform: uppercase;">Email:</td>
          <td style="padding: 8px 0; font-size: 15px;"><a href="mailto:${escapeHtml(email)}" style="color: #1b6fc2; text-decoration: none;">${escapeHtml(email)}</a></td>
        </tr>
        ${
          organisation
            ? `<tr>
          <td style="padding: 8px 0; font-weight: 600; color: #626762; font-size: 13px; text-transform: uppercase;">Organisation:</td>
          <td style="padding: 8px 0; font-size: 15px;">${escapeHtml(organisation)}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #626762; font-size: 13px; text-transform: uppercase;">Purpose:</td>
          <td style="padding: 8px 0; font-size: 15px;">
            <span style="display: inline-block; background-color: #ebe5ff; color: #5941b2; font-weight: 600; padding: 3px 10px; border-radius: 999px; font-size: 12px;">
              ${escapeHtml(purpose)}
            </span>
          </td>
        </tr>
      </table>

      <div style="background-color: #fafbf9; border-left: 4px solid #1b6fc2; padding: 16px; border-radius: 6px; margin-bottom: 24px;">
        <p style="margin: 0 0 6px; font-weight: 600; font-size: 13px; color: #626762; text-transform: uppercase;">Message:</p>
        <p style="margin: 0; font-size: 15px; white-space: pre-wrap;">${escapeHtml(message)}</p>
      </div>

      <div style="font-size: 12px; color: #888c88; border-top: 1px solid #e6e2dc; padding-top: 14px;">
        <p style="margin: 0;">You can directly reply to this email to respond to ${escapeHtml(name)} (${escapeHtml(email)}).</p>
      </div>
    </div>
  `;

  const textContent = `
New Portfolio Enquiry
----------------------------------------
From: ${name}
Email: ${email}
${organisation ? `Organisation: ${organisation}\n` : ""}Purpose: ${purpose}
Date: ${sentAt}

Message:
${message}
----------------------------------------
Reply directly to this email to contact ${name} at ${email}.
  `.trim();

  try {
    // 1. Send primary notification to portfolio owner
    const sendResult = await resend.emails.send({
      from: fromAddress,
      to: [OWNER_EMAIL],
      replyTo: email,
      subject: `[Portfolio Enquiry] ${purpose} — ${name}`,
      text: textContent,
      html: htmlContent,
    });

    if (sendResult.error) {
      console.error("[resend] Error sending email to owner:", sendResult.error);
      return {
        ok: false,
        error: `Failed to send enquiry: ${sendResult.error.message}`,
      };
    }

    // 2. Send confirmation acknowledgment to the sender (best effort)
    try {
      await resend.emails.send({
        from: fromAddress,
        to: [email],
        replyTo: OWNER_EMAIL,
        subject: `Thank you for contacting Dr. Neha Sharma`,
        text: `Dear ${name},\n\nThank you for reaching out regarding "${purpose}". Your enquiry has been received and Dr. Neha Sharma will get back to you shortly.\n\nWarm regards,\nDr. Neha Sharma\nhttps://www.drnehasharma.in`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111312; line-height: 1.6; border: 1px solid #e6e2dc; border-radius: 12px; background-color: #fffdf9;">
            <h2 style="margin-top: 0; color: #111312;">Thank you for getting in touch</h2>
            <p>Dear ${escapeHtml(name)},</p>
            <p>Your enquiry regarding <strong>${escapeHtml(purpose)}</strong> has been successfully received. Dr. Neha Sharma will review your message and get back to you as soon as possible.</p>
            <div style="background-color: #fafbf9; padding: 14px; border-radius: 8px; margin: 16px 0; border: 1px solid #e6e2dc; font-size: 14px;">
              <p style="margin: 0 0 6px; font-weight: 600; color: #626762;">A copy of your message:</p>
              <p style="margin: 0; white-space: pre-wrap; color: #3e423f;">${escapeHtml(message)}</p>
            </div>
            <p style="margin-bottom: 0;">Warm regards,<br><strong>Dr. Neha Sharma</strong><br><a href="https://www.drnehasharma.in" style="color: #1b6fc2; text-decoration: none;">www.drnehasharma.in</a></p>
          </div>
        `,
      });
    } catch (ackError) {
      // Non-fatal: if domain is in sandbox/testing mode, sending to arbitrary user emails may be restricted
      console.warn("[resend] Confirmation email to sender could not be delivered:", ackError);
    }

    return { ok: true };
  } catch (error) {
    console.error("[resend] Unexpected failure:", error);
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while sending your message. Please try again.",
    };
  }
}
