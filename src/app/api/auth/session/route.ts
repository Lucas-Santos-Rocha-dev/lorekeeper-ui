import { djangoFetch } from "@/lib/auth/django";
import {
  clearAuthCookies,
  getAuthCookies,
  setAuthCookies,
} from "@/lib/auth/cookies";
import type { AuthUser, TokenPair } from "@/types/auth";

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isTokenPair(value: unknown): value is TokenPair {
  return (
    isObject(value) &&
    typeof value.access === "string" &&
    value.access.length > 0 &&
    typeof value.refresh === "string" &&
    value.refresh.length > 0
  );
}

function isAuthUser(value: unknown): value is AuthUser {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.email === "string" &&
    typeof value.first_name === "string" &&
    typeof value.last_name === "string" &&
    typeof value.date_joined === "string"
  );
}

function unauthenticated(): Response {
  return Response.json(
    { authenticated: false },
    { status: 401 },
  );
}

async function getUser(access: string): Promise<Response> {
  return djangoFetch("/api/auth/me/", {
    headers: {
      Authorization: `Bearer ${access}`,
    },
  });
}

export async function GET(): Promise<Response> {
  const { access, refresh } = await getAuthCookies();

  if (!access && !refresh) {
    return unauthenticated();
  }

  try {
    if (access) {
      const userResponse = await getUser(access);

      if (userResponse.ok) {
        const userData: unknown = await userResponse.json();

        if (!isAuthUser(userData)) {
          return Response.json(
            { detail: "Resposta inválida do servidor de autenticação." },
            { status: 502 },
          );
        }

        return Response.json({
          authenticated: true,
          user: userData,
        });
      }

      if (userResponse.status !== 401) {
        return Response.json(
          { detail: "Não foi possível consultar a sessão." },
          { status: 502 },
        );
      }
    }

    if (!refresh) {
      await clearAuthCookies();
      return unauthenticated();
    }

    const refreshResponse = await djangoFetch("/api/auth/refresh/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh }),
    });

    if (!refreshResponse.ok) {
      if (
        refreshResponse.status === 400 ||
        refreshResponse.status === 401
      ) {
        await clearAuthCookies();
        return unauthenticated();
      }

      return Response.json(
        { detail: "Não foi possível renovar a sessão." },
        { status: 502 },
      );
    }

    const tokenData: unknown = await refreshResponse.json();

    if (!isTokenPair(tokenData)) {
      return Response.json(
        { detail: "Resposta inválida do servidor de autenticação." },
        { status: 502 },
      );
    }

    // O refresh anterior já foi invalidado pela rotação do Django.
    // Salvamos os novos tokens antes de consultar o usuário para
    // preservar a sessão caso essa consulta falhe temporariamente.
    await setAuthCookies(tokenData.access, tokenData.refresh);

    const userResponse = await getUser(tokenData.access);

    if (userResponse.status === 401) {
      await clearAuthCookies();
      return unauthenticated();
    }

    if (!userResponse.ok) {
      return Response.json(
        { detail: "Não foi possível consultar a sessão." },
        { status: 502 },
      );
    }

    const userData: unknown = await userResponse.json();

    if (!isAuthUser(userData)) {
      return Response.json(
        { detail: "Resposta inválida do servidor de autenticação." },
        { status: 502 },
      );
    }

    return Response.json({
      authenticated: true,
      user: userData,
    });
  } catch {
    return Response.json(
      { detail: "Não foi possível comunicar com o servidor." },
      { status: 502 },
    );
  }
}
