"use client";

import { useState } from "react";
import type { Car } from "@/data/cars";
import { BookingPanel, defaultPlan } from "./booking-panel";

export function CarBooking({ car }: { car: Car }) {
  const [plan, setPlan] = useState(defaultPlan);
  return <BookingPanel car={car} plan={plan} onChange={setPlan} />;
}
