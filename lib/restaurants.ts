export type {
  CreateReservationInput,
  CrowdForecast,
  CrowdLevel,
  JoinQueueInput,
  MenuItem,
  NotificationSummary,
  QueueDashboard,
  QueueEntryStatus,
  ReservationDashboard,
  ReservationDetails,
  ReservationStatus,
  ReservationSummary,
  Restaurant,
  RestaurantOnboardingInput,
  RestaurantOnboardingResult,
  StaffBranch,
  StaffInvitationInput,
  StaffMenuItem,
  StaffMenuItemInput,
  StaffAnalytics,
  StaffOverview,
  StaffQueueEntry,
  StaffReservation,
  StaffTable,
  StaffTableStatus,
  SmartPrediction,
  TableStatus,
} from "@/lib/database/queueflow-repository";
import { queueFlowRepository } from "@/lib/database/queueflow-repository";
import { getCurrentUser } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import type { UserRole } from "@/lib/auth/types";
import { isDemoModeEnabled } from "@/lib/demo-mode";
import type {
  CreateReservationInput,
  JoinQueueInput,
  QueueEntryStatus,
  RestaurantOnboardingInput,
  ReservationStatus,
  StaffInvitationInput,
  StaffBranch,
  StaffMenuItemInput,
  StaffTableStatus,
} from "@/lib/database/queueflow-repository";

async function getRepositoryOptions() {
  return { demoMode: await isDemoModeEnabled() };
}

type StaffAccessRole = Extract<
  UserRole,
  "restaurant_owner" | "restaurant_staff" | "admin"
>;

export type StaffBranchContext = {
  branches: StaffBranch[];
  canOnboard: boolean;
  selectedBranchId: string;
  selectedBranchName: string;
  selectedIntegrationType:
    | "digital_queue"
    | "pos_turnover"
    | "manual_dashboard";
  selectedIntegrationProvider: string | null;
  selectedPartnerCategory:
    | "fully_integrated"
    | "partially_digital"
    | "traditional";
};

function isStaffAccessRole(role: UserRole): role is StaffAccessRole {
  return (
    role === "restaurant_owner" ||
    role === "restaurant_staff" ||
    role === "admin"
  );
}

export async function getStaffBranchContext(
  requestedBranchId?: string,
): Promise<StaffBranchContext> {
  const user = await getCurrentUser();
  const demoMode =
    (await isDemoModeEnabled()) && Boolean(user && isStaffAccessRole(user.role));

  if (!user) {
    redirect("/auth/login");
  }

  const branches = await queueFlowRepository.listAuthorizedStaffBranches(
    user.id,
    isStaffAccessRole(user.role) ? user.role : "restaurant_staff",
    { demoMode },
  );
  const selected =
    branches.find((branch) => branch.id === requestedBranchId) ?? branches[0];
  const canOnboard = user.role === "restaurant_owner" || user.role === "admin";

  if (!selected && !canOnboard) {
    redirect("/restaurants");
  }

  return {
    branches,
    canOnboard,
    selectedBranchId: selected?.id ?? "",
    selectedBranchName: selected?.name ?? "No branch assigned",
    selectedIntegrationType:
      selected?.integrationType ?? "manual_dashboard",
    selectedIntegrationProvider: selected?.integrationProvider ?? null,
    selectedPartnerCategory: selected?.partnerCategory ?? "traditional",
  };
}

async function getStaffRepositoryOptions(branchId?: string) {
  const context = await getStaffBranchContext(branchId);

  return {
    ...(await getRepositoryOptions()),
    branchId: context.selectedBranchId,
    useUserToken: true,
  };
}

export async function getCategories() {
  return queueFlowRepository.listCategories(await getRepositoryOptions());
}

export async function getRestaurants() {
  return queueFlowRepository.listRestaurants(await getRepositoryOptions());
}

export async function getRestaurantBySlug(slug: string) {
  return queueFlowRepository.getRestaurantBySlug(slug, await getRepositoryOptions());
}

export async function getRestaurantSlugs() {
  return queueFlowRepository.listRestaurantSlugs(await getRepositoryOptions());
}

export async function joinQueue(input: JoinQueueInput) {
  return queueFlowRepository.joinQueue(input, await getRepositoryOptions());
}

export async function getQueueDashboard(entryId: string) {
  return queueFlowRepository.getQueueDashboard(entryId);
}

export async function getCustomerQueueDashboard(entryId: string) {
  const user = await getCurrentUser();

  return user
    ? queueFlowRepository.getCustomerQueueDashboard(
        entryId,
        user.id,
        await getRepositoryOptions(),
      )
    : undefined;
}

export async function onboardRestaurant(input: RestaurantOnboardingInput) {
  return queueFlowRepository.onboardRestaurant(input);
}

export async function inviteStaff(input: StaffInvitationInput) {
  return queueFlowRepository.inviteStaff(input);
}

export async function acceptStaffInvitation(token: string) {
  return queueFlowRepository.acceptStaffInvitation(token);
}

export async function getCurrentNotifications(branchId?: string) {
  const user = await getCurrentUser();
  const demoMode = await isDemoModeEnabled();

  if (!user) {
    return [];
  }

  if (isStaffAccessRole(user.role)) {
    const context = await getStaffBranchContext(branchId);

    return queueFlowRepository.listNotifications(user.id, {
      demoMode,
      branchIds: context.branches.map((branch) => branch.id),
      useUserToken: !demoMode,
    });
  }

  return queueFlowRepository.listNotifications(user.id, {
    demoMode,
    useUserToken: !demoMode,
  });
}

export async function cancelCustomerQueueEntry(entryId: string) {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("You must be logged in to update this queue entry.");
  }

  return queueFlowRepository.cancelCustomerQueueEntry(entryId, user.id);
}

export async function updateQueueEntryStatus(
  entryId: string,
  status: Extract<QueueEntryStatus, "called" | "seated" | "cancelled" | "no_show">,
) {
  return queueFlowRepository.updateQueueEntryStatus(entryId, status);
}

export async function createReservation(input: CreateReservationInput) {
  return queueFlowRepository.createReservation(input);
}

export async function getReservationDetails(reservationId: string) {
  const user = await getCurrentUser();

  return queueFlowRepository.getReservationDetails(
    reservationId,
    { ...(await getRepositoryOptions()), userId: user?.id },
  );
}

export async function getReservationDashboard() {
  const user = await getCurrentUser();

  return queueFlowRepository.getReservationDashboard({
    ...(await getRepositoryOptions()),
    userId: user?.id,
  });
}

export async function getStaffOverview(branchId?: string) {
  return queueFlowRepository.getStaffOverview(await getStaffRepositoryOptions(branchId));
}

export async function getStaffAnalytics(branchId?: string) {
  return queueFlowRepository.getStaffAnalytics(await getStaffRepositoryOptions(branchId));
}

export async function getStaffQueue(branchId?: string) {
  return queueFlowRepository.listStaffQueue(await getStaffRepositoryOptions(branchId));
}

export async function callNextCustomer(branchId: string) {
  return queueFlowRepository.callNextCustomer(branchId);
}

export async function updateStaffQueueEntry(
  entryId: string,
  status: Extract<QueueEntryStatus, "seated" | "cancelled" | "no_show">,
  branchId: string,
) {
  return queueFlowRepository.updateStaffQueueEntry(entryId, status, branchId);
}

export async function getStaffReservations(branchId?: string) {
  return queueFlowRepository.listStaffReservations(
    await getStaffRepositoryOptions(branchId),
  );
}

export async function updateReservationStatus(
  reservationId: string,
  status: Extract<ReservationStatus, "confirmed" | "cancelled" | "completed">,
  branchId: string,
) {
  return queueFlowRepository.updateReservationStatus(reservationId, status, branchId);
}

export async function assignReservationTable(
  reservationId: string,
  tableId: string,
  branchId: string,
) {
  return queueFlowRepository.assignReservationTable(reservationId, tableId, branchId);
}

export async function getStaffTables(branchId?: string) {
  return queueFlowRepository.listStaffTables(await getStaffRepositoryOptions(branchId));
}

export async function updateTableStatus(
  tableId: string,
  status: StaffTableStatus,
  branchId: string,
) {
  return queueFlowRepository.updateTableStatus(tableId, status, branchId);
}

export async function getStaffMenuItems(branchId?: string) {
  return queueFlowRepository.listStaffMenuItems(
    await getStaffRepositoryOptions(branchId),
  );
}

export async function addMenuItem(input: StaffMenuItemInput, branchId: string) {
  return queueFlowRepository.addMenuItem(input, branchId);
}

export async function updateMenuItem(
  itemId: string,
  input: Partial<StaffMenuItemInput>,
  branchId: string,
) {
  return queueFlowRepository.updateMenuItem(itemId, input, branchId);
}

export async function setMenuItemAvailability(
  itemId: string,
  isAvailable: boolean,
  branchId: string,
) {
  return queueFlowRepository.setMenuItemAvailability(itemId, isAvailable, branchId);
}
