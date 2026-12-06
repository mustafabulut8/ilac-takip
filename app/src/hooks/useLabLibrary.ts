import { useState } from 'react';

import type { LabKind } from '@/models';
import { filterLabs, groupByYearMonth, yearsOf } from '@/utils/lab-library';

import { useLabResults } from './useLabResults';

/** Tahlillerim ekranı: yıl ve aya göre gruplar, yıl/tür filtresi ve başlıkta arama. */
export function useLabLibrary() {
  const { labs, isLoaded, warnings } = useLabResults();
  const [year, setYear] = useState<number | null>(null);
  const [kind, setKind] = useState<LabKind | null>(null);
  const [query, setQuery] = useState('');

  const years = yearsOf(labs);
  // Seçili yılın son tahlili silinince filtre kendiliğinden "Tümü"ne döner.
  const activeYear = year !== null && years.includes(year) ? year : null;
  const shown = filterLabs(labs, { year: activeYear, kind, query });

  return {
    isLoaded,
    warnings,
    total: labs.length,
    years,
    year: activeYear,
    setYear,
    kind,
    setKind,
    query,
    setQuery,
    groups: groupByYearMonth(shown),
    shownCount: shown.length,
  };
}
