import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { StorageError } from '@/errors';
import type { LabResultDraft } from '@/models';
import { FakeLabSharing, makeLab } from '@/test-utils/lab-fakes';

import { LabResultsProvider, useLabResults, type LabResultsServices } from '../lab-results';

jest.mock('@/services', () => ({}));

const draft: LabResultDraft = {
  title: 'Hemogram',
  kind: 'kan',
  takenOn: '2026-12-01',
  place: '',
  note: '',
};

function fakeServices(): LabResultsServices & {
  labs: { [K in keyof LabResultsServices['labs']]: jest.Mock };
} {
  const first = makeLab('a');
  const added = makeLab('b');
  return {
    labs: {
      load: jest.fn().mockResolvedValue({ items: [first], warnings: ['uyarı'] }),
      add: jest.fn().mockResolvedValue({ lab: added, labs: [first, added] }),
      update: jest.fn().mockResolvedValue([{ ...first, title: 'Yeni' }]),
      addFiles: jest.fn().mockResolvedValue([first]),
      removeFile: jest.fn().mockResolvedValue([first]),
      moveFile: jest.fn().mockResolvedValue([first]),
      remove: jest.fn().mockResolvedValue([]),
    },
    locator: { uriOf: jest.fn().mockResolvedValue('file:///x.jpg') },
    sharing: new FakeLabSharing(),
  };
}

function render(services: LabResultsServices) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <LabResultsProvider services={services}>{children}</LabResultsProvider>
  );
  return renderHook(() => useLabResults(), { wrapper });
}

describe('LabResultsProvider', () => {
  it('eşitlemeden gelen liste (aileden gelen tahlil) duruma yazılır; çıkınca dinleme biter', async () => {
    const services = fakeServices();
    let listener: ((labs: ReturnType<typeof makeLab>[]) => void) | null = null;
    const unsubscribe = jest.fn();
    services.changes = {
      subscribe: (next) => {
        listener = next;
        return unsubscribe;
      },
    };
    const { result, unmount } = await render(services);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    await act(async () => listener?.([makeLab('a'), makeLab('aile')]));
    expect(result.current.labs.map((lab) => lab.id)).toEqual(['a', 'aile']);
    await unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });

  it('gönderilmemiş tahlilleri açılışta okur ve kuyruk değişince günceller', async () => {
    const services = fakeServices();
    let listener: ((ids: Set<string>) => void) | null = null;
    const stop = jest.fn();
    services.pending = {
      pendingIds: jest.fn().mockResolvedValue(new Set(['a'])),
      subscribePending: (next) => {
        listener = next;
        return stop;
      },
    };
    const { result, unmount } = await render(services);
    await waitFor(() => expect(result.current.unsent).toEqual(new Set(['a'])));
    await act(async () => listener?.(new Set()));
    expect(result.current.unsent).toEqual(new Set());
    await unmount();
    expect(stop).toHaveBeenCalled();
  });

  it('kuyruk yoksa (aile tarafı) hiçbir tahlil gönderilmemiş sayılmaz', async () => {
    const { result } = await render(fakeServices());
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.unsent).toEqual(new Set());
  });

  it('açılışta tahlilleri ve uyarıları okur', async () => {
    const services = fakeServices();
    const { result } = await render(services);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.labs.map((lab) => lab.id)).toEqual(['a']);
    expect(result.current.warnings).toEqual(['uyarı']);
  });

  it('okuma başarısızsa Türkçe uyarı gösterir', async () => {
    const services = fakeServices();
    services.labs.load.mockRejectedValue(new StorageError('x', 'Tahlilleriniz okunamadı.'));
    const { result } = await render(services);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.warnings).toEqual(['Tahlilleriniz okunamadı.']);
  });

  it('değişiklikler servise güncel listeyle gider, sonuç duruma yazılır', async () => {
    const services = fakeServices();
    const { result } = await render(services);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    let created;
    await act(async () => {
      created = await result.current.add(draft, [{ uri: 'u', kind: 'image' }]);
    });
    expect(created).toMatchObject({ id: 'b' });
    expect(result.current.labs.map((lab) => lab.id)).toEqual(['a', 'b']);

    await act(() => result.current.update('a', draft));
    expect(services.labs.update).toHaveBeenCalledWith(
      [expect.objectContaining({ id: 'a' }), expect.objectContaining({ id: 'b' })],
      'a',
      draft,
    );
    expect(result.current.labs[0]?.title).toBe('Yeni');

    await act(() => result.current.addFiles('a', [{ uri: 'v', kind: 'image' }]));
    await act(() => result.current.removeFile('a', 'f'));
    await act(() => result.current.moveFile('a', 'f', 1));
    expect(services.labs.moveFile).toHaveBeenCalledWith(expect.any(Array), 'a', 'f', 1);
    await act(() => result.current.remove('a'));
    expect(result.current.labs).toEqual([]);
  });

  it('dosya adresi bulucuya sorulur; varsayılan olarak her tahlil düzenlenebilir', async () => {
    const services = fakeServices();
    const { result } = await render(services);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    const lab = result.current.labs[0]!;
    expect(await result.current.uriOf(lab, lab.files[0]!, 'thumb')).toBe('file:///x.jpg');
    expect(result.current.canEdit(lab)).toBe(true);
  });

  it('düzenleme kuralı verilirse ona uyulur (aile yalnızca kendi eklediğini)', async () => {
    const services = {
      ...fakeServices(),
      canEdit: (lab: { createdBy: string | null }) => lab.createdBy === 'ben',
    };
    const { result } = await render(services);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.canEdit(makeLab('x', { createdBy: 'ben' }))).toBe(true);
    expect(result.current.canEdit(makeLab('y', { createdBy: null }))).toBe(false);
  });

  it('sağlayıcı dışında kullanılırsa açık hata verir', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useLabResults())).rejects.toThrow(
      'useLabResults, LabResultsProvider içinde kullanılmalıdır.',
    );
  });
});
