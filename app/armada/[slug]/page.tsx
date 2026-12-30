import type { Metadata } from "next";
import { CarDetail } from "@/components/car-detail";
import { BRAND_NAME } from "@/data/business";
import { cars } from "@/data/cars";

// Mobil yang sudah ada dirender statis (cepat dan SEO); mobil baru dari dashboard
// dirender saat diakses dan datanya diambil dari API.
export function generateStaticParams() {
  return cars.map((car) => ({ slug: car.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const car = cars.find((c) => c.slug === slug);
  return car ? { title: { absolute: `Sewa ${car.name} di Semarang | ${BRAND_NAME}` }, description: `Sewa ${car.name} di Semarang, ${car.seats} kursi, ${car.transmission}. Pesan lewat WhatsApp.` } : {};
}

export default async function CarDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CarDetail slug={slug} />;
}
