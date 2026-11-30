const DJANGO_API_URL = process.env.DJANGO_API_URL;

export function getDjangoApiUrl(): string {
  if (!DJANGO_API_URL) {
    throw new Error("DJANGO_API_URL não está configurada.");
  }

  return DJANGO_API_URL.replace(/\/+$/, "");
}

export async function djangoFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);

  headers.set("Accept", "application/json");

  return fetch(`${getDjangoApiUrl()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
    redirect: "error",
  });
}
