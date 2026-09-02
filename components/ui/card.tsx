import Image from "next/image";

type CardProps = {
  children: React.ReactNode;
  /** Estampa el escudo como sello de confirmación en muy baja opacidad. */
  stamped?: boolean;
  className?: string;
  /** Si true, aplica efecto hover de elevación. */
  interactive?: boolean;
};

export function Card({
  children,
  stamped = false,
  className = "",
  interactive = false,
}: CardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[12px] bg-surface border border-line transition-all duration-150 ${
        interactive
          ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_4px_16px_rgba(20,26,24,0.06)] hover:border-ink-muted/30"
          : "shadow-[0_1px_3px_rgba(20,26,24,0.04)]"
      } ${className}`}
    >
      {/* Línea superior con gradiente rojo bombero */}
      <span
        aria-hidden
        className="absolute left-0 right-0 top-0 z-20 block h-[2px] bg-gradient-to-r from-transparent via-fire to-transparent opacity-80"
      />

      {stamped ? (
        <Image
          src="/logo.jpg"
          alt=""
          aria-hidden
          fill
          sizes="100%"
          className="pointer-events-none object-contain opacity-[0.03] mix-blend-multiply"
        />
      ) : null}

      <div className="relative z-10">{children}</div>
    </div>
  );
}
