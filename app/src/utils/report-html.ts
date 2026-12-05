import {
  type AdherenceReport,
  MEAL_TIMING_LABELS,
  type ReportCounts,
  type ReportDoseEntry,
  type ReportMedication,
} from '@/models';

import { formatDayMonth, formatDayMonthYear, parseDate } from './date';
import { formatTime } from './time';

/**
 * Uyum raporunun HTML'i; `expo-print` bunu PDF'e çevirir (ADR-035). Bütün metinler
 * kaçışlanır (ilaç adına yazılmış HTML çalışmaz). Kâğıt için yazılar en az 12pt; ekran
 * kuralları (18pt) PDF'e uygulanmaz. Yorum, renkli değerlendirme veya "iyi/kötü" yoktur
 * (ADR-028): yalnızca kayıtların sayımı.
 */

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escape(text: string) {
  return text.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

function dayText(day: string) {
  const date = parseDate(day);
  return date ? formatDayMonthYear(date) : day;
}

function clockOf(iso: string) {
  const date = new Date(iso);
  return formatTime(date.getHours(), date.getMinutes());
}

const percent = (value: number | null) => (value === null ? '–' : `%${value}`);

/** "Alınan 38 · Kaçırılan 3 · Atlanan 1" */
const countsLine = (counts: ReportCounts) =>
  `Alınan ${counts.taken} · Kaçırılan ${counts.missed} · Atlanan ${counts.skipped}`;

function medicationName(medication: ReportMedication) {
  const name = escape(medication.name);
  if (!medication.deletedAt) return name;
  return `${name} <span class="not">(silindi: ${escape(formatDayMonth(new Date(medication.deletedAt)))})</span>`;
}

function medicationRow(medication: ReportMedication) {
  return `<tr>
  <td>${medicationName(medication)}</td>
  <td>${escape(medication.dose)}</td>
  <td>${escape(medication.times.join(', '))}</td>
  <td>${escape(MEAL_TIMING_LABELS[medication.mealTiming])}</td>
  <td class="sayi">${percent(medication.counts.adherence)}</td>
  <td>${escape(countsLine(medication.counts))}<br>Erken ${medication.counts.early} · Geç ${medication.counts.late}</td>
</tr>`;
}

function doseList(title: string, entries: ReportDoseEntry[], withTiming: boolean) {
  if (entries.length === 0) return `<h2>${title}</h2>\n<p class="bos">Yok</p>`;
  const head = withTiming ? '<th>Onay</th><th>Fark</th>' : '';
  const rows = entries
    .map((entry) => {
      const timing = withTiming
        ? `<td>${entry.takenAt ? clockOf(entry.takenAt) : ''}</td><td>${escape(entry.timingLabel ?? '')}</td>`
        : '';
      return `<tr><td>${escape(dayText(entry.date))}</td><td>${escape(entry.time)}</td><td>${escape(entry.medicationName)}</td>${timing}</tr>`;
    })
    .join('\n');
  return `<h2>${title}</h2>
<table><thead><tr><th>Tarih</th><th>Saat</th><th>İlaç</th>${head}</tr></thead>
<tbody>
${rows}
</tbody></table>`;
}

const STYLE = `
  body { font-family: -apple-system, Helvetica, Arial, sans-serif; font-size: 12pt; color: #111; margin: 24pt; }
  h1 { font-size: 20pt; margin: 0 0 6pt; }
  h2 { font-size: 14pt; margin: 18pt 0 6pt; }
  p { font-size: 12pt; margin: 3pt 0; }
  table { width: 100%; border-collapse: collapse; font-size: 12pt; }
  th, td { border: 1px solid #555; padding: 4pt 6pt; text-align: left; vertical-align: top; }
  th { background: #eee; }
  .sayi { text-align: right; white-space: nowrap; }
  .ozet { font-size: 14pt; }
  .not { font-size: 12pt; color: #333; }
  .bos { font-size: 12pt; }
  footer { margin-top: 24pt; font-size: 12pt; border-top: 1px solid #555; padding-top: 6pt; }
`;

export function reportHtml(report: AdherenceReport) {
  const created = new Date(report.createdAt);
  const period = `${dayText(report.period.from)} – ${dayText(report.period.to)}`;
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><title>İlaç kullanım raporu</title>
<style>${STYLE}</style></head>
<body>
<h1>İlaç kullanım raporu</h1>
<p><strong>${escape(report.patientName)}</strong></p>
<p>Dönem: ${escape(period)}</p>
<p>Oluşturulma: ${escape(`${formatDayMonthYear(created)} ${clockOf(report.createdAt)}`)}</p>

<h2>Toplam</h2>
<p class="ozet">Uyum ${percent(report.total.adherence)}: ${escape(countsLine(report.total))}</p>
<p>Erken ${report.total.early} · Geç ${report.total.late}</p>
<p class="not">Uyum = alınan / (alınan + kaçırılan + atlanan). Erken ve geç, saatinden 30 dakikadan fazla önce veya sonra alındı olarak işaretlenen dozlardır.</p>

<h2>İlaçlar</h2>
<table><thead><tr><th>İlaç</th><th>Doz</th><th>Saatler</th><th>Aç/tok</th><th>Uyum</th><th>Sayılar</th></tr></thead>
<tbody>
${report.medications.map(medicationRow).join('\n')}
</tbody></table>

${doseList('Kaçırılan dozlar', report.missed, false)}
${doseList('Atlanan dozlar', report.skipped, false)}
${doseList('Erken alınan dozlar', report.early, true)}
${doseList('Geç alınan dozlar', report.late, true)}

<footer>Bu rapor hastanın uygulamada işaretlediği kayıtlara dayanır.</footer>
</body></html>`;
}
