import { LAB_TEXT_LIMITS, MAX_LAB_FILES, type LabResultDraft } from '@/models';
import { formatDate } from '@/utils/date';

import { dayTextSchema, labKindSchema, matches } from './schemas';

type LabField = keyof LabResultDraft;
export type LabFieldErrors = Partial<Record<LabField, string>>;

function validateTakenOn(takenOn: string, today: Date): string | undefined {
  if (!matches(dayTextSchema, takenOn)) return 'Lütfen tahlilin tarihini seçin.';
  // YYYY-MM-DD metinleri sözlük sırasıyla da tarih sırasındadır.
  return takenOn > formatDate(today) ? 'Tahlil tarihi bugünden sonra olamaz.' : undefined;
}

function tooLong(value: string, limit: number, label: string) {
  return value.trim().length > limit ? `${label} en fazla ${limit} karakter olabilir.` : undefined;
}

/** Tahlil bilgileri için Türkçe alan mesajları; hata yoksa boş nesne (ADR-041). */
export function validateLabDraft(draft: LabResultDraft, today: Date): LabFieldErrors {
  const found: Record<LabField, string | undefined> = {
    title: draft.title.trim()
      ? tooLong(draft.title, LAB_TEXT_LIMITS.title, 'Başlık')
      : 'Lütfen bir başlık yazın.',
    kind: matches(labKindSchema, draft.kind) ? undefined : 'Lütfen tahlilin türünü seçin.',
    takenOn: validateTakenOn(draft.takenOn, today),
    place: tooLong(draft.place, LAB_TEXT_LIMITS.place, 'Yer'),
    note: tooLong(draft.note, LAB_TEXT_LIMITS.note, 'Not'),
  };
  return Object.fromEntries(Object.entries(found).filter(([, message]) => message));
}

/** Bir tahlilde en az 1, en fazla 10 dosya. */
export function validateLabFileCount(count: number): string | undefined {
  if (count < 1) return 'Lütfen en az bir sayfa ekleyin.';
  return count > MAX_LAB_FILES
    ? `Bir tahlile en fazla ${MAX_LAB_FILES} sayfa eklenebilir.`
    : undefined;
}
