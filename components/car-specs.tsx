import type { Car } from "@/data/cars";
import { ElectricIcon, FuelIcon, GearIcon, SeatIcon } from "./icons";

export function CarSpecs({ car, className = "" }: { car: Car; className?: string }) {
  const Energy = /listrik/i.test(car.fuel) ? ElectricIcon : FuelIcon;
  const icon = "size-[18px] text-slate-400";
  return (
    <span className={`flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-slate-600 ${className}`}>
      <span className="flex items-center gap-1.5"><SeatIcon className={icon} />{car.seats} kursi</span>
      <span className="flex items-center gap-1.5"><GearIcon className={icon} />{car.transmission}</span>
      <span className="flex items-center gap-1.5"><Energy className={icon} />{car.fuel}</span>
    </span>
  );
}
