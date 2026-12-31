import type { Metadata } from "next";
import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarBooking } from "@/components/car-booking";
import { BRAND_NAME } from "@/data/business";
import { CarSpecs } from "@/components/car-specs";
import { CheckCircleIcon } from "@/components/icons";
import { PageMotion } from "@/components/motion";
import { carImage, isStockPhoto } from "@/lib/images";
import { rp } from "@/lib/rental";
import { SITE_URL } from "@/lib/site";
import { getCars } from "@/lib/server/cars";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getCars()).map(({ slug }) => ({ slug }));
}

async function findCar({ params }: Props) {
  const { slug } = await params;
  return (await getCars()).find((c) => c.slug === slug);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const car = await findCar(props);
  return car ? { title: `Sewa ${car.name} Semarang`, description: `Sewa ${car.name} di Semarang mulai ${rp(car.price)} per hari. ${car.seats} kursi, ${car.transmission}. Pesan lewat WhatsApp ${BRAND_NAME}.` } : {};
}

export default async function CarPage(props: Props) {
  const car = await findCar(props);
  if (!car) notFound();
  const driver = car.rentalType === "Dengan Sopir";
  const facts = [["Kategori", car.category], ["Kapasitas", `${car.seats} kursi`], ["Transmisi", car.transmission], ["Bahan bakar", car.fuel], ["Layanan", driver ? "Dengan driver" : "Lepas kunci atau dengan driver"]];

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Armada", "/armada"], [car.name, `/armada/${car.slug}`]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
  };

  return (
    <PageMotion><div className="wrap pt-6 pb-20 md:pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />
      <Link href="/armada" className="link inline-flex min-h-11 items-center">Semua armada</Link>
      <div className="mt-5 grid items-start gap-10 lg:grid-cols-[1fr_clamp(350px,36vw,440px)] xl:gap-14">
        <div>
          <h1 className="h1">{car.name}</h1>
          <p className="mt-4 text-xl tabular-nums"><strong className="font-semibold text-slate-900">{rp(car.price)}</strong> per hari{driver && ", termasuk driver"}</p>
          <CarSpecs car={car} className="mt-4" />
          <ViewTransition name={`car-${car.slug}`} share="car" default="none">
          <div className="tilt relative mt-7 aspect-[16/10] overflow-hidden rounded-3xl bg-slate-100" data-tilt="4">
            <Image {...carImage(car.image)} alt={isStockPhoto(car.image) ? "" : car.name} fill preload sizes="(max-width: 1024px) 100vw, 740px" className="object-cover" />
          </div>
          </ViewTransition>
          {isStockPhoto(car.image) && <p className="mt-2 text-sm text-slate-500">Foto hanya ilustrasi, bukan unit yang disewakan.</p>}
        </div>
        <aside className="card p-5 shadow-card md:p-7 lg:sticky lg:top-[88px]">
          <h2 className="h3 mb-5">{car.available ? "Atur sewa" : "Sedang terjadwal"}</h2>
          <CarBooking car={car} />
        </aside>
      </div>
      <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <section>
          <h2 className="h3">Spesifikasi</h2>
          <dl className="card mt-4 px-5 md:px-6">{facts.map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-slate-200 py-4 last:border-0"><dt>{k}</dt><dd className="text-right font-medium text-slate-900">{v}</dd></div>)}</dl>
        </section>
        {car.features.length > 0 && (
          <section>
            <h2 className="h3">Fasilitas</h2>
            <ul className="card mt-4 grid gap-4 p-5 md:p-6">{car.features.map((f) => <li key={f} className="flex items-center gap-3 text-slate-900"><CheckCircleIcon className="size-5 text-brand-700" />{f}</li>)}</ul>
          </section>
        )}
      </div>
    </div></PageMotion>
  );
}
