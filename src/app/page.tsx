import { LoginForm } from "@/components/auth/login-form";

export default function Home() {
    return (
        <main className="flex min-h-screen flex-1 items-center justify-center px-6 py-12">
            <div className="w-full max-w-md">
                <header className="mb-10 text-center">
                    <h1 className="text-4xl font-bold tracking-tight">
                        Lore<span className="text-primary">Kepper</span>
                    </h1>

                    <p className="mt-3 text-sm text-muted">
                        Suas histórias. Seus mistérios. Suas campanhas.
                    </p>
                </header>

                <section className="rounded-2xl border border-border bg-surface p-8 shadow-2xl">
                    <div className="mb-8">
                        <h2 className="text-2xl font-semibold">
                            Bem-vindo de volta
                        </h2>

                        <p className="mt-2 text-sm text-muted">
                            Entre na sua conta para continuar suas aventuras.
                        </p>
                    </div>

                    <LoginForm />
                </section>

                <p className="mt-6 text-center text-xs text-muted">
                    Um espaço para organizar suas aventuras e desvendar
                    mistérios.
                </p>
            </div>
        </main>
    );
}
