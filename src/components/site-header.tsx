import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-display text-xl tracking-tight">
          Masa
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/proje/yeni" className="hover:text-copper">
            Yeni proje
          </Link>
          <Link href="/firma" className="hover:text-copper">
            Firma paneli
          </Link>
        </nav>
      </div>
    </header>
  );
}
