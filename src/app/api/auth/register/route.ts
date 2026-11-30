import { djangoFetch } from "@/lib/auth/django";
import { hasValidOrigin } from "@/lib/auth/security";
import type { RegisterData } from "@/types/auth";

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

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return Response.json(
      { detail: "Dados de cadastro inválidos." },
      { status: 400 },
    );
  }

  const data = body as Record<string, unknown>;

  const fields = ["email", "password", "first_name", "last_name"] as const;

  if (fields.some((field) => typeof data[field] !== "string")) {
    return Response.json(
      { detail: "Todos os campos devem ser enviados como texto." },
      { status: 400 },
    );
  }

  const registerData: RegisterData = {
    email: data.email as string,
    password: data.password as string,
    first_name: data.first_name as string,
    last_name: data.last_name as string,
  };

  try {
    const djangoResponse = await djangoFetch("/api/auth/register/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(registerData),
    });

    const responseData: unknown = await djangoResponse.json();

    return Response.json(responseData, {
      status: djangoResponse.status,
    });
  } catch {
    return Response.json(
      { detail: "Não foi possível comunicar com o servidor." },
      { status: 502 },
    );
  }
}
