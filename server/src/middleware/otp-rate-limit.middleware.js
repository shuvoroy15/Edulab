const buckets = new Map();
const WINDOW_MS = 15 * 60 * 1000;

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}, WINDOW_MS);
cleanupTimer.unref();

function isLimited(key, max, now) {
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(key, bucket);
  }

  if (bucket.count >= max) return true;
  bucket.count += 1;
  return false;
}

export function otpRateLimit({
  route,
  maxPerIp,
  maxPerEmail,
  message = "Too many requests. Please try again later.",
  genericSuccess = false,
}) {
  return (req, res, next) => {
    const now = Date.now();
    const email = typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "missing-email";
    const ipLimited = isLimited(`${route}:ip:${req.ip}`, maxPerIp, now);
    const emailLimited = isLimited(`${route}:email:${email}`, maxPerEmail, now);

    if (!ipLimited && !emailLimited) return next();

    return res.status(genericSuccess ? 200 : 429).json({
      success: genericSuccess,
      message: genericSuccess
        ? "If an account exists with this email, a reset code will be sent."
        : message,
    });
  };
}
