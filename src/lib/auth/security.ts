export function hasValidOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const appOrigin = process.env.APP_ORIGIN;

  if (!origin || !appOrigin) {
    return false;
  }

  try {
    return new URL(origin).origin === new URL(appOrigin).origin;
  } catch {
    return false;
  }
}
