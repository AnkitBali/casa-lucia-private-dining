import { spaces as defaultSpaces, type Space } from "./content";

export type SpaceInfo = Pick<Space, "id" | "name" | "seated" | "standing">;

export const spaceOptions = (spaces: SpaceInfo[]) => [
  ...spaces.map((s) => ({ value: s.id as string, label: s.name })),
  { value: "unsure", label: "Not sure yet" },
];

export type EnquiryValues = {
  name: string;
  email: string;
  phone: string;
  date: string;
  guests: string;
  space: string;
  occasion: string;
  message: string;
};

export type EnquiryErrors = Partial<Record<keyof EnquiryValues, string>>;

export const emptyValues: EnquiryValues = {
  name: "",
  email: "",
  phone: "",
  date: "",
  guests: "",
  space: "",
  occasion: "",
  message: "",
};

/** Today's date in Sydney as YYYY-MM-DD. */
export function todaySydney(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Sydney",
  }).format(new Date());
}

/** Shared by the browser and the server action so the rules never drift. */
export function validateEnquiry(
  v: EnquiryValues,
  spaces: SpaceInfo[] = defaultSpaces,
  today = todaySydney(),
): EnquiryErrors {
  const e: EnquiryErrors = {};

  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  else if (v.name.length > 100) e.name = "Name is too long.";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()) || v.email.length > 254)
    e.email = "Please enter a valid email address.";

  const digits = v.phone.replace(/\D/g, "");
  if (!/^[0-9+()\-\s]+$/.test(v.phone) || digits.length < 8 || digits.length > 15)
    e.phone = "Please enter a valid phone number.";

  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(v.date) && !Number.isNaN(Date.parse(v.date));
  if (!dateOk) e.date = "Please choose a preferred date.";
  else if (v.date < today) e.date = "Please choose a date in the future.";

  const guests = Number(v.guests);
  if (!/^\d+$/.test(v.guests) || guests < 1) e.guests = "Please enter the number of guests.";
  else if (guests > 120) e.guests = "We host up to 120 guests. Please tell us more in the message.";

  if (!spaceOptions(spaces).some((o) => o.value === v.space)) e.space = "Please choose a space.";

  if (!v.occasion.trim()) e.occasion = "Please choose an occasion.";

  if (v.message.length > 1000) e.message = "Message must be 1000 characters or fewer.";

  // Cross-field rules, only when the individual fields are valid.
  if (!e.space && !e.guests) {
    const space = spaces.find((s) => s.id === v.space);
    if (space && guests > space.standing)
      e.guests = `${space.name} holds up to ${space.standing} guests (${space.seated} seated).`;
  }
  if (!e.space && !e.date && v.space === "whole") {
    // Day of week from the calendar date, independent of server timezone.
    const day = new Date(`${v.date}T00:00:00Z`).getUTCDay();
    if (day !== 0 && day !== 1)
      e.date = "Whole-restaurant hire is for Sundays and Mondays only.";
  }
  return e;
}
