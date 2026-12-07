import {
  LAB_KIND_LABELS,
  labKindName,
  labKindsLabel,
  type LabKind,
  type LabResult,
} from '@/models/lab-result';

import { formatDayMonthYear, monthName, parseDate } from './date';

/** Tahlillerim ekranının gruplama, filtre ve araması (saf; ADR-041). */

type LabMonthGroup = { month: number; label: string; labs: LabResult[] };
export type LabYearGroup = { year: number; months: LabMonthGroup[] };
export type LabFilter = { year: number | null; kind: LabKind | null; query: string };

/** Yeniden eskiye: önce tahlil günü, aynı günde sonra eklenen önce. */
function newestFirst(a: LabResult, b: LabResult) {
  return b.takenOn.localeCompare(a.takenOn) || b.createdAt.localeCompare(a.createdAt);
}

function yearOf(lab: LabResult) {
  return Number(lab.takenOn.slice(0, 4));
}

/** Yıl ve aya göre gruplar (Finder gibi); gruplama tahlil tarihine göredir. */
export function groupByYearMonth(labs: LabResult[]): LabYearGroup[] {
  const years: LabYearGroup[] = [];
  for (const lab of [...labs].sort(newestFirst)) {
    const day = parseDate(lab.takenOn);
    if (!day) continue;
    let year = years.at(-1);
    if (year?.year !== day.getFullYear()) {
      year = { year: day.getFullYear(), months: [] };
      years.push(year);
    }
    let month = year.months.at(-1);
    if (month?.month !== day.getMonth()) {
      month = { month: day.getMonth(), label: monthName(day.getMonth()), labs: [] };
      year.months.push(month);
    }
    month.labs.push(lab);
  }
  return years;
}

/** Kaydı olan yıllar, yeniden eskiye. */
export function yearsOf(labs: LabResult[]) {
  return [...new Set(labs.map(yearOf))].sort((a, b) => b - a);
}

const ASCII: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };

/** Aramada karşılaştırma biçimi: Türkçe küçük harf, aksansız ("İDRAR" → "idrar"). */
export function foldForSearch(text: string) {
  return text
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[çğıöşü]/g, (letter) => ASCII[letter] ?? letter);
}

/**
 * Başlıkta, türün Türkçe adında ("Kan tahlili") ve notta, kelime içinde de arar; boş arama
 * her tahlili kabul eder.
 */
export function matchesQuery(lab: LabResult, query: string) {
  const needle = foldForSearch(query.trim());
  if (!needle) return true;
  const kindNames = lab.kinds.flatMap((kind) => [LAB_KIND_LABELS[kind], labKindName(kind)]);
  const haystack = [lab.title, ...kindNames, lab.note];
  return haystack.some((text) => foldForSearch(text).includes(needle));
}

export function filterLabs(labs: LabResult[], filter: LabFilter) {
  return labs.filter(
    (lab) =>
      (filter.year === null || yearOf(lab) === filter.year) &&
      (filter.kind === null || lab.kinds.includes(filter.kind)) &&
      matchesQuery(lab, filter.query),
  );
}

/** Kartta ve paylaşılan PDF'te: "Kan, İdrar · 20 Kasım 2026". */
export function labMetaOf(lab: Pick<LabResult, 'kinds' | 'takenOn'>) {
  const day = parseDate(lab.takenOn);
  return `${labKindsLabel(lab.kinds)} · ${day ? formatDayMonthYear(day) : lab.takenOn}`;
}

/**
 * Aile üyesi tahlili silerken sorulan soru (ADR-041, kural 7 Aralık'ta değişti): aile,
 * bağlı olduğu kişinin bütün tahlillerini değiştirip silebilir; başkasının eklediğini
 * silerken kimin eklediği söylenir.
 */
export function labDeleteTitle(
  lab: Pick<LabResult, 'createdBy'>,
  people: { selfId: string; patientId: string; patientName: string },
) {
  if (lab.createdBy === people.selfId) return 'Tahlil silinsin mi?';
  const author = lab.createdBy === people.patientId ? people.patientName : 'başka bir aile üyesi';
  return `Bu tahlili ${author} ekledi. Silinsin mi?`;
}
