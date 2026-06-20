"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/server";
import {
  acceptStaffInvitation,
  addMenuItem,
  assignReservationTable,
  callNextCustomer,
  getStaffBranchContext,
  inviteStaff,
  setMenuItemAvailability,
  updateMenuItem,
  updateReservationStatus,
  updateStaffQueueEntry,
  updateTableStatus,
} from "@/lib/restaurants";
import type { StaffTableStatus } from "@/lib/restaurants";
import {
  requireEmail,
  requireEnum,
  requireMoney,
  requireText,
  requireUuid,
} from "@/lib/security/validation";

const queueStatuses = ["seated", "cancelled", "no_show"] as const;
const reservationStatuses = ["confirmed", "cancelled", "completed"] as const;
const tableStatuses = ["available", "occupied", "reserved", "cleaning"] as const;

export async function callNextCustomerAction(formData: FormData) {
  await requireStaffUser();
  const branchId = await requireSubmittedBranch(formData);
  await callNextCustomer(branchId);
  revalidatePath("/staff");
  revalidatePath("/staff/queue");
}

export async function updateQueueEntryAction(formData: FormData) {
  await requireStaffUser();
  const branchId = await requireSubmittedBranch(formData);
  await updateStaffQueueEntry(
    requireUuid(formData.get("entryId"), "Queue entry"),
    requireEnum(formData.get("status"), "Queue status", queueStatuses),
    branchId,
  );
  revalidatePath("/staff");
  revalidatePath("/staff/queue");
}

export async function updateReservationStatusAction(formData: FormData) {
  await requireStaffUser();
  const branchId = await requireSubmittedBranch(formData);
  await updateReservationStatus(
    requireUuid(formData.get("reservationId"), "Reservation"),
    requireEnum(
      formData.get("status"),
      "Reservation status",
      reservationStatuses,
    ),
    branchId,
  );
  revalidatePath("/staff");
  revalidatePath("/staff/reservations");
  revalidatePath("/reservations");
}

export async function assignReservationTableAction(formData: FormData) {
  await requireStaffUser();
  const branchId = await requireSubmittedBranch(formData);
  await assignReservationTable(
    requireUuid(formData.get("reservationId"), "Reservation"),
    requireUuid(formData.get("tableId"), "Table"),
    branchId,
  );
  revalidatePath("/staff/reservations");
  revalidatePath("/staff/tables");
}

export async function updateTableStatusAction(formData: FormData) {
  await requireStaffUser();
  const branchId = await requireSubmittedBranch(formData);
  await updateTableStatus(
    requireUuid(formData.get("tableId"), "Table"),
    requireEnum(
      formData.get("status"),
      "Table status",
      tableStatuses,
    ) as StaffTableStatus,
    branchId,
  );
  revalidatePath("/staff");
  revalidatePath("/staff/tables");
}

export async function addMenuItemAction(formData: FormData) {
  await requireStaffUser();
  const branchId = await requireSubmittedBranch(formData);
  const priceCents = requireMoney(formData.get("price"), "Price", 1_000_000);

  await addMenuItem({
    menuId: requireUuid(formData.get("menuId"), "Menu"),
    name: requireText(formData.get("name"), "Item name", 160),
    description: requireText(formData.get("description"), "Description", 1000),
    priceCents,
    isPopular: formData.get("isPopular") === "on",
  }, branchId);
  revalidatePath("/staff/menu");
  revalidatePath("/restaurants");
}

export async function editMenuItemAction(formData: FormData) {
  await requireStaffUser();
  const branchId = await requireSubmittedBranch(formData);
  const priceCents = requireMoney(formData.get("price"), "Price", 1_000_000);

  await updateMenuItem(requireUuid(formData.get("itemId"), "Menu item"), {
    name: requireText(formData.get("name"), "Item name", 160),
    description: requireText(formData.get("description"), "Description", 1000),
    priceCents,
    isPopular: formData.get("isPopular") === "on",
  }, branchId);
  revalidatePath("/staff/menu");
}

export async function setMenuItemAvailabilityAction(formData: FormData) {
  await requireStaffUser();
  const branchId = await requireSubmittedBranch(formData);
  await setMenuItemAvailability(
    requireUuid(formData.get("itemId"), "Menu item"),
    String(formData.get("isAvailable") ?? "false") === "true",
    branchId,
  );
  revalidatePath("/staff/menu");
  revalidatePath("/restaurants");
}

export async function inviteStaffAction(formData: FormData) {
  const user = await requireStaffUser();
  const branchId = await requireSubmittedBranch(formData);
  const context = await getStaffBranchContext(branchId);
  const selectedBranch = context.branches.find((branch) => branch.id === branchId);

  if (
    selectedBranch?.role !== "owner" &&
    selectedBranch?.role !== "manager" &&
    selectedBranch?.role !== "admin"
  ) {
    throw new Error("Only owners and managers can invite staff.");
  }

  const role = requireEnum(formData.get("role"), "Staff role", [
    "manager",
    "staff",
  ] as const);
  await inviteStaff({
    branchId,
    invitedBy: user.id,
    invitedEmail: requireEmail(formData.get("email")),
    role,
  });
  revalidatePath("/staff");
}

export async function acceptStaffInvitationAction(formData: FormData) {
  const user = await getCurrentUser();
  const token = requireText(formData.get("token"), "Invitation token", 256);

  if (!user) {
    redirect(`/auth/login?message=${encodeURIComponent("Log in or sign up, then reopen your staff invitation link.")}`);
  }

  try {
    await acceptStaffInvitation(token);
  } catch {
    redirect(`/staff/invite/${encodeURIComponent(token)}?error=${encodeURIComponent("This invitation is invalid, expired, or already used.")}`);
  }

  revalidatePath("/staff");
  redirect("/staff");
}

async function requireStaffUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (
    user.role !== "restaurant_owner" &&
    user.role !== "restaurant_staff" &&
    user.role !== "admin"
  ) {
    const context = await getStaffBranchContext();

    if (context.branches.length === 0) {
      redirect("/restaurants");
    }
  }

  return user;
}

async function requireSubmittedBranch(formData: FormData) {
  const branchId = requireUuid(formData.get("branchId"), "Restaurant branch");

  const context = await getStaffBranchContext(branchId);
  const isAllowed = context.branches.some((branch) => branch.id === branchId);

  if (!isAllowed) {
    throw new Error("You do not have access to this restaurant branch.");
  }

  return branchId;
}
