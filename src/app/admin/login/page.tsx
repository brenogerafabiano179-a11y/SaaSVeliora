import { login } from "../actions";

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: { error?: string; next?: string };
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <h1 className="mb-1 text-xl font-bold">Painel Veliora</h1>
      <p className="mb-6 text-sm text-white/60">
        Acesso restrito à administração do cardápio.
      </p>

      <form action={login} className="flex flex-col gap-3">
        <input type="hidden" name="next" value={searchParams.next ?? "/admin"} />
        <input
          type="password"
          name="password"
          placeholder="Senha de administrador"
          required
          className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-brand"
        />
        {searchParams.error && (
          <p className="text-sm text-red-400">Senha incorreta.</p>
        )}
        <button
          type="submit"
          className="rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-brand-dark"
        >
          Entrar
        </button>
      </form>
    </main>
  );
}
