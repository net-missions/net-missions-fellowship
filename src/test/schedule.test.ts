import { describe, expect, it } from 'vitest';
import { church } from '@/content/church';
import { nextGathering } from '@/lib/schedule';

// Times are given in Iligan City (UTC+8).
const at = (time: string) => {
  const next = nextGathering(church.services, new Date(`${time}+08:00`))!;
  return [next.service.name, next.day];
};

describe('next gathering', () => {
  it.each([
    ['2026-12-25T12:00', 'Women’s intercession', 'tomorrow'],
    ['2026-12-26T12:59', 'Women’s intercession', 'today'],
    ['2026-12-26T13:00', 'Youth fellowship', 'today'],
    ['2026-12-26T14:30', 'Worship service', 'tomorrow'],
    ['2026-12-27T08:59', 'Worship service', 'today'],
    // An ordinary Sunday evening has nothing more; the first Sunday has worship night.
    ['2026-12-27T09:00', 'Men’s discipleship', 'Tuesday, December 29'],
    ['2027-01-03T09:00', 'Worship night', 'today'],
    // The second Saturday, not the first.
    ['2027-01-01T12:00', 'Women’s intercession', 'tomorrow'],
    ['2027-01-08T12:00', 'Prayer and fasting', 'tomorrow'],
    ['2026-12-29T17:29', 'Prayer meeting', 'today'],
    ['2026-12-29T17:30', 'Midweek service', 'tomorrow'],
    ['2026-12-30T17:30', 'Prayer meeting', 'tomorrow'],
  ])('at %s it is %s, %s', (time, name, day) => {
    expect(at(time)).toEqual([name, day]);
  });

  it('finds the next one of every gathering on its own', () => {
    for (const service of church.services) {
      for (let day = 0; day < 60; day++) {
        const now = new Date(Date.UTC(2026, 11, 1 + day, 12));
        expect(nextGathering([service], now)?.service).toBe(service);
      }
    }
  });
});
