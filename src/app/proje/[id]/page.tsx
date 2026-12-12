import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryLabel, districtLabel, weddingTypeLabel } from "@/lib/constants";
import { daysUntil, tarih, tl } from "@/lib/format";
import { readStore } from "@/lib/store";
import { categories, type Category } from "@/lib/types";

const warnBeforeDays: Record<Category, number> = {
  mekan: 365,
  fotograf: 300,
  ikram: 200,
};

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = await readStore();
  const project = store.projects.find((item) => item.id === id);
  if (!project) notFound();

  const days = daysUntil(project.dateStart);
  const ceiling = Math.round(project.budgetTotal * (1 + project.flexPercent / 100));
  const spent = project.budget.reduce((sum, line) => sum + line.spent, 0);
  const plannedOpen = project.budget
    .filter((line) => line.spent === 0)
    .reduce((sum, line) => sum + line.planned, 0);

  const alerts = categories.flatMap((category) => {
    const booked = store.bookings.some(
      (item) => item.projectId === project.id && item.category === category,
    );
    const quotes = store.quotes.filter((quote) => {
      const rfq = store.rfqs.find((item) => item.id === quote.rfqId);
      return rfq?.projectId === project.id && rfq.category === category;
    }).length;
    if (booked || days > warnBeforeDays[category]) return [];
    return [
      `Düğüne ${days} gün kaldı ve ${categoryLabel[category].toLocaleLowerCase("tr-TR")} rezervasyonu yok. Açık satırlı teklif: ${quotes}.`,
    ];
  });

  return (
    <div className="grid gap-8">
      <header>
        <p className="text-sm text-copper">
          {districtLabel[project.district]} · {weddingTypeLabel[project.weddingType]}
        </p>
        <h1 className="mt-1 font-display text-4xl">{project.coupleName}</h1>
        <p className="mt-2 text-muted">
          {tarih(project.dateStart)}
          {project.dateEnd !== project.dateStart ? ` – ${tarih(project.dateEnd)}` : ""} ·{" "}
          {project.guestCount} davetli · düğüne {days} gün
        </p>
      </header>

      {alerts.length > 0 ? (
        <ul className="grid gap-2">
          {alerts.map((alert) => (
            <li key={alert} className="border border-line bg-card px-4 py-3 text-sm text-warn">
              {alert}
            </li>
          ))}
        </ul>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-3">
        <Metric label="Toplam bütçe" value={tl(project.budgetTotal)} />
        <Metric label="Harcanan" value={tl(spent)} />
        <Metric label="Açık plan + tavan" value={`${tl(plannedOpen)} · ${tl(ceiling)}`} />
      </section>

      {project.reforecastNote ? (
        <p className="text-sm text-muted">{project.reforecastNote}</p>
      ) : null}

      <section>
        <h2 className="font-display text-2xl">Bütçe</h2>
        <div className="mt-3 overflow-x-auto border border-line bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Kategori</th>
                <th className="px-3 py-2 font-medium">Plan</th>
                <th className="px-3 py-2 font-medium">Defter bandı</th>
                <th className="px-3 py-2 font-medium">Harcanan</th>
              </tr>
            </thead>
            <tbody>
              {project.budget.map((line) => (
                <tr key={line.category} className="border-b border-line align-top last:border-0">
                  <td className="px-3 py-3">
                    <div className="font-medium">{categoryLabel[line.category]}</div>
                    <p className="mt-1 max-w-md text-muted">{line.basis}</p>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">{tl(line.planned)}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {line.category === "diger" ? "—" : `${tl(line.low)} – ${tl(line.high)}`}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {line.spent > 0 ? tl(line.spent) : "—"}
                    {line.spent > line.planned ? (
                      <span className="mt-1 block text-warn">Plan aşıldı</span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {categories.map((category) => {
          const booking = store.bookings.find(
            (item) => item.projectId === project.id && item.category === category,
          );
          const vendor = booking
            ? store.vendors.find((item) => item.id === booking.vendorId)
            : undefined;
          const rfq = store.rfqs.find(
            (item) => item.projectId === project.id && item.category === category,
          );
          const quoteCount = rfq
            ? store.quotes.filter((quote) => quote.rfqId === rfq.id).length
            : 0;
          return (
            <article key={category} className="border border-line bg-card p-4">
              <h3 className="font-display text-xl">{categoryLabel[category]}</h3>
              <p className="mt-2 text-sm text-muted">
                {booking
                  ? `${vendor?.name ?? "Firma"} · ${tl(booking.amount)}`
                  : rfq
                    ? `${quoteCount} teklif · ${rfq.vendorIds.length} firmaya talep`
                    : "Talep yok"}
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <Link className="text-copper underline" href={`/proje/${project.id}/kategori/${category}`}>
                  Firmalar
                </Link>
                <Link className="text-copper underline" href={`/proje/${project.id}/teklifler?kategori=${category}`}>
                  Teklifler
                </Link>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-card px-4 py-3">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-1 text-lg font-medium">{value}</div>
    </div>
  );
}
