import { PlusIcon } from "./icons";

export function FaqList({ items }: { items: [string, string][] }) {
  return (
    <div className="grid gap-3">
      {items.map(([q, a]) => (
        <details key={q} className="group rounded-2xl bg-slate-50 transition-colors open:bg-slate-100">
          <summary className="flex list-none items-center justify-between gap-6 rounded-2xl px-5 py-4 text-[17px] font-medium text-slate-900 md:px-6 md:py-5 [&::-webkit-details-marker]:hidden">{q}<PlusIcon className="size-6 text-slate-500 transition-transform group-open:rotate-45" /></summary>
          <p className="max-w-2xl px-5 pb-5 leading-relaxed md:px-6 md:pb-6">{a}</p>
        </details>
      ))}
    </div>
  );
}
