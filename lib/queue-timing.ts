export type QueueJoinRecommendation =
  | "Join Now"
  | "Join in 10 Minutes"
  | "Wait Before Joining"
  | "Restaurant Available Now";

export type QueueDashboardAction =
  | "Stay nearby"
  | "Start heading now"
  | "You are next"
  | "Too early to go"
  | "Risk of missing your turn";

export type SmartQueueAdvice = {
  recommendation: QueueJoinRecommendation;
  message: string;
  reason: string;
  estimatedWaitMinutes: number;
  travelTimeMinutes: number;
  predictedWaitUponArrival: number;
  waitBeforeJoiningMinutes: number;
  evaluatedAtLabel: string;
};

export type QueueArrivalAlert = {
  title: string;
  message: string;
  action: QueueDashboardAction;
  tone: "default" | "live";
};

const travelTimesBySlug: Record<string, number> = {
  "sakura-halal-ramen": 18,
  "ginza-sushi-salaam": 12,
  "asakusa-spice-darbar": 16,
  "ueno-lahore-kitchen": 21,
  "shibuya-kebab-house": 9,
  "ikebukuro-noor-mandi": 20,
  "okachimachi-dhaka-table": 14,
  "akihabara-halal-ramen-lab": 11,
  "roppongi-istanbul-grill": 17,
  "shin-okubo-biryani-terrace": 13,
  "saffron-lane-grill": 18,
  "noor-table": 12,
  "tandoor-station": 20,
};

export function getMockTravelTimeMinutes(slug: string) {
  return travelTimesBySlug[slug] ?? 15;
}

export function calculateSmartQueueAdvice({
  estimatedWaitMinutes,
  queueLength,
  queuePosition,
  seatingPace,
  travelTimeMinutes,
  currentTime = new Date(),
}: {
  estimatedWaitMinutes: number;
  queueLength: number;
  queuePosition: number;
  seatingPace: string;
  travelTimeMinutes: number;
  currentTime?: Date;
}): SmartQueueAdvice {
  const wait = Math.max(0, estimatedWaitMinutes);
  const travel = Math.max(1, travelTimeMinutes);
  const predictedWaitUponArrival = Math.max(0, wait - travel);
  const difference = travel - wait;

  if (queueLength === 0 || wait <= 3) {
    return {
      recommendation: "Restaurant Available Now",
      message: "There is little or no queue. You can head to the restaurant now.",
      reason: buildReason(travel, queueLength, seatingPace, predictedWaitUponArrival),
      estimatedWaitMinutes: wait,
      travelTimeMinutes: travel,
      predictedWaitUponArrival,
      waitBeforeJoiningMinutes: 0,
      evaluatedAtLabel: formatCurrentTime(currentTime),
    };
  }

  if (difference > 3) {
    const waitBeforeJoiningMinutes = Math.max(1, Math.round(difference));

    return {
      recommendation:
        waitBeforeJoiningMinutes <= 10 ? "Join in 10 Minutes" : "Wait Before Joining",
      message: "If you join now, your turn may come before you arrive.",
      reason: `Wait about ${waitBeforeJoiningMinutes} minutes before joining. ${buildReason(
        travel,
        queueLength,
        seatingPace,
        predictedWaitUponArrival,
      )}`,
      estimatedWaitMinutes: wait,
      travelTimeMinutes: travel,
      predictedWaitUponArrival,
      waitBeforeJoiningMinutes,
      evaluatedAtLabel: formatCurrentTime(currentTime),
    };
  }

  if (Math.abs(difference) <= 3) {
    return {
      recommendation: "Join Now",
      message: "Good time to join. Your turn should be close to your arrival.",
      reason: buildReason(travel, queueLength, seatingPace, predictedWaitUponArrival),
      estimatedWaitMinutes: wait,
      travelTimeMinutes: travel,
      predictedWaitUponArrival,
      waitBeforeJoiningMinutes: 0,
      evaluatedAtLabel: formatCurrentTime(currentTime),
    };
  }

  return {
    recommendation:
      wait - travel > 18 && queuePosition > 8
        ? "Join in 10 Minutes"
        : "Join Now",
    message: "You can join now and arrive closer to your turn.",
    reason: buildReason(travel, queueLength, seatingPace, predictedWaitUponArrival),
    estimatedWaitMinutes: wait,
    travelTimeMinutes: travel,
    predictedWaitUponArrival,
    waitBeforeJoiningMinutes: wait - travel > 18 && queuePosition > 8 ? 10 : 0,
    evaluatedAtLabel: formatCurrentTime(currentTime),
  };
}

export function calculateQueueArrivalAlert({
  queuePosition,
  quotedWaitMinutes,
  status,
  travelTimeMinutes,
}: {
  queuePosition: number;
  quotedWaitMinutes: number;
  status: "waiting" | "called" | "seated" | "cancelled" | "no_show";
  travelTimeMinutes: number;
}): QueueArrivalAlert {
  if (status === "called" || queuePosition === 1) {
    return {
      title: "You are next in line",
      message: "Head to the restaurant entrance and be ready for the host.",
      action: "You are next",
      tone: "live",
    };
  }

  const remainingWait = Math.max(
    0,
    quotedWaitMinutes + Math.max(queuePosition - 1, 0) * 3,
  );

  if (travelTimeMinutes > remainingWait + 3) {
    return {
      title: "You may be late if you start now",
      message: "Leave now and monitor your queue position while travelling.",
      action: "Risk of missing your turn",
      tone: "default",
    };
  }

  if (Math.abs(remainingWait - travelTimeMinutes) <= 4 || queuePosition <= 3) {
    return {
      title: "You should start heading to the restaurant",
      message: "Your estimated travel time is close to the remaining queue wait.",
      action: "Start heading now",
      tone: "live",
    };
  }

  if (remainingWait - travelTimeMinutes > 15) {
    return {
      title: "Your turn is coming soon",
      message: "You have time before leaving. Keep this dashboard open for updates.",
      action: "Too early to go",
      tone: "default",
    };
  }

  return {
    title: "Your turn is coming soon",
    message: "Stay nearby and be ready to head over as your position changes.",
    action: "Stay nearby",
    tone: "live",
  };
}

function buildReason(
  travelTimeMinutes: number,
  queueLength: number,
  seatingPace: string,
  predictedWaitUponArrival: number,
) {
  return `Based on ${travelTimeMinutes} minutes of travel, ${queueLength} waiting groups, ${seatingPace.toLowerCase()}, and about ${predictedWaitUponArrival} minutes of wait when you arrive.`;
}

function formatCurrentTime(currentTime: Date) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  }).format(currentTime);
}
