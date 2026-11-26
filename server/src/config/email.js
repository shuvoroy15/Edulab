
import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error(
      "SMTP configuration missing. Please set SMTP_USER and SMTP_PASS in .env"
    );
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user,
        pass,
      },
    });
  }

  return transporter;
}

export async function verifyEmailConnection() {
  const mailer = getTransporter();
  await mailer.verify();

  return true;
}

export async function sendMail({
  to,
  subject,
  text,
  html,
}) {
  if (!to || !subject || (!text && !html)) {
    throw new Error("Recipient, subject and email content are required");
  }

  const mailer = getTransporter();

  const fromEmail =
    process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

  const fromName =
    process.env.SMTP_FROM_NAME || "EDULAB Library";

  const result = await mailer.sendMail({
    from: {
      name: fromName,
      address: fromEmail,
    },
    to,
    subject,
    text,
    html,
  });

  return result;
}
