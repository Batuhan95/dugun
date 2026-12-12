import Link from "next/link";
import { notFound } from "next/navigation";
import { bookQuote } from "@/app/actions";
import { buttonClass } from "@/components/ui";
import { priceQuote, recommendation } from "@/lib/compare";
import { cancelLabel, categoryLabel, formError, lineCatalog } from "@/lib/constants";
import { tl } from "@/lib/format";
import { readStore } from "@/lib/store";
import { categories, type Category } from "@/lib/types";

export default async function QuotesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ kategori?: string; hata?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const category = (categories as readonly string[]).includes(query.kategori ?? "")
    ? (query.kategori as Category)
    : "mekan";
  const store = await readStore();
  const project = store.projects.find((item) => item.id === id);
  if (!project) notFound();

  const rfq = store.rfqs.find((item) => item.projectId === id && item.category === category);
  const priced = rfq
    ? store.quotes
        .filter((quote) => quote.rfqId === rfq.id)
        .flatMap((quote) => {
          const vendor = store.vendors.find((item) => item.id === quote.vendorId);
          return vendor ? [priceQuote(project, category, quote, vendor)] : [];
        })
    : [];
  const message = query.hata ? formError[query.hata] : undefined;
  const booking = store.bookings.find(
    (item) => item.projectId === id && item.category === category,
  );

  return (
    <div className="grid gap-6">
      <header>
        <Link href={`/proje/${id}`} className="text-sm text-copper underline">
          {project.coupleName}
        </Link>
        <h1 className="mt-2 font-display text-3xl">Teklifler</h1>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          {categories.map((item) => (
            <Link
              key={item}
              href={`/proje/${id}/teklifler?kategori=${item}`}
              className={item === category ? "underline" : "text-muted underline"}
            >
              {categoryLabel[item]}
            </Link>
          ))}
        </div>
        {message ? <p className="mt-3 text-sm text-warn">{message}</p> : null}
      </header>

      <p className="border border-line bg-card px-4 py-3 text-sm">{recommendation(priced)}</p>

      {rfq ? (
        <pre className="overflow-x-auto border border-line bg-card p-4 text-sm whitespace-pre-wrap">
          {rfq.brief}
        </pre>
      ) : (
        <p className="text-muted">
          Bu kategoride talep yok.{" "}
          <Link className="text-copper underline" href={`/proje/${id}/kategori/${category}`}>
            Firma seçin.
          </Link>
        </p>
      )}

      {priced.length > 0 ? (
        <div className="overflow-x-auto border border-line bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line">
              <tr>
                <th className="px-3 py-2 font-medium">Satır</th>
                {priced.map((item) => (
                  <th key={item.quote.id} className="px-3 py-2 font-medium">
                    {item.vendor.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Yazılan toplam" cells={priced.map((item) => tl(item.quote.total))} />
              <Row
                label="KDV"
                cells={priced.map((item) => (item.quote.vatIncluded ? "Dahil" : "Hariç, %20 eklendi"))}
              />
              <Row label="KDV’li taban" cells={priced.map((item) => tl(item.base))} />
              <Row
                label="Hesaplanan toplam"
                cells={priced.map((item) => (item.tco === null ? "Bilinmiyor" : tl(item.tco)))}
              />
              <Row
                label="Kapora"
                cells={priced.map((item) => `%${item.quote.depositRate}`)}
              />
              <Row
                label="İptal"
                cells={priced.map((item) => cancelLabel[item.quote.cancelFlexibility])}
              />
              <Row
                label="Tarih değişikliği"
                cells={priced.map((item) => item.quote.dateChangePolicy)}
              />
              <Row
                label="Süre"
                cells={priced.map((item) =>
                  item.quote.serviceHours ? `${item.quote.serviceHours} saat` : "—",
                )}
              />
              {lineCatalog[category].map((line) => (
                <Row
                  key={line.code}
                  label={line.label}
                  cells={priced.map((item) => {
                    const row = item.rows.find((entry) => entry.code === line.code);
                    if (!row || row.state === "gerekmez") return "Gerekmez";
                    if (row.state === "dahil") return "Dahil";
                    if (row.state === "eksik") return "Eksik";
                    if (!row.required && row.extra === null) return "İstenmedi";
                    return row.extra === null ? "Ekstra, fiyat yok" : `Ekstra ${tl(row.extra)}`;
                  })}
                />
              ))}
              <tr className="border-t border-line">
                <td className="px-3 py-3">Seç</td>
                {priced.map((item) => (
                  <td key={item.quote.id} className="px-3 py-3 align-top">
                    <form action={bookQuote} className="grid gap-2">
                      <input type="hidden" name="quoteId" value={item.quote.id} />
                      {item.tco === null ? (
                        <label className="flex items-start gap-2 text-warn">
                          <input type="checkbox" name="acceptGaps" />
                          Eksik satırla seç
                        </label>
                      ) : null}
                      <button className={buttonClass} type="submit">
                        {booking?.quoteId === item.quote.id ? "Seçili" : "Bunu kapat"}
                      </button>
                    </form>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

function Row({ label, cells }: { label: string; cells: string[] }) {
  return (
    <tr className="border-b border-line align-top">
      <td className="px-3 py-2 text-muted">{label}</td>
      {cells.map((cell, index) => (
        <td key={`${label}-${index}`} className="px-3 py-2">
          {cell}
        </td>
      ))}
    </tr>
  );
}
