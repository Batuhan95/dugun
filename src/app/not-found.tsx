import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h1 className="font-display text-3xl">Kayıt yok</h1>
      <Link href="/" className="mt-4 inline-block text-copper underline">
        Masaya dön
      </Link>
    </div>
  );
}
