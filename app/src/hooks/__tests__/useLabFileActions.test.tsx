import { act, renderHook, waitFor } from '@testing-library/react-native';

import { AppError } from '@/errors';
import { makeLab, makeLabFile } from '@/test-utils/lab-fakes';
import { makeLabHarness } from '@/test-utils/lab-providers';

import { useLabFileActions } from '../useLabFileActions';

jest.mock('@/services', () => ({}));

const photos = makeLab('a', { title: 'Hemogram', files: [makeLabFile('p1'), makeLabFile('p2')] });
const mixed = makeLab('b', {
  title: 'Röntgen',
  files: [makeLabFile('p1'), makeLabFile('d1', { kind: 'pdf', fileName: 'd1.pdf' })],
});

async function setup(id: string) {
  const harness = makeLabHarness([photos, mixed]);
  const rendered = await renderHook(() => useLabFileActions(id), { wrapper: harness.wrapper });
  await waitFor(() => expect(rendered.result.current.shareMode).not.toBeNull());
  return { ...rendered, harness };
}

describe('useLabFileActions (aç ve paylaş)', () => {
  it('PDF sayfası telefonun görüntüleyicisinde, sayfanın tam boy adresiyle açılır', async () => {
    const { result, harness } = await setup('b');
    await act(() => result.current.open('d1'));
    expect(harness.sharing.calls).toEqual([['open', 'b', 'd1', 'file:///b/d1-page']]);
  });

  it('fotoğraflı tahlil bütün olarak paylaşılır; sayfa adresleri sırayla verilir', async () => {
    const { result, harness } = await setup('a');
    expect(result.current.shareMode).toBe('combined');
    await act(() => result.current.share());
    expect(harness.sharing.calls).toEqual([['share', 'a', 'file:///a/p1-page,file:///a/p2-page']]);
  });

  it('PDF karışık tahlilde mod "pages"; tek sayfa paylaşılır', async () => {
    const { result, harness } = await setup('b');
    expect(result.current.shareMode).toBe('pages');
    await act(() => result.current.sharePage('p1'));
    expect(harness.sharing.calls).toEqual([['sharePage', 'b', 'p1', 'file:///b/p1-page']]);
  });

  it('hata Türkçe mesaj olarak gösterilir ve meşgul durumu kalkar', async () => {
    const { result, harness } = await setup('a');
    harness.sharing.failWith = new AppError('x', 'Bu telefonda paylaşma açılamıyor.');
    await act(() => result.current.share());
    expect(result.current.error).toBe('Bu telefonda paylaşma açılamıyor.');
    expect(result.current.busy).toBe(false);
  });

  it('olmayan tahlilde mod null ve işlem yapılmaz', async () => {
    const harness = makeLabHarness([photos]);
    const { result } = await renderHook(() => useLabFileActions('yok'), {
      wrapper: harness.wrapper,
    });
    expect(result.current.shareMode).toBeNull();
    await act(() => result.current.share());
    await act(() => result.current.open('p1'));
    expect(harness.sharing.calls).toEqual([]);
  });
});
