import { prisma } from "@/src/lib/prisma";
import { getUTCDayWindow } from "./date-window";

function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Consecutive UTC calendar days with a completed Daily round, counting
// backward from today. A streak isn't broken just because today hasn't
// been played yet - it only breaks once a day passes with no entry.
export async function getDailyStreak(userId: string): Promise<number> {
  const entries = await prisma.leaderboardEntry.findMany({
    where: { userId, completed: true, round: { mode: "DAILY" } },
    select: { round: { select: { opensAt: true } } },
  });
  const playedDays = new Set(
    entries
      .map((entry) => entry.round?.opensAt)
      .filter((date): date is Date => date != null)
      .map(toISODate),
  );
  if (playedDays.size === 0) return 0;

  const cursor = getUTCDayWindow().opensAt;
  if (!playedDays.has(toISODate(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  let streak = 0;
  while (playedDays.has(toISODate(cursor))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}
