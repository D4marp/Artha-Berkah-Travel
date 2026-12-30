import { FleetBrowser } from "@/components/fleet-browser";
import { PageIntro } from "@/components/page-intro";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function ArmadaPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageIntro title="Armada">City car untuk dalam kota, MPV untuk keluarga, sampai Hiace untuk rombongan. Harga yang tampil adalah harga per hari.</PageIntro>
        <div className="wrap py-10 md:py-14"><FleetBrowser /></div>
      </main>
      <SiteFooter />
    </>
  );
}
