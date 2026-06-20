"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/server";
import { cancelCustomerQueueEntry, joinQueue } from "@/lib/restaurants";
import {
  optionalText,
  requireInteger,
  requireText,
  requireUuid,
} from "@/lib/security/validation";

export async function joinQueueAction(formData: FormData) {
  const user = await requireRole(["customer"]);
  const branchSlug = requireText(formData.get("branchSlug"), "Restaurant", 80);
  const guestName = requireText(formData.get("guestName"), "Guest name", 120);
  const guestPhone = optionalText(formData.get("guestPhone"), "Phone", 32);
  const partySize = requireInteger(formData.get("partySize"), "Party size", 1, 20);

  const dashboard = await joinQueue({
    branchSlug,
    guestName,
    guestPhone,
    partySize,
    userId: user.id,
  });

  redirect(`/queue/${dashboard.entryId}`);
}

export async function updateQueueStatusAction(formData: FormData) {
  await requireRole(["customer"]);
  const entryId = requireUuid(formData.get("entryId"), "Queue entry");
  const status = String(formData.get("status") ?? "");

  if (status === "cancelled") {
    await cancelCustomerQueueEntry(entryId);
  }

  redirect(`/queue/${entryId}`);
}
