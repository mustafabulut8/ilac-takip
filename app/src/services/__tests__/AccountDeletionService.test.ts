import { AuthError } from '@/errors';

import { AccountDeletionService } from '../AccountDeletionService';

const USER = { userId: 'ayse', email: 'ayse@ornek.com', password: 'Gizli-123' };

function setup() {
  const calls: string[] = [];
  const log = (name: string) => jest.fn(async (..._args: unknown[]) => void calls.push(name));
  const deps = {
    api: {
      reauthenticate: log('şifre'),
      deleteAccount: log('sunucu'),
    },
    network: { isOnline: jest.fn(async () => true) },
    sync: { stop: log('eşitleme dur'), setOwner: jest.fn() },
    reminders: { clearAll: log('hatırlatmalar') },
    localData: {
      photoFiles: jest.fn(async () => ['ilac1.jpg', 'ilac2.jpg']),
      labIds: jest.fn(async () => ['tahlil1']),
      removeUserData: log('yerel veri'),
    },
    photos: { deletePhoto: log('fotoğraf') },
    labFiles: { removeLab: jest.fn((_id: string) => void calls.push('tahlil dosyaları')) },
    labCache: { clear: jest.fn(() => void calls.push('önbellek')) },
    signOut: log('çıkış'),
  };
  return { calls, deps, service: new AccountDeletionService(deps) };
}

describe('AccountDeletionService', () => {
  it('sıra: şifre, sunucu, eşitleme, hatırlatmalar, fotoğraflar, tahliller, yerel veri, çıkış', async () => {
    const { calls, deps, service } = setup();
    await service.deleteAccount(USER);
    expect(deps.api.reauthenticate).toHaveBeenCalledWith('ayse@ornek.com', 'Gizli-123');
    expect(deps.localData.removeUserData).toHaveBeenCalledWith('ayse');
    expect(deps.sync.setOwner).toHaveBeenCalledWith(null);
    expect(deps.photos.deletePhoto).toHaveBeenCalledWith('ilac2.jpg');
    expect(deps.labFiles.removeLab).toHaveBeenCalledWith('tahlil1');
    expect(calls).toEqual([
      'şifre',
      'sunucu',
      'eşitleme dur',
      'hatırlatmalar',
      'fotoğraf',
      'fotoğraf',
      'tahlil dosyaları',
      'önbellek',
      'yerel veri',
      'çıkış',
    ]);
  });

  it('internet yoksa hiçbir şey yapılmaz', async () => {
    const { calls, deps, service } = setup();
    deps.network.isOnline.mockResolvedValue(false);
    await expect(service.deleteAccount(USER)).rejects.toMatchObject({
      userMessage: 'İnternet bağlantısı gerekiyor.',
    });
    expect(calls).toEqual([]);
  });

  it('şifre yanlışsa "Şifre yanlış." ve hiçbir şey silinmez', async () => {
    const { calls, deps, service } = setup();
    deps.api.reauthenticate.mockRejectedValue(
      new AuthError('invalid_credentials', 'yanlış', 'E-posta adresi veya şifre yanlış.'),
    );
    await expect(service.deleteAccount(USER)).rejects.toMatchObject({
      userMessage: 'Şifre yanlış.',
    });
    expect(calls).toEqual([]);
  });

  it('boş şifre sunucuya gitmez', async () => {
    const { deps, service } = setup();
    await expect(service.deleteAccount({ ...USER, password: '  ' })).rejects.toMatchObject({
      userMessage: 'Şifrenizi yazın.',
    });
    expect(deps.api.reauthenticate).not.toHaveBeenCalled();
  });

  it('sunucu silemezse telefondaki veri ve oturum kalır', async () => {
    const { calls, deps, service } = setup();
    deps.api.deleteAccount.mockRejectedValue(new Error('500'));
    await expect(service.deleteAccount(USER)).rejects.toThrow('500');
    expect(calls).toEqual(['şifre']);
  });

  it('hesap silindikten sonra telefondaki temizlikte hata olursa da oturum kapanır', async () => {
    const { calls, deps, service } = setup();
    deps.reminders.clearAll.mockRejectedValue(new Error('bildirim'));
    deps.photos.deletePhoto.mockRejectedValue(new Error('dosya'));
    await service.deleteAccount(USER);
    expect(calls).toContain('yerel veri');
    expect(calls.at(-1)).toBe('çıkış');
  });
});
