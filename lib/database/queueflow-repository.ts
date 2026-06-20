import { createHash, randomBytes } from "node:crypto";
import type { Database } from "@/types/database";
import { DemoDataService } from "@/lib/database/demo-data-service";
import { createEmailProvider } from "@/lib/notifications/email-provider";
import { getMockTravelTimeMinutes } from "@/lib/queue-timing";
import {
  callRpc,
  deleteRows,
  eq,
  insertRow,
  order,
  selectRows,
  selectSingle,
  updateRows,
} from "@/lib/supabase/rest-client";

type BranchRow = Database["public"]["Tables"]["restaurant_branch"]["Row"];
type OrganizationRow =
  Database["public"]["Tables"]["restaurant_organizations"]["Row"];
type BranchMembershipRow =
  Database["public"]["Tables"]["branch_memberships"]["Row"];
type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
type MenuRow = Database["public"]["Tables"]["menu"]["Row"];
type MenuItemRow = Database["public"]["Tables"]["menu_items"]["Row"];
type TableRow = Database["public"]["Tables"]["tables"]["Row"];
type LiveQueueRow = Database["public"]["Tables"]["live_queue"]["Row"];
type QueueEntryRow = Database["public"]["Tables"]["queue_entries"]["Row"];
type ReservationRow = Database["public"]["Tables"]["reservations"]["Row"];
type ReservationTableRow =
  Database["public"]["Tables"]["reservation_tables"]["Row"];
type OperatingHourRow = Database["public"]["Tables"]["operating_hours"]["Row"];
type StaffInvitationRow =
  Database["public"]["Tables"]["staff_invitations"]["Row"];
type NotificationRow = Database["public"]["Tables"]["notifications"]["Row"];
type AnalyticsEventRow =
  Database["public"]["Tables"]["analytics_events"]["Row"];
type AcquisitionReferralRow =
  Database["public"]["Tables"]["acquisition_referrals"]["Row"];
type CompletedVisitRow =
  Database["public"]["Tables"]["completed_visits"]["Row"];
type ActivityLogRow = Database["public"]["Tables"]["activity_logs"]["Row"];
type BranchInsert = Database["public"]["Tables"]["restaurant_branch"]["Insert"];
type BranchUpdate = Database["public"]["Tables"]["restaurant_branch"]["Update"];
type OrganizationInsert =
  Database["public"]["Tables"]["restaurant_organizations"]["Insert"];
type OrganizationUpdate =
  Database["public"]["Tables"]["restaurant_organizations"]["Update"];
type BranchMembershipInsert =
  Database["public"]["Tables"]["branch_memberships"]["Insert"];
type BranchMembershipUpdate =
  Database["public"]["Tables"]["branch_memberships"]["Update"];
type LiveQueueInsert = Database["public"]["Tables"]["live_queue"]["Insert"];
type LiveQueueUpdate = Database["public"]["Tables"]["live_queue"]["Update"];
type QueueEntryInsert = Database["public"]["Tables"]["queue_entries"]["Insert"];
type QueueEntryUpdate = Database["public"]["Tables"]["queue_entries"]["Update"];
type ReservationInsert = Database["public"]["Tables"]["reservations"]["Insert"];
type ReservationUpdate = Database["public"]["Tables"]["reservations"]["Update"];
type ReservationTableInsert =
  Database["public"]["Tables"]["reservation_tables"]["Insert"];
type ActivityLogInsert =
  Database["public"]["Tables"]["activity_logs"]["Insert"];
type NotificationInsert =
  Database["public"]["Tables"]["notifications"]["Insert"];
type AnalyticsEventInsert =
  Database["public"]["Tables"]["analytics_events"]["Insert"];
type CompletedVisitInsert =
  Database["public"]["Tables"]["completed_visits"]["Insert"];
type TableInsert = Database["public"]["Tables"]["tables"]["Insert"];
type TableUpdate = Database["public"]["Tables"]["tables"]["Update"];
type MenuInsert = Database["public"]["Tables"]["menu"]["Insert"];
type MenuUpdate = Database["public"]["Tables"]["menu"]["Update"];
type MenuItemInsert = Database["public"]["Tables"]["menu_items"]["Insert"];
type MenuItemUpdate = Database["public"]["Tables"]["menu_items"]["Update"];
type CategoryInsert = Database["public"]["Tables"]["categories"]["Insert"];
type CategoryUpdate = Database["public"]["Tables"]["categories"]["Update"];
type BranchCategoryInsert =
  Database["public"]["Tables"]["branch_categories"]["Insert"];

export type MenuItem = {
  name: string;
  description: string;
  price: string;
  image: string;
  type: string;
  popular?: boolean;
};

export type TableStatus = {
  label: string;
  count: number;
};

export type Restaurant = {
  slug: string;
  name: string;
  category: string;
  categories: string[];
  cuisine: string;
  neighborhood: string;
  description: string;
  halal: boolean;
  queueflowVerified: boolean;
  sponsored: boolean;
  customerSatisfactionScore: number;
  queueReliabilityScore: number;
  queueAccuracyScore: number;
  rating: number;
  queueLength: number;
  waitTime: string;
  seatsAvailable: number;
  seatSummary: {
    indoor: number;
    patio: number;
    bar: number;
  };
  tableStatus: TableStatus[];
  queueSummary: {
    partiesWaiting: number;
    averagePartySize: number;
    seatingPace: string;
    lastUpdated: string;
  };
  nextReservation: string;
  heroImage: string;
  menu: MenuItem[];
  smartPrediction: SmartPrediction;
};

export type CrowdLevel = "Low crowd" | "Moderate crowd" | "High crowd";

export type CrowdForecast = {
  label: string;
  waitMinutes: number;
  crowdLevel: CrowdLevel;
};

export type SmartPrediction = {
  currentWaitMinutes: number;
  predictedWaitMinutes: number;
  travelTimeMinutes: number;
  confidence: number;
  crowdLevel: CrowdLevel;
  explanation: string;
  bestTimeToVisit: string;
  forecast: CrowdForecast[];
};

export type QueueEntryStatus =
  Database["public"]["Enums"]["queue_entry_status"];

export type QueueDashboard = {
  entryId: string;
  userId: string | null;
  restaurantName: string;
  restaurantSlug: string;
  guestName: string;
  partySize: number;
  status: QueueEntryStatus;
  queuePosition: number;
  estimatedCallTime: string;
  estimatedCallTimeLabel: string;
  joinedAt: string;
  quotedWaitMinutes: number;
  partiesAhead: number;
};

export type JoinQueueInput = {
  branchSlug: string;
  guestName: string;
  guestPhone?: string;
  notes?: string;
  partySize: number;
  userId?: string;
};

export type ReservationStatus =
  Database["public"]["Enums"]["reservation_status"];

export type ReservationSummary = {
  id: string;
  restaurantName: string;
  restaurantSlug: string;
  guestName: string;
  partySize: number;
  reservationDate: string;
  reservationDateTime: string;
  reservationTime: string;
  status: ReservationStatus;
};

export type ReservationDetails = ReservationSummary & {
  guestEmail: string | null;
  guestPhone: string | null;
  notes: string | null;
  tableNumbers: string[];
  createdAt: string;
};

export type ReservationDashboard = {
  upcoming: ReservationSummary[];
  history: ReservationSummary[];
};

export type CreateReservationInput = {
  branchSlug: string;
  guestName: string;
  guestEmail?: string;
  guestPhone?: string;
  date: string;
  time: string;
  partySize: number;
  notes?: string;
  userId?: string;
};

export type StaffOverview = {
  waitingGroups: number;
  availableSeats: number;
  reservationsToday: number;
  occupancyPercentage: number;
};

export type StaffAnalytics = {
  dailyQueueCount: number;
  averageWaitMinutes: number;
  reservationCount: number;
  peakHour: string;
};

export type StaffBranch = {
  id: string;
  slug: string;
  name: string;
  role: Database["public"]["Enums"]["branch_member_role"] | "admin";
  integrationType: Database["public"]["Enums"]["restaurant_integration_type"];
  integrationProvider: string | null;
  partnerCategory: Database["public"]["Enums"]["restaurant_partner_category"];
};

export type StaffQueueEntry = {
  id: string;
  guestName: string;
  partySize: number;
  position: number;
  status: QueueEntryStatus;
  quotedWaitMinutes: number;
  estimatedCallTimeLabel: string;
};

export type StaffReservation = ReservationDetails & {
  availableTables: StaffTable[];
};

export type StaffTableStatus = Extract<
  Database["public"]["Enums"]["table_status"],
  "available" | "occupied" | "reserved" | "cleaning"
>;

export type StaffTable = {
  id: string;
  tableNumber: string;
  capacity: number;
  section: string;
  status: StaffTableStatus;
};

export type StaffMenuItem = {
  id: string;
  menuId: string;
  branchName: string;
  name: string;
  description: string;
  price: string;
  priceCents: number;
  isPopular: boolean;
  isAvailable: boolean;
};

export type StaffMenuItemInput = {
  menuId: string;
  name: string;
  description: string;
  priceCents: number;
  isPopular?: boolean;
};

export type RestaurantOnboardingInput = {
  ownerUserId: string;
  organizationName: string;
  branchName: string;
  slug?: string;
  description: string;
  cuisine: string;
  neighborhood: string;
  address: string;
  phone?: string;
  heroImageUrl?: string;
  integrationType: Database["public"]["Enums"]["restaurant_integration_type"];
  partnerCategory: Database["public"]["Enums"]["restaurant_partner_category"];
  integrationProvider?: string;
  integrationNotes?: string;
  openingTime: string;
  closingTime: string;
  tableCount: number;
  tableCapacity: number;
  menuItems: Array<{
    name: string;
    description: string;
    priceCents: number;
  }>;
  staffInviteEmail?: string;
  staffInviteRole?: Database["public"]["Enums"]["branch_member_role"];
};

export type RestaurantOnboardingResult = {
  organizationId: string;
  branchId: string;
  branchSlug: string;
};

export type StaffInvitationInput = {
  branchId: string;
  invitedEmail: string;
  role: Database["public"]["Enums"]["branch_member_role"];
  invitedBy: string;
};

export type NotificationSummary = {
  id: string;
  title: string;
  message: string;
  audience: Database["public"]["Enums"]["notification_audience"];
  type: Database["public"]["Enums"]["notification_type"];
  createdAt: string;
  read: boolean;
};

type BranchCategoryRow = Database["public"]["Tables"]["branch_categories"]["Row"];

type QueueFlowDataSet = {
  organizations: OrganizationRow[];
  branches: BranchRow[];
  branchMemberships: BranchMembershipRow[];
  categories: CategoryRow[];
  branchCategories: BranchCategoryRow[];
  menus: MenuRow[];
  menuItems: MenuItemRow[];
  tables: TableRow[];
  liveQueues: LiveQueueRow[];
  queueEntries: QueueEntryRow[];
  reservations: ReservationRow[];
  reservationTables: ReservationTableRow[];
  operatingHours: OperatingHourRow[];
  staffInvitations: StaffInvitationRow[];
  notifications: NotificationRow[];
  analyticsEvents: AnalyticsEventRow[];
  activityLogs: ActivityLogRow[];
};

type RepositoryOptions = {
  branchId?: string;
  branchIds?: string[];
  demoMode?: boolean;
  useUserToken?: boolean;
  userId?: string;
};

const now = "2026-06-11T08:00:00.000Z";

const tokyoBranchIds = [
  "11111111-1111-4111-8111-111111111111",
  "22222222-2222-4222-8222-222222222222",
  "33333333-3333-4333-8333-333333333333",
  "44444444-4444-4444-8444-444444444444",
  "55555555-5555-4555-8555-555555555555",
  "66666666-6666-4666-8666-666666666666",
  "77777777-7777-4777-8777-777777777777",
  "88888888-8888-4888-8888-888888888888",
  "99999999-9999-4999-8999-999999999999",
  "aaaaaaaa-1111-4aaa-8aaa-aaaaaaaaaaa1",
];

const tokyoCategoryIds = {
  halal: "cat-halal",
  ramen: "cat-ramen",
  sushi: "cat-sushi",
  indian: "cat-indian",
  pakistani: "cat-pakistani",
  turkish: "cat-turkish",
  middleEastern: "cat-middle-eastern",
  bangladeshi: "cat-bangladeshi",
};

const dataSet: QueueFlowDataSet = {
  organizations: [
    {
      id: "99999999-aaaa-4aaa-8aaa-999999999991",
      name: "QueueFlow Pilot Restaurant Group",
      owner_user_id: null,
      created_at: now,
      updated_at: now,
    },
  ],
  branches: createTokyoBranches(),
  branchMemberships: [],
  categories: createTokyoCategories(),
  branchCategories: createTokyoBranchCategories(),
  menus: createTokyoMenus(),
  menuItems: createTokyoMenuItems(),
  tables: createTokyoTables(),
  liveQueues: createTokyoLiveQueues(),
  queueEntries: createTokyoQueueEntries(),
  reservations: [
    createReservationRow(
      "reservation_saffron_pending",
      "11111111-1111-4111-8111-111111111111",
      "QueueFlow Guest",
      2,
      "2026-06-13T20:15:00.000Z",
      "pending",
      "Near the grill if possible.",
    ),
    createReservationRow(
      "reservation_noor_confirmed",
      "22222222-2222-4222-8222-222222222222",
      "QueueFlow Guest",
      4,
      "2026-06-14T19:45:00.000Z",
      "confirmed",
      null,
    ),
    createReservationRow(
      "reservation_tandoor_completed",
      "33333333-3333-4333-8333-333333333333",
      "QueueFlow Guest",
      3,
      "2026-06-08T20:40:00.000Z",
      "completed",
      "Birthday dinner.",
    ),
    createReservationRow(
      "reservation_saffron_cancelled",
      "11111111-1111-4111-8111-111111111111",
      "QueueFlow Guest",
      2,
      "2026-06-05T19:30:00.000Z",
      "cancelled",
      null,
    ),
  ],
  reservationTables: [
    {
      reservation_id: "reservation_saffron_pending",
      table_id: "11111111-1111-4111-8111-111111111111-available-1",
    },
    {
      reservation_id: "reservation_noor_confirmed",
      table_id: "22222222-2222-4222-8222-222222222222-available-1",
    },
    {
      reservation_id: "reservation_tandoor_completed",
      table_id: "33333333-3333-4333-8333-333333333333-available-1",
    },
    {
      reservation_id: "reservation_saffron_cancelled",
      table_id: "11111111-1111-4111-8111-111111111111-available-2",
    },
  ],
  operatingHours: [],
  staffInvitations: [],
  notifications: [],
  analyticsEvents: [],
  activityLogs: [],
};

function createTokyoBranches(): BranchRow[] {
  const branches = [
    ["sakura-halal-ramen", "Sakura Halal Ramen", "Ramen", "Shinjuku", "Halal chicken paitan ramen, spicy miso bowls, and gyoza close to Shinjuku Station.", "2-8-6 Shinjuku, Tokyo", "https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=1200&q=80", 4.8],
    ["ginza-sushi-salaam", "Ginza Sushi Salaam", "Sushi", "Ginza", "A calm halal sushi counter with seafood nigiri, chirashi bowls, and alcohol-free omakase sets.", "6-4-12 Ginza, Tokyo", "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=80", 4.7],
    ["asakusa-spice-darbar", "Asakusa Spice Darbar", "Indian", "Asakusa", "North Indian curries, tandoor breads, and family platters near Senso-ji.", "1-12-3 Asakusa, Tokyo", "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80", 4.6],
    ["ueno-lahore-kitchen", "Ueno Lahore Kitchen", "Pakistani", "Ueno", "Pakistani biryani, karahi, nihari, and late-night chai for groups.", "3-19-4 Ueno, Tokyo", "https://images.unsplash.com/photo-1631515242808-497c3fbd3972?auto=format&fit=crop&w=1200&q=80", 4.7],
    ["shibuya-kebab-house", "Shibuya Kebab House", "Turkish", "Shibuya", "Turkish doner, pide, lentil soup, and grill plates steps from Shibuya Crossing.", "1-7-9 Dogenzaka, Tokyo", "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=1200&q=80", 4.5],
    ["ikebukuro-noor-mandi", "Ikebukuro Noor Mandi", "Middle Eastern", "Ikebukuro", "Slow-cooked mandi rice, shawarma, hummus, and charcoal chicken for big parties.", "2-31-8 Ikebukuro, Tokyo", "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80", 4.8],
    ["okachimachi-dhaka-table", "Okachimachi Dhaka Table", "Bangladeshi", "Okachimachi", "Bangladeshi bhuna, kacchi biryani, dal, and homestyle fish curry.", "4-5-2 Ueno, Tokyo", "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80", 4.6],
    ["akihabara-halal-ramen-lab", "Akihabara Halal Ramen Lab", "Ramen", "Akihabara", "Compact ramen lab with halal shoyu ramen, wagyu-style bowls, and quick counter service.", "1-9-1 Sotokanda, Tokyo", "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=80", 4.5],
    ["roppongi-istanbul-grill", "Roppongi Istanbul Grill", "Turkish", "Roppongi", "Polished Turkish grill with mixed kebab, iskender, mezze, and reservation-friendly booths.", "5-10-25 Roppongi, Tokyo", "https://images.unsplash.com/photo-1534939561126-855b8675edd7?auto=format&fit=crop&w=1200&q=80", 4.7],
    ["shin-okubo-biryani-terrace", "Shin-Okubo Biryani Terrace", "Indian", "Shin-Okubo", "Halal biryani, dosa, butter chicken, and terrace seating for tourist groups.", "2-4-10 Hyakunincho, Tokyo", "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1200&q=80", 4.6],
  ] as const;

  return branches.map(([slug, name, cuisine, neighborhood, description, address, image, rating], index) => ({
    id: tokyoBranchIds[index],
    organization_id: "99999999-aaaa-4aaa-8aaa-999999999991",
    slug,
    name,
    description,
    cuisine,
    neighborhood,
    address,
    phone: `+81 3-5555-${String(1100 + index).slice(-4)}`,
    halal_certified: true,
    rating,
    hero_image_url: image,
    integration_type: "manual_dashboard",
    integration_provider: null,
    integration_notes: null,
    partner_category:
      index < 3 ? "fully_integrated" : index < 7 ? "partially_digital" : "traditional",
    customer_satisfaction_score: 88 + (index % 4) * 2,
    queue_reliability_score: 84 + (index % 5) * 3,
    queue_accuracy_score: 82 + (index % 4) * 4,
    queueflow_verified: index % 3 !== 2,
    featured_eligible: index % 3 !== 1,
    sponsored: index === 1 || index === 8,
    active: true,
    created_at: now,
    updated_at: now,
  }));
}

function createTokyoCategories(): CategoryRow[] {
  return [
    createCategoryRow(tokyoCategoryIds.ramen, "ramen", "Ramen", "Halal ramen shops with chicken, shoyu, and miso broths."),
    createCategoryRow(tokyoCategoryIds.sushi, "sushi", "Sushi", "Halal-friendly sushi counters and seafood rice bowls."),
    createCategoryRow(tokyoCategoryIds.indian, "indian", "Indian", "Curries, tandoor dishes, dosa, and biryani."),
    createCategoryRow(tokyoCategoryIds.pakistani, "pakistani", "Pakistani", "Karahi, nihari, biryani, and chai."),
    createCategoryRow(tokyoCategoryIds.turkish, "turkish", "Turkish", "Kebabs, pide, mezze, and grilled plates."),
    createCategoryRow(tokyoCategoryIds.middleEastern, "middle-eastern", "Middle Eastern", "Mandi, shawarma, hummus, and charcoal grills."),
    createCategoryRow(tokyoCategoryIds.bangladeshi, "bangladeshi", "Bangladeshi", "Bhuna, kacchi biryani, dal, and fish curries."),
    createCategoryRow(tokyoCategoryIds.halal, "halal", "Halal", "Halal-certified and halal-friendly restaurants across Tokyo."),
  ];
}

function createCategoryRow(
  id: string,
  slug: string,
  name: string,
  description: string,
): CategoryRow {
  return { id, slug, name, description, created_at: now };
}

function createTokyoBranchCategories(): BranchCategoryRow[] {
  const cuisineCategoryByBranch = [
    tokyoCategoryIds.ramen,
    tokyoCategoryIds.sushi,
    tokyoCategoryIds.indian,
    tokyoCategoryIds.pakistani,
    tokyoCategoryIds.turkish,
    tokyoCategoryIds.middleEastern,
    tokyoCategoryIds.bangladeshi,
    tokyoCategoryIds.ramen,
    tokyoCategoryIds.turkish,
    tokyoCategoryIds.indian,
  ];

  return tokyoBranchIds.flatMap((branchId, index) => [
    { branch_id: branchId, category_id: cuisineCategoryByBranch[index] },
    { branch_id: branchId, category_id: tokyoCategoryIds.halal },
  ]);
}

function createTokyoMenus(): MenuRow[] {
  return tokyoBranchIds.map((branchId, index) => ({
    id: `tokyo-menu-${index + 1}`,
    branch_id: branchId,
    name: "Full Menu",
    description: "Restaurant-specific halal menu for QueueFlow demo.",
    is_active: true,
    created_at: now,
    updated_at: now,
  }));
}

function createTokyoMenuItems(): MenuItemRow[] {
  const menus = [
    [["Chicken Paitan Ramen", "Creamy halal chicken broth, noodles, ajitama-style egg, and scallions.", 1580, true], ["Spicy Miso Ramen", "Miso tare, chili oil, minced chicken, corn, and bean sprouts.", 1680, true], ["Halal Gyoza", "Pan-seared chicken dumplings with ponzu dipping sauce.", 780, false], ["Yuzu Shio Ramen", "Clear chicken broth with yuzu, bamboo shoots, and nori.", 1480, false]],
    [["Salmon Nigiri Set", "Eight pieces of salmon nigiri with miso soup and pickles.", 2200, true], ["Halal Chirashi Bowl", "Assorted seafood over sushi rice with tamago and cucumber.", 2400, true], ["Tuna Avocado Roll", "Lean tuna, avocado, sesame, and house soy glaze.", 1380, false], ["Sea Bream Sashimi", "Fresh madai slices with wasabi and citrus soy.", 1800, false]],
    [["Butter Chicken Curry", "Tomato cream curry with halal chicken and fenugreek.", 1480, true], ["Tandoori Chicken Set", "Smoky tandoori chicken with naan, rice, and salad.", 1780, true], ["Palak Paneer", "Spinach curry with paneer, ginger, and garam masala.", 1320, false], ["Garlic Naan", "Fresh tandoor naan brushed with garlic butter.", 420, false]],
    [["Chicken Biryani", "Aromatic basmati rice layered with halal chicken and fried onions.", 1680, true], ["Lahori Karahi", "Tomato ginger chicken karahi served with naan.", 1980, true], ["Beef Nihari", "Slow-braised beef stew with ginger, lemon, and herbs.", 1880, false], ["Masala Chai", "Milk tea simmered with cardamom and spices.", 480, false]],
    [["Doner Kebab Plate", "Chicken doner, rice, salad, pita, and yogurt sauce.", 1480, true], ["Lamb Adana Kebab", "Charcoal minced lamb skewer with bulgur and ezme.", 2180, true], ["Cheese Pide", "Turkish flatbread with cheese, herbs, and tomato.", 1280, false], ["Lentil Soup", "Red lentil soup with mint, lemon, and warm bread.", 680, false]],
    [["Chicken Mandi", "Spiced rice with slow-roasted halal chicken and tomato salsa.", 1980, true], ["Beef Shawarma Wrap", "Thin-sliced beef, garlic sauce, pickles, and saj bread.", 1180, true], ["Hummus Plate", "Creamy hummus with olive oil, paprika, and pita.", 880, false], ["Mixed Grill", "Chicken, kofta, and lamb skewers with rice and salad.", 2680, false]],
    [["Kacchi Biryani", "Dhaka-style mutton biryani with potato and fragrant rice.", 1980, true], ["Beef Bhuna", "Slow-cooked beef curry with onions, ginger, and green chili.", 1680, true], ["Dal Tadka", "Yellow lentils tempered with cumin and garlic.", 980, false], ["Rasgulla", "Soft milk dumplings in light cardamom syrup.", 520, false]],
    [["Halal Shoyu Ramen", "Clear soy chicken broth with springy noodles and bamboo shoots.", 1380, true], ["Wagyu-Style Beef Bowl", "Halal beef slices over rice with sweet soy onion sauce.", 1780, true], ["Chicken Karaage", "Crisp halal chicken bites with lemon and mayo dip.", 880, false], ["Matcha Pudding", "Creamy matcha pudding with brown sugar syrup.", 580, false]],
    [["Mixed Kebab Platter", "Adana, chicken shish, lamb, rice, grilled tomato, and salad.", 2980, true], ["Iskender Kebab", "Doner over pita with tomato sauce and yogurt.", 2080, true], ["Mezze Trio", "Hummus, ezme, eggplant salad, and warm bread.", 1280, false], ["Baklava", "Layered pastry with pistachio and syrup.", 620, false]],
    [["Hyderabadi Biryani", "Long-grain rice with halal chicken, saffron, mint, and raita.", 1720, true], ["Masala Dosa", "Crisp dosa filled with spiced potato and chutneys.", 1280, true], ["Butter Chicken", "Rich tomato curry with tender halal chicken.", 1500, false], ["Mango Lassi", "Yogurt drink blended with mango and cardamom.", 580, false]],
  ] as const;
  const supplementalMenus = [
    [["Chicken Karaage", "Crispy soy-marinated chicken with lemon and sesame.", 820, false], ["Matcha Mochi", "Soft rice cakes with matcha cream filling.", 560, false]],
    [["Miso Soup", "Light seafood miso broth with tofu and wakame.", 420, false], ["Yuzu Soda", "Sparkling yuzu citrus drink served cold.", 520, false]],
    [["Vegetable Samosa", "Crisp pastry filled with potato, peas, and spices.", 620, false], ["Mango Kulfi", "Dense mango ice cream with pistachio.", 580, false]],
    [["Seekh Kebab", "Char-grilled minced beef skewer with mint chutney.", 980, false], ["Kheer", "Cardamom rice pudding with almonds.", 560, false]],
    [["Ezme Salad", "Spicy tomato, pepper, parsley, and pomegranate salad.", 720, false], ["Ayran", "Cold salted yogurt drink.", 420, false]],
    [["Fattoush Salad", "Crisp vegetables, toasted pita, sumac, and lemon.", 820, false], ["Pistachio Baklava", "Layered pastry with pistachio and orange blossom syrup.", 680, false]],
    [["Chicken Samosa", "Crisp pastry with spiced halal chicken filling.", 680, false], ["Borhani", "Savory yogurt drink with mint and roasted spices.", 460, false]],
    [["Edamame Gyoza", "Pan-seared vegetable dumplings with soy dipping sauce.", 720, false], ["Hojicha Pudding", "Roasted tea custard with brown sugar syrup.", 540, false]],
    [["Mercimek Soup", "Turkish red lentil soup with lemon and mint.", 680, false], ["Turkish Tea", "Strong black tea served in a traditional glass.", 380, false]],
    [["Onion Bhaji", "Crisp onion fritters with mint and tamarind chutneys.", 620, false], ["Masala Chai", "Milk tea simmered with cardamom, ginger, and spices.", 480, false]],
  ] as const;

  return menus.flatMap((items, menuIndex) =>
    [...items, ...supplementalMenus[menuIndex]].map(([name, description, price, popular], itemIndex) =>
      createMenuItem(`tokyo-menu-${menuIndex + 1}`, name, description, price, popular, itemIndex + 1),
    ),
  );
}

function createTokyoTables(): TableRow[] {
  const configs = [
    { indoor: 4, patio: 0, bar: 2, reserved: 5, finishing: 3, seating: 2 },
    { indoor: 5, patio: 0, bar: 3, reserved: 4, finishing: 2, seating: 1 },
    { indoor: 6, patio: 1, bar: 0, reserved: 5, finishing: 4, seating: 2 },
    { indoor: 3, patio: 0, bar: 1, reserved: 6, finishing: 5, seating: 2 },
    { indoor: 4, patio: 2, bar: 1, reserved: 4, finishing: 3, seating: 2 },
    { indoor: 7, patio: 1, bar: 0, reserved: 6, finishing: 4, seating: 3 },
    { indoor: 4, patio: 0, bar: 0, reserved: 5, finishing: 3, seating: 1 },
    { indoor: 2, patio: 0, bar: 3, reserved: 4, finishing: 4, seating: 2 },
    { indoor: 5, patio: 2, bar: 1, reserved: 5, finishing: 3, seating: 2 },
    { indoor: 6, patio: 2, bar: 0, reserved: 6, finishing: 4, seating: 2 },
  ];

  return tokyoBranchIds.flatMap((branchId, index) =>
    createTables(branchId, `tokyo-layout-${index + 1}`, configs[index]),
  );
}

function createTokyoLiveQueues(): LiveQueueRow[] {
  const waits = [18, 9, 24, 31, 14, 27, 16, 35, 22, 12];
  const lengths = [8, 4, 13, 17, 7, 15, 6, 20, 10, 5];
  const paces = ["5 seats every 12 min", "4 seats every 10 min", "4 tables every 15 min", "3 tables every 14 min", "6 seats every 12 min", "4 tables every 16 min", "3 tables every 12 min", "5 seats every 18 min", "4 tables every 13 min", "5 seats every 10 min"];

  return tokyoBranchIds.map((branchId, index) =>
    createLiveQueue(
      `tokyo-live-queue-${index + 1}`,
      branchId,
      waits[index],
      paces[index],
      2 + (index % 3),
      lengths[index],
      new Date(Date.now() - (index + 1) * 60000).toISOString(),
    ),
  );
}

function createTokyoQueueEntries(): QueueEntryRow[] {
  const waits = [18, 9, 24, 31, 14, 27, 16, 35, 22, 12];
  const lengths = [8, 4, 13, 17, 7, 15, 6, 20, 10, 5];

  return tokyoBranchIds.flatMap((branchId, index) =>
    createQueueEntries(`tokyo-live-queue-${index + 1}`, branchId, lengths[index], waits[index]),
  );
}

async function getRepositoryDataSet(
  options: RepositoryOptions = {},
): Promise<QueueFlowDataSet> {
  if (options.demoMode) {
    return filterDataSetByBranchIds(demoDataService.getDataSet(), getOptionBranchIds(options));
  }

  if (!isSupabaseConfigured() && !options.useUserToken) {
    return filterDataSetByBranchIds(
      createStaticDataSet(),
      getOptionBranchIds(options),
    );
  }

  return loadQueueFlowDataSetFromSupabase(options);
}

async function loadQueueFlowDataSetFromSupabase(
  options: RepositoryOptions = {},
): Promise<QueueFlowDataSet> {
  const [
    organizations,
    branches,
    branchMemberships,
    categories,
    branchCategories,
    menus,
    menuItems,
    tables,
    liveQueues,
    queueEntries,
    reservations,
    reservationTables,
    operatingHours,
    staffInvitations,
    notifications,
    analyticsEvents,
    activityLogs,
  ] = await Promise.all([
    selectRows<OrganizationRow>("restaurant_organizations", order("name"), {
      useUserToken: options.useUserToken,
    }),
    selectRows<BranchRow>(
      options.useUserToken ? "restaurant_branch" : "public_restaurant_branches",
      order("name"),
      { useUserToken: options.useUserToken },
    ),
    selectRows<BranchMembershipRow>("branch_memberships", order("created_at"), {
      useUserToken: options.useUserToken,
    }),
    selectRows<CategoryRow>("categories", order("name"), {
      useUserToken: options.useUserToken,
    }),
    selectRows<BranchCategoryRow>("branch_categories", "", {
      useUserToken: options.useUserToken,
    }),
    selectRows<MenuRow>("menu", order("name"), {
      useUserToken: options.useUserToken,
    }),
    selectRows<MenuItemRow>("menu_items", order("display_order"), {
      useUserToken: options.useUserToken,
    }),
    selectRows<TableRow>(
      options.useUserToken ? "tables" : "public_table_availability",
      order("table_number"),
      { useUserToken: options.useUserToken },
    ),
    selectRows<LiveQueueRow>("live_queue", "", {
      useUserToken: options.useUserToken,
    }),
    selectRows<QueueEntryRow>("queue_entries", `${order("position")}`, {
      useUserToken: options.useUserToken,
    }),
    selectRows<ReservationRow>("reservations", order("reservation_time"), {
      useUserToken: options.useUserToken,
    }),
    selectRows<ReservationTableRow>("reservation_tables", "", {
      useUserToken: options.useUserToken,
    }),
    selectRows<OperatingHourRow>("operating_hours", order("day_of_week"), {
      useUserToken: options.useUserToken,
    }),
    selectRows<StaffInvitationRow>("staff_invitations", order("created_at"), {
      useUserToken: options.useUserToken,
    }),
    selectRows<NotificationRow>("notifications", order("created_at", false), {
      useUserToken: options.useUserToken,
    }),
    selectRows<AnalyticsEventRow>("analytics_events", order("occurred_at", false), {
      useUserToken: options.useUserToken,
    }),
    selectRows<ActivityLogRow>("activity_logs", order("created_at", false), {
      useUserToken: options.useUserToken,
    }),
  ]);

  if (shouldUsePublicSeedFallback(options, branches)) {
    return filterDataSetByBranchIds(createStaticDataSet(), getOptionBranchIds(options));
  }

  return filterDataSetByBranchIds({
    organizations,
    branches,
    branchMemberships,
    categories,
    branchCategories,
    menus,
    menuItems,
    tables,
    liveQueues,
    queueEntries,
    reservations,
    reservationTables,
    operatingHours,
    staffInvitations,
    notifications,
    analyticsEvents,
    activityLogs,
  }, getOptionBranchIds(options));
}

function shouldUsePublicSeedFallback(
  options: RepositoryOptions,
  branches: BranchRow[],
) {
  return (
    branches.length === 0 &&
    !options.useUserToken &&
    options.branchId === undefined &&
    options.branchIds === undefined
  );
}

const demoDataService = new DemoDataService(createDemoDataSet);

function createStaticDataSet(): QueueFlowDataSet {
  return {
    organizations: dataSet.organizations.map((row) => ({ ...row })),
    branches: dataSet.branches.map((row) => ({ ...row })),
    branchMemberships: dataSet.branchMemberships.map((row) => ({ ...row })),
    categories: dataSet.categories.map((row) => ({ ...row })),
    branchCategories: dataSet.branchCategories.map((row) => ({ ...row })),
    menus: dataSet.menus.map((row) => ({ ...row })),
    menuItems: dataSet.menuItems.map((row) => ({ ...row })),
    tables: dataSet.tables.map((row) => ({ ...row })),
    liveQueues: dataSet.liveQueues.map((row) => ({ ...row })),
    queueEntries: dataSet.queueEntries.map((row) => ({ ...row })),
    reservations: dataSet.reservations.map((row) => ({ ...row })),
    reservationTables: dataSet.reservationTables.map((row) => ({ ...row })),
    operatingHours: dataSet.operatingHours.map((row) => ({ ...row })),
    staffInvitations: dataSet.staffInvitations.map((row) => ({ ...row })),
    notifications: dataSet.notifications.map((row) => ({ ...row })),
    analyticsEvents: dataSet.analyticsEvents.map((row) => ({ ...row })),
    activityLogs: dataSet.activityLogs.map((row) => ({ ...row })),
  };
}

function createDemoDataSet(): QueueFlowDataSet {
  const demo: QueueFlowDataSet = {
    organizations: dataSet.organizations.map((row) => ({ ...row })),
    branches: dataSet.branches.map((row) => ({ ...row })),
    branchMemberships: dataSet.branchMemberships.map((row) => ({ ...row })),
    categories: dataSet.categories.map((row) => ({ ...row })),
    branchCategories: dataSet.branchCategories.map((row) => ({ ...row })),
    menus: dataSet.menus.map((row) => ({ ...row })),
    menuItems: dataSet.menuItems.map((row) => ({ ...row })),
    tables: dataSet.tables.map((row) => ({ ...row })),
    liveQueues: dataSet.liveQueues.map((row) => ({ ...row })),
    queueEntries: dataSet.queueEntries.map((row) => ({ ...row })),
    reservations: dataSet.reservations.map((row) => ({ ...row })),
    reservationTables: dataSet.reservationTables.map((row) => ({ ...row })),
    operatingHours: dataSet.operatingHours.map((row) => ({ ...row })),
    staffInvitations: dataSet.staffInvitations.map((row) => ({ ...row })),
    notifications: dataSet.notifications.map((row) => ({ ...row })),
    analyticsEvents: dataSet.analyticsEvents.map((row) => ({ ...row })),
    activityLogs: dataSet.activityLogs.map((row) => ({ ...row })),
  };
  const tick = Math.floor(Date.now() / 180000);
  const demoNow = new Date();

  demo.branches.forEach((branch, branchIndex) => {
    const queue = demo.liveQueues.find((candidate) => candidate.branch_id === branch.id);
    if (!queue) {
      return;
    }

    const movement = ((tick + branchIndex * 2) % 7) - 2;
    const extraCustomers = Math.max(0, movement + branchIndex + 1);
    const seatedCustomers = Math.max(0, -movement);
    const baseWait = dataSet.liveQueues.find(
      (candidate) => candidate.branch_id === branch.id,
    )?.quoted_wait_minutes ?? queue.quoted_wait_minutes;

    queue.quoted_wait_minutes = Math.max(6, baseWait + movement * 3);
    queue.average_party_size = Math.min(5, Math.max(2, queue.average_party_size + (tick % 2)));
    queue.last_updated_at = new Date(
      demoNow.getTime() - ((tick + branchIndex) % 4) * 60000,
    ).toISOString();
    demo.queueEntries = seatDemoQueueEntries(
      demo.queueEntries,
      branch.id,
      seatedCustomers,
    );
    demo.queueEntries.push(
      ...createDemoQueueEntries({
        liveQueueId: queue.id,
        branchId: branch.id,
        count: extraCustomers,
        quotedWaitMinutes: queue.quoted_wait_minutes,
        startPosition: getNextQueuePosition(demo.queueEntries, branch.id),
        tick,
      }),
    );
    queue.current_queue_length = demo.queueEntries.filter(
      (entry) => entry.branch_id === branch.id && entry.status === "waiting",
    ).length;
    rotateDemoTables(demo.tables, branch.id, tick + branchIndex);
  });

  const demoReservations = createDemoReservations(demo.branches, tick, demoNow);
  demo.reservations.push(...demoReservations);
  demo.reservationTables.push(
    ...demoReservations.flatMap((reservation) => {
      const table = demo.tables.find(
        (candidate) =>
          candidate.branch_id === reservation.branch_id &&
          candidate.status !== "offline",
      );

      return table
        ? [{ reservation_id: reservation.id, table_id: table.id }]
        : [];
    }),
  );
  demo.notifications.push(...createDemoNotifications(demo.branches, demoNow));
  demo.analyticsEvents.push(...createDemoAnalyticsEvents(demo, demoNow));

  return demo;
}

function getOptionBranchIds(options: RepositoryOptions) {
  if (options.branchId !== undefined) {
    return options.branchId ? [options.branchId] : [];
  }

  return options.branchIds;
}

function filterDataSetByBranchIds(
  source: QueueFlowDataSet,
  branchIds?: string[],
): QueueFlowDataSet {
  if (branchIds === undefined) {
    return source;
  }

  const allowed = new Set(branchIds);
  const branches = source.branches.filter((branch) => allowed.has(branch.id));
  const menus = source.menus.filter((menu) => allowed.has(menu.branch_id));
  const menuIds = new Set(menus.map((menu) => menu.id));
  const tableIds = new Set(
    source.tables
      .filter((table) => allowed.has(table.branch_id))
      .map((table) => table.id),
  );
  const reservationIds = new Set(
    source.reservations
      .filter((reservation) => allowed.has(reservation.branch_id))
      .map((reservation) => reservation.id),
  );

  return {
    organizations: source.organizations.filter((organization) =>
      branches.some((branch) => branch.organization_id === organization.id),
    ),
    branches,
    branchMemberships: source.branchMemberships.filter((membership) =>
      allowed.has(membership.branch_id),
    ),
    categories: source.categories,
    branchCategories: source.branchCategories.filter((category) =>
      allowed.has(category.branch_id),
    ),
    menus,
    menuItems: source.menuItems.filter((item) => menuIds.has(item.menu_id)),
    tables: source.tables.filter((table) => allowed.has(table.branch_id)),
    liveQueues: source.liveQueues.filter((queue) => allowed.has(queue.branch_id)),
    queueEntries: source.queueEntries.filter((entry) =>
      allowed.has(entry.branch_id),
    ),
    reservations: source.reservations.filter((reservation) =>
      allowed.has(reservation.branch_id),
    ),
    reservationTables: source.reservationTables.filter(
      (bridge) =>
        reservationIds.has(bridge.reservation_id) && tableIds.has(bridge.table_id),
    ),
    operatingHours: source.operatingHours.filter((hours) =>
      allowed.has(hours.branch_id),
    ),
    staffInvitations: source.staffInvitations.filter((invitation) =>
      allowed.has(invitation.branch_id),
    ),
    notifications: source.notifications.filter(
      (notification) =>
        !notification.branch_id || allowed.has(notification.branch_id),
    ),
    analyticsEvents: source.analyticsEvents.filter((event) =>
      allowed.has(event.branch_id),
    ),
    activityLogs: source.activityLogs.filter(
      (log) => !log.branch_id || allowed.has(log.branch_id),
    ),
  };
}

function seatDemoQueueEntries(
  entries: QueueEntryRow[],
  branchId: string,
  seatedCustomers: number,
) {
  let remaining = seatedCustomers;

  return entries.map((entry) => {
    if (entry.branch_id !== branchId || entry.status !== "waiting" || remaining <= 0) {
      return entry;
    }

    remaining -= 1;

    return {
      ...entry,
      status: "seated" as const,
      seated_at: new Date().toISOString(),
    };
  });
}

function createDemoQueueEntries({
  liveQueueId,
  branchId,
  count,
  quotedWaitMinutes,
  startPosition,
  tick,
}: {
  liveQueueId: string;
  branchId: string;
  count: number;
  quotedWaitMinutes: number;
  startPosition: number;
  tick: number;
}) {
  const names = ["Amina", "Yusuf", "Layla", "Omar", "Nadia", "Samir", "Mariam"];

  return Array.from({ length: count }, (_, index): QueueEntryRow => {
    const position = startPosition + index;

    return {
      id: `demo_queue_${branchId}_${tick}_${index}`,
      live_queue_id: liveQueueId,
      branch_id: branchId,
      user_id: null,
      guest_name: `${names[(tick + index) % names.length]} ${String.fromCharCode(65 + index)}`,
      guest_phone: null,
      notes: null,
      party_size: ((tick + index) % 4) + 2,
      position,
      status: "waiting",
      quoted_wait_minutes: quotedWaitMinutes,
      estimated_call_time: calculateEstimatedCallTime(
        quotedWaitMinutes,
        position,
      ).toISOString(),
      joined_at: new Date(Date.now() - (index + 1) * 90000).toISOString(),
      called_at: null,
      seated_at: null,
      cancelled_at: null,
      no_show_at: null,
    };
  });
}

function getNextQueuePosition(entries: QueueEntryRow[], branchId: string) {
  const activeEntries = entries.filter(
    (entry) =>
      entry.branch_id === branchId &&
      (entry.status === "waiting" || entry.status === "called"),
  );

  return activeEntries.reduce((max, entry) => Math.max(max, entry.position), 0) + 1;
}

function rotateDemoTables(tables: TableRow[], branchId: string, tick: number) {
  const branchTables = tables.filter((table) => table.branch_id === branchId);
  const statuses: TableRow["status"][] = [
    "available",
    "occupied",
    "reserved",
    "cleaning",
    "finishing_soon",
    "seating_now",
  ];

  branchTables.forEach((table, index) => {
    if (index % 5 === 0) {
      table.status = statuses[(tick + index) % statuses.length];
      table.updated_at = new Date().toISOString();
    }
  });
}

function createDemoReservations(
  branches: BranchRow[],
  tick: number,
  demoNow: Date,
): ReservationRow[] {
  const names = ["Hana Patel", "Bilal Khan", "Sara Ahmed", "Musa Ali"];

  return branches.slice(0, 3).map((branch, index) => {
    const reservationTime = new Date(demoNow);
    reservationTime.setMinutes(15 + index * 20, 0, 0);
    reservationTime.setHours(18 + ((tick + index) % 4));

    return createReservationRow(
      `demo_reservation_${branch.id}_${tick}_${index}`,
      branch.id,
      names[(tick + index) % names.length],
      2 + ((tick + index) % 5),
      reservationTime.toISOString(),
      "pending",
      index === 0 ? "Window seat if one opens up." : null,
    );
  });
}

function createDemoNotifications(
  branches: BranchRow[],
  demoNow: Date,
): NotificationRow[] {
  return branches.slice(0, 2).map((branch, index) => ({
    id: `demo_notification_${branch.id}_${index}`,
    user_id: null,
    branch_id: branch.id,
    audience: "staff",
    type: index === 0 ? "queue_joined" : "reservation_created",
    title: index === 0 ? "New queue activity" : "New reservation request",
    message:
      index === 0
        ? `${branch.name} has fresh queue movement in Demo Mode.`
        : `${branch.name} received a realistic demo booking.`,
    read_at: null,
    created_at: new Date(demoNow.getTime() - (index + 1) * 8 * 60000).toISOString(),
  }));
}

function createDemoAnalyticsEvents(
  source: QueueFlowDataSet,
  demoNow: Date,
): AnalyticsEventRow[] {
  return source.branches.flatMap((branch, branchIndex) => {
    const queue = source.liveQueues.find((candidate) => candidate.branch_id === branch.id);
    const reservationCount = source.reservations.filter(
      (reservation) => reservation.branch_id === branch.id,
    ).length;

    return Array.from({ length: 4 }, (_, index): AnalyticsEventRow => {
      const occurredAt = new Date(
        demoNow.getTime() - (branchIndex * 4 + index + 1) * 35 * 60000,
      );

      return {
        id: `demo_analytics_${branch.id}_${index}`,
        branch_id: branch.id,
        event_type: index % 2 === 0 ? "queue_joined" : "reservation_created",
        occurred_at: occurredAt.toISOString(),
        day_of_week: occurredAt.getDay(),
        time_of_day: `${String(occurredAt.getHours()).padStart(2, "0")}:${String(
          occurredAt.getMinutes(),
        ).padStart(2, "0")}:00`,
        party_size: 2 + ((branchIndex + index) % 4),
        queue_length: queue?.current_queue_length ?? 0,
        wait_time_estimated: queue?.quoted_wait_minutes ?? null,
        wait_time_actual: index % 2 === 0 ? (queue?.quoted_wait_minutes ?? 0) - 4 : null,
        table_id: null,
        table_turnover_time: null,
        reservation_count: index % 2 === 1 ? reservationCount : null,
        metadata: { demo: true },
        created_at: occurredAt.toISOString(),
      };
    });
  });
}

export class QueueFlowRepository {
  async listAuthorizedStaffBranches(
    userId: string,
    appRole: "restaurant_owner" | "restaurant_staff" | "admin",
    options: RepositoryOptions = {},
  ): Promise<StaffBranch[]> {
    const source = options.demoMode
      ? demoDataService.getDataSet()
      : await loadQueueFlowDataSetFromSupabase({
          useUserToken: appRole !== "admin",
        });

    if (options.demoMode || appRole === "admin") {
      return source.branches
        .filter((branch) => branch.active)
        .map((branch) => ({
          id: branch.id,
          slug: branch.slug,
          name: branch.name,
          role: appRole === "admin" ? "admin" : "owner",
          integrationType: branch.integration_type,
          integrationProvider: branch.integration_provider,
          partnerCategory: branch.partner_category,
        }));
    }

    const memberships = source.branchMemberships.filter(
      (membership) => membership.user_id === userId,
    );
    const membershipByBranch = new Map(
      memberships.map((membership) => [membership.branch_id, membership]),
    );

    return source.branches
      .filter((branch) => branch.active && membershipByBranch.has(branch.id))
      .map((branch) => ({
        id: branch.id,
        slug: branch.slug,
        name: branch.name,
        role: membershipByBranch.get(branch.id)?.role ?? "staff",
        integrationType: branch.integration_type,
        integrationProvider: branch.integration_provider,
        partnerCategory: branch.partner_category,
      }));
  }

  async listRestaurants(options: RepositoryOptions = {}): Promise<Restaurant[]> {
    const source = await getRepositoryDataSet(options);

    return source.branches
      .filter((branch) => branch.active)
      .sort(
        (first, second) =>
          getRestaurantRankingScore(second) - getRestaurantRankingScore(first),
      )
      .map((branch) => mapBranchToRestaurant(branch, source));
  }

  async getRestaurantBySlug(
    slug: string,
    options: RepositoryOptions = {},
  ): Promise<Restaurant | undefined> {
    const source = await getRepositoryDataSet(options);
    const branch = source.branches.find(
      (candidate) => candidate.slug === slug && candidate.active,
    );

    return branch ? mapBranchToRestaurant(branch, source) : undefined;
  }

  async listCategories(options: RepositoryOptions = {}): Promise<string[]> {
    if (options.demoMode || !isSupabaseConfigured()) {
      return demoDataService
        .getDataSet()
        .categories.filter((category) => category.name !== "Halal")
        .map((category) => category.name);
    }

    const categories = await selectRows<CategoryRow>("categories", order("name"));

    return (categories.length > 0 ? categories : dataSet.categories)
      .filter((category) => category.name !== "Halal")
      .map((category) => category.name);
  }

  async listRestaurantSlugs(options: RepositoryOptions = {}): Promise<string[]> {
    if (options.demoMode || !isSupabaseConfigured()) {
      return demoDataService
        .getDataSet()
        .branches.filter((branch) => branch.active)
        .map((branch) => branch.slug);
    }

    const branches = await selectRows<BranchRow>(
      "public_restaurant_branches",
      `${eq("active", true)}&${order("slug")}`,
    );

    return branches
      .filter((branch) => branch.active)
      .map((branch) => branch.slug);
  }

  private async joinDemoQueue(input: JoinQueueInput): Promise<QueueDashboard> {
    const source = demoDataService.getDataSet();
    const branch = source.branches.find(
      (candidate) => candidate.slug === input.branchSlug && candidate.active,
    );

    if (!branch) {
      throw new Error("Restaurant branch not found.");
    }

    const liveQueue = source.liveQueues.find(
      (queue) => queue.branch_id === branch.id && queue.status === "open",
    );

    if (!liveQueue) {
      throw new Error("This restaurant is not accepting queue entries right now.");
    }

    const position = getNextQueuePosition(source.queueEntries, branch.id);
    const entry = buildDemoJoinedQueueEntry({
      branchId: branch.id,
      guestName: input.guestName,
      guestPhone: input.guestPhone,
      liveQueue,
      notes: input.notes,
      partySize: input.partySize,
      position,
      userId: input.userId ?? null,
    });

    source.queueEntries.push(entry);
    liveQueue.current_queue_length += 1;

    return mapQueueEntryToDashboard(entry, source);
  }

  private async getDemoQueueDashboard(
    entryId: string,
    userId: string,
  ): Promise<QueueDashboard | undefined> {
    const source = demoDataService.getDataSet();
    const branchId = entryId.slice("demo_join_".length, "demo_join_".length + 36);
    const branch = source.branches.find((candidate) => candidate.id === branchId);
    const liveQueue = source.liveQueues.find((queue) => queue.branch_id === branchId);

    if (!branch || !liveQueue) {
      return undefined;
    }

    const position = getNextQueuePosition(source.queueEntries, branch.id);
    const entry = buildDemoJoinedQueueEntry({
      branchId: branch.id,
      guestName: "QueueFlow Guest",
      guestPhone: undefined,
      liveQueue,
      notes: null,
      partySize: 2,
      position,
      userId,
    });

    return mapQueueEntryToDashboard(entry, source);
  }

  async joinQueue(
    input: JoinQueueInput,
    options: RepositoryOptions = {},
  ): Promise<QueueDashboard> {
    if (options.demoMode) {
      return this.joinDemoQueue(input);
    }

    const branch = await findActiveBranchBySlug(input.branchSlug);
    const entry = await callRpc<QueueEntryRow>(
      "join_queue_atomic",
      {
        p_branch_id: branch.id,
        p_user_id: input.userId ?? null,
        p_guest_name: input.guestName,
        p_guest_phone: input.guestPhone ?? null,
        p_party_size: input.partySize,
        p_notes: input.notes ?? null,
      },
      { useUserToken: true },
    );

    return mapQueueEntryToDashboard(
      entry,
      await loadQueueFlowDataSetFromSupabase({ useUserToken: true }),
    );
  }

  async getQueueDashboard(entryId: string): Promise<QueueDashboard | undefined> {
    const entry = await selectSingle<QueueEntryRow>(
      "queue_entries",
      eq("id", entryId),
      { useUserToken: true },
    );

    return entry
      ? mapQueueEntryToDashboard(entry, await loadQueueFlowDataSetFromSupabase())
      : undefined;
  }

  async getCustomerQueueDashboard(
    entryId: string,
    userId: string,
    options: RepositoryOptions = {},
  ): Promise<QueueDashboard | undefined> {
    if (options.demoMode && entryId.startsWith("demo_join_")) {
      return this.getDemoQueueDashboard(entryId, userId);
    }

    const entry = await selectSingle<QueueEntryRow>(
      "queue_entries",
      `${eq("id", entryId)}&${eq("user_id", userId)}`,
      { useUserToken: true },
    );

    return entry
      ? mapQueueEntryToDashboard(entry, await loadQueueFlowDataSetFromSupabase())
      : undefined;
  }

  async cancelCustomerQueueEntry(
    entryId: string,
    userId: string,
  ): Promise<QueueDashboard> {
    const entry = await selectSingle<QueueEntryRow>(
      "queue_entries",
      `${eq("id", entryId)}&${eq("user_id", userId)}`,
      { useUserToken: true },
    );

    if (!entry) {
      throw new Error("Queue entry not found.");
    }

    const updated = await callRpc<QueueEntryRow>(
      "cancel_queue_entry",
      { p_entry_id: entryId },
      { useUserToken: true },
    );

    return mapQueueEntryToDashboard(
      updated,
      await loadQueueFlowDataSetFromSupabase({ useUserToken: true }),
    );
  }

  async updateQueueEntryStatus(
    entryId: string,
    status: Extract<QueueEntryStatus, "called" | "seated" | "cancelled" | "no_show">,
  ): Promise<QueueDashboard> {
    const entry = await selectSingle<QueueEntryRow>(
      "queue_entries",
      eq("id", entryId),
      { useUserToken: true },
    );

    if (!entry) {
      throw new Error("Queue entry not found.");
    }

    assertValidQueueTransition(entry.status, status);
    const timestamp = new Date().toISOString();
    const update: QueueEntryRow["status"] extends never
      ? never
      : Partial<QueueEntryRow> = { status };
    if (status === "called") {
      update.called_at = timestamp;
    }
    if (status === "seated") {
      update.seated_at = timestamp;
    }
    if (status === "cancelled") {
      update.cancelled_at = timestamp;
    }
    if (status === "no_show") {
      update.no_show_at = timestamp;
    }

    const updated = await updateRows<QueueEntryRow>(
      "queue_entries",
      eq("id", entryId),
      update,
      { useUserToken: true },
    );
    await logQueueStatusChange(updated[0], status);
    if (status === "seated") {
      await recordCompletedVisit({
        branch_id: updated[0].branch_id,
        user_id: updated[0].user_id,
        queue_entry_id: updated[0].id,
        party_size: updated[0].party_size,
      });
    }

    return mapQueueEntryToDashboard(updated[0], await loadQueueFlowDataSetFromSupabase());
  }

  async createReservation(
    input: CreateReservationInput,
  ): Promise<ReservationDetails> {
    const branch = await findActiveBranchBySlug(input.branchSlug);
    const reservationTime = combineDateAndTime(input.date, input.time);
    const reservation = await callRpc<ReservationRow>(
      "create_reservation_atomic",
      {
        p_branch_id: branch.id,
        p_guest_name: input.guestName.trim(),
        p_guest_email: input.guestEmail?.trim() || null,
        p_guest_phone: input.guestPhone?.trim() || null,
        p_party_size: input.partySize,
        p_reservation_time: reservationTime.toISOString(),
        p_special_requests: input.notes?.trim() || null,
        p_source_reference: `/restaurants/${input.branchSlug}/reserve`,
      },
      { useUserToken: true },
    );

    return mapReservationToDetails(
      reservation,
      await loadQueueFlowDataSetFromSupabase(),
    );
  }

  async getReservationDetails(
    reservationId: string,
    options: RepositoryOptions = {},
  ): Promise<ReservationDetails | undefined> {
    const source = await getRepositoryDataSet(options);
    const reservation = source.reservations.find(
      (candidate) =>
        candidate.id === reservationId &&
        (!options.userId || candidate.user_id === options.userId),
    );

    return reservation ? mapReservationToDetails(reservation, source) : undefined;
  }

  async getReservationDashboard(
    options: RepositoryOptions = {},
  ): Promise<ReservationDashboard> {
    const source = await getRepositoryDataSet(options);
    const summaries = source.reservations
      .filter(
        (reservation) => !options.userId || reservation.user_id === options.userId,
      )
      .map((reservation) => mapReservationToSummary(reservation, source))
      .sort(
        (first, second) =>
          new Date(first.reservationDateTime).getTime() -
          new Date(second.reservationDateTime).getTime(),
      );
    const currentTime = new Date("2026-06-12T00:00:00.000Z").getTime();
    const upcoming = summaries.filter(
      (reservation) =>
        new Date(reservation.reservationDateTime).getTime() >= currentTime &&
        reservation.status !== "cancelled" &&
        reservation.status !== "completed",
    );
    const history = summaries.filter(
      (reservation) =>
        new Date(reservation.reservationDateTime).getTime() < currentTime ||
        reservation.status === "cancelled" ||
        reservation.status === "completed",
    );

    return { upcoming, history };
  }

  async getStaffOverview(options: RepositoryOptions = {}): Promise<StaffOverview> {
    const source = await getRepositoryDataSet(options);
    const waitingGroups = source.queueEntries.filter(
      (entry) => entry.status === "waiting",
    ).length;
    const availableSeats = source.tables
      .filter((table) => table.status === "available")
      .reduce((total, table) => total + table.capacity, 0);
    const reservationsToday = source.reservations.filter((reservation) =>
      isSameDemoDay(reservation.reservation_time),
    ).length;
    const activeTables = source.tables.filter(
      (table) => table.status === "occupied" || table.status === "reserved",
    ).length;
    const occupancyPercentage = Math.round(
      (activeTables / Math.max(source.tables.length, 1)) * 100,
    );

    return {
      waitingGroups,
      availableSeats,
      reservationsToday,
      occupancyPercentage,
    };
  }

  async getStaffAnalytics(options: RepositoryOptions = {}): Promise<StaffAnalytics> {
    const source = await getRepositoryDataSet(options);
    const todayEvents = source.analyticsEvents.filter((event) =>
      isSameDemoDay(event.occurred_at),
    );
    const queueEvents = todayEvents.filter((event) => event.event_type === "queue_joined");
    const reservationEvents = todayEvents.filter((event) =>
      event.event_type === "reservation_created",
    );
    const waitSamples = todayEvents
      .map((event) => event.wait_time_actual ?? event.wait_time_estimated)
      .filter((value): value is number => typeof value === "number");
    const peakHour = getPeakHour(todayEvents.map((event) => event.occurred_at));

    return {
      dailyQueueCount:
        queueEvents.length ||
        source.queueEntries.filter((entry) => isSameDemoDay(entry.joined_at)).length,
      averageWaitMinutes: waitSamples.length
        ? Math.round(waitSamples.reduce((total, value) => total + value, 0) / waitSamples.length)
        : averageQueueWaitFromEntries(source.queueEntries),
      reservationCount:
        reservationEvents.length ||
        source.reservations.filter((reservation) =>
          isSameDemoDay(reservation.reservation_time),
        ).length,
      peakHour,
    };
  }

  async listStaffQueue(options: RepositoryOptions = {}): Promise<StaffQueueEntry[]> {
    const source = await getRepositoryDataSet(options);

    return source.queueEntries
      .filter(
        (entry) =>
          entry.status === "waiting" ||
          entry.status === "called" ||
          entry.status === "no_show",
      )
      .sort((first, second) => first.position - second.position)
      .map(mapQueueEntryToStaff);
  }

  async callNextCustomer(branchId: string): Promise<StaffQueueEntry | undefined> {
    assertBranchContext(branchId);
    const entries = await selectRows<QueueEntryRow>(
      "queue_entries",
      `${eq("branch_id", branchId)}&${eq("status", "waiting")}&${order("position")}`,
      { useUserToken: true },
    );
    const nextEntry = entries
      .filter((entry) => entry.status === "waiting")
      .sort((first, second) => first.position - second.position)[0];

    if (!nextEntry) {
      return undefined;
    }

    await this.updateQueueEntryStatus(nextEntry.id, "called");
    return mapQueueEntryToStaff(nextEntry);
  }

  async updateStaffQueueEntry(
    entryId: string,
    status: Extract<QueueEntryStatus, "seated" | "cancelled" | "no_show">,
    branchId: string,
  ): Promise<StaffQueueEntry> {
    assertBranchContext(branchId);
    const entry = await selectSingle<QueueEntryRow>(
      "queue_entries",
      `${eq("id", entryId)}&${eq("branch_id", branchId)}`,
      { useUserToken: true },
    );

    if (!entry) {
      throw new Error("Queue entry not found.");
    }

    if (status === "seated" && entry.status === "waiting") {
      await this.updateQueueEntryStatus(entryId, "called");
    }

    const updated = await this.updateQueueEntryStatus(entryId, status);
    return {
      id: updated.entryId,
      guestName: updated.guestName,
      partySize: updated.partySize,
      position: updated.queuePosition,
      status: updated.status,
      quotedWaitMinutes: updated.quotedWaitMinutes,
      estimatedCallTimeLabel: updated.estimatedCallTimeLabel,
    };
  }

  async listStaffReservations(
    options: RepositoryOptions = {},
  ): Promise<StaffReservation[]> {
    const source = await getRepositoryDataSet(options);

    return source.reservations
      .filter((reservation) => reservation.status === "pending")
      .sort(
        (first, second) =>
          new Date(first.reservation_time).getTime() -
          new Date(second.reservation_time).getTime(),
      )
      .map((reservation) => ({
        ...mapReservationToDetails(reservation, source),
        availableTables: getAssignableTables(reservation.branch_id, source),
      }));
  }

  async updateReservationStatus(
    reservationId: string,
    status: Extract<ReservationStatus, "confirmed" | "cancelled" | "completed">,
    branchId: string,
  ): Promise<ReservationDetails> {
    assertBranchContext(branchId);
    const updated = await updateRows<ReservationRow>(
      "reservations",
      `${eq("id", reservationId)}&${eq("branch_id", branchId)}`,
      { status, updated_at: new Date().toISOString() },
      { useUserToken: true },
    );
    if (status === "confirmed" || status === "cancelled") {
      await createReservationNotificationAndAnalytics(
        updated[0],
        status === "confirmed" ? "reservation_confirmed" : "reservation_cancelled",
      );
    }
    if (status === "completed") {
      await recordCompletedVisit({
        branch_id: updated[0].branch_id,
        user_id: updated[0].user_id,
        reservation_id: updated[0].id,
        party_size: updated[0].party_size,
      });
    }

    return mapReservationToDetails(
      updated[0],
      await loadQueueFlowDataSetFromSupabase({ branchId, useUserToken: true }),
    );
  }

  async assignReservationTable(
    reservationId: string,
    tableId: string,
    branchId: string,
  ): Promise<ReservationDetails> {
    assertBranchContext(branchId);
    const reservation = await selectSingle<ReservationRow>(
      "reservations",
      `${eq("id", reservationId)}&${eq("branch_id", branchId)}`,
      { useUserToken: true },
    );

    if (!reservation) {
      throw new Error("Reservation not found.");
    }
    const table = await selectSingle<TableRow>(
      "tables",
      `${eq("id", tableId)}&${eq("branch_id", branchId)}`,
      { useUserToken: true },
    );

    if (
      !table ||
      table.status !== "available" ||
      table.capacity < reservation.party_size
    ) {
      throw new Error("The selected table is not available for this reservation.");
    }

    await deleteRows<ReservationTableRow>(
      "reservation_tables",
      eq("reservation_id", reservationId),
      { returning: "minimal", useUserToken: true },
    );
    await insertRow<ReservationTableRow>(
      "reservation_tables",
      { reservation_id: reservationId, table_id: tableId },
      { returning: "minimal", useUserToken: true },
    );
    await updateRows<TableRow>(
      "tables",
      `${eq("id", tableId)}&${eq("branch_id", branchId)}`,
      { status: "reserved", updated_at: new Date().toISOString() },
      { useUserToken: true },
    );
    await updateRows<ReservationRow>(
      "reservations",
      eq("id", reservationId),
      { updated_at: new Date().toISOString() },
      { returning: "minimal", useUserToken: true },
    );

    return mapReservationToDetails(
      reservation,
      await loadQueueFlowDataSetFromSupabase({ branchId, useUserToken: true }),
    );
  }

  async listStaffTables(options: RepositoryOptions = {}): Promise<StaffTable[]> {
    const source = await getRepositoryDataSet(options);

    return source.tables.map(mapTableToStaff);
  }

  async updateTableStatus(
    tableId: string,
    status: StaffTableStatus,
    branchId: string,
  ): Promise<StaffTable> {
    assertBranchContext(branchId);
    const table = await selectSingle<TableRow>(
      "tables",
      `${eq("id", tableId)}&${eq("branch_id", branchId)}`,
      { useUserToken: true },
    );

    if (!table) {
      throw new Error("Table not found.");
    }

    const updated = await updateRows<TableRow>(
      "tables",
      `${eq("id", tableId)}&${eq("branch_id", branchId)}`,
      { status, updated_at: new Date().toISOString() },
      { useUserToken: true },
    );
    if (status === "occupied" || status === "available") {
      await createAnalyticsEvent({
        branch_id: branchId,
        event_type: status === "occupied" ? "table_occupied" : "table_freed",
        table_id: tableId,
        metadata: { previous_status: table.status, status },
      });
    }

    return mapTableToStaff(updated[0]);
  }

  async listStaffMenuItems(options: RepositoryOptions = {}): Promise<StaffMenuItem[]> {
    const source = await getRepositoryDataSet(options);

    return source.menuItems.map((item) => mapMenuItemToStaff(item, source));
  }

  async addMenuItem(input: StaffMenuItemInput, branchId: string): Promise<StaffMenuItem> {
    assertBranchContext(branchId);
    const menu = await selectSingle<MenuRow>(
      "menu",
      `${eq("id", input.menuId)}&${eq("branch_id", branchId)}`,
      { useUserToken: true },
    );

    if (!menu) {
      throw new Error("Menu not found for this branch.");
    }

    const existing = await selectRows<MenuItemRow>(
      "menu_items",
      `${eq("menu_id", input.menuId)}&${order("display_order", false)}`,
      { useUserToken: true },
    );
    const item = await insertRow<MenuItemRow>(
      "menu_items",
      {
      menu_id: input.menuId,
      name: input.name.trim() || "New menu item",
      description: input.description.trim() || "Freshly added QueueFlow item.",
      price_cents: input.priceCents,
      currency: "USD",
      item_category: "Main dishes",
      image_url: null,
      is_popular: Boolean(input.isPopular),
      is_available: true,
      display_order: (existing[0]?.display_order ?? 0) + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      },
      { useUserToken: true },
    );

    return mapMenuItemToStaff(
      item,
      await loadQueueFlowDataSetFromSupabase({ branchId, useUserToken: true }),
    );
  }

  async updateMenuItem(
    itemId: string,
    input: Partial<StaffMenuItemInput>,
    branchId: string,
  ): Promise<StaffMenuItem> {
    await assertMenuItemInBranch(itemId, branchId);
    const update: MenuItemRow["id"] extends never ? never : Partial<MenuItemRow> = {};
    if (input.name !== undefined) {
      update.name = input.name.trim();
    }
    if (input.description !== undefined) {
      update.description = input.description.trim();
    }
    if (input.priceCents !== undefined && Number.isFinite(input.priceCents)) {
      update.price_cents = input.priceCents;
    }
    if (input.isPopular !== undefined) {
      update.is_popular = input.isPopular;
    }
    update.updated_at = new Date().toISOString();
    const updated = await updateRows<MenuItemRow>(
      "menu_items",
      eq("id", itemId),
      update,
      { useUserToken: true },
    );

    return mapMenuItemToStaff(
      updated[0],
      await loadQueueFlowDataSetFromSupabase({ branchId, useUserToken: true }),
    );
  }

  async setMenuItemAvailability(
    itemId: string,
    isAvailable: boolean,
    branchId: string,
  ): Promise<StaffMenuItem> {
    await assertMenuItemInBranch(itemId, branchId);
    const updated = await updateRows<MenuItemRow>(
      "menu_items",
      eq("id", itemId),
      { is_available: isAvailable, updated_at: new Date().toISOString() },
      { useUserToken: true },
    );
    if (!isAvailable) {
      await createAnalyticsEvent({
        branch_id: branchId,
        event_type: "menu_item_unavailable",
        metadata: { menu_item_id: itemId, menu_id: updated[0].menu_id },
      });
    }

    return mapMenuItemToStaff(
      updated[0],
      await loadQueueFlowDataSetFromSupabase({ branchId, useUserToken: true }),
    );
  }

  async createRestaurantOrganization(input: OrganizationInsert) {
    return insertRow<OrganizationRow>("restaurant_organizations", input, {
      useUserToken: true,
    });
  }

  async updateRestaurantOrganization(id: string, input: OrganizationUpdate) {
    const rows = await updateRows<OrganizationRow>(
      "restaurant_organizations",
      eq("id", id),
      input,
      { useUserToken: true },
    );

    return rows[0];
  }

  async createBranchMembership(input: BranchMembershipInsert) {
    return insertRow<BranchMembershipRow>("branch_memberships", input, {
      useUserToken: true,
    });
  }

  async updateBranchMembership(id: string, input: BranchMembershipUpdate) {
    const rows = await updateRows<BranchMembershipRow>(
      "branch_memberships",
      eq("id", id),
      input,
      { useUserToken: true },
    );

    return rows[0];
  }

  async deleteBranchMembership(id: string) {
    await deleteRows<BranchMembershipRow>("branch_memberships", eq("id", id), {
      returning: "minimal",
      useUserToken: true,
    });
  }

  async onboardRestaurant(
    input: RestaurantOnboardingInput,
  ): Promise<RestaurantOnboardingResult> {
    const organization = await insertRow<OrganizationRow>(
      "restaurant_organizations",
      {
        name: input.organizationName.trim() || input.branchName.trim(),
        owner_user_id: input.ownerUserId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { useUserToken: true },
    );
    await createActivityLog({
      organization_id: organization.id,
      actor_user_id: input.ownerUserId,
      event_type: "restaurant_created",
      message: "Restaurant workspace created.",
      metadata: { organization_name: organization.name },
    });

    const branchSlug = normalizeSlug(input.slug || input.branchName);
    const branch = await insertRow<BranchRow>(
      "restaurant_branch",
      {
        organization_id: organization.id,
        slug: branchSlug,
        name: input.branchName.trim(),
        description: input.description.trim(),
        cuisine: input.cuisine.trim() || "Halal",
        neighborhood: input.neighborhood.trim() || "Japan",
        address: input.address.trim(),
        phone: input.phone?.trim() || null,
        halal_certified: true,
        rating: 4.5,
        hero_image_url:
          input.heroImageUrl?.trim() ||
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
        integration_type: input.integrationType,
        integration_provider: input.integrationProvider?.trim() || null,
        integration_notes: input.integrationNotes?.trim() || null,
        partner_category: input.partnerCategory,
        customer_satisfaction_score: 0,
        queue_reliability_score: 0,
        queue_accuracy_score: 0,
        queueflow_verified: false,
        featured_eligible: false,
        sponsored: false,
        active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { useUserToken: true },
    );
    await createActivityLog({
      organization_id: organization.id,
      branch_id: branch.id,
      actor_user_id: input.ownerUserId,
      event_type: "branch_created",
      message: "First restaurant branch created.",
      metadata: {
        branch_name: branch.name,
        slug: branch.slug,
        integration_type: branch.integration_type,
      },
    });

    await insertRow<BranchMembershipRow>(
      "branch_memberships",
      {
        branch_id: branch.id,
        user_id: input.ownerUserId,
        role: "owner",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { useUserToken: true },
    );
    await createActivityLog({
      organization_id: organization.id,
      branch_id: branch.id,
      actor_user_id: input.ownerUserId,
      event_type: "owner_membership_created",
      message: "Owner membership created for branch.",
      metadata: { branch_id: branch.id },
    });

    await Promise.all(
      Array.from({ length: 7 }, (_, day) =>
        insertRow<OperatingHourRow>(
          "operating_hours",
          {
            branch_id: branch.id,
            day_of_week: day,
            opens_at: input.openingTime || "11:00",
            closes_at: input.closingTime || "22:00",
            is_closed: false,
          },
          { returning: "minimal", useUserToken: true },
        ),
      ),
    );

    const floorLayout = await insertRow<Database["public"]["Tables"]["floor_layout"]["Row"]>(
      "floor_layout",
      {
        branch_id: branch.id,
        name: "Main Dining Room",
        version: 1,
        is_active: true,
        width: 1200,
        height: 800,
      },
      { useUserToken: true },
    );
    await Promise.all(
      Array.from({ length: Math.max(1, input.tableCount) }, (_, index) =>
        insertRow<TableRow>(
          "tables",
          {
            branch_id: branch.id,
            floor_layout_id: floorLayout.id,
            table_number: `T${index + 1}`,
            capacity: Math.max(1, input.tableCapacity),
            section: "indoor",
            status: "available",
            x_position: 120 + index * 90,
            y_position: 180 + Math.floor(index / 6) * 120,
          },
          { returning: "minimal", useUserToken: true },
        ),
      ),
    );

    await insertRow<LiveQueueRow>(
      "live_queue",
      {
        branch_id: branch.id,
        status: "open",
        current_queue_length: 0,
        quoted_wait_minutes: 10,
        seating_pace: "3 tables every 15 min",
        average_party_size: 2,
        last_updated_at: new Date().toISOString(),
      },
      { useUserToken: true },
    );

    const menu = await insertRow<MenuRow>(
      "menu",
      {
        branch_id: branch.id,
        name: "Opening Menu",
        description: "Initial halal menu for QueueFlow pilot onboarding.",
        is_active: true,
      },
      { useUserToken: true },
    );
    await Promise.all(
      input.menuItems
        .filter((item) => item.name.trim())
        .slice(0, 5)
        .map((item, index) =>
          insertRow<MenuItemRow>(
            "menu_items",
            {
              menu_id: menu.id,
              name: item.name.trim(),
              description: item.description.trim() || "Halal menu item.",
              price_cents: Math.max(0, item.priceCents),
              currency: "USD",
              item_category: "Main dishes",
              image_url: null,
              is_popular: index === 0,
              is_available: true,
              display_order: index + 1,
            },
            { returning: "minimal", useUserToken: true },
          ),
        ),
    );

    if (input.staffInviteEmail?.trim()) {
      await this.inviteStaff({
        branchId: branch.id,
        invitedBy: input.ownerUserId,
        invitedEmail: input.staffInviteEmail,
        role: input.staffInviteRole ?? "staff",
      });
    }

    return {
      organizationId: organization.id,
      branchId: branch.id,
      branchSlug: branch.slug,
    };
  }

  async inviteStaff(input: StaffInvitationInput) {
    const rawToken = generateInvitationToken();
    const invitation = await insertRow<StaffInvitationRow>(
      "staff_invitations",
      {
        branch_id: input.branchId,
        invited_email: input.invitedEmail.trim().toLowerCase(),
        token: hashInvitationToken(rawToken),
        token_hashed: true,
        role: input.role,
        status: "pending",
        invited_by: input.invitedBy,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { useUserToken: true },
    );
    await createActivityLog({
      branch_id: input.branchId,
      actor_user_id: input.invitedBy,
      event_type: "staff_invited",
      message: "Staff invitation created.",
      metadata: { email: invitation.invited_email, role: invitation.role },
    });
    await createNotification({
      branch_id: input.branchId,
      audience: "staff",
      type: "staff_invited",
      title: "Staff invitation created",
      message: `${invitation.invited_email} was invited as ${invitation.role}.`,
    });
    await createEmailProvider().send({
      to: invitation.invited_email,
      subject: "Your QueueFlow staff invitation",
      text: `Accept your branch-scoped QueueFlow invite: ${getAppUrl()}/staff/invite/${rawToken}`,
    });

    return invitation;
  }

  async acceptStaffInvitation(token: string) {
    const invitation = await callRpc<StaffInvitationRow>(
      "accept_staff_invitation",
      { p_token: token },
      { useUserToken: true },
    );

    return invitation;
  }

  async listNotifications(
    userId: string | undefined,
    options: RepositoryOptions = {},
  ): Promise<NotificationSummary[]> {
    const source = await getRepositoryDataSet(options);
    const branchIds = new Set(getOptionBranchIds(options) ?? []);

    return source.notifications
      .filter((notification) => {
        if (notification.user_id && notification.user_id === userId) {
          return true;
        }

        return (
          notification.audience === "staff" &&
          notification.branch_id !== null &&
          branchIds.size > 0 &&
          branchIds.has(notification.branch_id)
        );
      })
      .sort(
        (first, second) =>
          new Date(second.created_at).getTime() -
          new Date(first.created_at).getTime(),
      )
      .slice(0, 5)
      .map(mapNotificationToSummary);
  }

  async createRestaurantBranch(input: BranchInsert) {
    return insertRow<BranchRow>("restaurant_branch", input, { useUserToken: true });
  }

  async updateRestaurantBranch(id: string, input: BranchUpdate) {
    const rows = await updateRows<BranchRow>("restaurant_branch", eq("id", id), input, {
      useUserToken: true,
    });

    return rows[0];
  }

  async deleteRestaurantBranch(id: string) {
    await deleteRows<BranchRow>("restaurant_branch", eq("id", id), {
      returning: "minimal",
      useUserToken: true,
    });
  }

  async createLiveQueue(input: LiveQueueInsert) {
    return insertRow<LiveQueueRow>("live_queue", input, { useUserToken: true });
  }

  async updateLiveQueue(id: string, input: LiveQueueUpdate) {
    const rows = await updateRows<LiveQueueRow>("live_queue", eq("id", id), input, {
      useUserToken: true,
    });

    return rows[0];
  }

  async deleteLiveQueue(id: string) {
    await deleteRows<LiveQueueRow>("live_queue", eq("id", id), {
      returning: "minimal",
      useUserToken: true,
    });
  }

  async createQueueEntry(input: QueueEntryInsert) {
    return insertRow<QueueEntryRow>("queue_entries", input, { useUserToken: true });
  }

  async updateQueueEntry(id: string, input: QueueEntryUpdate) {
    const rows = await updateRows<QueueEntryRow>("queue_entries", eq("id", id), input, {
      useUserToken: true,
    });

    return rows[0];
  }

  async deleteQueueEntry(id: string) {
    await deleteRows<QueueEntryRow>("queue_entries", eq("id", id), {
      returning: "minimal",
      useUserToken: true,
    });
  }

  async createReservationRow(input: ReservationInsert) {
    return insertRow<ReservationRow>("reservations", input, { useUserToken: true });
  }

  async updateReservationRow(id: string, input: ReservationUpdate) {
    const rows = await updateRows<ReservationRow>("reservations", eq("id", id), input, {
      useUserToken: true,
    });

    return rows[0];
  }

  async deleteReservationRow(id: string) {
    await deleteRows<ReservationRow>("reservations", eq("id", id), {
      returning: "minimal",
      useUserToken: true,
    });
  }

  async createReservationTable(input: ReservationTableInsert) {
    return insertRow<ReservationTableRow>("reservation_tables", input, {
      useUserToken: true,
    });
  }

  async deleteReservationTable(reservationId: string, tableId: string) {
    await deleteRows<ReservationTableRow>(
      "reservation_tables",
      `${eq("reservation_id", reservationId)}&${eq("table_id", tableId)}`,
      { returning: "minimal", useUserToken: true },
    );
  }

  async createTable(input: TableInsert) {
    return insertRow<TableRow>("tables", input, { useUserToken: true });
  }

  async updateTable(id: string, input: TableUpdate) {
    const rows = await updateRows<TableRow>("tables", eq("id", id), input, {
      useUserToken: true,
    });

    return rows[0];
  }

  async deleteTable(id: string) {
    await deleteRows<TableRow>("tables", eq("id", id), {
      returning: "minimal",
      useUserToken: true,
    });
  }

  async createMenu(input: MenuInsert) {
    return insertRow<MenuRow>("menu", input, { useUserToken: true });
  }

  async updateMenu(id: string, input: MenuUpdate) {
    const rows = await updateRows<MenuRow>("menu", eq("id", id), input, {
      useUserToken: true,
    });

    return rows[0];
  }

  async deleteMenu(id: string) {
    await deleteRows<MenuRow>("menu", eq("id", id), {
      returning: "minimal",
      useUserToken: true,
    });
  }

  async createMenuItem(input: MenuItemInsert) {
    return insertRow<MenuItemRow>("menu_items", input, { useUserToken: true });
  }

  async updateMenuItemRow(id: string, input: MenuItemUpdate) {
    const rows = await updateRows<MenuItemRow>("menu_items", eq("id", id), input, {
      useUserToken: true,
    });

    return rows[0];
  }

  async deleteMenuItem(id: string) {
    await deleteRows<MenuItemRow>("menu_items", eq("id", id), {
      returning: "minimal",
      useUserToken: true,
    });
  }

  async createCategory(input: CategoryInsert) {
    return insertRow<CategoryRow>("categories", input, { useUserToken: true });
  }

  async updateCategory(id: string, input: CategoryUpdate) {
    const rows = await updateRows<CategoryRow>("categories", eq("id", id), input, {
      useUserToken: true,
    });

    return rows[0];
  }

  async deleteCategory(id: string) {
    await deleteRows<CategoryRow>("categories", eq("id", id), {
      returning: "minimal",
      useUserToken: true,
    });
  }

  async createBranchCategory(input: BranchCategoryInsert) {
    return insertRow<BranchCategoryRow>("branch_categories", input, {
      useUserToken: true,
    });
  }

  async deleteBranchCategory(branchId: string, categoryId: string) {
    await deleteRows<BranchCategoryRow>(
      "branch_categories",
      `${eq("branch_id", branchId)}&${eq("category_id", categoryId)}`,
      { returning: "minimal", useUserToken: true },
    );
  }
}

export const queueFlowRepository = new QueueFlowRepository();

function getRestaurantRankingScore(branch: BranchRow) {
  const qualityScore =
    branch.rating * 20 +
    branch.customer_satisfaction_score * 0.25 +
    branch.queue_reliability_score * 0.2 +
    branch.queue_accuracy_score * 0.15;
  const trustBonus = branch.queueflow_verified ? 5 : 0;
  const sponsoredBonus =
    branch.sponsored && branch.featured_eligible ? 2 : 0;

  return qualityScore + trustBonus + sponsoredBonus;
}

function mapBranchToRestaurant(
  branch: BranchRow,
  source: QueueFlowDataSet = dataSet,
): Restaurant {
  const liveQueue = source.liveQueues.find((queue) => queue.branch_id === branch.id);
  const menu = source.menus.find(
    (candidate) => candidate.branch_id === branch.id && candidate.is_active,
  );
  const branchCategory = source.branchCategories.find(
    (candidate) => candidate.branch_id === branch.id,
  );
  const categories = source.branchCategories
    .filter((candidate) => candidate.branch_id === branch.id)
    .map(
      (candidate) =>
        source.categories.find((category) => category.id === candidate.category_id)
          ?.name,
    )
    .filter((category): category is string => Boolean(category));
  const primaryCategory =
    source.categories.find((category) => category.id === branchCategory?.category_id)
      ?.name ?? "Restaurant";
  const tables = source.tables.filter((table) => table.branch_id === branch.id);
  const entries = source.queueEntries.filter(
    (entry) => entry.branch_id === branch.id && entry.status === "waiting",
  );
  const queueLength = entries.length || liveQueue?.current_queue_length || 0;

  return {
    slug: branch.slug,
    name: branch.name,
    category: primaryCategory,
    categories,
    cuisine: branch.cuisine,
    neighborhood: branch.neighborhood,
    description: branch.description,
    halal: branch.halal_certified,
    queueflowVerified: branch.queueflow_verified,
    sponsored: branch.sponsored,
    customerSatisfactionScore: branch.customer_satisfaction_score,
    queueReliabilityScore: branch.queue_reliability_score,
    queueAccuracyScore: branch.queue_accuracy_score,
    rating: branch.rating,
    queueLength,
    waitTime: `${liveQueue?.quoted_wait_minutes ?? 0} min`,
    seatsAvailable: countAvailableSeats(tables),
    seatSummary: {
      indoor: countAvailableSection(tables, "indoor"),
      patio: countAvailableSection(tables, "patio"),
      bar: countAvailableSection(tables, "bar"),
    },
    tableStatus: [
      { label: "Available", count: countTables(tables, "available") },
      { label: "Seating now", count: countTables(tables, "seating_now") },
      { label: "Finishing soon", count: countTables(tables, "finishing_soon") },
      { label: "Reserved", count: countTables(tables, "reserved") },
    ],
    queueSummary: {
      partiesWaiting: queueLength,
      averagePartySize: liveQueue?.average_party_size ?? 2,
      seatingPace: liveQueue?.seating_pace ?? "Updates coming soon",
      lastUpdated: formatRelativeUpdate(liveQueue?.last_updated_at),
    },
    nextReservation: getNextReservation(branch.slug),
    heroImage: branch.hero_image_url,
    menu: source.menuItems
      .filter((item) => item.menu_id === menu?.id)
      .sort((first, second) => first.display_order - second.display_order)
      .map((item) => ({
        name: item.name,
        description: item.description,
        price: formatPrice(item.price_cents, item.currency),
        image: item.image_url ?? getMenuItemImage(item, branch),
        type: item.item_category || getMenuItemType(item, branch),
        popular: item.is_popular,
      })),
    smartPrediction: calculateSmartPrediction(branch, liveQueue, queueLength),
  };
}

function createMenuItem(
  menuId: string,
  name: string,
  description: string,
  priceCents: number,
  isPopular: boolean,
  displayOrder: number,
): MenuItemRow {
  return {
    id: `${menuId}-${displayOrder}`,
    menu_id: menuId,
    name,
    description,
    price_cents: priceCents,
    currency: "JPY",
    item_category: getDemoMenuItemCategory(name),
    image_url: getDemoMenuItemImage(name, menuId),
    is_popular: isPopular,
    is_available: true,
    display_order: displayOrder,
    created_at: now,
    updated_at: now,
  };
}

function getDemoMenuItemCategory(name: string) {
  const value = name.toLowerCase();

  if (
    value.includes("lassi") ||
    value.includes("chai") ||
    value.includes("tea") ||
    value.includes("ayran") ||
    value.includes("soda")
  ) {
    return "Drinks";
  }
  if (
    value.includes("pudding") ||
    value.includes("baklava") ||
    value.includes("rasgulla") ||
    value.includes("kulfi") ||
    value.includes("mochi") ||
    value.includes("kheer")
  ) {
    return "Desserts";
  }
  if (
    value.includes("gyoza") ||
    value.includes("soup") ||
    value.includes("hummus") ||
    value.includes("mezze") ||
    value.includes("naan") ||
    value.includes("salad") ||
    value.includes("karaage") ||
    value.includes("samosa")
  ) {
    return "Appetizers";
  }

  return "Main dishes";
}

function getDemoMenuItemImage(name: string, menuId: string) {
  const images = [
    "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1631515242808-497c3fbd3972?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80",
  ];
  const seed = `${menuId}-${name}`;
  const imageIndex = [...seed].reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  ) % images.length;

  return images[imageIndex];
}

function getMenuItemType(item: MenuItemRow, branch: BranchRow) {
  const name = item.name.toLowerCase();

  if (name.includes("lassi") || name.includes("chai")) {
    return "Drink";
  }
  if (
    name.includes("pudding") ||
    name.includes("baklava") ||
    name.includes("rasgulla")
  ) {
    return "Dessert";
  }
  if (
    name.includes("gyoza") ||
    name.includes("soup") ||
    name.includes("hummus") ||
    name.includes("mezze") ||
    name.includes("naan")
  ) {
    return "Starter";
  }

  return branch.cuisine;
}

function getMenuItemImage(item: MenuItemRow, branch: BranchRow) {
  const name = item.name.toLowerCase();
  const query =
    name.includes("ramen") ? "ramen" :
    name.includes("sushi") || name.includes("nigiri") || name.includes("sashimi") ? "sushi" :
    name.includes("biryani") ? "biryani" :
    name.includes("kebab") || name.includes("doner") || name.includes("adana") ? "kebab" :
    name.includes("curry") || name.includes("karahi") || name.includes("nihari") || name.includes("bhuna") ? "curry" :
    name.includes("dosa") ? "dosa" :
    name.includes("shawarma") ? "shawarma" :
    name.includes("hummus") || name.includes("mezze") ? "mezze" :
    name.includes("naan") || name.includes("pide") ? "flatbread" :
    name.includes("chai") || name.includes("lassi") ? "drink" :
    name.includes("baklava") || name.includes("pudding") || name.includes("rasgulla") ? "dessert" :
    branch.cuisine.toLowerCase();

  return `https://source.unsplash.com/600x420/?halal,${encodeURIComponent(query)},food`;
}

function createLiveQueue(
  id: string,
  branchId: string,
  quotedWaitMinutes: number,
  seatingPace: string,
  averagePartySize: number,
  currentQueueLength: number,
  lastUpdatedAt: string,
): LiveQueueRow {
  return {
    id,
    branch_id: branchId,
    status: "open",
    current_queue_length: currentQueueLength,
    quoted_wait_minutes: quotedWaitMinutes,
    seating_pace: seatingPace,
    average_party_size: averagePartySize,
    last_updated_at: lastUpdatedAt,
    created_at: now,
    updated_at: now,
  };
}

function createQueueEntries(
  liveQueueId: string,
  branchId: string,
  count: number,
  quotedWaitMinutes: number,
): QueueEntryRow[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${liveQueueId}-${index + 1}`,
    live_queue_id: liveQueueId,
    branch_id: branchId,
    user_id: null,
    guest_name: `Guest ${index + 1}`,
    guest_phone: null,
    notes: null,
    party_size: (index % 4) + 2,
    position: index + 1,
    status: "waiting",
    quoted_wait_minutes: quotedWaitMinutes,
    estimated_call_time: calculateEstimatedCallTime(
      quotedWaitMinutes,
      index + 1,
    ).toISOString(),
    joined_at: now,
    called_at: null,
    seated_at: null,
    cancelled_at: null,
    no_show_at: null,
  }));
}

function buildDemoJoinedQueueEntry({
  branchId,
  guestName,
  guestPhone,
  liveQueue,
  notes,
  partySize,
  position,
  userId,
}: {
  branchId: string;
  guestName: string;
  guestPhone?: string | null;
  liveQueue: LiveQueueRow;
  notes?: string | null;
  partySize: number;
  position: number;
  userId: string | null;
}): QueueEntryRow {
  return {
    id: `demo_join_${branchId}_${userId ?? "guest"}`,
    live_queue_id: liveQueue.id,
    branch_id: branchId,
    user_id: userId,
    guest_name: guestName.trim() || "QueueFlow Guest",
    guest_phone: guestPhone?.trim() || null,
    notes: notes?.trim() || null,
    party_size: partySize,
    position,
    status: "waiting",
    quoted_wait_minutes: liveQueue.quoted_wait_minutes,
    estimated_call_time: calculateEstimatedCallTime(
      liveQueue.quoted_wait_minutes,
      position,
    ).toISOString(),
    joined_at: new Date().toISOString(),
    called_at: null,
    seated_at: null,
    cancelled_at: null,
    no_show_at: null,
  };
}

function createReservationRow(
  id: string,
  branchId: string,
  guestName: string,
  partySize: number,
  reservationTime: string,
  status: ReservationStatus,
  notes: string | null,
): ReservationRow {
  return {
    id,
    branch_id: branchId,
    user_id: null,
    guest_name: guestName,
    guest_email: "guest@queueflow.test",
    guest_phone: "+1 555-0900",
    party_size: partySize,
    reservation_time: reservationTime,
    status,
    special_requests: notes,
    created_at: now,
    updated_at: now,
  };
}

function createTables(
  branchId: string,
  floorLayoutId: string,
  counts: {
    indoor: number;
    patio: number;
    bar: number;
    reserved: number;
    finishing: number;
    seating: number;
  },
): TableRow[] {
  const rows: TableRow[] = [];
  let sequence = 1;

  addTables(rows, branchId, floorLayoutId, "indoor", "available", counts.indoor, sequence);
  sequence += counts.indoor;
  addTables(rows, branchId, floorLayoutId, "patio", "available", counts.patio, sequence);
  sequence += counts.patio;
  addTables(rows, branchId, floorLayoutId, "bar", "available", counts.bar, sequence);
  sequence += counts.bar;
  addTables(rows, branchId, floorLayoutId, "indoor", "reserved", counts.reserved, sequence);
  sequence += counts.reserved;
  addTables(rows, branchId, floorLayoutId, "indoor", "finishing_soon", counts.finishing, sequence);
  sequence += counts.finishing;
  addTables(rows, branchId, floorLayoutId, "indoor", "seating_now", counts.seating, sequence);

  return rows;
}

function addTables(
  rows: TableRow[],
  branchId: string,
  floorLayoutId: string,
  section: TableRow["section"],
  status: TableRow["status"],
  count: number,
  start: number,
) {
  for (let index = 0; index < count; index += 1) {
    rows.push({
      id: `${branchId}-${status}-${start + index}`,
      branch_id: branchId,
      floor_layout_id: floorLayoutId,
      table_number: `${section.charAt(0).toUpperCase()}${start + index}`,
      capacity: index % 3 === 0 ? 4 : 2,
      section,
      status,
      x_position: 120 + index * 80,
      y_position: status === "available" ? 160 : 360,
      created_at: now,
      updated_at: now,
    });
  }
}

function countTables(tables: TableRow[], status: TableRow["status"]) {
  return tables.filter((table) => table.status === status).length;
}

function countAvailableSeats(tables: TableRow[]) {
  return tables
    .filter((table) => table.status === "available")
    .reduce((total, table) => total + table.capacity, 0);
}

function countAvailableSection(tables: TableRow[], section: TableRow["section"]) {
  return tables
    .filter(
      (table) => table.status === "available" && table.section === section,
    )
    .reduce((total, table) => total + table.capacity, 0);
}

function formatPrice(priceCents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(currency === "JPY" ? priceCents : priceCents / 100);
}

function formatRelativeUpdate(lastUpdatedAt?: string) {
  if (!lastUpdatedAt) {
    return "just now";
  }

  const diffMs = new Date(now).getTime() - new Date(lastUpdatedAt).getTime();
  const diffMinutes = Math.max(1, Math.round(diffMs / 60000));

  return `${diffMinutes} min ago`;
}

function isSameDemoDay(value: string) {
  const current = new Date();
  const target = new Date(value);

  return (
    current.getFullYear() === target.getFullYear() &&
    current.getMonth() === target.getMonth() &&
    current.getDate() === target.getDate()
  );
}

function getNextReservation(slug: string) {
  const reservations: Record<string, string> = {
    "saffron-lane-grill": "8:15 PM",
    "noor-table": "7:45 PM",
    "tandoor-station": "8:40 PM",
  };

  return reservations[slug] ?? "Tonight";
}

function calculateSmartPrediction(
  branch: BranchRow,
  liveQueue: LiveQueueRow | undefined,
  queueLength: number,
): SmartPrediction {
  const currentWaitMinutes = liveQueue?.quoted_wait_minutes ?? 0;
  const travelTimeMinutes = getMockTravelTimeMinutes(branch.slug);
  const averagePartySize = liveQueue?.average_party_size ?? 2;
  const seatingPaceMinutes = parseSeatingPaceMinutes(liveQueue?.seating_pace);
  const seatingPaceTables = parseSeatingPaceTables(liveQueue?.seating_pace);
  const tablesClearedDuringTravel = Math.floor(
    (travelTimeMinutes / seatingPaceMinutes) * seatingPaceTables,
  );
  const partiesLikelySeated = Math.min(queueLength, tablesClearedDuringTravel);
  const minutesPerParty = currentWaitMinutes / Math.max(queueLength, 1);
  const predictedWaitMinutes = Math.max(
    0,
    Math.round(currentWaitMinutes - partiesLikelySeated * minutesPerParty),
  );
  const crowdLevel = getCrowdLevel(predictedWaitMinutes, queueLength, averagePartySize);
  const confidence = getPredictionConfidence({
    currentWaitMinutes,
    queueLength,
    seatingPaceMinutes,
    travelTimeMinutes,
  });

  return {
    currentWaitMinutes,
    predictedWaitMinutes,
    travelTimeMinutes,
    confidence,
    crowdLevel,
    explanation: `${partiesLikelySeated} parties are likely to be seated during your ${travelTimeMinutes}-minute trip, based on ${liveQueue?.seating_pace ?? "current seating pace"}.`,
    bestTimeToVisit: getBestTimeToVisit(crowdLevel, predictedWaitMinutes),
    forecast: [
      buildForecast("Now", currentWaitMinutes, queueLength, averagePartySize),
      buildForecast("Upon arrival", predictedWaitMinutes, queueLength - partiesLikelySeated, averagePartySize),
      buildForecast("+30 min", Math.max(0, predictedWaitMinutes - 6), Math.max(0, queueLength - partiesLikelySeated - 3), averagePartySize),
    ],
  };
}

function parseSeatingPaceTables(value?: string) {
  const match = value?.match(/(\d+)\s+tables?/i);
  return match ? Number(match[1]) : 3;
}

function parseSeatingPaceMinutes(value?: string) {
  const match = value?.match(/every\s+(\d+)\s+min/i);
  return match ? Number(match[1]) : 15;
}

function getCrowdLevel(
  predictedWaitMinutes: number,
  queueLength: number,
  averagePartySize: number,
): CrowdLevel {
  const crowdPressure = predictedWaitMinutes + queueLength * averagePartySize * 0.8;

  if (crowdPressure >= 42) {
    return "High crowd";
  }
  if (crowdPressure >= 20) {
    return "Moderate crowd";
  }

  return "Low crowd";
}

function getPredictionConfidence({
  currentWaitMinutes,
  queueLength,
  seatingPaceMinutes,
  travelTimeMinutes,
}: {
  currentWaitMinutes: number;
  queueLength: number;
  seatingPaceMinutes: number;
  travelTimeMinutes: number;
}) {
  let confidence = 94;

  if (queueLength > 16) confidence -= 8;
  if (currentWaitMinutes > 28) confidence -= 5;
  if (travelTimeMinutes > seatingPaceMinutes) confidence -= 4;

  return Math.max(72, confidence);
}

function getBestTimeToVisit(crowdLevel: CrowdLevel, predictedWaitMinutes: number) {
  if (crowdLevel === "Low crowd") {
    return "Go now";
  }
  if (crowdLevel === "Moderate crowd" && predictedWaitMinutes <= 15) {
    return "Leave within 15 minutes";
  }

  return "Aim for 30-45 minutes from now";
}

function buildForecast(
  label: string,
  waitMinutes: number,
  queueLength: number,
  averagePartySize: number,
): CrowdForecast {
  return {
    label,
    waitMinutes,
    crowdLevel: getCrowdLevel(waitMinutes, queueLength, averagePartySize),
  };
}

async function findActiveBranchBySlug(slug: string) {
  const branch = await selectSingle<BranchRow>(
    "public_restaurant_branches",
    `${eq("slug", slug)}&${eq("active", true)}`,
    { useUserToken: true },
  );

  if (!branch) {
    throw new Error("Restaurant branch not found.");
  }

  return branch;
}

function mapReservationToSummary(
  reservation: ReservationRow,
  source: QueueFlowDataSet = dataSet,
): ReservationSummary {
  const branch = source.branches.find(
    (candidate) => candidate.id === reservation.branch_id,
  );

  return {
    id: reservation.id,
    restaurantName: branch?.name ?? "QueueFlow restaurant",
    restaurantSlug: branch?.slug ?? "restaurants",
    guestName: reservation.guest_name,
    partySize: reservation.party_size,
    reservationDate: formatDate(reservation.reservation_time),
    reservationDateTime: reservation.reservation_time,
    reservationTime: formatTime(reservation.reservation_time),
    status: reservation.status,
  };
}

function mapReservationToDetails(
  reservation: ReservationRow,
  source: QueueFlowDataSet = dataSet,
): ReservationDetails {
  const summary = mapReservationToSummary(reservation, source);
  const tableNumbers = source.reservationTables
    .filter((bridge) => bridge.reservation_id === reservation.id)
    .map((bridge) =>
      source.tables.find((table) => table.id === bridge.table_id)?.table_number,
    )
    .filter((tableNumber): tableNumber is string => Boolean(tableNumber));

  return {
    ...summary,
    guestEmail: reservation.guest_email,
    guestPhone: reservation.guest_phone,
    notes: reservation.special_requests,
    tableNumbers,
    createdAt: reservation.created_at,
  };
}

function mapQueueEntryToStaff(entry: QueueEntryRow): StaffQueueEntry {
  return {
    id: entry.id,
    guestName: entry.guest_name,
    partySize: entry.party_size,
    position: entry.position,
    status: entry.status,
    quotedWaitMinutes: entry.quoted_wait_minutes,
    estimatedCallTimeLabel: formatTime(entry.estimated_call_time),
  };
}

function mapTableToStaff(table: TableRow): StaffTable {
  return {
    id: table.id,
    tableNumber: table.table_number,
    capacity: table.capacity,
    section: table.section.replace("_", " "),
    status: normalizeStaffTableStatus(table.status),
  };
}

function mapMenuItemToStaff(
  item: MenuItemRow,
  source: QueueFlowDataSet = dataSet,
): StaffMenuItem {
  const menu = source.menus.find((candidate) => candidate.id === item.menu_id);
  const branch = source.branches.find((candidate) => candidate.id === menu?.branch_id);

  return {
    id: item.id,
    menuId: item.menu_id,
    branchName: branch?.name ?? "QueueFlow restaurant",
    name: item.name,
    description: item.description,
    price: formatPrice(item.price_cents, item.currency),
    priceCents: item.price_cents,
    isPopular: item.is_popular,
    isAvailable: item.is_available,
  };
}

function normalizeStaffTableStatus(status: TableRow["status"]): StaffTableStatus {
  if (
    status === "available" ||
    status === "occupied" ||
    status === "reserved" ||
    status === "cleaning"
  ) {
    return status;
  }

  return status === "seating_now" ? "occupied" : "reserved";
}

function getAssignableTables(
  branchId: string,
  source: QueueFlowDataSet = dataSet,
): StaffTable[] {
  return source.tables
    .filter((table) => table.branch_id === branchId)
    .map(mapTableToStaff);
}

function combineDateAndTime(date: string, time: string) {
  const fallbackDate = "2026-06-13";
  const fallbackTime = "19:30";

  return new Date(`${date || fallbackDate}T${time || fallbackTime}:00.000`);
}

function normalizeSlug(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || `restaurant-${Date.now()}`;
}

async function createActivityLog(input: ActivityLogInsert) {
  return insertRow<ActivityLogRow>("activity_logs", input, {
    returning: "minimal",
    useUserToken: true,
  });
}

async function createNotification(input: NotificationInsert) {
  return insertRow<NotificationRow>("notifications", input, {
    returning: "minimal",
    useUserToken: true,
  });
}

async function createAnalyticsEvent(input: AnalyticsEventInsert) {
  const occurredAt = input.occurred_at ? new Date(input.occurred_at) : new Date();

  return insertRow<AnalyticsEventRow>(
    "analytics_events",
    {
      ...input,
      occurred_at: occurredAt.toISOString(),
      day_of_week: input.day_of_week ?? occurredAt.getDay(),
      time_of_day:
        input.time_of_day ??
        `${String(occurredAt.getHours()).padStart(2, "0")}:${String(
          occurredAt.getMinutes(),
        ).padStart(2, "0")}:00`,
    },
    { returning: "minimal", useUserToken: true },
  );
}

async function recordCompletedVisit(input: CompletedVisitInsert) {
  const referenceFilter = input.queue_entry_id
    ? eq("queue_entry_id", input.queue_entry_id)
    : input.reservation_id
      ? eq("reservation_id", input.reservation_id)
      : "";
  const existing = referenceFilter
    ? await selectSingle<CompletedVisitRow>("completed_visits", referenceFilter, {
        useUserToken: true,
      })
    : undefined;

  if (existing) {
    return existing;
  }

  const referral = referenceFilter
    ? await selectSingle<AcquisitionReferralRow>(
        "acquisition_referrals",
        referenceFilter,
        { useUserToken: true },
      )
    : undefined;
  const visit = await insertRow<CompletedVisitRow>(
    "completed_visits",
    {
      ...input,
      referral_id: referral?.id ?? input.referral_id ?? null,
      completed_at: new Date().toISOString(),
    },
    { useUserToken: true },
  );

  if (referral) {
    await updateRows<AcquisitionReferralRow>(
      "acquisition_referrals",
      eq("id", referral.id),
      {
        attribution_status: "completed_visit",
        converted_at: visit.completed_at,
      },
      { returning: "minimal", useUserToken: true },
    );
  }

  return visit;
}

async function logQueueStatusChange(
  entry: QueueEntryRow,
  status: Extract<QueueEntryStatus, "called" | "seated" | "cancelled" | "no_show">,
) {
  const queueLength = await getBranchQueueLength(entry.branch_id);
  const waitActual =
    status === "seated" ? minutesBetween(entry.joined_at, entry.seated_at) : null;
  const eventType =
    status === "called"
      ? "queue_called"
      : status === "seated"
        ? "customer_seated"
        : "queue_cancelled";

  if (status === "called") {
    await createNotification({
      user_id: entry.user_id,
      branch_id: entry.branch_id,
      audience: "customer",
      type: "queue_called",
      title: "Your table is nearly ready",
      message: "Please head to the host stand when you arrive.",
    });
  }

  if (status !== "no_show") {
    await createAnalyticsEvent({
      branch_id: entry.branch_id,
      event_type: eventType,
      party_size: entry.party_size,
      queue_length: queueLength,
      wait_time_estimated: entry.quoted_wait_minutes,
      wait_time_actual: waitActual,
      metadata: { queue_entry_id: entry.id, status },
    });
  }
}

async function createReservationNotificationAndAnalytics(
  reservation: ReservationRow,
  type: Extract<
    Database["public"]["Enums"]["notification_type"],
    "reservation_created" | "reservation_confirmed" | "reservation_cancelled"
  >,
) {
  const titles = {
    reservation_created: "Reservation request received",
    reservation_confirmed: "Reservation confirmed",
    reservation_cancelled: "Reservation cancelled",
  };
  const messages = {
    reservation_created: "The restaurant team will review your booking request.",
    reservation_confirmed: "Your table has been confirmed by the restaurant.",
    reservation_cancelled: "This reservation has been cancelled.",
  };

  await createNotification({
    user_id: reservation.user_id,
    branch_id: reservation.branch_id,
    audience: "customer",
    type,
    title: titles[type],
    message: messages[type],
  });
  await createAnalyticsEvent({
    branch_id: reservation.branch_id,
    event_type: type,
    occurred_at: new Date().toISOString(),
    party_size: reservation.party_size,
    reservation_count: 1,
    metadata: { reservation_id: reservation.id, status: reservation.status },
  });
}

async function getBranchQueueLength(branchId: string) {
  const entries = await selectRows<QueueEntryRow>(
    "queue_entries",
    `${eq("branch_id", branchId)}&${eq("status", "waiting")}`,
    { useUserToken: true },
  );

  return entries.length;
}

function mapNotificationToSummary(notification: NotificationRow): NotificationSummary {
  return {
    id: notification.id,
    title: notification.title,
    message: notification.message,
    audience: notification.audience,
    type: notification.type,
    createdAt: notification.created_at,
    read: Boolean(notification.read_at),
  };
}

function generateInvitationToken() {
  return randomBytes(32).toString("base64url");
}

function hashInvitationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function getAppUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.VERCEL_URL?.replace(/^/, "https://") ??
    "http://localhost:3000"
  );
}

function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

function minutesBetween(start: string, end: string | null) {
  if (!end) {
    return null;
  }

  return Math.max(
    0,
    Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000),
  );
}

function averageQueueWaitFromEntries(entries: QueueEntryRow[]) {
  const samples = entries
    .map((entry) => entry.quoted_wait_minutes)
    .filter((value) => Number.isFinite(value));

  return samples.length
    ? Math.round(samples.reduce((total, value) => total + value, 0) / samples.length)
    : 0;
}

function getPeakHour(values: string[]) {
  if (values.length === 0) {
    return "No peak yet";
  }

  const counts = new Map<number, number>();
  values.forEach((value) => {
    const hour = new Date(value).getHours();
    counts.set(hour, (counts.get(hour) ?? 0) + 1);
  });
  const [hour] = [...counts.entries()].sort((first, second) => second[1] - first[1])[0];

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2026, 0, 1, hour, 0));
}

function assertBranchContext(branchId: string) {
  if (!branchId) {
    throw new Error("A restaurant branch context is required.");
  }
}

async function assertMenuItemInBranch(itemId: string, branchId: string) {
  assertBranchContext(branchId);
  const item = await selectSingle<MenuItemRow>("menu_items", eq("id", itemId), {
    useUserToken: true,
  });

  if (!item) {
    throw new Error("Menu item not found.");
  }

  const menu = await selectSingle<MenuRow>(
    "menu",
    `${eq("id", item.menu_id)}&${eq("branch_id", branchId)}`,
    { useUserToken: true },
  );

  if (!menu) {
    throw new Error("Menu item is not part of this branch.");
  }
}

function mapQueueEntryToDashboard(
  entry: QueueEntryRow,
  source: QueueFlowDataSet = dataSet,
): QueueDashboard {
  const branch = source.branches.find((candidate) => candidate.id === entry.branch_id);
  const activeEntries = getActiveQueueEntriesFromSource(source, entry.branch_id);
  const queuePosition =
    entry.status === "waiting" || entry.status === "called"
      ? activeEntries.findIndex((candidate) => candidate.id === entry.id) + 1
      : 0;
  const partiesAhead = Math.max(queuePosition - 1, 0);

  return {
    entryId: entry.id,
    userId: entry.user_id,
    restaurantName: branch?.name ?? "QueueFlow restaurant",
    restaurantSlug: branch?.slug ?? "restaurants",
    guestName: entry.guest_name,
    partySize: entry.party_size,
    status: entry.status,
    queuePosition,
    estimatedCallTime: entry.estimated_call_time,
    estimatedCallTimeLabel: formatTime(entry.estimated_call_time),
    joinedAt: entry.joined_at,
    quotedWaitMinutes: entry.quoted_wait_minutes,
    partiesAhead,
  };
}

function getActiveQueueEntriesFromSource(
  source: QueueFlowDataSet,
  branchId: string,
) {
  return source.queueEntries
    .filter(
      (entry) =>
        entry.branch_id === branchId &&
        (entry.status === "waiting" || entry.status === "called"),
    )
    .sort((first, second) => first.position - second.position);
}

function calculateEstimatedCallTime(quotedWaitMinutes: number, position: number) {
  const perPositionMinutes = 3;
  const minutesUntilCall = quotedWaitMinutes + Math.max(position - 1, 0) * perPositionMinutes;

  return new Date(Date.now() + minutesUntilCall * 60000);
}

function assertValidQueueTransition(
  currentStatus: QueueEntryStatus,
  nextStatus: QueueEntryStatus,
) {
  const validTransitions: Record<QueueEntryStatus, QueueEntryStatus[]> = {
    waiting: ["called", "cancelled", "no_show"],
    called: ["seated"],
    seated: [],
    cancelled: [],
    no_show: [],
  };

  if (!validTransitions[currentStatus].includes(nextStatus)) {
    throw new Error(`Invalid queue transition from ${currentStatus} to ${nextStatus}.`);
  }
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}
