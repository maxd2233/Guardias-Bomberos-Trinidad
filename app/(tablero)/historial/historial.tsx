"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  cargarHistorial,
  formatTimestamp,
  tiempoRelativo,
  type HistorialEntry,
  type HistorialTurno,
} from "@/lib/historial";
import { createBrowserSupabaseClient } from "@/lib/supabase-browser";
import { formatFechaKey, franjaCorta } from "@/lib/tablero";
import { History, UserPlus, UserMinus, ArrowLeftRight, Clock, MessageSquare, Filter } from "lucide-react";

function TurnoMono({ turno }: { turno: HistorialTurno }) {
  return (
    <span className="font-mono text-[13px] font-bold text-brass bg-brass-light/80 px-2 py-0.5 rounded border border-brass/20">
      {formatFechaKey(turno.fecha)} · {franjaCorta(turno.franja)}
    </span>
  );
}

function textoEntrada(entrada: HistorialEntry) {
  if (entrada.accion === "anoto") {
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-[15px]">
        <span className="font-bold text-ink">{entrada.bomberoNombre}</span>
        <span className="text-ink-muted">se anotó en la guardia de</span>
        {entrada.nuevo ? <TurnoMono turno={entrada.nuevo} /> : <span>un turno</span>}
      </div>
    );
  }
  if (entrada.accion === "cancelo") {
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-[15px]">
        <span className="font-bold text-ink">{entrada.bomberoNombre}</span>
        <span className="text-ink-muted">canceló su guardia de</span>
        {entrada.nuevo ? <TurnoMono turno={entrada.nuevo} /> : <span>un turno</span>}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[15px]">
      <span className="font-bold text-ink">{entrada.bomberoNombre}</span>
      <span className="text-ink-muted">cambió del turno</span>
      {entrada.anterior ? <TurnoMono turno={entrada.anterior} /> : <span>su turno</span>}
      <span className="text-ink-muted">al</span>
      {entrada.nuevo ? <TurnoMono turno={entrada.nuevo} /> : <span>otro turno</span>}
    </div>
  );
}

export function Historial({
  entradas: iniciales,
  ahoraServer,
}: {
  entradas: HistorialEntry[];
  ahoraServer: number;
}) {
  const [entradas, setEntradas] = useState(iniciales);
  const [ahora, setAhora] = useState<Date>(() => new Date(ahoraServer));
  const [filtroAccion, setFiltroAccion] = useState<"todas" | "anoto" | "cancelo" | "cambio">("todas");

  const clientRef = useRef<ReturnType<typeof createBrowserSupabaseClient> | null>(
    null
  );
  const getClient = useCallback(() => {
    if (!clientRef.current) clientRef.current = createBrowserSupabaseClient();
    return clientRef.current;
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(
      () => setAhora((prev) => new Date(prev.getTime() + 60_000)),
      60_000
    );
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let channel: ReturnType<
      ReturnType<typeof createBrowserSupabaseClient>["channel"]
    > | null = null;
    try {
      channel = getClient()
        .channel("historial-cambios")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "historial_cambios" },
          () => {
            void cargarHistorial(getClient()).then(setEntradas);
          }
        )
        .subscribe();
    } catch (err) {
      console.error("No se pudo conectar a Realtime:", err);
    }
    return () => {
      if (channel) getClient().removeChannel(channel);
    };
  }, [getClient]);

  const entradasFiltradas = useMemo(() => {
    if (filtroAccion === "todas") return entradas;
    return entradas.filter((e) => e.accion === filtroAccion);
  }, [entradas, filtroAccion]);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Cabecera */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-line pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="heading-display text-2xl text-ink sm:text-3xl">
              Historial de Movimientos
            </h1>
            <span className="rounded-full bg-line/80 px-2.5 py-0.5 font-mono text-[11px] font-bold text-ink-muted">
              {entradas.length} Registros
            </span>
          </div>
          <p className="mt-1 text-[14px] text-ink-muted">
            Auditoría en tiempo real de asignaciones, cancelaciones y reubicaciones de guardias.
          </p>
        </div>

        {/* Filtros de acción */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-surface p-1 rounded-xl border border-line shadow-sm">
          <button
            type="button"
            onClick={() => setFiltroAccion("todas")}
            className={`cursor-pointer rounded-lg px-3 py-1 text-[12px] font-bold uppercase tracking-wider transition-all ${
              filtroAccion === "todas"
                ? "bg-ink text-white"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setFiltroAccion("anoto")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider transition-all ${
              filtroAccion === "anoto"
                ? "bg-emerald-600 text-white"
                : "text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            + Altas
          </button>
          <button
            type="button"
            onClick={() => setFiltroAccion("cancelo")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider transition-all ${
              filtroAccion === "cancelo"
                ? "bg-fire text-white"
                : "text-fire hover:bg-fire-light"
            }`}
          >
            × Bajas
          </button>
          <button
            type="button"
            onClick={() => setFiltroAccion("cambio")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider transition-all ${
              filtroAccion === "cambio"
                ? "bg-alarm text-white"
                : "text-alarm hover:bg-alarm-light"
            }`}
          >
            ⇄ Cambios
          </button>
        </div>
      </div>

      {/* Timeline de movimientos */}
      {entradasFiltradas.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-12 text-center shadow-sm">
          <History className="h-10 w-10 mx-auto text-ink-muted/50 mb-3" />
          <p className="text-[16px] font-bold text-ink">
            No hay movimientos registrados
          </p>
          <p className="text-[13px] text-ink-muted mt-1">
            Los cambios en las guardias aparecerán aquí automáticamente en tiempo real.
          </p>
        </div>
      ) : (
        <ol className="mt-6 space-y-3">
          {entradasFiltradas.map((entrada) => {
            const esAlta = entrada.accion === "anoto";
            const esBaja = entrada.accion === "cancelo";
            const esCambio = entrada.accion === "cambio";

            return (
              <li
                key={entrada.id}
                className="group rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_3px_rgba(20,26,24,0.04)] transition-all hover:border-line hover:shadow-[0_4px_16px_rgba(20,26,24,0.06)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {/* Icono de Acción */}
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold shadow-sm ${
                        esAlta
                          ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                          : esBaja
                          ? "bg-red-50 text-red-600 border border-red-200"
                          : "bg-amber-50 text-amber-600 border border-amber-200"
                      }`}
                    >
                      {esAlta ? (
                        <UserPlus className="h-4 w-4" />
                      ) : esBaja ? (
                        <UserMinus className="h-4 w-4" />
                      ) : (
                        <ArrowLeftRight className="h-4 w-4" />
                      )}
                    </div>

                    <div>
                      {textoEntrada(entrada)}
                      {entrada.nota ? (
                        <div className="mt-2 flex items-start gap-1.5 rounded-xl bg-bg-subtle/50 px-3 py-1.5 text-[13px] text-ink-muted border border-line/60">
                          <MessageSquare className="h-3.5 w-3.5 shrink-0 text-ink-muted mt-0.5" />
                          <span className="italic">"{entrada.nota}"</span>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Timestamp */}
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="font-mono text-[12px] font-bold text-ink">
                      {tiempoRelativo(entrada.timestamp, ahora)}
                    </p>
                    <p className="font-mono text-[11px] text-ink-muted">
                      {formatTimestamp(entrada.timestamp)}
                    </p>
                  </div>
                </div>

                {/* Timestamp en Mobile */}
                <p className="mt-2 text-right font-mono text-[11px] text-ink-muted sm:hidden">
                  {tiempoRelativo(entrada.timestamp, ahora)} · {formatTimestamp(entrada.timestamp)}
                </p>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
