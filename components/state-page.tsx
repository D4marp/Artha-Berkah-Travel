// Halaman keadaan: tidak ditemukan, galat, atau memuat.
export function StatePage({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <main className="wrap flex min-h-[60svh] flex-col items-start justify-center py-20">
      <h1 className="max-w-2xl text-4xl font-bold tracking-[-0.03em] md:text-5xl">{title}</h1>
      {text && <p className="mt-4 max-w-lg text-lg text-slate-600">{text}</p>}
      {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
    </main>
  );
}
