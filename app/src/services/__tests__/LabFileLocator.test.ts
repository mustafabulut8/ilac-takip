import { makeLab, makeLabFile } from '@/test-utils/lab-fakes';

import { LabFileLocator } from '../LabFileLocator';

const onPhone = new Set(['lab/p1.jpg', 'lab/p1-k.jpg']);
const local = {
  has: (labId: string, name: string) => onPhone.has(`${labId}/${name}`),
  uriOf: (labId: string, name: string) => `file:///labs/${labId}/${name}`,
};

describe('LabFileLocator (dosyanın gösterilecek adresi)', () => {
  const lab = makeLab('lab', {
    files: [
      makeLabFile('p1', { path: 'u/lab/p1.jpg', thumbPath: 'u/lab/p1-k.jpg' }),
      makeLabFile('p2', { fileName: 'p2.jpg', path: 'u/lab/p2.jpg', thumbPath: 'u/lab/p2-k.jpg' }),
      makeLabFile('p3', { kind: 'pdf', fileName: '', thumbFile: '', path: '' }),
    ],
  });

  it('dosya telefondaysa telefondaki adres', async () => {
    const locator = new LabFileLocator(local, null);
    const [first] = lab.files;
    expect(await locator.uriOf(lab, first!, 'page')).toBe('file:///labs/lab/p1.jpg');
    expect(await locator.uriOf(lab, first!, 'thumb')).toBe('file:///labs/lab/p1-k.jpg');
  });

  it('telefonda yoksa sunucu yolunun imzalı adresi; sunucu yoksa veya yol boşsa null', async () => {
    const urls = { urlFor: jest.fn(async (path: string) => `https://imzali/${path}`) };
    const remote = new LabFileLocator(local, urls);
    expect(await remote.uriOf(lab, lab.files[1]!, 'thumb')).toBe('https://imzali/u/lab/p2-k.jpg');
    expect(await remote.uriOf(lab, lab.files[2]!, 'page')).toBeNull();
    expect(await new LabFileLocator(local, null).uriOf(lab, lab.files[1]!, 'page')).toBeNull();
  });

  it('PDF’in küçük resmi yoktur', async () => {
    expect(await new LabFileLocator(local, null).uriOf(lab, lab.files[2]!, 'thumb')).toBeNull();
  });
});
