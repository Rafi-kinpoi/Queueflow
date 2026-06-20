"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/server";
import { onboardRestaurant } from "@/lib/restaurants";
import type { RestaurantOnboardingInput } from "@/lib/restaurants";
import {
  optionalEmail,
  optionalHttpUrl,
  optionalText,
  requireEnum,
  requireInteger,
  requireMoney,
  requireSlug,
  requireText,
  requireTime,
} from "@/lib/security/validation";

export async function onboardRestaurantAction(formData: FormData) {
  const user = await requireRole(["restaurant_owner", "admin"]);
  const tableCount = requireInteger(formData.get("tableCount"), "Table count", 1, 200);
  const tableCapacity = requireInteger(
    formData.get("tableCapacity"),
    "Table capacity",
    1,
    30,
  );
  const menuItems = [1, 2, 3].map((index) => {
    return {
      name: optionalText(formData.get(`menuName${index}`), "Menu item name", 160),
      description: optionalText(
        formData.get(`menuDescription${index}`),
        "Menu description",
        1000,
      ),
      priceCents: requireMoney(
        formData.get(`menuPrice${index}`),
        "Menu price",
        1_000_000,
      ),
    };
  });
  const staffInviteRole = requireEnum(
    formData.get("staffInviteRole"),
    "Staff role",
    ["manager", "staff"] as const,
  );
  const normalizedPartnerCategory = requireEnum(
    formData.get("partnerCategory"),
    "Partner category",
    ["fully_integrated", "partially_digital", "traditional"] as const,
  );
  const input: RestaurantOnboardingInput = {
    ownerUserId: user.id,
    organizationName: requireText(
      formData.get("organizationName"),
      "Organization name",
      160,
    ),
    branchName: requireText(formData.get("branchName"), "Branch name", 160),
    slug: requireSlug(formData.get("slug")),
    description: requireText(formData.get("description"), "Description", 2000),
    cuisine: requireText(formData.get("cuisine"), "Cuisine", 80),
    neighborhood: requireText(formData.get("neighborhood"), "Neighborhood", 120),
    address: requireText(formData.get("address"), "Address", 300),
    phone: optionalText(formData.get("phone"), "Phone", 32),
    heroImageUrl: optionalHttpUrl(formData.get("heroImageUrl"), "Hero image"),
    partnerCategory: normalizedPartnerCategory,
    integrationType:
      normalizedPartnerCategory === "fully_integrated"
        ? "digital_queue"
        : normalizedPartnerCategory === "partially_digital"
          ? "pos_turnover"
          : "manual_dashboard",
    integrationProvider: optionalText(
      formData.get("integrationProvider"),
      "Integration provider",
      160,
    ),
    integrationNotes: optionalText(
      formData.get("integrationNotes"),
      "Integration notes",
      2000,
    ),
    openingTime: requireTime(formData.get("openingTime"), "Opening time"),
    closingTime: requireTime(formData.get("closingTime"), "Closing time"),
    tableCount,
    tableCapacity,
    menuItems,
    staffInviteEmail: optionalEmail(formData.get("staffInviteEmail")),
    staffInviteRole,
  };

  const result = await onboardRestaurant(input);

  redirect(`/staff?branchId=${result.branchId}`);
}
