import Link from "next/link";

// Halaman keadaan: tidak ditemukan, galat, atau memuat.
export function StatePage({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="wrap flex min-h-[60svh] flex-col items-start justify-center py-20">
      <h1 className="h1 max-w-2xl">{title}</h1>
      {text && <p className="mt-4 max-w-lg text-lg text-slate-600">{text}</p>}
      {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function NotFoundContent() {
  return (
    <StatePage title="Halaman tidak ditemukan" text="Alamatnya mungkin salah ketik atau halamannya sudah dipindahkan.">
      <Link className="btn btn-lg btn-primary" href="/">Ke beranda</Link>
      <Link className="btn btn-lg btn-outline" href="/armada">Lihat armada</Link>
    </StatePage>
  );
}
