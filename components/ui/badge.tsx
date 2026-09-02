import { type Cargo, CARGOS, isCargo } from "@/lib/cargos";

export { type Cargo, CARGOS, isCargo };

type BadgeProps = {
  cargo: Cargo;
  className?: string;
};

const toneClasses: Record<Cargo, string> = {
  "Oficial Principal": "border-fire/40 bg-fire-light text-fire-dark font-bold",
  "Oficial Ayudante": "border-ink/60 bg-ink text-surface font-semibold",
  Cabo: "border-brass/40 bg-brass-light text-brass font-bold",
  Bombero: "border-line bg-surface text-ink-muted",
  Aspirante: "border-line bg-bg-subtle/70 text-ink-muted",
};

export function Badge({ cargo, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-semibold leading-tight tracking-wide ${toneClasses[cargo]} ${className}`}
    >
      {cargo}
    </span>
  );
}
