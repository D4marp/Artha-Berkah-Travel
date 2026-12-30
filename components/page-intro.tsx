// Pembuka halaman dalam: judul besar di kiri, penjelasan di kanan.
export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-slate-200 bg-slate-50">
      <div className="wrap grid gap-5 py-12 md:py-16 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
        <h1 className="text-4xl leading-[1.08] font-bold tracking-[-0.03em] md:text-5xl">{title}</h1>
        {children && <p className="max-w-lg text-lg leading-relaxed text-slate-600">{children}</p>}
      </div>
    </section>
  );
}
