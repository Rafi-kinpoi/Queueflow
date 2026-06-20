"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";

type IntegrationType = "queue_system" | "pos" | "manual";
type QueueStatus = "waiting" | "called" | "seated" | "no_show";
type TableStatus = "Occupied" | "Empty" | "Reserved" | "Cleaning";
type ReservationStatus = "Pending" | "Confirmed" | "Rejected";

type QueueGroup = {
  id: number;
  queueNumber: number;
  name: string;
  partySize: number;
  status: QueueStatus;
};

type DemoTable = {
  id: number;
  capacity: number;
  status: TableStatus;
};

type DemoReservation = {
  id: number;
  guest: string;
  partySize: number;
  time: string;
  status: ReservationStatus;
  tableId: number | null;
};

type DemoMenuItem = {
  id: number;
  name: string;
  category: string;
  price: string;
  available: boolean;
};

type TimelineEvent = {
  id: number;
  time: string;
  action: string;
  queueflowUpdate: string;
  predictionUpdate: string;
  customerUpdate: string;
};

type ImpactChange = {
  label: string;
  before: string;
  after: string;
};

type CustomerImpact = {
  action: string;
  processing: string;
  changes: ImpactChange[];
  inputsChanged: string[];
  previousPrediction: number;
  newPrediction: number;
  confidence: number;
  beforeAdvice: string;
  afterAdvice: string;
  reason: string;
  customerUpdate: string;
};

const integrationOptions: Array<{
  value: IntegrationType;
  label: string;
  shortLabel: string;
  description: string;
  eventLabel: string;
}> = [
  {
    value: "queue_system",
    label: "Existing Queue System",
    shortLabel: "API",
    description:
      "Incoming queue events are imported from the restaurant's existing system.",
    eventLabel: "Simulate API event",
  },
  {
    value: "pos",
    label: "POS/Register Based",
    shortLabel: "POS",
    description:
      "Payment completion signals release tables and update available seats.",
    eventLabel: "Simulate payment",
  },
  {
    value: "manual",
    label: "Manual Dashboard",
    shortLabel: "Staff",
    description:
      "Restaurant staff update queues, tables, reservations, and menus directly.",
    eventLabel: "Simulate staff update",
  },
];

const initialQueue: QueueGroup[] = [
  { id: 1, queueNumber: 17, name: "Tanaka", partySize: 4, status: "waiting" },
  { id: 2, queueNumber: 18, name: "Rahman", partySize: 2, status: "waiting" },
  { id: 3, queueNumber: 19, name: "Sato", partySize: 3, status: "waiting" },
  { id: 4, queueNumber: 20, name: "QueueFlow Guest", partySize: 2, status: "waiting" },
  { id: 5, queueNumber: 21, name: "Khan", partySize: 4, status: "waiting" },
  { id: 6, queueNumber: 22, name: "Yamada", partySize: 3, status: "waiting" },
  { id: 7, queueNumber: 23, name: "Ali", partySize: 2, status: "waiting" },
  { id: 8, queueNumber: 24, name: "Suzuki", partySize: 3, status: "waiting" },
];

const initialTables: DemoTable[] = [
  { id: 1, capacity: 4, status: "Occupied" },
  { id: 2, capacity: 4, status: "Empty" },
  { id: 3, capacity: 4, status: "Reserved" },
  { id: 4, capacity: 4, status: "Cleaning" },
  { id: 5, capacity: 2, status: "Empty" },
  { id: 6, capacity: 4, status: "Empty" },
];

const initialReservations: DemoReservation[] = [
  {
    id: 103,
    guest: "Amina Yusuf",
    partySize: 4,
    time: "7:30 PM",
    status: "Pending",
    tableId: null,
  },
  {
    id: 104,
    guest: "Omar Siddiq",
    partySize: 2,
    time: "8:00 PM",
    status: "Pending",
    tableId: null,
  },
];

const initialMenu: DemoMenuItem[] = [
  { id: 1, name: "Salmon Nigiri Set", category: "Sushi", price: "¥2,200", available: true },
  { id: 2, name: "Spicy Halal Ramen", category: "Ramen", price: "¥1,680", available: true },
  { id: 3, name: "Tuna Avocado Roll", category: "Rolls", price: "¥1,380", available: true },
];

const tableStatuses: TableStatus[] = ["Empty", "Occupied", "Reserved", "Cleaning"];

export function StaffInteractiveDemo() {
  const [integrationType, setIntegrationType] =
    useState<IntegrationType>("manual");
  const [queue, setQueue] = useState(initialQueue);
  const [tables, setTables] = useState(initialTables);
  const [reservations, setReservations] = useState(initialReservations);
  const [menu, setMenu] = useState(initialMenu);
  const [capacityAdjustment, setCapacityAdjustment] = useState(0);
  const [eventMinute, setEventMinute] = useState(12 * 60 + 5);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([
    {
      id: 1,
      time: "12:05",
      action: "Staff demo started",
      queueflowUpdate: "Loaded 8 waiting groups and 3 available tables",
      predictionUpdate: "Baseline predicted wait set to 18 minutes",
      customerUpdate: "Customer app is showing queue position #4",
    },
  ]);
  const [latestImpact, setLatestImpact] = useState<CustomerImpact>({
    action: "Restaurant demo loaded",
    processing: "QueueFlow synchronized the initial restaurant state",
    changes: [
      { label: "Queue", before: "No signal", after: "8 groups" },
      { label: "Wait", before: "No prediction", after: "18 min" },
      { label: "Available seats", before: "No signal", after: "12 seats" },
    ],
    inputsChanged: ["Queue Length", "Available Tables", "Occupancy"],
    previousPrediction: 0,
    newPrediction: 18,
    confidence: 82,
    beforeAdvice: "Waiting for restaurant data",
    afterAdvice: "Wait 8 minutes before joining",
    reason: "The live queue is high relative to currently available tables.",
    customerUpdate: "Customer discovery and queue timing are now live.",
  });

  const waitingGroups = queue.filter((group) => group.status === "waiting");
  const calledGroup = queue.find((group) => group.status === "called");
  const waitingPeople = waitingGroups.reduce(
    (total, group) => total + group.partySize,
    0,
  );
  const emptyTables = tables.filter((table) => table.status === "Empty");
  const confirmedReservationCount = reservations.filter(
    (reservation) => reservation.status === "Confirmed",
  ).length;
  const availableSeats = Math.max(
    0,
    emptyTables.reduce((total, table) => total + table.capacity, 0) +
      capacityAdjustment,
  );
  const effectiveCapacity = Math.max(1, emptyTables.length + capacityAdjustment / 4);
  const predictedWait = calculateWait(
    waitingGroups.length,
    effectiveCapacity,
    confirmedReservationCount,
  );
  const occupancy = Math.round(
    (tables.filter((table) => table.status !== "Empty").length /
      Math.max(tables.length, 1)) *
      100,
  );
  const crowdLevel = getCrowdLevel(predictedWait);
  const bestTime = getBestTime(predictedWait, waitingGroups.length, availableSeats);
  const customerPosition = getCustomerPosition(waitingGroups);
  const customerGroup = queue.find(
    (group) => group.name === "QueueFlow Guest",
  );
  const customerPositionLabel =
    customerGroup?.status === "called"
      ? "Called"
      : customerGroup?.status === "seated" ||
          customerGroup?.status === "no_show"
        ? "Closed"
        : `#${customerPosition}`;
  const customerReservation = reservations.find(
    (reservation) => reservation.status !== "Pending",
  );
  const currentIntegration =
    integrationOptions.find((option) => option.value === integrationType) ??
    integrationOptions[2];

  const compactEvents = useMemo(
    () =>
      timeline.flatMap((event) => [
        { id: `${event.id}-a`, time: event.time, message: event.action },
        { id: `${event.id}-q`, time: event.time, message: event.queueflowUpdate },
        { id: `${event.id}-p`, time: event.time, message: event.predictionUpdate },
      ]),
    [timeline],
  );

  function recordEvent(
    action: string,
    queueflowUpdate: string,
    predictionUpdate: string,
    customerUpdate: string,
    impact?: CustomerImpact,
  ) {
    const nextMinute = eventMinute + 1;
    setEventMinute(nextMinute);
    setTimeline((events) => [
      {
        id: (events[0]?.id ?? 0) + 1,
        time: formatClock(nextMinute),
        action,
        queueflowUpdate,
        predictionUpdate,
        customerUpdate,
      },
      ...events,
    ]);
    if (impact) {
      setLatestImpact(impact);
    }
  }

  function buildImpact({
    action,
    changes,
    customerUpdate,
    inputsChanged,
    nextQueueLength = waitingGroups.length,
    nextSeats = availableSeats,
    nextWait = predictedWait,
    processing,
    reason,
  }: {
    action: string;
    changes: ImpactChange[];
    customerUpdate: string;
    inputsChanged: string[];
    nextQueueLength?: number;
    nextSeats?: number;
    nextWait?: number;
    processing: string;
    reason: string;
  }): CustomerImpact {
    return {
      action,
      processing,
      changes,
      inputsChanged,
      previousPrediction: predictedWait,
      newPrediction: nextWait,
      confidence: calculateConfidence(nextQueueLength, nextSeats),
      beforeAdvice: getSmartAdvice(
        predictedWait,
        waitingGroups.length,
        availableSeats,
      ),
      afterAdvice: getSmartAdvice(nextWait, nextQueueLength, nextSeats),
      reason,
      customerUpdate,
    };
  }

  function addWaitingGroup(source = "Staff added a waiting group") {
    const previousWait = predictedWait;
    const nextNumber = Math.max(...queue.map((group) => group.queueNumber), 24) + 1;
    const partySize = [2, 3, 4][queue.length % 3];
    const nextQueue = [
      ...queue,
      {
        id: Math.max(...queue.map((group) => group.id), 0) + 1,
        queueNumber: nextNumber,
        name: ["Hassan", "Nakamura", "Ibrahim"][queue.length % 3],
        partySize,
        status: "waiting" as const,
      },
    ];
    const nextWait = calculateWait(
      nextQueue.filter((group) => group.status === "waiting").length,
      effectiveCapacity,
      confirmedReservationCount,
    );
    setQueue(nextQueue);
    recordEvent(
      `${source}: Queue #${nextNumber}, party of ${partySize}`,
      `Queue length increased to ${waitingGroups.length + 1} groups`,
      `Predicted wait updated from ${previousWait} to ${nextWait} min`,
      `Customer app now shows ${waitingPeople + partySize} people waiting`,
      buildImpact({
        action: `${source}: Queue #${nextNumber}`,
        changes: [
          {
            label: "Queue",
            before: `${waitingGroups.length} groups`,
            after: `${waitingGroups.length + 1} groups`,
          },
          {
            label: "Predicted wait",
            before: `${previousWait} min`,
            after: `${nextWait} min`,
          },
        ],
        customerUpdate: "Queue length, predicted wait, and smart advice updated.",
        inputsChanged: ["Queue Length"],
        nextQueueLength: waitingGroups.length + 1,
        nextWait,
        processing: "QueueFlow added the party and recalculated queue demand",
        reason: "Queue volume increased while available capacity stayed the same.",
      }),
    );
  }

  function removeWaitingGroup() {
    const target = [...waitingGroups].reverse().find(
      (group) => group.name !== "QueueFlow Guest",
    );

    if (!target) {
      return;
    }

    const previousWait = predictedWait;
    const nextQueue = queue.filter((group) => group.id !== target.id);
    const nextWait = calculateWait(
      nextQueue.filter((group) => group.status === "waiting").length,
      effectiveCapacity,
      confirmedReservationCount,
    );
    setQueue(nextQueue);
    recordEvent(
      `Staff removed Queue #${target.queueNumber}`,
      `Queue length reduced to ${Math.max(0, waitingGroups.length - 1)} groups`,
      `Predicted wait updated from ${previousWait} to ${nextWait} min`,
      `Customer queue guidance refreshed automatically`,
      buildImpact({
        action: `Removed Queue #${target.queueNumber}`,
        processing: "QueueFlow removed the party and refreshed active demand",
        changes: [
          {
            label: "Queue",
            before: `${waitingGroups.length} groups`,
            after: `${waitingGroups.length - 1} groups`,
          },
          {
            label: "Predicted wait",
            before: `${previousWait} min`,
            after: `${nextWait} min`,
          },
        ],
        customerUpdate: "Customers now see a shorter queue and updated advice.",
        inputsChanged: ["Queue Length"],
        nextQueueLength: waitingGroups.length - 1,
        nextWait,
        reason: "One waiting group left the queue.",
      }),
    );
  }

  function callNextCustomer() {
    if (calledGroup) {
      return;
    }

    const target = waitingGroups[0];
    if (!target) {
      return;
    }

    const previousPosition = customerPosition;
    const nextQueue = queue.map((group) =>
      group.id === target.id ? { ...group, status: "called" as const } : group,
    );
    const nextWaiting = nextQueue.filter((group) => group.status === "waiting");
    const nextWait = calculateWait(
      nextWaiting.length,
      effectiveCapacity,
      confirmedReservationCount,
    );
    const nextPosition = getCustomerPosition(nextWaiting);
    const nextPositionLabel =
      target.name === "QueueFlow Guest" ? "Called" : `#${nextPosition}`;
    setQueue(nextQueue);
    recordEvent(
      `Staff called Queue #${target.queueNumber}`,
      `Queue length reduced to ${nextWaiting.length} groups`,
      `Predicted wait updated from ${predictedWait} to ${nextWait} min`,
      `Customer position moved from #${previousPosition} to ${nextPositionLabel}`,
      buildImpact({
        action: `Called Queue #${target.queueNumber}`,
        processing: "QueueFlow advanced every remaining customer position",
        changes: [
          {
            label: "Your position",
            before: `#${previousPosition}`,
            after: nextPositionLabel,
          },
          {
            label: "Predicted wait",
            before: `${predictedWait} min`,
            after: `${nextWait} min`,
          },
        ],
        customerUpdate: "Queue position improved and arrival guidance refreshed.",
        inputsChanged: ["Queue Length", "Queue Position"],
        nextQueueLength: nextWaiting.length,
        nextWait,
        reason: "The first party was called, moving the customer closer to service.",
      }),
    );
  }

  function closeCalledGroup(status: "seated" | "no_show") {
    const target = calledGroup;
    if (!target) {
      return;
    }

    const nextQueue = queue.map((group) =>
      group.id === target.id ? { ...group, status } : group,
    );
    setQueue(nextQueue);

    let nextAvailableTableCount = emptyTables.length;
    if (status === "seated") {
      const table = emptyTables.find((candidate) => candidate.capacity >= target.partySize);
      if (table) {
        nextAvailableTableCount -= 1;
        setTables((current) =>
          current.map((candidate) =>
            candidate.id === table.id
              ? { ...candidate, status: "Occupied" }
              : candidate,
          ),
        );
      }
    }
    const nextWait = calculateWait(
      waitingGroups.length,
      Math.max(1, nextAvailableTableCount + capacityAdjustment / 4),
      confirmedReservationCount,
    );

    recordEvent(
      `Queue #${target.queueNumber} marked ${status === "seated" ? "seated" : "no-show"}`,
      status === "seated"
        ? `Party assigned; ${Math.max(0, emptyTables.length - 1)} tables remain available`
        : "Called party removed from the active workflow",
      `Predicted wait updated from ${predictedWait} to ${nextWait} min`,
      status === "seated"
        ? "Next waiting customer is eligible to be called"
        : "Customer app removed the no-show party",
      buildImpact({
        action: `Queue #${target.queueNumber} marked ${status}`,
        processing:
          status === "seated"
            ? "QueueFlow closed the queue entry and occupied an available table"
            : "QueueFlow closed the queue entry as a no-show",
        changes: [
          {
            label: "Queue status",
            before: "Called",
            after: status === "seated" ? "Seated" : "No-show",
          },
          {
            label: "Predicted wait",
            before: `${predictedWait} min`,
            after: `${nextWait} min`,
          },
        ],
        customerUpdate: "The active queue and customer guidance were refreshed.",
        inputsChanged: ["Queue Length", "Available Tables", "Occupancy"],
        nextWait,
        reason:
          status === "seated"
            ? "A party was seated and one available table became occupied."
            : "A no-show was removed from the active service flow.",
      }),
    );
  }

  function updateTable(tableId: number, status: TableStatus) {
    const table = tables.find((candidate) => candidate.id === tableId);
    if (!table || table.status === status) {
      return;
    }

    const released = table.status !== "Empty" && status === "Empty";
    setTables((current) =>
      current.map((candidate) =>
        candidate.id === tableId ? { ...candidate, status } : candidate,
      ),
    );
    const nextEmptyCount =
      emptyTables.length + (released ? 1 : table.status === "Empty" ? -1 : 0);
    const nextWait = calculateWait(
      waitingGroups.length,
      Math.max(1, nextEmptyCount + capacityAdjustment / 4),
      confirmedReservationCount,
    );
    const nextSeats = Math.max(
      0,
      availableSeats +
        (released ? table.capacity : table.status === "Empty" ? -table.capacity : 0),
    );
    recordEvent(
      `Table ${tableId} changed from ${table.status} to ${status}`,
      released
        ? `Table ${tableId} released; available seats +${table.capacity}`
        : `Dining room status updated for Table ${tableId}`,
      `Predicted wait updated from ${predictedWait} to ${nextWait} min`,
      released
        ? "Next customer notified that seats opened"
        : "Seat availability refreshed in the customer app",
      buildImpact({
        action: `Table ${tableId}: ${table.status} to ${status}`,
        processing: released
          ? `QueueFlow opened ${table.capacity} seats`
          : "QueueFlow updated dining room availability",
        changes: [
          {
            label: "Available seats",
            before: `${availableSeats}`,
            after: `${nextSeats}`,
          },
          {
            label: "Predicted wait",
            before: `${predictedWait} min`,
            after: `${nextWait} min`,
          },
          {
            label: "Discovery signal",
            before: `${calculateDiscoveryScore(availableSeats, predictedWait)}`,
            after: `${calculateDiscoveryScore(nextSeats, nextWait)}`,
          },
        ],
        customerUpdate:
          "Seat availability, wait time, ranking signal, and advice updated.",
        inputsChanged: ["Available Tables", "Occupancy"],
        nextSeats,
        nextWait,
        reason: released
          ? "More seats became available, increasing service capacity."
          : "The dining room capacity changed.",
      }),
    );
  }

  function updateReservation(
    reservationId: number,
    status: ReservationStatus,
  ) {
    const reservation = reservations.find((item) => item.id === reservationId);
    if (!reservation || reservation.status === status) {
      return;
    }

    const nextConfirmedCount =
      confirmedReservationCount +
      (status === "Confirmed" ? 1 : 0) -
      (reservation.status === "Confirmed" ? 1 : 0);
    const nextWait = calculateWait(
      waitingGroups.length,
      effectiveCapacity,
      nextConfirmedCount,
    );
    setReservations((current) =>
      current.map((item) =>
        item.id === reservationId ? { ...item, status } : item,
      ),
    );
    recordEvent(
      `Reservation #${reservationId} ${status.toLowerCase()}`,
      `Reservation dashboard moved the booking to ${status}`,
      `Reservation demand changed prediction from ${predictedWait} to ${nextWait} min`,
      `Customer reservation status changed to ${status}`,
      buildImpact({
        action: `Reservation #${reservationId} ${status}`,
        processing: "QueueFlow updated the booking and reservation demand signal",
        changes: [
          {
            label: "Reservation status",
            before: reservation.status,
            after: status,
          },
          {
            label: "Predicted wait",
            before: `${predictedWait} min`,
            after: `${nextWait} min`,
          },
        ],
        customerUpdate: `Reservation status now displays ${status}.`,
        inputsChanged: ["Reservation Demand"],
        nextWait,
        reason:
          status === "Confirmed"
            ? "A confirmed reservation now reserves future dining capacity."
            : "The pending reservation no longer contributes to expected demand.",
      }),
    );
  }

  function assignReservationTable(reservationId: number, tableId: number) {
    const reservation = reservations.find((item) => item.id === reservationId);
    const table = tables.find((item) => item.id === tableId);
    if (!reservation || !table) {
      return;
    }

    const nextConfirmedCount =
      confirmedReservationCount + (reservation.status === "Confirmed" ? 0 : 1);
    const nextEmptyCount =
      emptyTables.length - (table.status === "Empty" ? 1 : 0);
    const nextSeats = Math.max(
      0,
      availableSeats - (table.status === "Empty" ? table.capacity : 0),
    );
    const nextWait = calculateWait(
      waitingGroups.length,
      Math.max(1, nextEmptyCount + capacityAdjustment / 4),
      nextConfirmedCount,
    );
    setReservations((current) =>
      current.map((item) =>
        item.id === reservationId
          ? { ...item, status: "Confirmed", tableId }
          : item,
      ),
    );
    setTables((current) =>
      current.map((item) =>
        item.id === tableId ? { ...item, status: "Reserved" } : item,
      ),
    );
    recordEvent(
      `Reservation #${reservationId} assigned to Table ${tableId}`,
      `Table ${tableId} marked reserved for ${reservation.time}`,
      `Capacity forecast changed from ${predictedWait} to ${nextWait} min`,
      `Customer app shows confirmed booking at Table ${tableId}`,
      buildImpact({
        action: `Assigned Reservation #${reservationId} to Table ${tableId}`,
        processing: "QueueFlow confirmed the booking and reserved table capacity",
        changes: [
          {
            label: "Reservation status",
            before: reservation.status,
            after: "Confirmed",
          },
          {
            label: "Available seats",
            before: `${availableSeats}`,
            after: `${nextSeats}`,
          },
          {
            label: "Predicted wait",
            before: `${predictedWait} min`,
            after: `${nextWait} min`,
          },
        ],
        customerUpdate: `Booking confirmed for Table ${tableId} at ${reservation.time}.`,
        inputsChanged: ["Reservation Demand", "Available Tables", "Occupancy"],
        nextSeats,
        nextWait,
        reason: "A table was reserved, reducing walk-in capacity for that period.",
      }),
    );
  }

  function toggleMenuItem(itemId: number) {
    const item = menu.find((candidate) => candidate.id === itemId);
    if (!item) {
      return;
    }

    const available = !item.available;
    setMenu((current) =>
      current.map((candidate) =>
        candidate.id === itemId ? { ...candidate, available } : candidate,
      ),
    );
    recordEvent(
      `${item.name} marked ${available ? "available" : "unavailable"}`,
      "Menu availability updated across QueueFlow",
      "No queue forecast change required",
      `${item.name} is now ${available ? "visible as available" : "marked sold out"}`,
      buildImpact({
        action: `${item.name} marked ${available ? "available" : "unavailable"}`,
        processing: "QueueFlow synchronized menu availability",
        changes: [
          {
            label: item.name,
            before: item.available ? "Available" : "Currently unavailable",
            after: available ? "Available" : "Currently unavailable",
          },
        ],
        customerUpdate: `${item.name} now displays ${
          available ? "Available" : "Currently unavailable"
        }.`,
        inputsChanged: ["Menu Availability"],
        reason: "Menu inventory changed; queue prediction was not affected.",
      }),
    );
  }

  function adjustCapacity(delta: number) {
    const nextAdjustment = Math.max(-8, Math.min(12, capacityAdjustment + delta));
    const nextCapacity = Math.max(1, emptyTables.length + nextAdjustment / 4);
    const nextWait = calculateWait(
      waitingGroups.length,
      nextCapacity,
      confirmedReservationCount,
    );
    setCapacityAdjustment(nextAdjustment);
    recordEvent(
      `${delta > 0 ? "Increased" : "Decreased"} modeled capacity by ${Math.abs(delta)} seats`,
      `Available capacity adjusted to ${Math.max(0, availableSeats + delta)} seats`,
      `Predicted wait updated from ${predictedWait} to ${nextWait} min`,
      `Best time to join changed to ${getBestTime(nextWait, waitingGroups.length, availableSeats + delta)}`,
      buildImpact({
        action: `${delta > 0 ? "Increased" : "Decreased"} modeled capacity`,
        processing: "QueueFlow recalculated service capacity",
        changes: [
          {
            label: "Available seats",
            before: `${availableSeats}`,
            after: `${Math.max(0, availableSeats + delta)}`,
          },
          {
            label: "Predicted wait",
            before: `${predictedWait} min`,
            after: `${nextWait} min`,
          },
        ],
        customerUpdate: "Wait time and smart queue advice updated immediately.",
        inputsChanged: ["Available Tables", "Occupancy"],
        nextSeats: Math.max(0, availableSeats + delta),
        nextWait,
        reason:
          delta > 0
            ? "Modeled service capacity increased."
            : "Modeled service capacity decreased.",
      }),
    );
  }

  function runIntegrationEvent() {
    if (integrationType === "queue_system") {
      addWaitingGroup("API received a new waiting group");
      return;
    }

    if (integrationType === "pos") {
      const occupied = tables.find((table) => table.status === "Occupied");
      if (occupied) {
        updateTable(occupied.id, "Empty");
      }
      return;
    }

    addWaitingGroup("Staff manually added a waiting group");
  }

  function resetDemo() {
    setIntegrationType("manual");
    setQueue(initialQueue);
    setTables(initialTables);
    setReservations(initialReservations);
    setMenu(initialMenu);
    setCapacityAdjustment(0);
    setEventMinute(12 * 60 + 5);
    setTimeline([
      {
        id: 1,
        time: "12:05",
        action: "Staff demo reset",
        queueflowUpdate: "Loaded 8 waiting groups and 3 available tables",
        predictionUpdate: "Baseline predicted wait set to 18 minutes",
        customerUpdate: "Customer app is showing queue position #4",
      },
    ]);
    setLatestImpact({
      action: "Restaurant demo reset",
      processing: "QueueFlow restored the baseline restaurant state",
      changes: [
        { label: "Queue", before: "Changed state", after: "8 groups" },
        { label: "Wait", before: "Changed prediction", after: "18 min" },
        { label: "Available seats", before: "Changed capacity", after: "12 seats" },
      ],
      inputsChanged: ["Queue Length", "Available Tables", "Occupancy"],
      previousPrediction: predictedWait,
      newPrediction: 18,
      confidence: 82,
      beforeAdvice: getSmartAdvice(
        predictedWait,
        waitingGroups.length,
        availableSeats,
      ),
      afterAdvice: "Wait 8 minutes before joining",
      reason: "The presentation returned to its initial operating state.",
      customerUpdate: "The customer app returned to the baseline preview.",
    });
  }

  return (
    <div className="space-y-8">
      <Card className="border-orange-400/35 bg-orange-500/[0.06] shadow-glow">
        <div className="grid gap-6 xl:grid-cols-[1fr_auto] xl:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="live">Demo live</Badge>
              <p className="text-sm font-semibold text-stone-400">
                Restaurant: Sakura Sushi Halal
              </p>
            </div>
            <h2 className="mt-4 text-2xl font-bold text-cream">
              Select restaurant integration type
            </h2>
            <p className="mt-2 max-w-3xl leading-7 text-stone-300">
              {currentIntegration.description}
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {integrationOptions.map((option) => (
                <button
                  aria-pressed={integrationType === option.value}
                  className={`min-h-24 rounded-lg border p-4 text-left transition ${
                    integrationType === option.value
                      ? "border-orange-300 bg-orange-500/15 text-cream"
                      : "border-white/10 bg-stone-950/45 text-stone-300 hover:border-orange-400/35"
                  }`}
                  key={option.value}
                  onClick={() => {
                    setIntegrationType(option.value);
                    recordEvent(
                      `Integration switched to ${option.label}`,
                      `${option.shortLabel} workflow is now active`,
                      "Prediction inputs remain connected to live restaurant state",
                      "Customer app continues updating without interruption",
                    );
                  }}
                  type="button"
                >
                  <span className="text-xs font-bold uppercase text-orange-300">
                    {option.shortLabel}
                  </span>
                  <span className="mt-2 block font-bold">{option.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <Button onClick={runIntegrationEvent}>
              {currentIntegration.eventLabel}
            </Button>
            <Button onClick={resetDemo} variant="secondary">
              Reset demo
            </Button>
          </div>
        </div>
      </Card>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Metric label="Waiting groups" value={`${waitingGroups.length}`} />
        <Metric label="Waiting people" value={`${waitingPeople}`} />
        <Metric label="Average wait" value={`${predictedWait} min`} />
        <Metric label="Available tables" value={`${emptyTables.length}`} />
        <Metric label="Reservations today" value="14" />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="space-y-8">
          <Card>
            <SectionHeading
              badge="Queue management demo"
              title="Current virtual queue"
              description="Every queue action updates wait time, queue position, and the customer preview."
            />
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <Button onClick={() => addWaitingGroup()} size="sm">
                Add Waiting Group
              </Button>
              <Button onClick={removeWaitingGroup} size="sm" variant="secondary">
                Remove Waiting Group
              </Button>
              <Button
                disabled={Boolean(calledGroup) || waitingGroups.length === 0}
                onClick={callNextCustomer}
                size="sm"
                variant="secondary"
              >
                Call Next Customer
              </Button>
              <Button
                disabled={!calledGroup}
                onClick={() => closeCalledGroup("seated")}
                size="sm"
                variant="secondary"
              >
                Mark Seated
              </Button>
              <Button
                disabled={!calledGroup}
                onClick={() => closeCalledGroup("no_show")}
                size="sm"
                variant="secondary"
              >
                Mark No-show
              </Button>
            </div>
            <div className="mt-6 overflow-x-auto">
              <div className="min-w-[680px] space-y-2">
                {queue
                  .filter(
                    (group) =>
                      group.status === "waiting" || group.status === "called",
                  )
                  .map((group) => (
                    <div
                      className={`grid grid-cols-[5rem_1fr_7rem_7rem] items-center gap-3 rounded-lg border p-3 ${
                        group.name === "QueueFlow Guest"
                          ? "border-orange-400/40 bg-orange-500/10"
                          : "border-white/10 bg-stone-950/45"
                      }`}
                      key={group.id}
                    >
                      <p className="font-bold text-orange-300">
                        #{group.queueNumber}
                      </p>
                      <p className="font-semibold text-cream">{group.name}</p>
                      <p className="text-sm text-stone-400">
                        Party of {group.partySize}
                      </p>
                      <Badge tone={group.status === "called" ? "live" : "default"}>
                        {group.status}
                      </Badge>
                    </div>
                  ))}
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeading
              badge="Table management demo"
              title="Dining room status"
              description="Release or reserve tables and watch capacity feed the queue prediction."
            />
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {tables.map((table) => (
                <div
                  className="rounded-lg border border-white/10 bg-stone-950/45 p-4"
                  key={table.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xl font-bold text-cream">
                        Table {table.id}
                      </p>
                      <p className="mt-1 text-sm text-stone-400">
                        {table.capacity} seats
                      </p>
                    </div>
                    <StatusBadge status={table.status} />
                  </div>
                  <label className="mt-4 block">
                    <span className="sr-only">Table {table.id} status</span>
                    <select
                      className="w-full rounded-lg border border-white/10 bg-coal px-3 py-2 text-sm font-semibold text-cream outline-none focus:border-orange-300"
                      onChange={(event) =>
                        updateTable(table.id, event.target.value as TableStatus)
                      }
                      value={table.status}
                    >
                      {tableStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeading
              badge="Reservation demo"
              title="Pending reservations"
              description="Confirm, reject, or assign a real table in the simulated dining room."
            />
            <div className="mt-5 space-y-4">
              {reservations.map((reservation) => (
                <div
                  className="grid gap-4 rounded-lg border border-white/10 bg-stone-950/45 p-4 lg:grid-cols-[1fr_auto] lg:items-center"
                  key={reservation.id}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-xl font-bold text-cream">
                        Reservation #{reservation.id}
                      </p>
                      <StatusBadge status={reservation.status} />
                    </div>
                    <p className="mt-2 text-sm text-stone-300">
                      {reservation.guest} · Party of {reservation.partySize} ·{" "}
                      {reservation.time}
                    </p>
                    {reservation.tableId ? (
                      <p className="mt-2 text-sm font-semibold text-orange-300">
                        Assigned to Table {reservation.tableId}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={() =>
                        updateReservation(reservation.id, "Confirmed")
                      }
                      size="sm"
                    >
                      Confirm
                    </Button>
                    <Button
                      onClick={() => updateReservation(reservation.id, "Rejected")}
                      size="sm"
                      variant="secondary"
                    >
                      Reject
                    </Button>
                    <select
                      aria-label={`Assign table to reservation ${reservation.id}`}
                      className="h-10 rounded-lg border border-orange-400/35 bg-orange-500/10 px-3 text-sm font-bold text-orange-200 outline-none focus:border-orange-300"
                      onChange={(event) => {
                        const tableId = Number(event.target.value);
                        if (tableId) {
                          assignReservationTable(reservation.id, tableId);
                        }
                      }}
                      value={reservation.tableId ?? ""}
                    >
                      <option value="">Assign Table</option>
                      {tables
                        .filter(
                          (table) =>
                            table.capacity >= reservation.partySize &&
                            (table.status === "Empty" ||
                              table.id === reservation.tableId),
                        )
                        .map((table) => (
                          <option key={table.id} value={table.id}>
                            Table {table.id}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeading
              badge="Menu management demo"
              title="Customer menu availability"
              description="Toggle menu inventory and see the customer-side menu update instantly."
            />
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {menu.map((item) => (
                <div
                  className="rounded-lg border border-white/10 bg-stone-950/45 p-4"
                  key={item.id}
                >
                  <Badge tone={item.available ? "live" : "default"}>
                    {item.available ? "Available" : "Unavailable"}
                  </Badge>
                  <h3 className="mt-4 text-lg font-bold text-cream">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-sm text-stone-400">
                    {item.category} · {item.price}
                  </p>
                  <Button
                    className="mt-4 w-full"
                    onClick={() => toggleMenuItem(item.id)}
                    size="sm"
                    variant="secondary"
                  >
                    Mark {item.available ? "unavailable" : "available"}
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeading
              badge="AI prediction demo"
              title="Explainable wait-time controls"
              description="Change queue demand or available capacity and recalculate the customer recommendation."
            />
            <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1fr]">
              <div className="grid grid-cols-2 gap-3">
                <Button onClick={() => addWaitingGroup("AI demo increased queue")} size="sm">
                  Increase Queue
                </Button>
                <Button onClick={removeWaitingGroup} size="sm" variant="secondary">
                  Decrease Queue
                </Button>
                <Button onClick={() => adjustCapacity(4)} size="sm">
                  Increase Capacity
                </Button>
                <Button
                  onClick={() => adjustCapacity(-4)}
                  size="sm"
                  variant="secondary"
                >
                  Decrease Capacity
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <PredictionInput label="Queue length" value={`${waitingGroups.length} groups`} />
                <PredictionInput label="Capacity" value={`${availableSeats} seats`} />
                <PredictionInput label="Time of day" value={formatClock(eventMinute)} />
                <PredictionInput label="Crowd level" value={crowdLevel} />
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-orange-400/30 bg-orange-500/10 p-5">
                <p className="text-sm font-semibold text-orange-200">Output</p>
                <p className="mt-2 text-4xl font-bold text-cream">
                  {predictedWait} min
                </p>
                <p className="mt-2 text-sm text-stone-300">
                  Predicted wait time
                </p>
              </div>
              <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 p-5">
                <p className="text-sm font-semibold text-emerald-200">
                  Best time to join
                </p>
                <p className="mt-2 text-2xl font-bold text-cream">{bestTime}</p>
                <p className="mt-2 text-sm text-stone-300">
                  Based on queue length, available capacity, and service pace.
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeading
              badge="Presentation event log"
              title="Operational events"
              description="A timestamped view of the latest staff, system, and prediction updates."
            />
            <div className="mt-5 max-h-[28rem] space-y-2 overflow-y-auto pr-2">
              {compactEvents.slice(0, 18).map((event) => (
                <div
                  className="grid grid-cols-[4rem_1fr] gap-3 rounded-lg bg-stone-950/45 p-3"
                  key={event.id}
                >
                  <p className="font-mono text-sm font-bold text-orange-300">
                    {event.time}
                  </p>
                  <p className="text-sm text-stone-300">{event.message}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside className="xl:sticky xl:top-5 xl:h-fit">
          <Card className="border-orange-400/35 shadow-glow">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Badge tone="live">Customer View Preview</Badge>
                <h2 className="mt-4 text-2xl font-bold text-cream">
                  Sakura Sushi Halal
                </h2>
              </div>
              <span className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.8)]" />
            </div>
            <div className="mt-5 rounded-lg border border-orange-400/30 bg-orange-500/10 p-4">
              <p className="text-xs font-bold uppercase text-orange-200">
                Latest staff action
              </p>
              <p className="mt-2 text-lg font-bold text-cream">
                {latestImpact.action}
              </p>
              <div className="mt-4 space-y-2">
                {latestImpact.changes.map((change) => (
                  <ImpactChangeRow change={change} key={change.label} />
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-white/10 bg-stone-950/45 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase text-stone-400">
                  AI recalculated
                </p>
                <Badge tone="live">{latestImpact.confidence}% confidence</Badge>
              </div>
              <p className="mt-4 text-xs font-semibold text-stone-500">
                Inputs changed
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {latestImpact.inputsChanged.map((input) => (
                  <span
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-stone-300"
                    key={input}
                  >
                    {input}
                  </span>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <ImpactMetric
                  label="Previous"
                  value={`${latestImpact.previousPrediction} min`}
                />
                <ImpactMetric
                  label="New"
                  value={`${latestImpact.newPrediction} min`}
                />
                <ImpactMetric label="Occupancy" value={`${occupancy}%`} />
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-emerald-400/25 bg-emerald-500/10 p-4">
              <p className="text-xs font-bold uppercase text-emerald-200">
                Smart queue timing preview
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                <AdviceState label="Before" value={latestImpact.beforeAdvice} />
                <AdviceState label="After" value={latestImpact.afterAdvice} />
              </div>
              <p className="mt-3 text-sm leading-6 text-stone-300">
                <span className="font-bold text-cream">Reason:</span>{" "}
                {latestImpact.reason}
              </p>
            </div>

            <div className="mt-4 rounded-lg border border-white/10 bg-stone-950/45 p-4">
              <p className="text-xs font-bold uppercase text-stone-400">
                Live event flow
              </p>
              <div className="mt-3 space-y-2">
                <CompactFlowStep label="Staff Action" value={latestImpact.action} />
                <FlowArrow />
                <CompactFlowStep
                  label="QueueFlow Processing"
                  value={latestImpact.processing}
                />
                <FlowArrow />
                <CompactFlowStep
                  label="Prediction Update"
                  value={`${latestImpact.previousPrediction} min to ${latestImpact.newPrediction} min`}
                />
                <FlowArrow />
                <CompactFlowStep
                  label="Customer App Update"
                  value={latestImpact.customerUpdate}
                />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase text-stone-400">
                Live customer state
              </p>
              <span className="text-xs font-semibold text-emerald-300">
                Updated instantly
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <PreviewMetric label="Queue" value={`${waitingGroups.length} groups`} />
              <PreviewMetric label="Wait" value={`${predictedWait} min`} />
              <PreviewMetric label="Seats" value={`${availableSeats}`} />
              <PreviewMetric label="Your position" value={customerPositionLabel} />
            </div>
            <div className="mt-4 rounded-lg border border-orange-400/25 bg-orange-500/10 p-4">
              <p className="text-xs font-bold uppercase text-orange-200">
                Queue recommendation
              </p>
              <p className="mt-2 text-xl font-bold text-cream">{bestTime}</p>
              <p className="mt-2 text-sm leading-6 text-stone-300">
                {getRecommendationReason(predictedWait, availableSeats)}
              </p>
            </div>
            <div className="mt-4 rounded-lg border border-white/10 bg-stone-950/45 p-4">
              <p className="text-xs font-bold uppercase text-stone-400">
                Reservation status
              </p>
              <p className="mt-2 font-bold text-cream">
                {customerReservation
                  ? `#${customerReservation.id} ${customerReservation.status}`
                  : "Reservation pending"}
              </p>
              {customerReservation?.tableId ? (
                <p className="mt-1 text-sm text-orange-300">
                  Table {customerReservation.tableId} ·{" "}
                  {customerReservation.time}
                </p>
              ) : null}
            </div>
            <div className="mt-4">
              <p className="text-xs font-bold uppercase text-stone-400">
                Menu preview
              </p>
              <div className="mt-3 space-y-2">
                {menu.map((item) => (
                  <div
                    className="flex items-center justify-between gap-3 rounded-lg bg-stone-950/45 p-3"
                    key={item.id}
                  >
                    <div>
                      <p className="text-sm font-semibold text-cream">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">{item.price}</p>
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        item.available ? "text-emerald-300" : "text-orange-300"
                      }`}
                    >
                      {item.available ? "Available" : "Currently unavailable"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </aside>
      </div>

      <section>
        <SectionHeading
          badge="Presentation mode"
          title="See every action travel through the QueueFlow ecosystem"
          description="Use this timeline to explain the complete restaurant-to-customer update path."
        />
        <div className="mt-5 space-y-5">
          {timeline.slice(0, 6).map((event) => (
            <Card className="overflow-hidden p-0" key={event.id}>
              <div className="grid lg:grid-cols-[6rem_repeat(4,minmax(0,1fr))]">
                <div className="flex items-center justify-center border-b border-white/10 bg-orange-500/10 p-4 font-mono font-bold text-orange-300 lg:border-b-0 lg:border-r">
                  {event.time}
                </div>
                <TimelineStep label="Staff Action" value={event.action} />
                <TimelineStep
                  label="QueueFlow Update"
                  value={event.queueflowUpdate}
                />
                <TimelineStep
                  label="AI Prediction Update"
                  value={event.predictionUpdate}
                />
                <TimelineStep
                  label="Customer App Update"
                  value={event.customerUpdate}
                  last
                />
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-cream">{value}</p>
    </Card>
  );
}

function SectionHeading({
  badge,
  description,
  title,
}: {
  badge: string;
  description: string;
  title: string;
}) {
  return (
    <div>
      <Badge>{badge}</Badge>
      <h2 className="mt-4 text-2xl font-bold text-cream">{title}</h2>
      <p className="mt-2 max-w-3xl leading-7 text-stone-300">{description}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={status === "Empty" || status === "Confirmed" ? "live" : "default"}>
      {status}
    </Badge>
  );
}

function PredictionInput({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-stone-950/45 p-4">
      <p className="text-xs text-stone-400">{label}</p>
      <p className="mt-2 font-bold text-cream">{value}</p>
    </div>
  );
}

function ImpactChangeRow({ change }: { change: ImpactChange }) {
  return (
    <div className="grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-lg bg-stone-950/45 p-3">
      <p className="text-xs font-semibold text-stone-300">{change.label}</p>
      <p className="text-xs text-stone-500">{change.before}</p>
      <p className="text-sm font-bold text-orange-300">{change.after}</p>
    </div>
  );
}

function ImpactMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-h-20 rounded-lg border border-white/10 bg-white/[0.04] p-3">
      <p className="text-[11px] text-stone-500">{label}</p>
      <p className="mt-2 text-sm font-bold text-cream">{value}</p>
    </div>
  );
}

function AdviceState({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-emerald-400/15 bg-black/20 p-3">
      <p className="text-[11px] font-bold uppercase text-emerald-200">{label}</p>
      <p className="mt-2 text-sm font-bold text-cream">{value}</p>
    </div>
  );
}

function CompactFlowStep({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
      <p className="text-[11px] font-bold uppercase text-orange-300">{label}</p>
      <p className="mt-1 text-xs leading-5 text-stone-300">{value}</p>
    </div>
  );
}

function FlowArrow() {
  return (
    <div aria-hidden="true" className="text-center text-sm font-black text-orange-400">
      ↓
    </div>
  );
}

function PreviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-h-24 rounded-lg border border-white/10 bg-stone-950/55 p-3">
      <p className="text-xs text-stone-400">{label}</p>
      <p className="mt-2 text-xl font-bold text-cream">{value}</p>
    </div>
  );
}

function TimelineStep({
  label,
  last = false,
  value,
}: {
  label: string;
  last?: boolean;
  value: string;
}) {
  return (
    <div
      className={`relative min-h-32 border-b border-white/10 p-5 lg:border-b-0 ${
        last ? "" : "lg:border-r"
      }`}
    >
      <p className="text-xs font-bold uppercase text-orange-300">{label}</p>
      <p className="mt-3 text-sm leading-6 text-stone-300">{value}</p>
      {!last ? (
        <span
          aria-hidden="true"
          className="absolute -bottom-3 left-1/2 z-10 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full bg-orange-500 text-sm font-black text-stone-950 lg:-right-3 lg:bottom-auto lg:left-auto lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0"
        >
          ↓
        </span>
      ) : null}
    </div>
  );
}

function calculateWait(
  queueLength: number,
  availableCapacity: number,
  confirmedReservations = 0,
) {
  if (queueLength === 0) {
    return 0;
  }

  return Math.max(
    3,
    Math.round(
      queueLength * 2.5 -
        Math.min(availableCapacity, 8) * 0.67 +
        confirmedReservations * 2,
    ),
  );
}

function getCrowdLevel(wait: number) {
  if (wait <= 8) {
    return "Low crowd";
  }
  if (wait <= 16) {
    return "Moderate crowd";
  }

  return "High crowd";
}

function getBestTime(wait: number, queueLength: number, seats: number) {
  if (queueLength === 0 || seats >= queueLength * 3) {
    return "Restaurant Available Now";
  }
  if (wait <= 8) {
    return "Join Now";
  }
  if (wait <= 16) {
    return "Join in 10 Minutes";
  }

  return "Wait Before Joining";
}

function getRecommendationReason(wait: number, seats: number) {
  if (wait === 0) {
    return "Tables are available and no active queue remains.";
  }
  if (seats >= 8) {
    return "Available capacity is moving the queue faster than normal.";
  }
  if (wait <= 12) {
    return "The current queue and seating pace are closely balanced.";
  }

  return "Demand is high relative to the seats currently available.";
}

function getSmartAdvice(wait: number, queueLength: number, seats: number) {
  if (queueLength === 0 || wait === 0) {
    return "Restaurant available now";
  }
  if (wait <= 8) {
    return "Start heading now";
  }
  if (seats >= queueLength * 3 || wait <= 14) {
    return "Join now";
  }
  if (wait <= 20) {
    return "Wait 8 minutes before joining";
  }

  return "Join later";
}

function calculateConfidence(queueLength: number, seats: number) {
  return Math.max(
    74,
    Math.min(94, Math.round(88 - queueLength * 0.7 + Math.min(seats, 16) * 0.4)),
  );
}

function calculateDiscoveryScore(seats: number, wait: number) {
  return Math.max(60, Math.min(98, Math.round(80 + seats * 0.7 - wait * 0.35)));
}

function getCustomerPosition(waitingGroups: QueueGroup[]) {
  const position = waitingGroups.findIndex(
    (group) => group.name === "QueueFlow Guest",
  );

  return position >= 0 ? position + 1 : 0;
}

function formatClock(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}
