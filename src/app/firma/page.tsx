import Link from "next/link";
import { categoryLabel, districtLabel } from "@/lib/constants";
import { tl } from "@/lib/format";
import { readStore } from "@/lib/store";
import { categories } from "@/lib/types";

export default async function VendorIndexPage() {
  const vendors = (await readStore()).vendors;

  return (
    <div>
      <h1 className="font-display text-3xl">Firma paneli</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Kimlik doğrulama sonraki aşamada. Şimdilik firmayı listeden açıp satırlı
        teklif giriyorsunuz. Çiftler bu ekranı sıralama için kullanmaz.
      </p>
      <div className="mt-6 grid gap-6">
        {categories.map((category) => (
          <section key={category}>
            <h2 className="font-display text-2xl">{categoryLabel[category]}</h2>
            <ul className="mt-3 divide-y divide-line border border-line bg-card">
              {vendors
                .filter((vendor) => vendor.category === category)
                .map((vendor) => (
                  <li key={vendor.id}>
                    <Link href={`/firma/${vendor.id}`} className="block px-4 py-3 hover:bg-paper">
                      <span className="font-medium">{vendor.name}</span>
                      <span className="mt-1 block text-sm text-muted">
                        {vendor.districts.map((district) => districtLabel[district]).join(", ")} ·{" "}
                        {tl(vendor.startingPrice)}
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
