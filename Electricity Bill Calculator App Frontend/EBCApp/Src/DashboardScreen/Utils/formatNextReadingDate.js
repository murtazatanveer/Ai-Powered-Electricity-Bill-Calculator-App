const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const getOrdinalSuffix = (day) => {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return "th";
  const mod10 = day % 10;
  if (mod10 === 1) return "st";
  if (mod10 === 2) return "nd";
  if (mod10 === 3) return "rd";
  return "th";
};

/**
 * Formats a day-of-month reading date (1..31) into the next upcoming exact
 * calendar date relative to `now` (e.g., "14th Dec 2026").
 */
export const formatNextReadingDate = (readingDay, now = new Date()) => {
  const dayNum = Number(readingDay);
  if (!Number.isFinite(dayNum) || dayNum < 1 || dayNum > 31) {
    return "-";
  }

  const targetDay = Math.floor(dayNum);
  let year = now.getFullYear();
  let month = now.getMonth();

  if (targetDay < now.getDate()) {
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }

  const daysInTargetMonth = new Date(year, month + 1, 0).getDate();
  const clampedDay = Math.min(targetDay, daysInTargetMonth);

  return `${clampedDay}${getOrdinalSuffix(clampedDay)} ${SHORT_MONTHS[month]} ${year}`;
};

/**
 * Formats an ISO timestamp or Date value into "13th Dec 2026".
 * Returns "" if missing or invalid.
 */
export const formatOrdinalDate = (dateValue) => {
  if (!dateValue) return "";
  const parsed = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "";
  const day = parsed.getDate();
  const month = SHORT_MONTHS[parsed.getMonth()];
  const year = parsed.getFullYear();
  return `${day}${getOrdinalSuffix(day)} ${month} ${year}`;
};
