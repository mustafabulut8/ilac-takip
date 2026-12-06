import { z } from 'zod';

import type { LabFile, LabResult } from '@/models';
import { formatDate } from '@/utils/date';
import { logger } from '@/utils/logger';

import {
  dayTextSchema,
  describeIssues,
  instantSchema,
  labKindSchema,
  nonEmptyTextSchema,
} from './schemas';

/**
 * Telefondaki tahlil kayıtları (`labResults` anahtarı). Kural stored-records ile aynı:
 * kimliği olmayan kayıt kullanılamaz, bozuk alan güvenli varsayılana düşer. Farkı:
 * bilinmeyen alanlar saklanmaz; tahlile değer ya da yorum alanı giremez (ADR-028).
 */

const UNKNOWN_INSTANT = new Date(0).toISOString();

const fileSchema = z.object({
  id: nonEmptyTextSchema,
  kind: z.enum(['image', 'pdf']),
  fileName: z.string().catch(''),
  thumbFile: z.string().catch(''),
  path: z.string().catch(''),
  thumbPath: z.string().catch(''),
  sizeBytes: z.number().int().nonnegative().catch(0),
  displayName: z.string().catch(''),
});

function parseFiles(value: unknown): LabFile[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const result = fileSchema.safeParse(item);
    if (result.success) return [result.data];
    logger.warn(`Kullanılamayan tahlil dosyası atlandı: ${describeIssues(result.error)}`);
    return [];
  });
}

const recordSchema = z.object({
  id: nonEmptyTextSchema,
  title: nonEmptyTextSchema.catch('Tahlil'),
  kind: labKindSchema.catch('diger'),
  takenOn: z.unknown(),
  place: z.string().catch(''),
  note: z.string().catch(''),
  files: z.unknown().transform(parseFiles),
  createdBy: z.string().nullable().catch(null),
  createdAt: instantSchema.catch(UNKNOWN_INSTANT),
  updatedAt: z.unknown(),
});

/** Telefondaki tek tahlil kaydı; kullanılamazsa null (kaydedilir, atlanır). */
export function parseLabResultRecord(value: unknown): LabResult | null {
  const result = recordSchema.safeParse(value);
  if (!result.success) {
    logger.warn(`Kullanılamayan tahlil kaydı atlandı: ${describeIssues(result.error)}`);
    return null;
  }
  const { takenOn, updatedAt, ...rest } = result.data;
  if (rest.files.length === 0) {
    logger.warn(`Dosyası olmayan tahlil kaydı atlandı: ${rest.id}`);
    return null;
  }
  return {
    ...rest,
    // Gün okunamazsa kaydın eklendiği gün kullanılır.
    takenOn: dayTextSchema.safeParse(takenOn).data ?? formatDate(new Date(rest.createdAt)),
    updatedAt: instantSchema.safeParse(updatedAt).data ?? rest.createdAt,
  };
}
