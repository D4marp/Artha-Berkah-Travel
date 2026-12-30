import { ChevronDown } from "lucide-react";

export function FaqList({ items }: { items: [string, string][] }) {
  return (
    <div className="divide-y divide-slate-200 border-y border-slate-200">
      {items.map(([q, a]) => (
        <details key={q} className="group">
          <summary className="flex list-none items-center justify-between gap-6 py-5 text-[17px] font-semibold text-slate-900 hover:text-brand-700 [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown className="size-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className="max-w-2xl pr-10 pb-6 leading-relaxed text-slate-600">{a}</p>
        </details>
      ))}
    </div>
  );
}
