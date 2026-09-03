import Link from "next/link";
import { logout } from "./actions";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <Link href="/admin" className="font-bold">
          Veliora · Admin
        </Link>
        <form action={logout}>
          <button className="text-sm text-white/60 hover:text-white">
            Sair
          </button>
        </form>
      </nav>
      <div className="mx-auto max-w-4xl px-4 py-8">{children}</div>
    </div>
  );
}
