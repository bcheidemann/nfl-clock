import { getCollection } from "astro:content";
import { Temporal } from "temporal-polyfill";
import { loadDvoa } from "./dvoa";
import type { GameSchema } from "./schedule/types";

const EASTERN_TIME_ZONE = "America/New_York";

export interface ScheduleWeekEntry {
  season: string;
  week: string;
  number: number;
  label: string;
  path: string;
  start: string;
  end: string;
  games: GameSchema[];
}

export const getEasternToday = () =>
  Temporal.Now.plainDateISO(EASTERN_TIME_ZONE).toString();

export async function getScheduleWeeks(): Promise<ScheduleWeekEntry[]> {
  const weeks = new Map<string, GameSchema[]>();

  for (const { data: game } of await getCollection("schedule")) {
    const { year, week, type } = game.season;
    const routeWeek = type === "Preseason" ? `preseason-${week}` : String(week);
    const key = `${year}/${routeWeek}`;
    const games = weeks.get(key) ?? [];
    games.push(game);
    weeks.set(key, games);
  }

  return Array.from(weeks, ([key, games]) => {
    const [season, week] = key.split("/");
    const { week: number, type } = games[0].season;
    const label = type === "Preseason" ? `Preseason Week ${number}`
      : type === "Regular Season" ? `Week ${number}` : type;
    const firstKickoff = Math.min(...games.map(({ date }) => date.getTime()));
    const kickoffDay = Temporal.Instant.fromEpochMilliseconds(firstKickoff)
      .toZonedDateTimeISO(EASTERN_TIME_ZONE)
      .toPlainDate();
    // NFL schedule weeks run Tuesday through Monday in Eastern time.
    const weekStart = kickoffDay.subtract({ days: (kickoffDay.dayOfWeek + 5) % 7 });

    return {
      season,
      week,
      number,
      label,
      path: `/games/${key}`,
      start: weekStart.toString(),
      end: weekStart.add({ days: 7 }).toString(),
      games: games.sort((a, b) => a.date.getTime() - b.date.getTime()),
    };
  }).sort((a, b) =>
    Number(a.season) - Number(b.season) ||
    Number(b.week.startsWith("preseason-")) - Number(a.week.startsWith("preseason-")) ||
    a.number - b.number,
  );
}

export function findCurrentWeekIndex(
  schedule: ScheduleWeekEntry[],
  today = getEasternToday(),
): number {
  const activeIndex = schedule.findIndex(
    ({ start, end }) => start <= today && today < end,
  );
  if (activeIndex !== -1) {
    return activeIndex;
  }
  const upcomingIndex = schedule.findIndex(({ end }) => end > today);
  return upcomingIndex !== -1 ? upcomingIndex : schedule.length - 1;
}

export async function buildWeekPageProps(
  schedule: ScheduleWeekEntry[],
  index: number,
  today = getEasternToday(),
) {
  const entry = schedule[index];
  const seasons = [...new Set(schedule.map(({ season }) => season))].reverse();
  const dvoa = await loadDvoa(Number(entry.season), entry.number);

  const seasonOptions = seasons.map((year) => {
    const available = schedule.filter((candidate) => candidate.season === year);
    const target = available.find((candidate) => candidate.week === entry.week)
      ?? available.find((candidate) => candidate.week === "1")
      ?? available[0];
    return { year, path: target.path };
  });

  const weekOptions = schedule
    .filter((candidate) => candidate.season === entry.season)
    .map(({ week, label, path, start, end }) => ({
      week,
      label,
      path,
      start,
      end,
      current: start <= today && today < end,
    }));

  return {
    season: entry.season,
    week: entry.week,
    games: entry.games,
    dvoa,
    label: entry.label,
    seasonOptions,
    weekOptions,
    previous: schedule[index - 1]?.path,
    next: schedule[index + 1]?.path,
  };
}
