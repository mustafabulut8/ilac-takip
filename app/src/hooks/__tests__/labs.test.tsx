import { act, renderHook, waitFor } from '@testing-library/react-native';

import { makeLab, makeLabFile } from '@/test-utils/lab-fakes';
import { makeLabHarness } from '@/test-utils/lab-providers';

import { useLabDetail } from '../useLabDetail';
import { useLabForm } from '../useLabForm';
import { useLabLibrary } from '../useLabLibrary';
import { useLabFileUri } from '../useLabFileUri';

jest.mock('@/services', () => ({}));

const NOW = new Date(2026, 11, 6, 15, 0);
jest.mock('../useNow', () => ({ useNow: () => new Date(2026, 11, 6, 15, 0) }));

const labs = [
  makeLab('a', { title: 'Hemogram', kinds: ['kan'], takenOn: '2026-11-20' }),
  makeLab('b', { title: 'Tam idrar', kinds: ['idrar'], takenOn: '2026-12-02' }),
  makeLab('c', { title: 'Akciğer grafisi', kinds: ['goruntuleme'], takenOn: '2025-04-01' }),
];

async function loaded<T>(hook: () => T, harness = makeLabHarness(labs)) {
  const rendered = await renderHook(hook, { wrapper: harness.wrapper });
  return { ...rendered, harness };
}

describe('useLabLibrary', () => {
  it('yıllara ve aylara gruplar; filtre ve arama uygular', async () => {
    const { result } = await loaded(() => useLabLibrary());
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.total).toBe(3);
    expect(result.current.years).toEqual([2026, 2025]);
    expect(result.current.groups.map((group) => group.year)).toEqual([2026, 2025]);

    await act(() => result.current.setYear(2026));
    expect(result.current.shownCount).toBe(2);
    await act(() => result.current.setKind('idrar'));
    expect(result.current.groups[0]?.months[0]?.labs.map((lab) => lab.id)).toEqual(['b']);
    await act(() => {
      result.current.setKind(null);
      result.current.setQuery('HEMO');
    });
    expect(result.current.shownCount).toBe(1);
  });
});

describe('useLabFileUri', () => {
  it('dosyanın adresini bulucudan alır', async () => {
    const lab = labs[0]!;
    const { result } = await loaded(() => useLabFileUri(lab, lab.files[0], 'thumb'));
    await waitFor(() => expect(result.current).toBe('file:///a/a-1-thumb'));
  });

  it('dosya yoksa null', async () => {
    const { result } = await loaded(() => useLabFileUri(labs[0]!, undefined, 'page'));
    expect(result.current).toBeNull();
  });
});

describe('useLabDetail', () => {
  const multi = makeLab('m', { files: [makeLabFile('p1'), makeLabFile('p2')] });

  it('tahlili bulur; silme ve sayfa işlemleri listeyi günceller', async () => {
    const { result } = await loaded(() => useLabDetail('m'), makeLabHarness([multi]));
    await waitFor(() => expect(result.current.lab?.id).toBe('m'));
    expect(result.current.canEdit).toBe(true);

    await act(() => result.current.moveFile('p2', -1));
    expect(result.current.lab?.files.map((file) => file.id)).toEqual(['p2', 'p1']);
    await act(() => result.current.removeFile('p1'));
    expect(result.current.lab?.files.map((file) => file.id)).toEqual(['p2']);

    await act(() => result.current.removeFile('p2'));
    expect(result.current.error).toBe('Son sayfa silinemez. Tahlilin tamamını silebilirsiniz.');

    let removed = false;
    await act(async () => {
      removed = await result.current.remove();
    });
    expect(removed).toBe(true);
    expect(result.current.lab).toBeNull();
  });

  it('detaydan sayfa eklenir; 10 sınırı mesaj olarak gösterilir', async () => {
    const { result } = await loaded(() => useLabDetail('m'), makeLabHarness([multi]));
    await waitFor(() => expect(result.current.lab).not.toBeNull());
    await act(() => result.current.addPages([{ uri: 'yeni', kind: 'image' }]));
    expect(result.current.lab?.files).toHaveLength(3);
    expect(result.current.room).toBe(7);
    const many = Array.from({ length: 8 }, (_, index) => ({
      uri: `${index}`,
      kind: 'image' as const,
    }));
    await act(() => result.current.addPages(many));
    expect(result.current.error).toBe('Bir tahlile en fazla 10 sayfa eklenebilir.');
  });

  it('aile kuralı: başkasının eklediği düzenlenemez', async () => {
    const harness = makeLabHarness([multi], { canEdit: (lab) => lab.createdBy === 'ben' });
    const { result } = await loaded(() => useLabDetail('m'), harness);
    await waitFor(() => expect(result.current.lab).not.toBeNull());
    expect(result.current.canEdit).toBe(false);
  });
});

describe('useLabForm (ekleme)', () => {
  it('varsayılanlar: bugün, Diğer, boş başlık; öneri başlığı türe ve tarihe göre', async () => {
    const { result } = await loaded(() => useLabForm({ kind: 'add' }));
    expect(result.current.draft).toEqual({
      title: '',
      kinds: ['diger'],
      takenOn: '2026-12-06',
      place: '',
      note: '',
    });
    expect(result.current.titleSuggestion).toBe('Tahlil – 6 Aralık 2026');
    await act(() => result.current.toggleKind('kan'));
    expect(result.current.titleSuggestion).toBe('Kan tahlili – 6 Aralık 2026');
  });

  it('tarih yazılır: noktalar kendiliğinden, geçerliyse taslağa geçer; "Bugün" geri getirir', async () => {
    const { result } = await loaded(() => useLabForm({ kind: 'add' }));
    expect(result.current.date.text).toBe('06.12.2026');
    await act(() => result.current.date.onChange('0111'));
    expect(result.current.date.text).toBe('01.11');
    // Yazarken eksik tarih için uyarı çıkmaz.
    expect(result.current.fieldErrors.takenOn).toBeUndefined();
    await act(() => result.current.date.onChange('01.11.2026'));
    expect(result.current.draft.takenOn).toBe('2026-11-01');
    await act(() => result.current.date.onToday());
    expect(result.current.date.text).toBe('06.12.2026');
    expect(result.current.draft.takenOn).toBe('2026-12-06');
  });

  it('gelecekteki veya takvimde olmayan tarih yazılınca hemen uyarır; kaydetmez', async () => {
    const { result, harness } = await loaded(() => useLabForm({ kind: 'add' }));
    const before = harness.repository.items.length;
    await act(() => result.current.addPages([{ uri: 'g1', kind: 'image' }]));
    await act(() => result.current.date.onChange('07122026'));
    expect(result.current.fieldErrors.takenOn).toBe('Tahlil tarihi bugünden sonra olamaz.');
    await act(() => result.current.date.onChange('31022026'));
    expect(result.current.fieldErrors.takenOn).toBe(
      'Bu tarih takvimde yok. Gün ve ayı kontrol edin.',
    );
    await act(() => result.current.date.onChange('3102'));
    let saved: unknown = 'x';
    await act(async () => {
      saved = await result.current.save();
    });
    expect(saved).toBeNull();
    expect(result.current.fieldErrors.takenOn).toBe(
      'Tarihi gün, ay ve yıl olarak yazın. Örneğin: 07.12.2026',
    );
    expect(harness.repository.items).toHaveLength(before);
  });

  it('sayfa eklenmeden kaydedilmez; sayfa eklenip kaydedilince tahlil oluşur', async () => {
    const { result, harness } = await loaded(() => useLabForm({ kind: 'add' }));
    let saved: unknown = 'x';
    await act(async () => {
      saved = await result.current.save();
    });
    expect(saved).toBeNull();
    expect(result.current.fieldErrors.files).toBe('Lütfen en az bir sayfa ekleyin.');

    await act(() =>
      result.current.addPages([
        { uri: 'u1', kind: 'image' },
        { uri: 'u2', kind: 'image' },
      ]),
    );
    await act(() => result.current.removePage(0));
    expect(result.current.pages.map((page) => page.uri)).toEqual(['u2']);
    await act(async () => {
      saved = await result.current.save();
    });
    expect(saved).toMatchObject({ id: 'yeni1', title: 'Tahlil – 6 Aralık 2026' });
    expect(harness.repository.items).toHaveLength(4);
  });

  it('en fazla 10 sayfa: fazlası eklenmez, mesaj gösterilir', async () => {
    const { result } = await loaded(() => useLabForm({ kind: 'add' }));
    const twelve = Array.from({ length: 12 }, (_, index) => ({
      uri: `u${index}`,
      kind: 'image' as const,
    }));
    await act(() => result.current.addPages(twelve));
    expect(result.current.pages).toHaveLength(10);
    expect(result.current.fieldErrors.files).toBe('Bir tahlile en fazla 10 sayfa eklenebilir.');
  });
});

describe('useLabForm (düzenleme)', () => {
  it('tahlilin bilgileriyle başlar ve yalnızca bilgileri kaydeder', async () => {
    const { result, harness } = await loaded(() => useLabForm({ kind: 'edit', id: 'a' }));
    await waitFor(() => expect(result.current.draft.title).toBe('Hemogram'));
    await act(() => result.current.setField('place', 'Aile hekimi'));
    await act(async () => {
      await result.current.save();
    });
    expect(harness.repository.items.find((lab) => lab.id === 'a')).toMatchObject({
      place: 'Aile hekimi',
      files: labs[0]!.files,
    });
  });

  it('geçersiz bilgi alanın altında gösterilir', async () => {
    const { result } = await loaded(() => useLabForm({ kind: 'edit', id: 'a' }));
    await waitFor(() => expect(result.current.draft.title).toBe('Hemogram'));
    await act(() => result.current.setField('place', 'x'.repeat(81)));
    await act(async () => {
      await result.current.save();
    });
    expect(result.current.fieldErrors.place).toBe('Yer en fazla 80 karakter olabilir.');
  });
});

void NOW;
