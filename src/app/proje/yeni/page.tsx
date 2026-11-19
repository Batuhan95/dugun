import { createProject } from "@/app/actions";
import { Field, buttonClass, inputClass } from "@/components/ui";
import {
  categoryLabel,
  districtLabel,
  formError,
  styleLabel,
  weddingTypeLabel,
} from "@/lib/constants";
import { categories, districts, styles, weddingTypes } from "@/lib/types";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ hata?: string }>;
}) {
  const { hata } = await searchParams;
  const message = hata ? formError[hata] : undefined;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl">Düğün projesi</h1>
      <p className="mt-2 text-muted">
        Tarih, ilçe, davetli ve bütçe bütçe bandını belirler. Üç öncelik sırası
        bandın içinde hedefi kaydırır.
      </p>
      {message ? (
        <p className="mt-4 border border-line bg-card px-3 py-2 text-sm text-warn">{message}</p>
      ) : null}
      <form action={createProject} className="mt-6 grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Çift">
            <input className={inputClass} name="coupleName" required />
          </Field>
          <Field label="Telefon">
            <input className={inputClass} name="phone" required />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="İlçe">
            <select className={inputClass} name="district" defaultValue="cesme">
              {districts.map((district) => (
                <option key={district} value={district}>
                  {districtLabel[district]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Düğün tipi">
            <select className={inputClass} name="weddingType" defaultValue="kir">
              {weddingTypes.map((type) => (
                <option key={type} value={type}>
                  {weddingTypeLabel[type]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="İlk tarih">
            <input className={inputClass} type="date" name="dateStart" required defaultValue="2027-09-11" />
          </Field>
          <Field label="Son tarih">
            <input className={inputClass} type="date" name="dateEnd" required defaultValue="2027-09-11" />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Davetli">
            <input className={inputClass} type="number" name="guestCount" min={20} defaultValue={300} required />
          </Field>
          <Field label="Toplam bütçe, TL">
            <input className={inputClass} type="number" name="budgetTotal" min={100000} defaultValue={1500000} required />
          </Field>
          <Field label="Aşılabilir oran, %">
            <input className={inputClass} type="number" name="flexPercent" min={0} max={30} defaultValue={10} />
          </Field>
        </div>
        <fieldset>
          <legend className="text-sm font-medium">Stil</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {styles.map((style) => (
              <label key={style} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="styles"
                  value={style}
                  defaultChecked={style === "modern" || style === "minimal"}
                />
                {styleLabel[style]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="İkram">
            <select className={inputClass} name="meal" defaultValue="yemekli">
              <option value="yemekli">Yemekli</option>
              <option value="kokteyl">Kokteyl</option>
            </select>
          </Field>
          <Field label="Müzik">
            <select className={inputClass} name="music" defaultValue="dj">
              <option value="dj">DJ</option>
              <option value="canli">Canlı müzik</option>
              <option value="ikisi">DJ ve canlı müzik</option>
              <option value="yok">Müzik yok</option>
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="alcohol" />
            Alkol var
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="weekend" defaultChecked />
            Hafta sonu
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Fotoğraf saati">
            <input className={inputClass} type="number" name="photoHours" min={2} max={16} defaultValue={8} />
          </Field>
          <Field label="Fotoğrafçı sayısı">
            <input className={inputClass} type="number" name="photographerCount" min={1} max={4} defaultValue={2} />
          </Field>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="wantsVideo" defaultChecked />
            Video
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="wantsDrone" defaultChecked />
            Drone
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="wantsSameDay" />
            Aynı gün kurgu
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {([1, 2, 3] as const).map((rank) => (
            <Field key={rank} label={`${rank}. öncelik`}>
              <select className={inputClass} name={`priority${rank}`} defaultValue={categories[rank - 1]}>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {categoryLabel[category]}
                  </option>
                ))}
              </select>
            </Field>
          ))}
        </div>
        <button className={buttonClass} type="submit">
          Bütçeyi kur
        </button>
      </form>
    </div>
  );
}
