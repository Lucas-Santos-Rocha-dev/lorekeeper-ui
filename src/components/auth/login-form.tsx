"use client";

import { useState, type FormEvent } from "react";
import type { AuthUser } from "@/types/auth";

function getErrorMessage(data: unknown): string {
    if (
        typeof data === "object" &&
        data !== null &&
        "detail" in data &&
        typeof data.detail === "string"
    ) {
        return data.detail;
    }

    return "Não foi possível realizar o login. Verifique suas credenciais.";
}

export function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [user, setUser] = useState<AuthUser | null>(null);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            const data: unknown = await response.json().catch(() => null);

            if (!response.ok) {
                setError(getErrorMessage(data));
                return;
            }

            if (
                typeof data !== "object" ||
                data === null ||
                !("user" in data) ||
                typeof data.user !== "object" ||
                data.user === null
            ) {
                setError("O servidor retornou uma resposta inesperada.");
                return;
            }

            setUser(data.user as AuthUser);
            setPassword("");
        } catch {
            setError(
                "Não foi possível comunicar com o servidor. Tente novamente.",
            );
        } finally {
            setIsLoading(false);
        }
    }

    if (user) {
        return (
            <div className="w-full text-center">
                <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-2xl text-primary">
                    ✓
                </div>

                <h2 className="text-2xl font-semibold text-foreground">
                    Bem-vindo de volta!
                </h2>

                <p className="mt-3 text-sm text-muted">
                    Login realizado com sucesso.
                </p>

                <p className="mt-6 text-base font-medium text-foreground">
                    {user.first_name} {user.last_name}
                </p>

                <p className="mt-1 text-sm text-muted">{user.email}</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="w-full space-y-5">
            <div className="space-y-2">
                <label
                    htmlFor="email"
                    className="block text-sm font-medium text-foreground"
                >
                    E-mail
                </label>

                <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="seu@email.com"
                    className="h-12 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none transition placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="password"
                    className="block text-sm font-medium text-foreground"
                >
                    Senha
                </label>

                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Digite sua senha"
                    className="h-12 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none transition placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
            </div>

            {error && (
                <div
                    role="alert"
                    className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
                >
                    {error}
                </div>
            )}

            <button
                type="submit"
                disabled={isLoading}
                className="flex h-12 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isLoading ? "Entrando..." : "Entrar"}
            </button>
        </form>
    );
}
