import { ActionBar } from "./action-bar";
import { TiltEffect } from "./motion";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TiltEffect />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <div className="h-[76px] lg:hidden" aria-hidden />
      <ActionBar />
    </>
  );
}

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section className="wrap pt-10 pb-10 md:pt-16 md:pb-12">
      <h1 className="h1 max-w-3xl">{title}</h1>
      {children && <p className="mt-4 max-w-xl text-lg leading-relaxed">{children}</p>}
    </section>
  );
}
