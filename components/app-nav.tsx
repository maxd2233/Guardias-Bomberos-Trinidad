"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, History, ShieldAlert } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Tablero de Guardias", icon: Calendar },
  { href: "/historial", label: "Historial de Movimientos", icon: History },
];

export function AppNav({ oficial = false }: { oficial?: boolean }) {
  const pathname = usePathname();
  const items = [
    ...ITEMS,
    ...(oficial
      ? [{ href: "/admin", label: "Panel de Administración", icon: ShieldAlert }]
      : []),
  ];

  return (
    <nav
      aria-label="Secciones del cuartel"
      className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-1"
    >
      {items.map((item) => {
        const activo =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={activo ? "page" : undefined}
            className={`relative inline-flex min-h-10 items-center gap-2 px-3.5 text-[13px] sm:text-[14px] font-bold uppercase tracking-wider transition-all duration-150 rounded-lg ${
              activo
                ? "text-fire bg-fire-light/80 shadow-[0_1px_2px_rgba(200,16,46,0.06)]"
                : "text-ink-muted hover:text-ink hover:bg-bg-subtle/50"
            }`}
          >
            <Icon className={`h-4 w-4 ${activo ? "text-fire" : "text-ink-muted"}`} />
            <span>{item.label}</span>
            {activo && (
              <span
                aria-hidden
                className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-fire animate-fade-in"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
