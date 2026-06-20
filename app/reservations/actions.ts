"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/server";
import { createReservation } from "@/lib/restaurants";
import {
  optionalText,
  requireEmail,
  requireFutureReservationDateTime,
  requireInteger,
  requireText,
} from "@/lib/security/validation";

export async function createReservationAction(formData: FormData) {
  const user = await requireRole(["customer"]);
  const partySize = requireInteger(formData.get("partySize"), "Party size", 1, 20);
  const { date, time } = requireFutureReservationDateTime(
    formData.get("date"),
    formData.get("time"),
  );
  const reservation = await createReservation({
    branchSlug: requireText(formData.get("branchSlug"), "Restaurant", 80),
    guestName: requireText(formData.get("guestName"), "Guest name", 120),
    guestEmail: requireEmail(formData.get("guestEmail")),
    guestPhone: optionalText(formData.get("guestPhone"), "Phone", 32),
    date,
    time,
    partySize,
    notes: optionalText(formData.get("notes"), "Notes", 1000),
    userId: user.id,
  });

  redirect(`/reservations/${reservation.id}`);
}
