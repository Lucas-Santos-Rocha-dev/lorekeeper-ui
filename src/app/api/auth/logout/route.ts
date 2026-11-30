import { djangoFetch } from "@/lib/auth/django";
import {
  clearAuthCookies,
  getAuthCookies,
} from "@/lib/auth/cookies";
import { hasValidOrigin } from "@/lib/auth/security";

export async function POST(request: Request): Promise<Response> {
  if (!hasValidOrigin(request)) {
    return Response.json(
      { detail: "Origem da requisição não permitida." },
      { status: 403 },
    );
  }

  const { refresh } = await getAuthCookies();

  try {
    if (refresh) {
      await djangoFetch("/api/auth/logout/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh }),
      });
    }
  } catch {
    // Mesmo se Django estiver indisponível, encerramos a sessão local.
  } finally {
    await clearAuthCookies();
  }

  return new Response(null, { status: 204 });
}
