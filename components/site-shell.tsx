import { TiltEffect } from "./motion";
import { InstallCard, OfflineNotice } from "./pwa";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { TabBar } from "./tab-bar";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TiltEffect />
      <OfflineNotice />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <div className="tab-space lg:hidden" aria-hidden />
      <InstallCard />
      <TabBar />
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
