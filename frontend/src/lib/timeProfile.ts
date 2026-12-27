import type { Timeslot } from "./dataProvider/types";

export const DEPARTURE_HOURS: number[] = [
  5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
];

export interface TimePreset {
  hour: number;
  shortLabel: string;
  label: string;
}

export const TIME_PRESETS: TimePreset[] = [
  { hour: 6, shortLabel: "早朝", label: "06:00 早朝" },
  { hour: 8, shortLabel: "朝ラッシュ", label: "08:00 朝ラッシュ" },
  { hour: 13, shortLabel: "日中", label: "13:00 日中" },
  { hour: 18, shortLabel: "夕帰宅", label: "18:00 夕帰宅" },
  { hour: 21, shortLabel: "夜間", label: "21:00 夜間" },
  { hour: 23, shortLabel: "終電帯", label: "23:00 終電帯" },
];

export function clampDepartureHour(hour: number): number {
  if (!Number.isFinite(hour)) return 8;
  return Math.max(5, Math.min(23, Math.round(hour)));
}

export function getBaseTimeslotForHour(hour: number): Timeslot {
  const h = clampDepartureHour(hour);
  if ((h >= 7 && h <= 9) || (h >= 17 && h <= 19)) {
    return "morning";
  }
  return "daytime";
}

/**
 * Realistic Greater Tokyo rail/bus hourly service curve blending
 * morning peak (fm) and daytime off-peak (fd) frequencies.
 * Guarantees exact equality:
 *   hour === 8  -> fm
 *   hour === 13 -> fd
 */
export function getEffectiveFreqForHour(
  freqMorning: number,
  freqDaytime: number,
  hour: number
): number {
  const h = clampDepartureHour(hour);
  const fm = Math.max(0.5, freqMorning);
  const fd = Math.max(0.5, freqDaytime);

  let raw: number;
  switch (h) {
    case 5:
      raw = fd * 0.45;
      break;
    case 6:
      raw = fd * 0.75;
      break;
    case 7:
      raw = fm * 0.9;
      break;
    case 8:
      return fm;
    case 9:
      raw = fm * 0.85;
      break;
    case 10:
    case 11:
    case 12:
    case 13:
    case 14:
    case 15:
      return fd;
    case 16:
      raw = fd * 0.95 + fm * 0.15;
      break;
    case 17:
      raw = fm * 0.8;
      break;
    case 18:
      raw = fm * 0.92;
      break;
    case 19:
      raw = fm * 0.85;
      break;
    case 20:
      raw = fd * 0.9;
      break;
    case 21:
      raw = fd * 0.78;
      break;
    case 22:
      raw = fd * 0.65;
      break;
    case 23:
      raw = fd * 0.45;
      break;
    default:
      raw = fd;
  }

  return Math.max(1.0, Math.round(raw * 10) / 10);
}

export function formatHourHHMM(hour: number): string {
  const h = clampDepartureHour(hour);
  return `${String(h).padStart(2, "0")}:00`;
}

export function getHourBandName(hour: number): string {
  const h = clampDepartureHour(hour);
  if (h <= 6) return "早朝";
  if (h <= 9) return "朝";
  if (h <= 16) return "日中";
  if (h <= 19) return "夕";
  if (h <= 22) return "夜間";
  return "終電";
}

export function formatHourLabel(hour: number): string {
  return `${formatHourHHMM(hour)} ${getHourBandName(hour)}`;
}

export function getHourServiceNote(hour: number): string {
  const h = clampDepartureHour(hour);
  if (h <= 5) return "始発帯・運行本数が少ない";
  if (h === 6) return "早朝帯・日中の約75%運行";
  if (h >= 7 && h <= 9) return "朝ラッシュ帯・高頻度運行";
  if (h >= 10 && h <= 15) return "日中標準ダイヤ";
  if (h === 16) return "夕方移行帯・やや増発";
  if (h >= 17 && h <= 19) return "夕ラッシュ帯・帰宅ピーク";
  if (h === 20) return "夜間帯・日中の約90%運行";
  if (h <= 22) return "夜遅め・本数減少";
  return "終電帯・待ち時間が大幅増加";
}
