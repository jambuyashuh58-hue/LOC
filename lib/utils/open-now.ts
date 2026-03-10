import { toZonedTime, fromZonedTime } from "date-fns-tz";
import { format, parse } from "date-fns";

type DayEntry = {
  day: string;
  open?: string;
  close?: string;
  closed?: boolean;
};

type WorkingHours = {
  timezone: string;
  days: DayEntry[];
};

const DAY_MAP: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

export type OpenStatus = {
  isOpen: boolean;
  label: string;
  nextChange?: string;
};

export function getOpenStatus(workingHours: WorkingHours): OpenStatus {
  const { timezone, days } = workingHours;

  try {
    const now = new Date();
    const zoned = toZonedTime(now, timezone);
    const currentDay = zoned.getDay(); // 0=Sun
    const currentTime = format(zoned, "HH:mm");
    const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][currentDay];

    const todayEntry = days.find((d) => d.day === dayName);

    if (!todayEntry || todayEntry.closed) {
      // Find next open day
      const nextOpen = findNextOpenDay(days, currentDay);
      return {
        isOpen: false,
        label: `Closed today`,
        nextChange: nextOpen ? `Opens ${nextOpen.day} at ${nextOpen.open}` : undefined,
      };
    }

    const { open, close } = todayEntry;
    if (!open || !close) {
      return { isOpen: false, label: "Hours unavailable" };
    }

    if (currentTime >= open && currentTime < close) {
      return {
        isOpen: true,
        label: `Open now`,
        nextChange: `Closes at ${formatTime(close)}`,
      };
    }

    if (currentTime < open) {
      return {
        isOpen: false,
        label: `Closed`,
        nextChange: `Opens at ${formatTime(open)}`,
      };
    }

    // Past closing time
    const nextOpen = findNextOpenDay(days, (currentDay + 1) % 7, true);
    return {
      isOpen: false,
      label: `Closed`,
      nextChange: nextOpen ? `Opens ${nextOpen.day} at ${nextOpen.open}` : undefined,
    };
  } catch {
    return { isOpen: false, label: "Hours unavailable" };
  }
}

function findNextOpenDay(days: DayEntry[], fromDayIndex: number, startFromNext = false) {
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  for (let i = 0; i < 7; i++) {
    const idx = (fromDayIndex + i) % 7;
    const name = dayNames[idx];
    const entry = days.find((d) => d.day === name);
    if (entry && !entry.closed && entry.open) {
      if (i === 0 && startFromNext) continue;
      return entry;
    }
  }
  return null;
}

function formatTime(time: string): string {
  try {
    const [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
  } catch {
    return time;
  }
}
