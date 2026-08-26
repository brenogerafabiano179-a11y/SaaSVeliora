"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Calendar, ListTodo, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/hoje", label: "Hoje", icon: Sun },
  { href: "/agenda", label: "Agenda", icon: Calendar },
  { href: "/tarefas", label: "Tarefas", icon: ListTodo },
  { href: "/financeiro", label: "Financeiro", icon: Wallet },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {links.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
