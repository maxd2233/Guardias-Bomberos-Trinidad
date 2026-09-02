import Image from "next/image";
import { LogOut, Radio } from "lucide-react";
import { AppNav } from "@/components/app-nav";
import { logout } from "@/app/login/actions";
import { getSession } from "@/lib/session";
import { isCargo, isOficial } from "@/lib/cargos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export async function Header() {
  const session = await getSession();
  const cargo = session && isCargo(session.cargo) ? session.cargo : null;

  return (
    <header className="glass-header no-print sticky top-0 z-30">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6">
        {/* Logo + Identidad del Cuartel */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative shrink-0">
            <Image
              src="/logo.jpg"
              alt="Escudo de Bomberos Voluntarios La Trinidad"
              width={42}
              height={42}
              priority
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-full object-cover shadow-[0_2px_8px_rgba(20,26,24,0.12)] ring-2 ring-line"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="heading-display truncate text-base leading-tight text-ink sm:text-lg">
                Bomberos Voluntarios
              </p>
              <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Operativo
              </span>
            </div>
            <p className="truncate font-mono text-[11px] uppercase tracking-widest text-ink-muted sm:text-[12px]">
              La Trinidad · Tucumán
            </p>
          </div>
        </div>

        {/* Usuario conectado + Cerrar sesión */}
        {session ? (
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden rounded-xl border border-line bg-surface/80 px-3.5 py-1.5 text-right sm:block shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-end gap-2">
                <p className="truncate text-[14px] font-bold text-ink">
                  {session.nombre_completo}
                </p>
                {cargo ? <Badge cargo={cargo} /> : null}
              </div>
              <p className="font-mono text-[11px] text-ink-muted">
                Legajo N° {String(session.numero_ingreso).padStart(3, "0")}
              </p>
            </div>

            <form action={logout}>
              <Button
                variant="secondary"
                size="sm"
                type="submit"
                aria-label="Cerrar sesión"
                className="h-9 px-3 text-ink-muted hover:text-fire hover:border-fire/30 hover:bg-fire-light"
              >
                <LogOut className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline text-[13px]">Salir</span>
              </Button>
            </form>
          </div>
        ) : null}
      </div>

      {/* Barra de navegación de secciones */}
      {session ? (
        <div className="border-t border-line/60 bg-white/50">
          <div className="mx-auto w-full max-w-7xl px-3 sm:px-6">
            <AppNav oficial={session ? isOficial(session.cargo) : false} />
          </div>
        </div>
      ) : null}
    </header>
  );
}
