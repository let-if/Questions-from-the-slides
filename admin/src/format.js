export const birr = (n) => `${Number(n).toLocaleString("en-US")} birr`;

export const dateTime = (iso) =>
  new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const dateOnly = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export const PLAN_LABEL = { MONTHLY: "Monthly", YEARLY: "Yearly" };
export const METHOD_LABEL = { CBE: "CBE", TELEBIRR: "Telebirr" };
