import Link from "next/link";
import { notFound } from "next/navigation";
import { submitQuote } from "@/app/actions";
import { Field, buttonClass, inputClass } from "@/components/ui";
import { districtLabel, formError, lineCatalog } from "@/lib/constants";
import { readStore } from "@/lib/store";

export default async function VendorPage({
  params,
  searchParams,
}: {
  params: Promise<{ vendorId: string }>;
  searchParams: Promise<{ hata?: string; gonderildi?: string }>;
}) {
  const { vendorId } = await params;
  const query = await searchParams;
  const store = await readStore();
  const vendor = store.vendors.find((item) => item.id === vendorId);
  if (!vendor) notFound();

  const rfqs = store.rfqs.filter((rfq) => rfq.vendorIds.includes(vendor.id));
  const message = query.hata ? formError[query.hata] : undefined;

  return (
    <div className="grid gap-6">
      <header>
        <Link href="/firma" className="text-sm text-copper underline">
          Firmalar
        </Link>
        <h1 className="mt-2 font-display text-3xl">{vendor.name}</h1>
        <p className="mt-2 text-sm text-muted">
          {vendor.districts.map((district) => districtLabel[district]).join(", ")} · yanıt
          hedefi {vendor.responseHours} saat
        </p>
        {message ? <p className="mt-3 text-sm text-warn">{message}</p> : null}
        {query.gonderildi ? <p className="mt-3 text-sm text-moss">Teklif kaydedildi.</p> : null}
      </header>

      {rfqs.length === 0 ? (
        <p className="text-muted">Bu firmaya henüz talep düşmedi.</p>
      ) : (
        rfqs.map((rfq) => {
          const project = store.projects.find((item) => item.id === rfq.projectId);
          const existing = store.quotes.find(
            (quote) => quote.rfqId === rfq.id && quote.vendorId === vendor.id,
          );
          return (
            <article key={rfq.id} className="border border-line bg-card p-4">
              <h2 className="font-medium">{project?.coupleName ?? "Proje"}</h2>
              <pre className="mt-3 text-sm whitespace-pre-wrap">{rfq.brief}</pre>
              <p className="mt-4 text-sm text-muted">
                Zorunlu satır pakete dahil değilse fiyatını yazın. Boş bırakılan
                zorunlu satırda gerçek toplam hesaplanmaz.
              </p>
              <form action={submitQuote} className="mt-4 grid gap-3">
                <input type="hidden" name="vendorId" value={vendor.id} />
                <input type="hidden" name="rfqId" value={rfq.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Toplam, TL">
                    <input
                      className={inputClass}
                      type="number"
                      name="total"
                      min={1}
                      required
                      defaultValue={existing?.total}
                    />
                  </Field>
                  <Field label="Kapora, %">
                    <input
                      className={inputClass}
                      type="number"
                      name="depositRate"
                      min={0}
                      max={100}
                      defaultValue={existing?.depositRate ?? 30}
                    />
                  </Field>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="vatIncluded" defaultChecked={existing?.vatIncluded ?? true} />
                  KDV dahil
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Hizmet süresi, saat">
                    <input
                      className={inputClass}
                      type="number"
                      name="serviceHours"
                      min={0}
                      defaultValue={existing?.serviceHours ?? 8}
                    />
                  </Field>
                  <Field label="Teslim, gün" hint="Fotoğraf ve video için">
                    <input
                      className={inputClass}
                      type="number"
                      name="deliveryDays"
                      min={0}
                      defaultValue={existing?.deliveryDays ?? undefined}
                    />
                  </Field>
                </div>
                <Field label="Ödeme takvimi">
                  <input
                    className={inputClass}
                    name="paymentSchedule"
                    defaultValue={existing?.paymentSchedule ?? "Kapora bugün, kalan düğünden 15 gün önce"}
                  />
                </Field>
                <Field label="İptal">
                  <select
                    className={inputClass}
                    name="cancelFlexibility"
                    defaultValue={existing?.cancelFlexibility ?? "orta"}
                  >
                    <option value="esnek">Esnek</option>
                    <option value="orta">Orta</option>
                    <option value="sert">Sert</option>
                  </select>
                </Field>
                <Field label="Tarih değiştirme">
                  <input
                    className={inputClass}
                    name="dateChangePolicy"
                    defaultValue={existing?.dateChangePolicy ?? "90 gün kala bir kez, müsaitliğe bağlı"}
                  />
                </Field>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead>
                      <tr className="text-muted">
                        <th className="py-2 font-medium">Satır</th>
                        <th className="py-2 font-medium">Dahil</th>
                        <th className="py-2 font-medium">Değilse fiyat, TL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lineCatalog[vendor.category].map((line) => {
                        const previous = existing?.lines.find((item) => item.code === line.code);
                        return (
                          <tr key={line.code} className="border-t border-line">
                            <td className="py-2">{line.label}</td>
                            <td>
                              <input
                                type="checkbox"
                                name={`inc_${line.code}`}
                                aria-label={`${line.label} dahil`}
                                defaultChecked={previous?.included ?? false}
                              />
                            </td>
                            <td>
                              <input
                                className={inputClass}
                                type="number"
                                min={0}
                                name={`extra_${line.code}`}
                                aria-label={`${line.label} ekstra fiyat`}
                                defaultValue={previous?.extraPrice ?? undefined}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <Field label="Not">
                  <textarea className={inputClass} name="notes" rows={3} defaultValue={existing?.notes} />
                </Field>
                <button className={buttonClass} type="submit">
                  {existing ? "Teklifi güncelle" : "Teklifi gönder"}
                </button>
              </form>
            </article>
          );
        })
      )}
    </div>
  );
}
