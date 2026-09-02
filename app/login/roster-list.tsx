import { ChevronDown, Search } from "lucide-react";

export type RosterBombero = {
  numero_ingreso: number;
  nombre_completo: string;
};

function formatLegajo(numero: number) {
  return String(numero).padStart(3, "0");
}

export function RosterList({ bomberos }: { bomberos: RosterBombero[] }) {
  return (
    <details
      className="group rounded-2xl overflow-hidden transition-all duration-200"
      style={{
        background: "rgba(8, 12, 9, 0.70)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
      }}
    >
      <summary
        className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[#9ca7a1] hover:text-white transition-colors [&::-webkit-details-marker]:hidden"
      >
        <span className="font-mono text-[12px] uppercase tracking-wider">
          ¿No recordás tu legajo?
        </span>
        <ChevronDown
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180 text-[#9ca7a1]"
          aria-hidden
        />
      </summary>
      <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.06)" }}>
        <p className="px-4 pt-3 pb-1.5 font-mono text-[11px] uppercase tracking-wider text-[#7a8882]">
          Padrón de Bomberos Activos:
        </p>
        <ul className="max-h-56 overflow-y-auto divide-y divide-white/5 pb-2">
          {bomberos.map((bombero) => (
            <li
              key={bombero.numero_ingreso}
              className="flex items-center justify-between gap-4 px-4 py-2 transition-colors hover:bg-white/[0.04]"
            >
              <span className="min-w-0 text-[14px] font-medium leading-tight text-[#dbe2de]">
                {bombero.nombre_completo}
              </span>
              <span className="shrink-0 font-mono text-[13px] font-bold text-fire">
                N° {formatLegajo(bombero.numero_ingreso)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
