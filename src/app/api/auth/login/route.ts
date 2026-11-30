import { djangoFetch } from "@/lib/auth/django";
import { setAuthCookies } from "@/lib/auth/cookies";
import { hasValidOrigin } from "@/lib/auth/security";
import type { AuthUser, LoginData, TokenPair } from "@/types/auth";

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

export async function POST(request: Request): Promise<Response> {
  if (!hasValidOrigin(request)) {
    return Response.json(
      { detail: "Origem da requisição não permitida." },
      { status: 403 },
    );
  }

  const contentType = request.headers.get("content-type");

  if (!contentType?.toLowerCase().startsWith("application/json")) {
    return Response.json(
      { detail: "O conteúdo deve ser enviado em JSON." },
      { status: 415 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { detail: "JSON inválido." },
      { status: 400 },
    );
  }

  if (!isObject(body)) {
    return Response.json(
      { detail: "Dados de login inválidos." },
      { status: 400 },
    );
  }

  if (
    typeof body.email !== "string" ||
    typeof body.password !== "string"
  ) {
    return Response.json(
      { detail: "E-mail e senha devem ser enviados como texto." },
      { status: 400 },
    );
  }

  const loginData: LoginData = {
    email: body.email,
    password: body.password,
  };

  try {
    const loginResponse = await djangoFetch("/api/auth/login/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(loginData),
    });

    let tokenData: unknown;

    try {
      tokenData = await loginResponse.json();
    } catch {
      return Response.json(
        { detail: "Resposta inválida do servidor de autenticação." },
        { status: 502 },
      );
    }

    if (!loginResponse.ok) {
      return Response.json(tokenData, {
        status: loginResponse.status,
      });
    }

    if (!isTokenPair(tokenData)) {
      return Response.json(
        { detail: "Resposta inválida do servidor de autenticação." },
        { status: 502 },
      );
    }

    const userResponse = await djangoFetch("/api/auth/me/", {
      headers: {
        Authorization: `Bearer ${tokenData.access}`,
      },
    });

    if (!userResponse.ok) {
      return Response.json(
        { detail: "Não foi possível obter os dados do usuário." },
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

    await setAuthCookies(tokenData.access, tokenData.refresh);

    return Response.json({ user: userData });
  } catch {
    return Response.json(
      { detail: "Não foi possível comunicar com o servidor." },
      { status: 502 },
    );
  }
}
