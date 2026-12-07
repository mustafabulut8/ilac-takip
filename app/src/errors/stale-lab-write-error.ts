import type { LabResult } from '@/models';

import { AppError } from './app-error';

/**
 * Sunucu, eski sürümle gelen tahlil değişikliğini atladı (son yazan kazanır, ADR-022).
 * `current` tahlilin sunucudaki güncel hâlidir; silinmişse veya hiç yoksa `null`.
 */
export class StaleLabWriteError extends AppError {
  readonly current: LabResult | null;

  constructor(id: string, current: LabResult | null) {
    super(
      `Eski sürümle tahlil yazması sunucuda atlandı: ${id}`,
      'Bu tahlil bu arada değiştirilmiş; güncel hâli gösteriliyor.',
    );
    this.current = current;
  }
}
