import { AppError, ValidationError } from '@/errors';
import {
  defaultLabTitle,
  normalizeLabKinds,
  type LabFile,
  type LabFileKind,
  type LabResult,
  type LabResultDraft,
} from '@/models';
import { parseDate } from '@/utils/date';
import { isWithinFileLimit, labLimitProblem, type LabLimitProblem } from '@/utils/lab-files';
import { logger } from '@/utils/logger';
import { validateLabDraft, validateLabFileCount } from '@/validation/lab-result-input';

import type { Clock, LabFileStore } from './ports';
import type { LabResultRepository, Loaded } from './repositories';

/** Eklenecek dosya: seçilen fotoğrafın veya PDF'in geçici adresi. */
export type LabSource = { uri: string; kind: LabFileKind; name?: string };

type LabField = keyof LabResultDraft | 'files';

const LIMIT_MESSAGES: Record<LabLimitProblem | 'size', string> = {
  size: 'Dosya çok büyük. En fazla 10 MB olabilir.',
  quota: 'Tahlil alanınız doldu. Eski tahlillerden bazılarını silebilirsiniz.',
  too_many: 'En fazla 200 tahlil saklanabilir. Eski tahlillerden bazılarını silebilirsiniz.',
};

function filesError(message: string) {
  return new ValidationError<LabField>({ files: message });
}

/**
 * Tahlillerim iş kuralları (ADR-041). Durum tutmaz: mevcut listeyi alır, yeni listeyi
 * kaydedip döner. Yalnızca dosya ve kullanıcının yazdığı bilgi saklanır; tahlil değerleri
 * okunmaz ve yorumlanmaz (ADR-028).
 */
export class LabResultService {
  private readonly repository: LabResultRepository;
  private readonly files: LabFileStore;
  private readonly now: Clock;
  private readonly newId: () => string;
  /** Ekleyen kişi: aile tarafında aile üyesinin kimliği, hastanın telefonunda boş. */
  private readonly author: string | null;

  constructor(
    repository: LabResultRepository,
    files: LabFileStore,
    now: Clock,
    options: { newId: () => string; author: string | null },
  ) {
    this.repository = repository;
    this.files = files;
    this.now = now;
    this.newId = options.newId;
    this.author = options.author;
  }

  load(): Promise<Loaded<LabResult>> {
    return this.repository.load();
  }

  async add(labs: LabResult[], draft: LabResultDraft, sources: LabSource[]) {
    const info = this.checkedDraft(draft);
    this.assertFileCount(sources.length);
    const id = this.newId();
    const stamp = this.now().toISOString();
    const built: LabResult = {
      id,
      ...info,
      files: await this.storeFiles(id, sources, labs, true),
      createdBy: this.author,
      createdAt: stamp,
      updatedAt: stamp,
    };
    let lab = built;
    try {
      lab = (await this.repository.save(built)) ?? built;
    } catch (error) {
      this.files.removeLab(id);
      throw error;
    }
    return { lab, labs: [...labs, lab] };
  }

  async update(labs: LabResult[], id: string, draft: LabResultDraft) {
    const info = this.checkedDraft(draft);
    return this.change(labs, id, (lab) => ({ ...lab, ...info }));
  }

  async addFiles(labs: LabResult[], id: string, sources: LabSource[]) {
    const lab = this.find(labs, id);
    this.assertFileCount(lab.files.length + sources.length);
    const others = labs.filter((item) => item.id !== id);
    const added = await this.storeFiles(id, sources, others.concat(lab), false);
    try {
      return await this.change(labs, id, (current) => ({
        ...current,
        files: [...current.files, ...added],
      }));
    } catch (error) {
      this.files.removeFiles(
        id,
        added.flatMap((file) => [file.fileName, file.thumbFile]),
      );
      throw error;
    }
  }

  async removeFile(labs: LabResult[], id: string, fileId: string) {
    const lab = this.find(labs, id);
    const file = lab.files.find((item) => item.id === fileId);
    if (!file) return labs;
    if (lab.files.length === 1) {
      throw filesError('Son sayfa silinemez. Tahlilin tamamını silebilirsiniz.');
    }
    const next = await this.change(labs, id, (current) => ({
      ...current,
      files: current.files.filter((item) => item.id !== fileId),
    }));
    this.files.removeFiles(id, [file.fileName, file.thumbFile]);
    return next;
  }

  /** Sayfanın sırasını bir yukarı (-1) veya aşağı (+1) taşır; uçtaysa değişmez. */
  async moveFile(labs: LabResult[], id: string, fileId: string, offset: -1 | 1) {
    const lab = this.find(labs, id);
    const from = lab.files.findIndex((file) => file.id === fileId);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= lab.files.length) return labs;
    const files = [...lab.files];
    [files[from], files[to]] = [files[to] as LabFile, files[from] as LabFile];
    return this.change(labs, id, (current) => ({ ...current, files }));
  }

  async remove(labs: LabResult[], id: string) {
    await this.repository.remove(id);
    try {
      this.files.removeLab(id);
    } catch (error) {
      logger.warn('Tahlil dosyaları silinemedi:', error);
    }
    return labs.filter((lab) => lab.id !== id);
  }

  private checkedDraft(draft: LabResultDraft): LabResultDraft {
    const day = parseDate(draft.takenOn);
    const info = {
      title: draft.title.trim() || (day ? defaultLabTitle(draft.kinds, day) : ''),
      kinds: normalizeLabKinds(draft.kinds),
      takenOn: draft.takenOn,
      place: draft.place.trim(),
      note: draft.note.trim(),
    };
    const errors = validateLabDraft(info, this.now());
    if (Object.keys(errors).length > 0) throw new ValidationError<LabField>(errors);
    return info;
  }

  private assertFileCount(count: number) {
    const message = validateLabFileCount(count);
    if (message) throw filesError(message);
  }

  /**
   * Dosyaları sırayla kaydeder, boyutu ve kotayı denetler. Bir sorun olursa o ana kadar
   * kaydedilenler silinir; yarım tahlil kalmaz.
   */
  private async storeFiles(labId: string, sources: LabSource[], labs: LabResult[], isNew: boolean) {
    const stored: LabFile[] = [];
    try {
      for (const source of sources) stored.push(await this.storeFile(labId, source));
      if (stored.some((file) => !isWithinFileLimit(file.sizeBytes))) {
        throw filesError(LIMIT_MESSAGES.size);
      }
      const addBytes = stored.reduce((sum, file) => sum + file.sizeBytes, 0);
      const problem = labLimitProblem(labs, { newResult: isNew, addBytes });
      if (problem) throw filesError(LIMIT_MESSAGES[problem]);
      return stored;
    } catch (error) {
      if (isNew) this.files.removeLab(labId);
      else
        this.files.removeFiles(
          labId,
          stored.flatMap((file) => [file.fileName, file.thumbFile]),
        );
      throw error;
    }
  }

  private async storeFile(labId: string, source: LabSource): Promise<LabFile> {
    const id = this.newId();
    const saved =
      source.kind === 'pdf'
        ? await this.files.savePdf(source.uri, labId, id)
        : await this.files.saveImage(source.uri, labId, id);
    return {
      id,
      kind: source.kind,
      ...saved,
      path: '',
      thumbPath: '',
      displayName: source.kind === 'pdf' ? (source.name ?? '') : '',
    };
  }

  private find(labs: LabResult[], id: string) {
    const lab = labs.find((item) => item.id === id);
    if (!lab) {
      throw new AppError(`Tahlil yok: ${id}`, 'Bu tahlil bulunamadı. Silinmiş olabilir.');
    }
    return lab;
  }

  private async change(labs: LabResult[], id: string, apply: (lab: LabResult) => LabResult) {
    const next = { ...apply(this.find(labs, id)), updatedAt: this.now().toISOString() };
    const saved = (await this.repository.save(next)) ?? next;
    return labs.map((lab) => (lab.id === id ? saved : lab));
  }
}
