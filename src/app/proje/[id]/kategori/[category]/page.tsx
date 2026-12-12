import Link from "next/link";
import { notFound } from "next/navigation";
import { sendRfq } from "@/app/actions";
import { buttonClass } from "@/components/ui";
import { categoryLabel, districtLabel, formError, styleLabel } from "@/lib/constants";
import { tl } from "@/lib/format";
import { rankVendors } from "@/lib/match";
import { readStore } from "@/lib/store";
import { categories, type Category } from "@/lib/types";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; category: string }>;
  searchParams: Promise<{ hata?: string }>;
}) {
  const { id, category } = await params;
  const { hata } = await searchParams;
  if (!(categories as readonly string[]).includes(category)) notFound();
  const selected = category as Category;
  const store = await readStore();
  const project = store.projects.find((item) => item.id === id);
  if (!project) notFound();

  const matches = rankVendors(project, store.vendors, selected);
  const rfq = store.rfqs.find((item) => item.projectId === id && item.category === selected);
  const message = hata ? formError[hata] : undefined;
  const planned = project.budget.find((line) => line.category === selected);

  return (
    <div className="grid gap-6">
      <header>
        <Link href={`/proje/${id}`} className="text-sm text-copper underline">
          {project.coupleName}
        </Link>
        <h1 className="mt-2 font-display text-3xl">{categoryLabel[selected]}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Plan {planned ? tl(planned.planned) : "—"}. Puan reklam içermez. Takvimi
          teyit edilmemiş firma tam müsaitlik puanı almaz.
        </p>
        {message ? <p className="mt-3 text-sm text-warn">{message}</p> : null}
      </header>

      <form action={sendRfq} className="grid gap-4">
        <input type="hidden" name="projectId" value={project.id} />
        <input type="hidden" name="category" value={selected} />
        {matches.map((match) => {
          const asked = rfq?.vendorIds.includes(match.vendor.id);
          return (
            <article key={match.vendor.id} className="border border-line bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <label className="flex items-start gap-3">
                  <input
                    className="mt-1"
                    type="checkbox"
                    name="vendorId"
                    value={match.vendor.id}
                    defaultChecked={
                      match.total >= 75 &&
                      (match.parts.find((part) => part.key === "lokasyon")?.score ?? 0) > 0 &&
                      (match.parts.find((part) => part.key === "tarih")?.score ?? 0) > 0
                    }
                  />
                  <span>
                    <span className="font-medium">{match.vendor.name}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {match.vendor.districts.map((district) => districtLabel[district]).join(", ")} ·{" "}
                      {match.vendor.styles.map((style) => styleLabel[style]).join(", ")} · başlangıç{" "}
                      {tl(match.vendor.startingPrice)}
                    </span>
                  </span>
                </label>
                <div className="text-right">
                  <div className="font-display text-3xl">{match.total}</div>
                  <div className="text-xs text-muted">/ 100</div>
                </div>
              </div>
              <p className="mt-3 text-sm">{match.vendor.summary}</p>
              <ul className="mt-3 grid gap-1 text-sm text-muted">
                {match.parts.map((part) => (
                  <li key={part.key}>
                    {part.label} {Math.round(part.score)}/{part.weight}: {part.reason}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm">
                <span className="text-muted">Dahil: </span>
                {match.vendor.includes.join(", ") || "—"}
              </p>
              <p className="text-sm">
                <span className="text-muted">Hariç: </span>
                {match.vendor.excludes.join(", ") || "—"}
              </p>
              {asked ? <p className="mt-2 text-sm text-moss">Bu firmaya talep gitti.</p> : null}
            </article>
          );
        })}
        <div className="flex flex-wrap gap-3">
          <button className={buttonClass} type="submit">
            Seçilenlere talep gönder
          </button>
          <Link href={`/proje/${id}/teklifler?kategori=${selected}`} className="self-center text-sm text-copper underline">
            Teklifleri aç
          </Link>
        </div>
      </form>
    </div>
  );
}
