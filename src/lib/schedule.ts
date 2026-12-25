import type { Service } from '@/content/church';

const DAY = 86_400_000;
// The Philippines is always 8 hours ahead of UTC.
const MANILA = 8 * 3_600_000;

const minutesOf = (time: string) => {
  const [, hour, minute, half] = /^(\d+):(\d+) (AM|PM)$/.exec(time)!;
  return ((Number(hour) % 12) + (half === 'PM' ? 12 : 0)) * 60 + Number(minute);
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// The week as people read it: each day that has a gathering, with its gatherings in order of time.
export const weekOf = (services: Service[]) =>
  DAYS.map((day, weekday) => ({
    day,
    weekday,
    services: services.filter(({ on }) => on.weekdays.includes(weekday)).sort((a, b) => minutesOf(a.time) - minutesOf(b.time)),
  })).filter(({ services }) => services.length > 0);

// "5:30–6:30 PM", or only the start when no end is given.
export const hoursOf = ({ time, ends }: Service) => {
  if (!ends) return time;
  return time.slice(-2) === ends.slice(-2) ? `${time.slice(0, -3)}–${ends}` : `${time}–${ends}`;
};

// The next regular gathering after `now`, and how to say its day. Visitors in another
// time zone still get the day it is in Iligan City.
export const nextGathering = (services: Service[], now = new Date()) => {
  const local = now.getTime() + MANILA;
  const today = Math.floor(local / DAY) * DAY;
  // Five weeks and a day always include one of every monthly gathering.
  for (let away = 0; away <= 36; away++) {
    const date = new Date(today + away * DAY);
    const nth = Math.ceil(date.getUTCDate() / 7);
    const [service] = services
      .filter(({ on, time }) =>
        on.weekdays.includes(date.getUTCDay()) &&
        (!on.nth || on.nth === nth) &&
        date.getTime() + minutesOf(time) * 60_000 > local)
      .sort((a, b) => minutesOf(a.time) - minutesOf(b.time));
    if (!service) continue;
    const day = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
    return { service, weekday: date.getUTCDay(), day: away === 0 ? 'today' : away === 1 ? 'tomorrow' : day };
  }
};
