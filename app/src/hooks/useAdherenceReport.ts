import { useState } from 'react';

import { userMessageOf } from '@/errors';
import { adherenceReports, familyReportData, reportExporter } from '@/services';
import { logger } from '@/utils/logger';
import { reportHtml } from '@/utils/report-html';
import { presetPeriod, type ReportPreset } from '@/utils/report-period';

import { useAuth } from './useAuth';
import { useCareSubject } from './useCareSubject';
import { useCustomPeriod } from './useCustomPeriod';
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
  const custom = useCustomPeriod(now);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCustom = choice === 'custom';
  const period = isCustom ? custom.period : presetPeriod(choice, now);
  const canCreate = !busy && (!isCustom || custom.valid);

  const choose = (next: ReportChoice) => {
    setError(null);
    if (next === 'custom' && !isCustom) custom.startFrom(period);
    setChoice(next);
  };

  const create = async () => {
    if (!canCreate) return;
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

  return {
    choice,
    choose,
    period,
    /** Özel dönemin başlangıç ve bitiş alanları (`DateField`). */
    custom: custom.fields,
    periodError: isCustom ? custom.error : null,
    canCreate,
    create,
    busy,
    error,
  };
}
