"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeftRight,
  Check,
  Clock,
  Printer,
  Calendar,
  AlertTriangle,
  UserCheck,
  Users,
  ShieldCheck,
  ChevronRight,
  Filter,
  Sparkles,
} from "lucide-react";
import { Badge, isCargo } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import type { SessionBombero } from "@/lib/auth";
import { createBrowserSupabaseClient } from "@/lib/supabase-browser";
import {
  celdaKey,
  FRANJAS,
  fechasAConsultar,
  franjaActual,
  franjaCorta,
  franjaHora,
  normalizeTurnos,
  type Franja,
  type TurnoCelda,
} from "@/lib/tablero";
import { anotarTurno, cambiarTurno, cancelarTurno } from "./actions";

type RosterBombero = {
  numero_ingreso: number;
  nombre_completo: string;
  cargo: string;
};

type DiaTablero = {
  key: string;
  label: string;
};

type TableroProps = {
  session: SessionBombero;
  bomberos: Record<string, RosterBombero>;
  turnos: TurnoCelda[];
  dias: DiaTablero[];
  hoyKey: string;
  cupoMaximo: number;
};

type Dialogo =
  | { tipo: "anotar"; fechaKey: string; franja: Franja }
  | { tipo: "cancelar"; turno: TurnoCelda }
  | { tipo: "cambiar"; turno: TurnoCelda }
  | null;

function legajoLabel(numero: number) {
  return `Legajo N° ${String(numero).padStart(3, "0")}`;
}

// ── Indicador de Capacidad Táctico (Segmentos) ──────────────────────────────
function CapacidadSegmentos({
  ocupados,
  cupoMaximo,
}: {
  ocupados: number;
  cupoMaximo: number;
}) {
  const completo = ocupados >= cupoMaximo;
  const vacio = ocupados === 0;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-1" aria-hidden>
        {Array.from({ length: cupoMaximo }).map((_, i) => {
          const lleno = i < ocupados;
          return (
            <span
              key={i}
              className={`h-1.5 w-3.5 rounded-full transition-all duration-200 ${
                lleno
                  ? completo
                    ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.4)]"
                    : "bg-alarm shadow-[0_0_6px_rgba(245,158,11,0.35)]"
                  : "bg-line/80"
              }`}
            />
          );
        })}
      </div>
      <span className="font-mono text-[11px] font-bold text-ink-muted">
        {ocupados}/{cupoMaximo}
      </span>
    </div>
  );
}

// ── Tarjeta de Bombero Anotado en la Celda ───────────────────────────────────
type PersonaAnotadaProps = {
  bombero: RosterBombero;
  turno: TurnoCelda;
  esMio: boolean;
  onCancelar: (turno: TurnoCelda) => void;
  onCambiar: (turno: TurnoCelda) => void;
  showLegajo?: boolean;
};

function PersonaAnotada({
  bombero,
  turno,
  esMio,
  onCancelar,
  onCambiar,
  showLegajo = false,
}: PersonaAnotadaProps) {
  return (
    <div
      className={`relative rounded-xl p-2.5 transition-all duration-200 ${
        esMio
          ? "bg-[#fef9ee] border-2 border-brass/50 shadow-[0_2px_8px_rgba(150,112,46,0.12)] ring-1 ring-brass/20"
          : "bg-surface border border-line/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-line"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <div className="flex items-center gap-1.5">
          {esMio ? (
            <span className="flex h-2 w-2 rounded-full bg-brass animate-pulse" aria-hidden />
          ) : null}
          <p
            className={`text-[14px] font-bold leading-tight ${
              esMio ? "text-[#875d19]" : "text-ink"
            }`}
          >
            {bombero.nombre_completo}
          </p>
        </div>
        {isCargo(bombero.cargo) ? <Badge cargo={bombero.cargo} /> : null}
      </div>

      <div className="mt-1 flex items-center justify-between">
        {showLegajo ? (
          <p className="font-mono text-[11px] text-ink-muted">
            {legajoLabel(bombero.numero_ingreso)}
          </p>
        ) : <div />}

        {esMio ? (
          <span className="rounded bg-brass/15 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-brass">
            Tu Turno
          </span>
        ) : null}
      </div>

      {esMio ? (
        <div className="mt-2.5 flex items-center gap-1.5 border-t border-brass/20 pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onCancelar(turno)}
            className="h-7 px-2 text-[12px] text-ink-muted hover:text-fire hover:bg-fire-light"
          >
            Cancelar
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onCambiar(turno)}
            className="h-7 px-2.5 text-[12px] font-semibold text-brass hover:border-brass/40 hover:bg-brass-light"
          >
            <ArrowLeftRight className="h-3 w-3 mr-1" aria-hidden />
            Mover
          </Button>
        </div>
      ) : null}
    </div>
  );
}

// ── Tablero Principal ─────────────────────────────────────────────────────────
export function Tablero({
  session,
  bomberos: bomberosIniciales,
  turnos: turnosIniciales,
  dias,
  hoyKey,
  cupoMaximo,
}: TableroProps) {
  const [turnos, setTurnos] = useState(turnosIniciales);
  const [roster, setRoster] = useState(bomberosIniciales);
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [pendiente, setPendiente] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nota, setNota] = useState("");
  const [objetivo, setObjetivo] = useState<{
    fechaKey: string;
    franja: Franja;
  } | null>(null);
  const [actual, setActual] = useState<ReturnType<typeof franjaActual> | null>(
    null
  );
  const [menuImpresion, setMenuImpresion] = useState(false);
  const [imprimirRango, setImprimirRango] = useState<
    "semana1" | "semana2" | "todo" | null
  >(null);

  // Filtros operativos
  const [filtro, setFiltro] = useState<"todos" | "mios" | "incompletos">("todos");
  const [semanaVista, setSemanaVista] = useState<"semana1" | "semana2" | "todo">("semana1");

  const clientRef = useRef<ReturnType<typeof createBrowserSupabaseClient> | null>(
    null
  );
  const getClient = useCallback(() => {
    if (!clientRef.current) clientRef.current = createBrowserSupabaseClient();
    return clientRef.current;
  }, []);

  const refrescar = useCallback(async () => {
    try {
      const { data } = await getClient()
        .from("turnos")
        .select("id, fecha, franja, bombero_id")
        .in("fecha", fechasAConsultar(dias.map((dia) => dia.key)));
      if (data) setTurnos(normalizeTurnos(data));
    } catch (err) {
      console.error("No se pudo refrescar el tablero:", err);
    }
  }, [dias, getClient]);

  const refrescarBomberos = useCallback(async () => {
    try {
      const { data } = await getClient()
        .from("bomberos")
        .select("id, numero_ingreso, nombre_completo, cargo")
        .eq("activo", true);
      const mapa: Record<string, RosterBombero> = {};
      for (const b of data ?? []) {
        const r = b as Record<string, unknown>;
        if (
          typeof r.id === "string" &&
          typeof r.numero_ingreso === "number" &&
          typeof r.nombre_completo === "string" &&
          typeof r.cargo === "string"
        ) {
          mapa[r.id] = {
            numero_ingreso: r.numero_ingreso,
            nombre_completo: r.nombre_completo,
            cargo: r.cargo,
          };
        }
      }
      setRoster(mapa);
    } catch (err) {
      console.error("No se pudo refrescar el padrón:", err);
    }
  }, [getClient]);

  useEffect(() => {
    const update = () =>
      setActual((prev) => {
        const next = franjaActual(new Date());
        if (
          prev &&
          prev.fechaKey === next.fechaKey &&
          prev.franja === next.franja
        ) {
          return prev;
        }
        return next;
      });
    const intervalId = window.setInterval(update, 20_000);
    const timeoutId = window.setTimeout(update, 0);
    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    let channel: ReturnType<
      ReturnType<typeof createBrowserSupabaseClient>["channel"]
    > | null = null;
    try {
      channel = getClient()
        .channel("tablero-turnos")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "turnos" },
          () => { void refrescar(); }
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "bomberos" },
          () => { void refrescarBomberos(); }
        )
        .subscribe();
    } catch (err) {
      console.error("No se pudo conectar a Realtime:", err);
    }
    return () => {
      if (channel) getClient().removeChannel(channel);
    };
  }, [getClient, refrescar, refrescarBomberos]);

  useEffect(() => {
    if (!imprimirRango) return;
    const id = window.setTimeout(() => window.print(), 50);
    const cerrar = () => setImprimirRango(null);
    window.addEventListener("afterprint", cerrar);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("afterprint", cerrar);
    };
  }, [imprimirRango]);

  const porCelda = useMemo(() => {
    const mapa = new Map<string, TurnoCelda[]>();
    for (const turno of turnos) {
      const key = celdaKey(turno.fecha, turno.franja);
      const lista = mapa.get(key);
      if (lista) lista.push(turno);
      else mapa.set(key, [turno]);
    }
    return mapa;
  }, [turnos]);

  const turnosDeCelda = useCallback(
    (fechaKey: string, franja: Franja): TurnoCelda[] => {
      return porCelda.get(celdaKey(fechaKey, franja)) ?? [];
    },
    [porCelda]
  );

  // Días visibles según el selector de semana
  const diasVisibles = useMemo(() => {
    if (semanaVista === "todo") return dias;
    if (semanaVista === "semana2") return dias.slice(7, 14);
    return dias.slice(0, 7);
  }, [dias, semanaVista]);

  const diasImpresion = useMemo(() => {
    if (imprimirRango === "todo") return dias;
    if (imprimirRango === "semana2") return dias.slice(7);
    return dias.slice(0, 7);
  }, [dias, imprimirRango]);

  const personasActuales = useMemo(() => {
    if (!actual) return [];
    return turnosDeCelda(actual.fechaKey, actual.franja)
      .map((turno) => ({ turno, bombero: roster[turno.bombero_id] }))
      .filter(
        (x): x is { turno: TurnoCelda; bombero: RosterBombero } =>
          x.bombero != null
      );
  }, [actual, roster, turnosDeCelda]);

  // Mis turnos totales en la ventana
  const totalMisTurnos = useMemo(() => {
    return turnos.filter((t) => t.bombero_id === session.bombero_id).length;
  }, [turnos, session.bombero_id]);

  const opcionesCambio = useMemo(() => {
    if (!dialogo || dialogo.tipo !== "cambiar") return [];
    return dias
      .flatMap((dia) =>
        FRANJAS.map((franja) => ({
          fechaKey: dia.key,
          franja,
          label: `${dia.label} · ${franjaHora(franja)}`,
        }))
      )
      .filter((opcion) => {
        const esElMismo =
          opcion.fechaKey === dialogo.turno.fecha &&
          opcion.franja === dialogo.turno.franja;
        if (opcion.fechaKey < hoyKey || esElMismo) return false;
        const anotados = turnosDeCelda(opcion.fechaKey, opcion.franja);
        const yaAnotado = anotados.some(
          (turno) => turno.bombero_id === session.bombero_id
        );
        return !yaAnotado && anotados.length < cupoMaximo;
      });
  }, [dialogo, dias, hoyKey, session.bombero_id, turnosDeCelda, cupoMaximo]);

  function labelDia(fechaKey: string): string {
    return dias.find((dia) => dia.key === fechaKey)?.label ?? fechaKey;
  }

  function abrirAnotar(fechaKey: string, franja: Franja) {
    setError(null);
    setDialogo({ tipo: "anotar", fechaKey, franja });
  }

  function abrirCancelar(turno: TurnoCelda) {
    setError(null);
    setNota("");
    setDialogo({ tipo: "cancelar", turno });
  }

  function abrirCambiar(turno: TurnoCelda) {
    setError(null);
    setObjetivo(null);
    setDialogo({ tipo: "cambiar", turno });
  }

  function elegirImpresion(rango: "semana1" | "semana2" | "todo") {
    setMenuImpresion(false);
    setImprimirRango(rango);
  }

  function cerrarDialogo() {
    if (pendiente) return;
    setDialogo(null);
    setError(null);
    setObjetivo(null);
    setNota("");
  }

  async function ejecutarAccion() {
    if (!dialogo) return;
    setPendiente(true);
    setError(null);

    let resultado: { ok: boolean; error?: string } | null = null;
    if (dialogo.tipo === "anotar") {
      resultado = await anotarTurno(dialogo.fechaKey, dialogo.franja);
    } else if (dialogo.tipo === "cancelar") {
      resultado = await cancelarTurno(dialogo.turno.id, nota);
    } else if (dialogo.tipo === "cambiar" && objetivo) {
      resultado = await cambiarTurno(
        dialogo.turno.id,
        objetivo.fechaKey,
        objetivo.franja
      );
    }

    setPendiente(false);
    if (resultado?.ok) {
      setDialogo(null);
      setObjetivo(null);
    } else if (resultado) {
      setError(resultado.error ?? "Ocurrió un error. Intentá de nuevo.");
    }
    void refrescar();
  }

  // ── Render Celda Grilla Desktop ───────────────────────────────────────────
  function renderCeldaGrilla(dia: DiaTablero, franja: Franja) {
    const diaPasado = dia.key < hoyKey;
    const celda = turnosDeCelda(dia.key, franja);
    const ocupados = celda.length;
    const completo = ocupados >= cupoMaximo;
    const miTurno = celda.find(
      (turno) => turno.bombero_id === session.bombero_id
    );
    const esActual =
      actual && actual.fechaKey === dia.key && actual.franja === franja;

    // Lógica de Filtros
    if (filtro === "mios" && !miTurno && !diaPasado) {
      return (
        <div
          key={franja}
          className="rounded-xl p-3 bg-bg-subtle/30 border border-line/40 opacity-35"
        >
          <div className="flex h-full flex-col justify-between">
            <CapacidadSegmentos ocupados={ocupados} cupoMaximo={cupoMaximo} />
            <p className="text-[12px] text-ink-muted">Sin asignar a tu legajo</p>
          </div>
        </div>
      );
    }

    if (filtro === "incompletos" && (completo || diaPasado)) {
      return (
        <div
          key={franja}
          className="rounded-xl p-3 bg-bg-subtle/30 border border-line/40 opacity-35"
        >
          <div className="flex h-full flex-col justify-between">
            <CapacidadSegmentos ocupados={ocupados} cupoMaximo={cupoMaximo} />
            <p className="text-[12px] text-ink-muted">{completo ? "Cupo Completo" : "Pasado"}</p>
          </div>
        </div>
      );
    }

    if (diaPasado) {
      return (
        <div
          key={franja}
          className="rounded-xl p-3 bg-bg-subtle/50 border border-line/50 opacity-60 transition-opacity"
        >
          <div className="flex h-full flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-ink-muted">
                {ocupados > 0 ? `${ocupados}/${cupoMaximo} cubiertos` : "Sin asignar"}
              </span>
              {ocupados > 0 ? (
                <Check className="h-3.5 w-3.5 text-brass" strokeWidth={2.5} aria-hidden />
              ) : null}
            </div>
            {ocupados === 0 ? null : (
              <div className="flex flex-col gap-1">
                {celda.map((turno) => {
                  const bombero = roster[turno.bombero_id];
                  return bombero ? (
                    <p key={turno.id} className="text-[13px] font-semibold text-ink-muted leading-tight">
                      {bombero.nombre_completo}
                    </p>
                  ) : null;
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div
        key={franja}
        className={`rounded-2xl p-3.5 transition-all duration-200 ${
          esActual
            ? "bg-[#fffdf5] border-2 border-alarm shadow-[0_4px_16px_rgba(245,158,11,0.14)] ring-2 ring-alarm/20"
            : miTurno
            ? "bg-surface border-2 border-brass/60 shadow-[0_4px_16px_rgba(150,112,46,0.10)]"
            : "bg-surface border border-line shadow-[0_1px_3px_rgba(20,26,24,0.04)] hover:shadow-[0_4px_16px_rgba(20,26,24,0.06)] hover:border-line"
        }`}
      >
        <div className="flex h-full flex-col gap-2.5">
          {/* Cabecera de celda: Medidor de cupos */}
          <div className="flex items-center justify-between gap-2">
            <CapacidadSegmentos ocupados={ocupados} cupoMaximo={cupoMaximo} />
            {miTurno ? (
              <span className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-brass">
                <Check className="h-3.5 w-3.5 text-brass" strokeWidth={3} aria-hidden />
                Anotado
              </span>
            ) : esActual ? (
              <span className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-alarm animate-pulse">
                En curso
              </span>
            ) : null}
          </div>

          {/* Lista de bomberos en el turno */}
          <div className="flex flex-col gap-1.5 flex-1">
            {celda.map((turno) => {
              const bombero = roster[turno.bombero_id];
              if (!bombero) return null;
              return (
                <PersonaAnotada
                  key={turno.id}
                  bombero={bombero}
                  turno={turno}
                  esMio={turno.bombero_id === session.bombero_id}
                  onCancelar={abrirCancelar}
                  onCambiar={abrirCambiar}
                  showLegajo
                />
              );
            })}
          </div>

          {/* Botón de anotación rápida */}
          {!miTurno ? (
            completo ? (
              <p className="text-center font-mono text-[12px] font-bold uppercase tracking-wider text-ink-muted/80 bg-bg-subtle/50 py-1.5 rounded-lg">
                Cupo Completo
              </p>
            ) : (
              <Button
                variant="primary"
                size="sm"
                className="w-full mt-auto h-9 text-[13px] font-bold uppercase tracking-wider shadow-[0_2px_8px_rgba(200,16,46,0.20)]"
                onClick={() => abrirAnotar(dia.key, franja)}
              >
                + Anotarme
              </Button>
            )
          ) : null}
        </div>
      </div>
    );
  }

  // ── Render Filas Móvil ────────────────────────────────────────────────────
  function renderFilaMovil(dia: DiaTablero, franja: Franja) {
    const diaPasado = dia.key < hoyKey;
    const celda = turnosDeCelda(dia.key, franja);
    const ocupados = celda.length;
    const completo = ocupados >= cupoMaximo;
    const miTurno = celda.find(
      (turno) => turno.bombero_id === session.bombero_id
    );
    const esActual =
      actual && actual.fechaKey === dia.key && actual.franja === franja;

    if (filtro === "mios" && !miTurno && !diaPasado) return null;
    if (filtro === "incompletos" && (completo || diaPasado)) return null;

    if (diaPasado) {
      return (
        <div key={franja} className="px-4 py-3 opacity-60 bg-bg-subtle/30">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[12px] uppercase tracking-widest text-ink-muted">
              {franja}
            </p>
            <span className="font-mono text-[11px] text-ink-muted">
              {ocupados}/{cupoMaximo} cubiertos
            </span>
          </div>
        </div>
      );
    }

    return (
      <div
        key={franja}
        className={`px-4 py-3.5 transition-colors ${
          esActual ? "bg-alarm-light/60" : miTurno ? "bg-[#fefaf0]" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <p className={`font-mono text-[13px] font-bold uppercase tracking-wider ${esActual ? "text-alarm" : "text-ink"}`}>
              {franja}
            </p>
            {esActual ? (
              <span className="rounded bg-alarm/15 px-1.5 py-0.2 font-mono text-[10px] font-bold text-alarm">
                AHORA
              </span>
            ) : null}
          </div>
          <CapacidadSegmentos ocupados={ocupados} cupoMaximo={cupoMaximo} />
        </div>

        <div className="mt-2.5 flex flex-col gap-2">
          {celda.map((turno) => {
            const bombero = roster[turno.bombero_id];
            if (!bombero) return null;
            return (
              <PersonaAnotada
                key={turno.id}
                bombero={bombero}
                turno={turno}
                esMio={turno.bombero_id === session.bombero_id}
                onCancelar={abrirCancelar}
                onCambiar={abrirCambiar}
              />
            );
          })}
        </div>

        {!miTurno ? (
          completo ? (
            <p className="mt-2.5 text-center font-mono text-[12px] text-ink-muted">
              Cupo completo
            </p>
          ) : (
            <Button
              variant="primary"
              size="sm"
              className="mt-3 w-full h-9"
              onClick={() => abrirAnotar(dia.key, franja)}
            >
              + Anotarme en este turno
            </Button>
          )
        ) : null}
      </div>
    );
  }

  function renderDiasMoviles() {
    return (
      <div className="mt-6 space-y-4 md:hidden">
        {diasVisibles.map((dia) => {
          const esHoy = dia.key === hoyKey;
          const diaPasado = dia.key < hoyKey;
          return (
            <section
              key={dia.key}
              className={`overflow-hidden rounded-2xl border ${
                esHoy
                  ? "bg-surface border-alarm shadow-[0_4px_16px_rgba(194,105,11,0.12)] ring-1 ring-alarm/30"
                  : "bg-surface border-line shadow-[0_1px_3px_rgba(20,26,24,0.04)]"
              }`}
            >
              <header className="flex items-center justify-between gap-2 border-b border-line bg-surface-hover px-4 py-3">
                <div>
                  <p
                    className={`heading-display text-base ${
                      diaPasado ? "text-ink-muted" : "text-ink"
                    }`}
                  >
                    {dia.label}
                  </p>
                </div>
                {esHoy ? (
                  <span className="flex items-center gap-1.5 rounded-full bg-alarm-light px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-alarm ring-1 ring-alarm/30">
                    <span aria-hidden className="h-2 w-2 rounded-full bg-alarm animate-pulse" />
                    HOY
                  </span>
                ) : null}
              </header>
              <div className="divide-y divide-line">
                {FRANJAS.map((franja) => renderFilaMovil(dia, franja))}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <>
      <div className="no-print mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">

        {/* ── 1. Cabecera Principal & Acciones Rápidas ── */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="heading-display text-2xl text-ink sm:text-3xl">
                Tablero de Guardias
              </h1>
              <span className="rounded-full bg-line/80 px-2.5 py-0.5 font-mono text-[11px] font-bold text-ink-muted">
                14 Días
              </span>
            </div>
            <p className="mt-1 text-[14px] sm:text-[15px] text-ink-muted">
              Máximo {cupoMaximo} bomberos por guardia · Seleccioná una celda disponible para anotarte.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setMenuImpresion(true)}
              className="h-10 text-[13px] font-bold uppercase tracking-wider shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
            >
              <Printer className="h-4 w-4 text-ink-muted" aria-hidden />
              Imprimir Planilla A4
            </Button>
          </div>
        </div>

        {/* ── 2. Widget de Despacho en Vivo ("En Servicio Ahora") ── */}
        <section className="mt-6 rounded-2xl border-2 border-alarm/40 bg-gradient-to-r from-[#fff9ec] via-[#fffdf9] to-[#fff9ec] p-4 sm:p-5 shadow-[0_4px_20px_rgba(245,158,11,0.10)]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Lado Izquierdo: Alerta de Estado */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alarm text-white shadow-[0_2px_8px_rgba(245,158,11,0.4)]">
                <Clock className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="heading-display text-sm tracking-widest text-alarm font-bold">
                    OPERATIVO EN SERVICIO AHORA
                  </p>
                  <span className="font-mono text-[11px] font-bold uppercase text-ink-muted bg-white/80 px-2 py-0.5 rounded border border-alarm/20">
                    {actual?.franja}
                  </span>
                </div>
                <p className="font-mono text-[12px] text-ink-muted">
                  Cuartel La Trinidad · Guardia Activa en Cuartel
                </p>
              </div>
            </div>

            {/* Lado Derecho: Personal en Guardia */}
            <div className="flex flex-wrap items-center gap-2">
              {personasActuales.length > 0 ? (
                personasActuales.map(({ turno, bombero }) => (
                  <div
                    key={turno.id}
                    className="flex items-center gap-2 rounded-xl border border-alarm/30 bg-white px-3 py-1.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)]"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-[14px] font-bold text-ink">
                      {bombero.nombre_completo}
                    </span>
                    {isCargo(bombero.cargo) ? <Badge cargo={bombero.cargo} /> : null}
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-1.5 text-red-700">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-[13px] font-bold">
                    Guardia sin personal asignado actualmente
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── 3. Barra de Filtros Rápidos & Pestañas de Semana ── */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-line pb-4">
          {/* Filtros de estado */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[12px] font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1">
              <Filter className="h-3.5 w-3.5" /> Filtrar:
            </span>
            <button
              type="button"
              onClick={() => setFiltro("todos")}
              className={`cursor-pointer rounded-xl px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider transition-all ${
                filtro === "todos"
                  ? "bg-ink text-white shadow-sm"
                  : "bg-surface text-ink-muted hover:bg-bg-subtle border border-line"
              }`}
            >
              Todos los Turnos
            </button>
            <button
              type="button"
              onClick={() => setFiltro("mios")}
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider transition-all ${
                filtro === "mios"
                  ? "bg-brass text-white shadow-[0_2px_8px_rgba(150,112,46,0.3)]"
                  : "bg-surface text-brass hover:bg-brass-light border border-brass/40"
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Mis Guardias ({totalMisTurnos})
            </button>
            <button
              type="button"
              onClick={() => setFiltro("incompletos")}
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider transition-all ${
                filtro === "incompletos"
                  ? "bg-fire text-white shadow-[0_2px_8px_rgba(200,16,46,0.3)]"
                  : "bg-surface text-fire hover:bg-fire-light border border-fire/40"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Con Lugar Libre
            </button>
          </div>

          {/* Selector de Semana */}
          <div className="flex items-center gap-1 bg-surface rounded-xl p-1 border border-line self-start sm:self-auto shadow-sm">
            <button
              type="button"
              onClick={() => setSemanaVista("semana1")}
              className={`cursor-pointer rounded-lg px-3 py-1 font-mono text-[12px] font-bold transition-all ${
                semanaVista === "semana1"
                  ? "bg-bg-subtle text-ink shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Esta Semana (7d)
            </button>
            <button
              type="button"
              onClick={() => setSemanaVista("semana2")}
              className={`cursor-pointer rounded-lg px-3 py-1 font-mono text-[12px] font-bold transition-all ${
                semanaVista === "semana2"
                  ? "bg-bg-subtle text-ink shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Semana Siguiente
            </button>
            <button
              type="button"
              onClick={() => setSemanaVista("todo")}
              className={`cursor-pointer rounded-lg px-3 py-1 font-mono text-[12px] font-bold transition-all ${
                semanaVista === "todo"
                  ? "bg-bg-subtle text-ink shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Todo (14d)
            </button>
          </div>
        </div>

        {/* ── 4. Vista Móvil ── */}
        {renderDiasMoviles()}

        {/* ── 5. Grilla Desktop Operativa ── */}
        <div className="mt-6 hidden overflow-x-auto md:block">
          <div className="min-w-[980px]">
            {/* Cabecera de Franjas */}
            <div className="grid grid-cols-[170px_repeat(4,minmax(0,1fr))] gap-3 px-1">
              <div className="flex items-center text-[12px] font-bold uppercase tracking-widest text-ink-muted">
                Día / Fecha
              </div>
              {FRANJAS.map((franja) => (
                <div
                  key={franja}
                  className="rounded-xl border border-line/80 bg-surface px-3 py-2 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <p className="heading-display text-[13px] tracking-wider text-ink font-bold">
                    {franja}
                  </p>
                  <p className="font-mono text-[10px] text-ink-muted">
                    {franjaHora(franja)}
                  </p>
                </div>
              ))}
            </div>

            {/* Filas de Días */}
            <div className="mt-3 space-y-3">
              {diasVisibles.map((dia) => {
                const esHoy = dia.key === hoyKey;
                const diaPasado = dia.key < hoyKey;
                return (
                  <div
                    key={dia.key}
                    className={`grid grid-cols-[170px_repeat(4,minmax(0,1fr))] items-stretch gap-3 rounded-2xl p-1.5 transition-all ${
                      esHoy
                        ? "bg-alarm-light/30 border border-alarm/30 shadow-[0_2px_12px_rgba(245,158,11,0.06)]"
                        : "bg-transparent"
                    }`}
                  >
                    {/* Etiqueta lateral del Día */}
                    <div className="flex flex-col justify-center rounded-xl bg-surface px-3.5 py-3 border border-line shadow-sm">
                      <p
                        className={`heading-display text-sm leading-tight font-bold ${
                          diaPasado ? "text-ink-muted" : "text-ink"
                        }`}
                      >
                        {dia.label}
                      </p>
                      {esHoy ? (
                        <span className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-alarm">
                          <span className="h-1.5 w-1.5 rounded-full bg-alarm animate-pulse" />
                          HOY
                        </span>
                      ) : diaPasado ? (
                        <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-ink-muted/70">
                          Pasado
                        </p>
                      ) : null}
                    </div>

                    {/* Celdas de las 4 franjas */}
                    {FRANJAS.map((franja) => renderCeldaGrilla(dia, franja))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── 6. Modales / Fichas Tácticas de Guardia ── */}
        <Modal
          open={dialogo?.tipo === "anotar"}
          onClose={cerrarDialogo}
          title="Ficha de Asignación de Guardia"
          confirmLabel="Confirmar y Anotarme"
          cancelLabel="Volver"
          pending={pendiente}
          onConfirm={ejecutarAccion}
        >
          {dialogo?.tipo === "anotar" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-bg-subtle/50 p-4">
                <div className="flex items-center gap-2 text-fire font-bold">
                  <Calendar className="h-4 w-4" />
                  <span className="text-[14px] uppercase tracking-wider font-mono">
                    Detalle del Turno
                  </span>
                </div>
                <p className="mt-2 text-[18px] font-bold text-ink">
                  {labelDia(dialogo.fechaKey)}
                </p>
                <p className="font-mono text-[14px] text-ink-muted">
                  Horario: {franjaHora(dialogo.franja)} ({dialogo.franja})
                </p>
              </div>

              <div className="rounded-xl border border-line bg-surface p-3.5 text-[14px] text-ink-muted">
                <p>
                  Bombero: <strong className="text-ink">{session.nombre_completo}</strong> (Legajo {session.numero_ingreso})
                </p>
              </div>
            </div>
          ) : null}
          {error ? <ErrorAviso mensaje={error} /> : null}
        </Modal>

        <Modal
          open={dialogo?.tipo === "cancelar"}
          onClose={cerrarDialogo}
          title="Cancelar Asignación de Guardia"
          confirmLabel="Sí, Cancelar Guardia"
          cancelLabel="Volver"
          pending={pendiente}
          onConfirm={ejecutarAccion}
        >
          {dialogo?.tipo === "cancelar" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 text-red-900">
                <p className="font-bold text-[16px]">
                  ¿Confirmás la baja de tu turno?
                </p>
                <p className="mt-1 font-mono text-[13px]">
                  {labelDia(dialogo.turno.fecha)} · {franjaHora(dialogo.turno.franja)}
                </p>
                <p className="mt-2 text-[12px] opacity-80">
                  Esta acción liberará el cupo para otro compañero y quedará registrada en el historial.
                </p>
              </div>

              <div>
                <label
                  htmlFor="nota-cancelar"
                  className="block text-[13px] font-bold text-ink-muted uppercase tracking-wider"
                >
                  Motivo de cancelación (opcional)
                </label>
                <textarea
                  id="nota-cancelar"
                  value={nota}
                  onChange={(event) => setNota(event.target.value)}
                  placeholder="Ej.: compromiso laboral o de fuerza mayor"
                  rows={2}
                  maxLength={200}
                  className="mt-1.5 w-full resize-none rounded-xl border border-line bg-surface px-4 py-3 text-[14px] text-ink placeholder:text-ink-muted/50 focus:border-fire focus:outline-none"
                />
                <p className="mt-1 text-right font-mono text-[11px] text-ink-muted">
                  {nota.length}/200 caracteres
                </p>
              </div>
            </div>
          ) : null}
          {error ? <ErrorAviso mensaje={error} /> : null}
        </Modal>

        <Modal
          open={dialogo?.tipo === "cambiar"}
          onClose={cerrarDialogo}
          title="Mover Guardia a Otro Horario"
          confirmLabel="Confirmar Cambio de Guardia"
          cancelLabel="Volver"
          confirmDisabled={!objetivo}
          pending={pendiente}
          onConfirm={ejecutarAccion}
        >
          {dialogo?.tipo === "cambiar" ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-line bg-bg-subtle/50 p-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Turno Actual a Mover:
                </span>
                <p className="font-bold text-ink">
                  {labelDia(dialogo.turno.fecha)} ({franjaCorta(dialogo.turno.franja)})
                </p>
              </div>

              <div>
                <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">
                  Seleccioná el nuevo turno de destino:
                </p>
                {opcionesCambio.length > 0 ? (
                  <div className="mt-2.5 max-h-56 space-y-2 overflow-y-auto pr-1">
                    {opcionesCambio.map((opcion) => {
                      const seleccionada =
                        objetivo?.fechaKey === opcion.fechaKey &&
                        objetivo.franja === opcion.franja;
                      return (
                        <button
                          key={`${opcion.fechaKey}|${opcion.franja}`}
                          type="button"
                          onClick={() =>
                            setObjetivo({
                              fechaKey: opcion.fechaKey,
                              franja: opcion.franja,
                            })
                          }
                          aria-pressed={seleccionada}
                          className={`w-full cursor-pointer rounded-xl border p-3 text-left transition-all ${
                            seleccionada
                              ? "border-fire bg-fire-light text-fire-dark font-bold shadow-sm"
                              : "border-line bg-surface text-ink hover:border-ink-muted/40"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[14px]">{opcion.label}</span>
                            {seleccionada ? (
                              <Check className="h-4 w-4 text-fire" />
                            ) : null}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-3 text-center text-ink-muted text-[13px]">
                    No hay otros turnos con cupo disponible en este momento.
                  </p>
                )}
              </div>
            </div>
          ) : null}
          {error ? <ErrorAviso mensaje={error} /> : null}
        </Modal>

        {/* Modal de Impresión */}
        <Modal
          open={menuImpresion}
          onClose={() => setMenuImpresion(false)}
          title="Imprimir Planilla Oficial A4"
        >
          <p className="text-[14px] text-ink-muted">
            Genera la planilla en formato horizontal A4 blanco y negro para el cuartel.
          </p>
          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={() => elegirImpresion("semana1")}
              className="w-full cursor-pointer rounded-xl border border-fire/50 bg-fire-light p-3.5 text-left text-ink transition-colors hover:border-fire"
            >
              <span className="block font-bold text-fire-dark">Semana Actual (7 Días)</span>
              <span className="block font-mono text-[12px] text-ink-muted">
                {rangoDeDias(dias.slice(0, 7))}
              </span>
            </button>
            <button
              type="button"
              onClick={() => elegirImpresion("semana2")}
              className="w-full cursor-pointer rounded-xl border border-line bg-surface p-3.5 text-left text-ink transition-colors hover:border-ink-muted/40"
            >
              <span className="block font-bold text-ink">Semana Siguiente (7 Días)</span>
              <span className="block font-mono text-[12px] text-ink-muted">
                {rangoDeDias(dias.slice(7, 14))}
              </span>
            </button>
            <button
              type="button"
              onClick={() => elegirImpresion("todo")}
              className="w-full cursor-pointer rounded-xl border border-line bg-surface p-3.5 text-left text-ink transition-colors hover:border-ink-muted/40"
            >
              <span className="block font-bold text-ink">Período Completo (14 Días)</span>
              <span className="block font-mono text-[12px] text-ink-muted">
                {rangoDeDias(dias)}
              </span>
            </button>
          </div>
        </Modal>
      </div>

      {/* ── Planilla de Impresión Oficial (Solo Print) ── */}
      <PlanillaImpresion
        dias={diasImpresion}
        porCelda={porCelda}
        roster={roster}
        compacta={diasImpresion.length > 7}
      />
    </>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function labelDiaCorto(fechaKey: string): string {
  const [anio, mes, dia] = fechaKey.split("-").map(Number);
  if (!anio || !mes || !dia) return fechaKey;
  const fecha = new Date(anio, mes - 1, dia);
  return `${DIAS_CORTOS[fecha.getDay()]} ${String(dia).padStart(2, "0")}/${String(mes).padStart(2, "0")}`;
}

function formatDDMM(fechaKey: string): string {
  const [, mes, dia] = fechaKey.split("-");
  return `${dia}/${mes}`;
}

function rangoDeDias(dias: DiaTablero[]): string {
  const desde = dias[0]?.key;
  const hasta = dias[dias.length - 1]?.key;
  return desde && hasta ? `Del ${formatDDMM(desde)} al ${formatDDMM(hasta)}` : "";
}

// ── PlanillaImpresion (100% Preservada para A4) ──────────────────────────────
type PlanillaImpresionProps = {
  dias: DiaTablero[];
  porCelda: Map<string, TurnoCelda[]>;
  roster: Record<string, RosterBombero>;
  compacta?: boolean;
};

function PlanillaImpresion({
  dias,
  porCelda,
  roster,
  compacta = false,
}: PlanillaImpresionProps) {
  const rango = rangoDeDias(dias);

  return (
    <section className="print-only" aria-label="Planilla de guardias para imprimir">
      <div
        className={`planilla-impresion ${compacta ? "planilla-compacta" : "planilla-semana"}`}
      >
        <header className="planilla-encabezado">
          <Image
            src="/logo.jpg"
            alt=""
            width={30}
            height={30}
            priority
            className="planilla-escudo"
          />
          <div>
            <p className="planilla-nombre">Bomberos Voluntarios La Trinidad</p>
            <p className="planilla-titulo">Planilla de Guardias</p>
            <p className="planilla-rango">{rango}</p>
          </div>
        </header>

        <table className="planilla-tabla">
          <thead>
            <tr>
              <th scope="col">Día</th>
              {FRANJAS.map((franja) => (
                <th scope="col" key={franja}>
                  {franja}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dias.map((dia) => (
              <tr key={dia.key}>
                <th scope="row" className="planilla-dia">
                  {labelDiaCorto(dia.key)}
                </th>
                {FRANJAS.map((franja) => {
                  const anotados =
                    porCelda.get(celdaKey(dia.key, franja)) ?? [];
                  return (
                    <td key={franja}>
                      {anotados.length === 0 ? (
                        <span className="planilla-vacio">—</span>
                      ) : (
                        anotados.map((turno) => {
                          const bombero = roster[turno.bombero_id];
                          return bombero ? (
                            <div key={turno.id} className="planilla-nombre-linea">
                              {bombero.nombre_completo}
                            </div>
                          ) : null;
                        })
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ErrorAviso({ mensaje }: { mensaje: string }) {
  return (
    <p
      role="alert"
      className="mt-4 rounded-xl border-l-4 border-fire bg-fire-light px-4 py-3 text-[14px] font-bold text-ink"
    >
      {mensaje}
    </p>
  );
}
