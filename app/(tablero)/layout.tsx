import { Header } from "@/components/header";

export default function TableroLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col bg-bg text-ink">
      <Header />
      <main className="flex-1">{children}</main>
      <footer className="no-print pb-8 pt-12 text-center font-mono text-[12px] uppercase tracking-widest text-ink-faint">
        <p>Bomberos Voluntarios La Trinidad · Tucumán</p>
        <p className="mt-1.5 text-[10px] normal-case tracking-[0.14em] opacity-75">
          Desarrollador: Maxi Palomino | TUP
        </p>
      </footer>
    </div>
  );
}
