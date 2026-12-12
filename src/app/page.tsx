import Link from "next/link";
import { createCesmeExample } from "@/app/actions";
import { buttonClass, quietButtonClass } from "@/components/ui";
import { districtLabel } from "@/lib/constants";
import { tarih, tl } from "@/lib/format";
import { readStore } from "@/lib/store";

export default async function HomePage() {
  const projects = (await readStore()).projects;

  return (
    <div className="grid gap-10">
      <section className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-copper">İzmir–Çeşme</p>
          <h1 className="mt-2 font-display text-4xl leading-tight md:text-5xl">
            Düğün teklifini aynı satırda görün.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Mekan, fotoğraf ve ikram. Sıralama satılmaz. Fiyat, kurucu defterinden
            gelir; boş veriye piyasa ortalaması denmez.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/proje/yeni" className={buttonClass}>
              Proje aç
            </Link>
            <form action={createCesmeExample}>
              <button className={quietButtonClass} type="submit">
                Çeşme 2027 örneği
              </button>
            </form>
          </div>
        </div>
        <dl className="grid gap-3 border border-line bg-card p-5 text-sm">
          <div>
            <dt className="text-muted">Bu sürüm</dt>
            <dd>Üç kategori, satırlı teklif, hesaplanan toplam, kalan bütçe.</dd>
          </div>
          <div>
            <dt className="text-muted">Henüz yok</dt>
            <dd>Ödeme, sözleşme yorumu, yerli uygulama, reklam sırası.</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 className="font-display text-2xl">Açık projeler</h2>
        {projects.length === 0 ? (
          <p className="mt-3 text-muted">Henüz proje yok.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line border border-line bg-card">
            {projects.map((project) => (
              <li key={project.id}>
                <Link href={`/proje/${project.id}`} className="block px-4 py-3 hover:bg-paper">
                  <span className="font-medium">{project.coupleName}</span>
                  <span className="mt-1 block text-sm text-muted">
                    {districtLabel[project.district]} · {tarih(project.dateStart)} ·{" "}
                    {project.guestCount} davetli · {tl(project.budgetTotal)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
