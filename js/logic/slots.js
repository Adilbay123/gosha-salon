// Расчёт свободного времени мастера
import { toDateStr, toMin, toTime } from './dates.js';

export const OPEN_MIN = 9 * 60;   // 09:00
export const CLOSE_MIN = 20 * 60; // 20:00
export const STEP_MIN = 30;

/** Пересекаются ли два интервала [aStart, aEnd) и [bStart, bEnd) */
export function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Свободные слоты на дату.
 * @param {Array<{time:string, duration:number}>} busy — занятые интервалы мастера
 * @param {number} duration — длительность услуги в минутах
 * @param {string} date — YYYY-MM-DD
 * @param {Date} now — текущее время (для сегодняшнего дня прошедшие слоты скрываются)
 */
export function freeSlots(busy, duration, date, now = new Date()) {
  const result = [];
  const isToday = date === toDateStr(now);
  const minStart = isToday ? now.getHours() * 60 + now.getMinutes() + 30 : 0;

  for (let start = OPEN_MIN; start + duration <= CLOSE_MIN; start += STEP_MIN) {
    if (start < minStart) continue;
    const end = start + duration;
    const taken = busy.some((b) => {
      const bs = toMin(b.time);
      return overlaps(start, end, bs, bs + Number(b.duration));
    });
    if (!taken) result.push(toTime(start));
  }
  return result;
}

/** Можно ли поставить запись на это время (используется при сохранении) */
export function isSlotFree(busy, time, duration) {
  const s = toMin(time);
  if (s < OPEN_MIN || s + duration > CLOSE_MIN) return false;
  return !busy.some((b) => {
    const bs = toMin(b.time);
    return overlaps(s, s + duration, bs, bs + Number(b.duration));
  });
}
