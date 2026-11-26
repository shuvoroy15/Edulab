
import { sendMail } from "../config/email.js";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

function createEmailLayout(title, content) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${escapeHtml(title)}</title>
      </head>

      <body style="margin:0;padding:30px 15px;background:#f4f6fb;font-family:Arial,sans-serif;">
        <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">

          <div style="background:#1e40af;padding:25px;text-align:center;">
            <h1 style="margin:0;color:#ffffff;font-size:25px;">
              EDULAB
            </h1>
            <p style="margin:8px 0 0;color:#dbeafe;font-size:13px;">
              University Library Management System
            </p>
          </div>

          <div style="padding:30px;color:#334155;line-height:1.7;">
            ${content}
          </div>

          <div style="padding:18px;text-align:center;background:#f8fafc;color:#64748b;font-size:12px;">
            This is an automated email from EDULAB.
            <br />
            Please do not reply to this email.
          </div>

        </div>
      </body>
    </html>
  `;
}

export async function sendVerificationEmail({
  to,
  fullName,
  verificationUrl,
}) {
  if (!verificationUrl) {
    throw new Error("Verification URL is required");
  }

  const safeName = escapeHtml(fullName || "Student");

  const html = createEmailLayout(
    "Verify Your Email",
    `
      <h2 style="color:#0f172a;">Verify Your Email Address</h2>

      <p>Hello ${safeName},</p>

      <p>
        Thank you for registering with EDULAB.
        Please verify your email address to activate your account.
      </p>

      <div style="text-align:center;margin:30px 0;">
        <a
          href="${escapeHtml(verificationUrl)}"
          style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:13px 25px;border-radius:7px;font-weight:bold;"
        >
          Verify Email Address
        </a>
      </div>

      <p>
        If the button does not work, open this link in your browser:
      </p>

      <p style="word-break:break-all;">
        ${escapeHtml(verificationUrl)}
      </p>

      <p>
        If you did not create this account, you can ignore this email.
      </p>
    `
  );

  return sendMail({
    to,
    subject: "Verify Your EDULAB Account",
    text: `Hello ${fullName || "Student"}, please verify your EDULAB account using this link: ${verificationUrl}`,
    html,
  });
}

export async function sendPasswordResetEmail({
  to,
  fullName,
  resetUrl,
}) {
  if (!resetUrl) {
    throw new Error("Password reset URL is required");
  }

  const safeName = escapeHtml(fullName || "Student");

  const html = createEmailLayout(
    "Reset Your Password",
    `
      <h2 style="color:#0f172a;">Password Reset Request</h2>

      <p>Hello ${safeName},</p>

      <p>
        We received a request to reset your EDULAB account password.
      </p>

      <div style="text-align:center;margin:30px 0;">
        <a
          href="${escapeHtml(resetUrl)}"
          style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:13px 25px;border-radius:7px;font-weight:bold;"
        >
          Reset Password
        </a>
      </div>

      <p>
        If the button does not work, open this link in your browser:
      </p>

      <p style="word-break:break-all;">
        ${escapeHtml(resetUrl)}
      </p>

      <p>
        If you did not request a password reset, please ignore this email.
      </p>
      <p>
        For security, the reset link should only be used once and will expire.
      </p>
    `
  );

  return sendMail({
    to,
    subject: "Reset Your EDULAB Password",
    text: `Hello ${fullName || "Student"}, reset your EDULAB password using this link: ${resetUrl}`,
    html,
  });
}
