
import nodemailer from "nodemailer";

// ======================================
// BREVO SMTP TRANSPORTER
// ======================================

const transporter = nodemailer.createTransport({
  host: process.env.BREVO_SMTP_HOST || "smtp-relay.brevo.com",
  port: Number(process.env.BREVO_SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.BREVO_SMTP_USER,
    pass: process.env.BREVO_SMTP_PASS,
  },
});

// ======================================
// HTML ESCAPE HELPER
// ======================================

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

// ======================================
// SEND VERIFICATION EMAIL
// ======================================

export const sendVerificationEmail = async ({
  to,
  name,
  verificationUrl,
}) => {
  if (
    !process.env.BREVO_SMTP_USER ||
    !process.env.BREVO_SMTP_PASS
  ) {
    throw new Error("Brevo SMTP credentials are missing.");
  }

  if (!process.env.EMAIL_FROM_ADDRESS) {
    throw new Error("EMAIL_FROM_ADDRESS is not configured.");
  }

  if (!to || !verificationUrl) {
    throw new Error(
      "Recipient email and verification URL are required."
    );
  }

  const safeName = escapeHtml(name || "Student");
  const safeVerificationUrl = escapeHtml(verificationUrl);

  const mailOptions = {
    from: {
      name: process.env.EMAIL_FROM_NAME || "EDULAB Library",
      address: process.env.EMAIL_FROM_ADDRESS,
    },

    to,

    subject: "Verify Your EDULAB Account",

    text: `
Hello ${name || "Student"},

Thank you for registering with EDULAB Library.

Please verify your email address by visiting the link below:

${verificationUrl}

This verification link will expire in 24 hours.

If you did not create this account, please ignore this email.

EDULAB Library Team
    `,

    html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your EDULAB Account</title>
</head>

<body style="
  margin: 0;
  padding: 30px 15px;
  background-color: #F7F8FA;
  font-family: Arial, Helvetica, sans-serif;
">

  <div style="
    max-width: 560px;
    margin: 0 auto;
    background-color: #ffffff;
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid #e8edf2;
  ">

    <div style="
      background-color: #142B45;
      padding: 32px 25px;
      text-align: center;
    ">
      <h1 style="
        margin: 0;
        color: #ffffff;
        font-size: 28px;
        letter-spacing: 2px;
      ">
        EDULAB
      </h1>

      <p style="
        margin: 8px 0 0;
        color: #D6A84F;
        font-size: 12px;
        letter-spacing: 2px;
      ">
        UNIVERSITY LIBRARY SYSTEM
      </p>
    </div>

    <div style="padding: 35px 30px;">

      <h2 style="
        color: #142B45;
        font-size: 23px;
        margin: 0 0 18px;
      ">
        Verify Your Email Address
      </h2>

      <p style="
        color: #475569;
        font-size: 15px;
        line-height: 1.7;
      ">
        Hello ${safeName},
      </p>

      <p style="
        color: #475569;
        font-size: 15px;
        line-height: 1.7;
      ">
        Thank you for joining EDULAB Library.
        Please verify your email address to activate
        your student account.
      </p>

      <div style="
        text-align: center;
        margin: 32px 0;
      ">
        <a
          href="${safeVerificationUrl}"
          style="
            display: inline-block;
            padding: 15px 32px;
            background-color: #D6A84F;
            color: #142B45;
            text-decoration: none;
            font-size: 15px;
            font-weight: bold;
            border-radius: 7px;
          "
        >
          Verify My Email
        </a>
      </div>

      <p style="
        color: #64748b;
        font-size: 13px;
        line-height: 1.7;
      ">
        This verification link will expire in 24 hours.
      </p>

      <p style="
        color: #64748b;
        font-size: 13px;
        line-height: 1.7;
      ">
        If the button does not work, copy and paste
        the following link into your browser:
      </p>

      <p style="
        word-break: break-all;
        font-size: 12px;
        line-height: 1.6;
      ">
        <a href="${safeVerificationUrl}" style="color: #2563eb;">
          ${safeVerificationUrl}
        </a>
      </p>

      <p style="
        color: #64748b;
        font-size: 13px;
        line-height: 1.7;
      ">
        If you did not create this account,
        you can safely ignore this email.
      </p>

    </div>

    <div style="
      background-color: #F7F8FA;
      padding: 22px;
      text-align: center;
    ">
      <p style="
        color: #64748b;
        font-size: 12px;
        margin: 0;
      ">
        © ${new Date().getFullYear()} EDULAB Library.
        All rights reserved.
      </p>
    </div>

  </div>

</body>
</html>
    `,
  };

  return transporter.sendMail(mailOptions);
};

// ======================================
// VERIFY SMTP CONNECTION
// ======================================

export const verifyEmailTransport = async () => {
  if (
    !process.env.BREVO_SMTP_USER ||
    !process.env.BREVO_SMTP_PASS
  ) {
    throw new Error("Brevo SMTP credentials are missing.");
  }

  return transporter.verify();
};
