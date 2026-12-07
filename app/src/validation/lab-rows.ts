import type { LabResult } from '@/models';
import { isRecord } from '@/utils/json';

import { parseLabResultRecord } from './lab-records';

/**
 * Sunucudaki `lab_results` satırı ile telefondaki tahlil arasındaki çeviri (ADR-041).
 * Gelen satır telefondaki kayıtla aynı şemadan geçer (`parseLabResultRecord`): bilinmeyen
 * alan alınmaz (ADR-028), bozuk alan varsayılana döner.
 */

type LabFileRow = {
  id: string;
  kind: 'image' | 'pdf';
  path: string;
  thumb_path: string | null;
  size_bytes: number;
  display_name: string;
};

/** Uygulamanın yazdığı sütunlar; `created_by` ve sunucu zamanını sunucu doldurur. */
export type LabRow = {
  id: string;
  owner_id: string;
  title: string;
  kinds: LabResult['kinds'];
  taken_on: string;
  place: string;
  note: string;
  files: LabFileRow[];
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

/** Telefondaki dosya adları (`fileName`, `thumbFile`) gitmez; her cihaz kendi kopyasını tutar. */
export function toLabRow(lab: LabResult, ownerId: string): LabRow {
  return {
    id: lab.id,
    owner_id: ownerId,
    title: lab.title,
    kinds: lab.kinds,
    taken_on: lab.takenOn,
    place: lab.place,
    note: lab.note,
    files: lab.files.map((file) => ({
      id: file.id,
      kind: file.kind,
      path: file.path,
      thumb_path: file.thumbPath || null,
      size_bytes: file.sizeBytes,
      display_name: file.displayName,
    })),
    created_at: lab.createdAt,
    updated_at: lab.updatedAt,
    deleted_at: null,
  };
}

export function parseLabRow(row: unknown): LabResult | null {
  if (!isRecord(row)) return null;
  const files = Array.isArray(row.files) ? row.files : [];
  return parseLabResultRecord({
    id: row.id,
    title: row.title,
    kinds: row.kinds,
    takenOn: row.taken_on,
    place: row.place,
    note: row.note,
    files: files.map((file) =>
      isRecord(file)
        ? {
            id: file.id,
            kind: file.kind,
            fileName: '',
            thumbFile: '',
            path: file.path,
            thumbPath: file.thumb_path ?? '',
            sizeBytes: file.size_bytes,
            displayName: file.display_name,
          }
        : file,
    ),
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}
