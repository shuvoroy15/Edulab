export function resolveClientOrigin(clientUrl, nodeEnv) {
  const configuredUrl =
    clientUrl ||
    (nodeEnv === "production" ? "" : "http://localhost:5173");

  if (!configuredUrl) {
    throw new Error("CLIENT_URL must be configured in production.");
  }

  let url;

  try {
    url = new URL(configuredUrl);
  } catch {
    throw new Error("CLIENT_URL must be a valid absolute URL.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("CLIENT_URL must use HTTP or HTTPS.");
  }

  if (nodeEnv === "production" && url.protocol !== "https:") {
    throw new Error("CLIENT_URL must use HTTPS in production.");
  }

  return url.origin;
}
