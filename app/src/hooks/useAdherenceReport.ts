import { useState } from 'react';

import { userMessageOf } from '@/errors';
import type { ReportPeriod } from '@/models';
import { adherenceReports, familyReportData, reportExporter } from '@/services';
import { logger } from '@/utils/logger';
import { reportHtml } from '@/utils/report-html';
import { periodError, presetPeriod, type ReportPreset, shiftDay } from '@/utils/report-period';

import { useAuth } from './useAuth';
import { useCareSubject } from './useCareSubject';
import { useMedications } from './useMedications';
import { useNow } from './useNow';

export type ReportChoice = ReportPreset | 'custom';

const REPORT_TITLE = 'İlaç kullanım raporu';

/**
 * Doktor için uyum raporu (ADR-035): dönem seçimi, raporu oluşturma ve PDF olarak paylaşma.
 * Kişinin kendisi için veri telefondadır; aile ekranında (`useCareSubject`) yakının
 * silinmiş ilaçları ve dönemin kayıtları sunucudan okunur.
 */
export function useAdherenceReport() {
  const subject = useCareSubject();
  const { profile } = useAuth();
  const own = useMedications();
  const now = useNow();
  const [choice, setChoice] = useState<ReportChoice>('month');
  const [custom, setCustom] = useState<ReportPeriod>(() => presetPeriod('month', now));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const period = choice === 'custom' ? custom : presetPeriod(choice, now);
  const invalid = choice === 'custom' ? periodError(custom, now) : null;

  const choose = (next: ReportChoice) => {
    setError(null);
    // Özel seçilince o an görünen dönemden başlanır.
    if (next === 'custom' && choice !== 'custom') setCustom(period);
    setChoice(next);
  };

  const shift = (edge: keyof ReportPeriod, unit: 'day' | 'month', amount: number) =>
    setCustom((current) => ({ ...current, [edge]: shiftDay(current[edge], unit, amount) }));

  const create = async () => {
    if (busy || invalid) return;
    setBusy(true);
    setError(null);
    try {
      const data = subject
        ? await familyReportData(subject.patientId, period.from)
        : { medications: own.medications, doseLogs: own.doseLogs, archived: own.archived };
      const report = adherenceReports.build({
        patientName: subject?.name ?? profile?.name ?? '',
        ...data,
        period,
        now,
      });
      await reportExporter.share(reportHtml(report), REPORT_TITLE);
    } catch (caught) {
      logger.warn('Rapor hazırlanamadı:', caught);
      setError(userMessageOf(caught, 'Rapor hazırlanamadı. Lütfen yeniden deneyin.'));
    } finally {
      setBusy(false);
    }
  };

  return { choice, choose, period, periodError: invalid, shift, create, busy, error };
}
