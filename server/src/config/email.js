
import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
  const user = process.env.BREVO_SMTP_USER;
  const pass = process.env.BREVO_SMTP_PASS;

  if (!user || !pass) {
    throw new Error(
      "Brevo SMTP credentials are missing."
    );
  }

  if (!transporter) {
    const port = Number(process.env.BREVO_SMTP_PORT || 587);

    transporter = nodemailer.createTransport({
      host: process.env.BREVO_SMTP_HOST || "smtp-relay.brevo.com",
      port,
      secure: port === 465,
      pool: true,
      maxConnections: 2,
      maxMessages: 100,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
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

  const fromEmail = process.env.EMAIL_FROM_ADDRESS;

  if (!fromEmail) {
    throw new Error("EMAIL_FROM_ADDRESS is not configured.");
  }

  const fromName =
    process.env.EMAIL_FROM_NAME || "EDULAB Library";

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
