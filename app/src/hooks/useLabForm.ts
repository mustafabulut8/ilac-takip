import { useState } from 'react';

import {
  defaultLabTitle,
  MAX_LAB_FILES,
  toggleLabKind,
  type LabKind,
  type LabResult,
  type LabResultDraft,
} from '@/models';
import type { LabSource } from '@/services';
import { formatDate, parseDate } from '@/utils/date';
import { validateDateInput } from '@/validation/lab-result-input';

import { type DateFieldState, useDateText } from './useDateText';
import { useFormSubmit } from './useFormSubmit';
import { useLabResults } from './useLabResults';
import { useNow } from './useNow';

type LabFormMode = { kind: 'add' } | { kind: 'edit'; id: string };
type LabFormField = keyof LabResultDraft | 'files';

function draftOf(lab: LabResult): LabResultDraft {
  const { title, kinds, takenOn, place, note } = lab;
  return { title, kinds, takenOn, place, note };
}

/**
 * Tahlil ekleme ve bilgileri düzenleme formu. Eklemede sayfalar kaydetmeden önce burada
 * tutulur; düzenlemede yalnızca bilgiler değişir (sayfalar detay ekranında yönetilir).
 */
export function useLabForm(mode: LabFormMode) {
  const results = useLabResults();
  const now = useNow();
  const today = formatDate(now);
  const existing = mode.kind === 'edit' ? results.labs.find((lab) => lab.id === mode.id) : null;
  // Düzenlemede liste sonradan yüklenebilir: kullanıcı dokunana kadar form tahlilin bilgilerini
  // gösterir, ilk değişiklikte kendi kopyasına geçer.
  const [edited, setEdited] = useState<LabResultDraft | null>(null);
  const draft: LabResultDraft =
    edited ??
    (existing
      ? draftOf(existing)
      : { title: '', kinds: ['diger'], takenOn: today, place: '', note: '' });
  const [pages, setPages] = useState<LabSource[]>([]);
  const form = useFormSubmit<LabFormField>();
  const [pageError, setPageError] = useState<string | undefined>();

  const setField = <K extends keyof LabResultDraft>(field: K, value: LabResultDraft[K]) => {
    setEdited((current) => ({ ...(current ?? draft), [field]: value }));
    form.clearField(field);
  };

  // Tarih rakamla yazılır; geçerli olunca taslağa geçer. Uyarı tarih tamamlanınca ya da
  // kaydetmeye basılınca çıkar.
  const dateText = useDateText(draft.takenOn, today, (day) => setField('takenOn', day));
  const [dateChecked, setDateChecked] = useState(false);
  const dateError = dateChecked ? validateDateInput(dateText.text, now) : undefined;
  const date: DateFieldState = {
    text: dateText.text,
    onChange: (text) => {
      dateText.onChange(text);
      setDateChecked(text.replace(/\D/g, '').length >= 8);
    },
    onToday: () => {
      dateText.onToday();
      setDateChecked(true);
    },
    error: dateError ?? form.fieldErrors.takenOn,
  };

  /** Tür düğmesi: çoklu seçim (kan + idrar). */
  const toggleKind = (kind: LabKind) => setField('kinds', toggleLabKind(draft.kinds, kind));

  const addPages = (sources: LabSource[]) => {
    const room = MAX_LAB_FILES - pages.length;
    setPages((current) => [...current, ...sources.slice(0, room)]);
    form.clearField('files');
    setPageError(
      sources.length > room
        ? `Bir tahlile en fazla ${MAX_LAB_FILES} sayfa eklenebilir.`
        : undefined,
    );
  };

  const removePage = (index: number) => {
    setPages((current) => current.filter((_, position) => position !== index));
    setPageError(undefined);
  };

  /** Kaydeder; başarılıysa tahlili, değilse null döner (hatalar alanlarda gösterilir). */
  const save = async (): Promise<LabResult | null> => {
    if (validateDateInput(dateText.text, now)) {
      setDateChecked(true);
      return null;
    }
    let saved: LabResult | null = null;
    const ok = await form.submit(async () => {
      if (mode.kind === 'add') {
        saved = await results.add(draft, pages);
      } else {
        await results.update(mode.id, draft);
        saved = results.labs.find((lab) => lab.id === mode.id) ?? null;
      }
    });
    return ok ? saved : null;
  };

  const day = parseDate(draft.takenOn);
  return {
    draft,
    setField,
    toggleKind,
    /** Ortak tarih alanı (`DateField`) için. */
    date,
    titleSuggestion: day ? defaultLabTitle(draft.kinds, day) : '',
    pages,
    addPages,
    removePage,
    canAddPages: pages.length < MAX_LAB_FILES,
    /** Seçici izin vermezse mesaj sayfaların altında gösterilir. */
    setPickerError: (message: string) => setPageError(message),
    fieldErrors: {
      ...form.fieldErrors,
      takenOn: date.error,
      files: form.fieldErrors.files ?? pageError,
    },
    error: form.error,
    busy: form.busy,
    save,
    exists: mode.kind === 'add' || !!existing,
  };
}

/** Ortak tahlil formunun (`LabForm`) beklediği durum. */
export type LabFormState = ReturnType<typeof useLabForm>;
