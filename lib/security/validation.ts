const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function requireText(
  value: FormDataEntryValue | null | undefined,
  field: string,
  maxLength: number,
) {
  const text = String(value ?? "").trim();

  if (!text || text.length > maxLength) {
    throw new Error(`${field} is required and must be at most ${maxLength} characters.`);
  }

  return text;
}

export function optionalText(
  value: FormDataEntryValue | null | undefined,
  field: string,
  maxLength: number,
) {
  const text = String(value ?? "").trim();

  if (text.length > maxLength) {
    throw new Error(`${field} must be at most ${maxLength} characters.`);
  }

  return text;
}

export function requireEmail(value: FormDataEntryValue | null | undefined) {
  const email = requireText(value, "Email", 254).toLowerCase();

  if (!emailPattern.test(email)) {
    throw new Error("Enter a valid email address.");
  }

  return email;
}

export function optionalEmail(value: FormDataEntryValue | null | undefined) {
  const email = optionalText(value, "Email", 254).toLowerCase();

  if (email && !emailPattern.test(email)) {
    throw new Error("Enter a valid email address.");
  }

  return email;
}

export function requireUuid(
  value: FormDataEntryValue | null | undefined,
  field: string,
) {
  const id = requireText(value, field, 36);

  if (!uuidPattern.test(id)) {
    throw new Error(`${field} is invalid.`);
  }

  return id;
}

export function requireInteger(
  value: FormDataEntryValue | null | undefined,
  field: string,
  minimum: number,
  maximum: number,
) {
  const number = Number(value);

  if (!Number.isInteger(number) || number < minimum || number > maximum) {
    throw new Error(`${field} must be between ${minimum} and ${maximum}.`);
  }

  return number;
}

export function requireMoney(
  value: FormDataEntryValue | null | undefined,
  field: string,
  maximum: number,
) {
  const number = Number(value);

  if (!Number.isFinite(number) || number < 0 || number > maximum) {
    throw new Error(`${field} must be between 0 and ${maximum}.`);
  }

  return Math.round(number * 100);
}

export function requireEnum<T extends string>(
  value: FormDataEntryValue | null | undefined,
  field: string,
  allowed: readonly T[],
) {
  const candidate = String(value ?? "");

  if (!allowed.includes(candidate as T)) {
    throw new Error(`${field} is invalid.`);
  }

  return candidate as T;
}

export function requireSlug(value: FormDataEntryValue | null | undefined) {
  const slug = requireText(value, "Restaurant slug", 80).toLowerCase();

  if (!slugPattern.test(slug)) {
    throw new Error("Restaurant slug may only contain lowercase letters, numbers, and hyphens.");
  }

  return slug;
}

export function requireTime(value: FormDataEntryValue | null | undefined, field: string) {
  const time = requireText(value, field, 5);

  if (!timePattern.test(time)) {
    throw new Error(`${field} must use HH:MM format.`);
  }

  return time;
}

export function requireFutureReservationDateTime(
  dateValue: FormDataEntryValue | null | undefined,
  timeValue: FormDataEntryValue | null | undefined,
) {
  const date = requireText(dateValue, "Reservation date", 10);
  const time = requireTime(timeValue, "Reservation time");
  const reservationTime = new Date(`${date}T${time}:00`);
  const maximum = Date.now() + 366 * 24 * 60 * 60 * 1000;

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(reservationTime.getTime()) ||
    reservationTime.getTime() < Date.now() + 30 * 60 * 1000 ||
    reservationTime.getTime() > maximum
  ) {
    throw new Error("Reservation must be between 30 minutes and one year from now.");
  }

  return { date, time };
}

export function optionalHttpUrl(
  value: FormDataEntryValue | null | undefined,
  field: string,
) {
  const candidate = optionalText(value, field, 2048);

  if (!candidate) {
    return "";
  }

  const url = new URL(candidate);

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`${field} must be an HTTP or HTTPS URL.`);
  }

  return url.toString();
}
