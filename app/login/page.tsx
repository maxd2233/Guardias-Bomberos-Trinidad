import type { Metadata } from "next";
import Image from "next/image";
import { Shield, Clock, Flame, Radio } from "lucide-react";
import { createSupabaseClient } from "@/lib/supabase";
import { LoginForm } from "./login-form";
import { RosterList, type RosterBombero } from "./roster-list";
import { VideoBackground } from "./video-background";

export const metadata: Metadata = {
  title: "Acceso · Bomberos Voluntarios La Trinidad",
};

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  let bomberos: RosterBombero[] = [];

  try {
    const supabase = createSupabaseClient();
    const { data } = await supabase
      .from("bomberos")
      .select("numero_ingreso, nombre_completo")
      .eq("activo", true)
      .order("nombre_completo", { ascending: true });
    bomberos = (data ?? []).filter(
      (bombero): bombero is RosterBombero =>
        typeof bombero.numero_ingreso === "number" &&
        typeof bombero.nombre_completo === "string"
    );
  } catch (err) {
    console.error("No se pudo cargar el padrón:", err);
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden select-none text-white">
      {/* ── 1. Video de Fondo Cinemático ── */}
      <VideoBackground />

      {/* ── 2. Barra Superior de Estado (HUD / Cuartel) ── */}
      <header className="relative z-10 w-full border-b border-white/10 bg-black/30 backdrop-blur-md px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400/90 font-semibold">
              Sistema de Guardias Activo
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-4 font-mono text-[11px] uppercase tracking-widest text-[#a1aca6]">
            <span className="flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5 text-fire" />
              Cuartel Central
            </span>
            <span className="text-white/20">|</span>
            <span>La Trinidad · Tucumán</span>
          </div>
        </div>
      </header>

      {/* ── 3. Contenedor Principal (Composición Split Cinemática) ── */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-8 sm:px-8 lg:py-12">
        <div className="grid w-full gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          
          {/* ── Columna Izquierda: Identidad Institucional & Presencia ── */}
          <div className="flex flex-col justify-center space-y-6 lg:col-span-7 animate-slide-up">
            {/* Badge de Categoría */}
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-fire/40 bg-fire/15 px-3.5 py-1 backdrop-blur-md shadow-[0_0_16px_rgba(200,16,46,0.25)]">
              <Flame className="h-3.5 w-3.5 text-fire animate-pulse" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                Cuerpo Activo
              </span>
            </div>

            {/* Título Principal de Alto Impacto */}
            <div>
              <h1 className="heading-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-wider leading-[1.05] drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
                BOMBEROS <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#f0f4f1] to-[#e88897]">
                  VOLUNTARIOS
                </span>
              </h1>
              <p className="mt-3 max-w-lg font-mono text-[13px] uppercase tracking-[0.25em] text-[#cbd5e1] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                La Trinidad · Provincia de Tucumán
              </p>
            </div>

            {/* Puntos de valor / Valores institucionales */}
            <div className="grid grid-cols-2 gap-4 pt-2 sm:max-w-md">
              <div className="rounded-xl border border-white/10 bg-black/40 p-3.5 backdrop-blur-md">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#94a3b8]">
                  Servicio 24 / 7
                </p>
                <p className="heading-display mt-0.5 text-lg text-white">
                  4 Franjas Diarias
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/40 p-3.5 backdrop-blur-md">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#94a3b8]">
                  Registro Oficial
                </p>
                <p className="heading-display mt-0.5 text-lg text-white">
                  Control de Cupos
                </p>
              </div>
            </div>
          </div>

          {/* ── Columna Derecha: Panel de Acceso con Logo Oficial ── */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end animate-fade-in">
            <div
              className="w-full max-w-md rounded-3xl p-6 sm:p-8"
              style={{
                background: "rgba(10, 14, 11, 0.82)",
                backdropFilter: "blur(28px) saturate(190%)",
                WebkitBackdropFilter: "blur(28px) saturate(190%)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                boxShadow: `
                  0 24px 64px rgba(0, 0, 0, 0.75),
                  0 0 0 1px rgba(200, 16, 46, 0.18),
                  inset 0 1px 1px rgba(255, 255, 255, 0.15)
                `,
              }}
            >
              {/* Logo Oficial con Halo de Fuego */}
              <div className="flex flex-col items-center text-center">
                <div className="relative group">
                  {/* Halo perimetral cálido */}
                  <div
                    aria-hidden
                    className="absolute -inset-3 rounded-full bg-gradient-to-tr from-fire/50 via-alarm/30 to-transparent blur-xl opacity-90 animate-pulse-dot"
                  />
                  {/* Escudo oficial nítido */}
                  <Image
                    src="/logo.jpg"
                    alt="Escudo Oficial de Bomberos Voluntarios La Trinidad"
                    width={110}
                    height={110}
                    priority
                    className="relative z-10 h-24 w-24 rounded-full object-cover shadow-[0_8px_24px_rgba(0,0,0,0.8)] ring-2 ring-white/40 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <h2 className="heading-display mt-4 text-xl tracking-wider text-white">
                  Acceso de Personal
                </h2>
                <p className="mt-1 font-mono text-[12px] uppercase tracking-wider text-[#9ca7a1]">
                  Ingresá tu número de legajo
                </p>

                {/* Línea divisoria fina con gradiente rojo */}
                <div
                  aria-hidden
                  className="mt-4 mb-2 h-[1.5px] w-full rounded-full bg-gradient-to-r from-transparent via-fire/60 to-transparent"
                />
              </div>

              {/* Formulario interactivo */}
              <div className="mt-4">
                <LoginForm />
              </div>

              {/* Padrón de referencia desplegable */}
              <div className="mt-5">
                <RosterList bomberos={bomberos} />
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* ── 4. Pie de Página Institucional ── */}
      <footer className="relative z-10 border-t border-white/10 bg-black/40 backdrop-blur-md px-4 py-3 text-center sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#889690]">
          Bomberos Voluntarios La Trinidad · Cuartel N° 1 · Tucumán, Argentina
        </p>
        <p className="mt-1.5 font-mono text-[10px] tracking-[0.14em] text-[#889690]/75">
          Desarrollador: Maxi Palomino | TUP
        </p>
      </footer>
    </div>
  );
}
