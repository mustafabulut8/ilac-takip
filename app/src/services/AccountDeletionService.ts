import { AuthError, OfflineError } from '@/errors';
import type { ILogger } from '@/utils/logger';
import { logger as defaultLogger } from '@/utils/logger';

import type { AccountDeletionApi } from './remote-ports';

export type AccountDeletionDeps = {
  api: AccountDeletionApi;
  network: { isOnline(): Promise<boolean> };
  sync: { stop(): Promise<void>; setOwner(ownerId: string | null): void };
  reminders: { clearAll(): Promise<void> };
  /** Telefondaki kullanıcıya özel veri (`u:<kimlik>:` anahtarları) ve fotoğraf dosyaları. */
  localData: {
    photoFiles(): Promise<string[]>;
    /** Kullanıcının telefondaki tahlilleri (dosyaları `Paths.document/labs/<tahlil>/`). */
    labIds(): Promise<string[]>;
    removeUserData(userId: string): Promise<void>;
  };
  photos: { deletePhoto(fileName: string): Promise<void> };
  labFiles: { removeLab(labId: string): void };
  /** Sunucudan indirilen tahlil dosyaları (ADR-043). */
  labCache: { clear(): void };
  signOut(): Promise<void>;
  logger?: ILogger;
};

/**
 * Hesap silme (ADR-037). Sunucuda silme `hesabi-sil` fonksiyonundadır; bu sınıf sırayı
 * yönetir:
 * 1. internet ve şifre (taze oturum) denetlenir; biri yoksa hiçbir şey silinmez;
 * 2. sunucu hesabı siler; başarısızsa telefondaki veri ve oturum yerinde kalır;
 * 3. telefonda eşitleme durur, hatırlatmalar, fotoğraflar, tahlil dosyaları (önbellek
 *    dahil) ve kullanıcıya özel bütün anahtarlar silinir, oturum kapanır. Hesap artık yoktur; bu adımlardaki bir hata
 *    kaydedilir ama çıkışı durdurmaz.
 */
export class AccountDeletionService {
  private readonly deps: AccountDeletionDeps;
  private readonly logger: ILogger;

  constructor(deps: AccountDeletionDeps) {
    this.deps = deps;
    this.logger = deps.logger ?? defaultLogger;
  }

  async deleteAccount(input: { userId: string; email: string; password: string }) {
    const { api, network } = this.deps;
    if (!input.password.trim()) {
      throw new AuthError('invalid_credentials', 'Şifre boş', 'Şifrenizi yazın.');
    }
    if (!(await network.isOnline())) throw new OfflineError('hesap silme');
    try {
      await api.reauthenticate(input.email, input.password);
    } catch (error) {
      if (error instanceof AuthError && error.kind === 'invalid_credentials') {
        throw new AuthError('invalid_credentials', 'Şifre yanlış', 'Şifre yanlış.', {
          cause: error,
        });
      }
      throw error;
    }
    await api.deleteAccount();
    await this.cleanUpDevice(input.userId);
  }

  private async cleanUpDevice(userId: string) {
    const { sync, reminders, localData, photos, labFiles, labCache, signOut } = this.deps;
    await this.attempt('eşitleme durdurulamadı', async () => {
      await sync.stop();
      sync.setOwner(null);
    });
    await this.attempt('hatırlatmalar kaldırılamadı', () => reminders.clearAll());
    const files = await localData.photoFiles().catch(() => []);
    for (const file of files) {
      await this.attempt('fotoğraf silinemedi', () => photos.deletePhoto(file));
    }
    // Tahlil kimlikleri anahtarlar silinmeden önce okunur.
    const labIds = await localData.labIds().catch(() => []);
    for (const labId of labIds) {
      await this.attempt('tahlil dosyası silinemedi', async () => labFiles.removeLab(labId));
    }
    await this.attempt('tahlil önbelleği silinemedi', async () => labCache.clear());
    await this.attempt('yerel veri silinemedi', () => localData.removeUserData(userId));
    await this.attempt('oturum kapatılamadı', signOut);
  }

  private async attempt(message: string, action: () => Promise<void>) {
    try {
      await action();
    } catch (error) {
      this.logger.warn(`Hesap silindi ama ${message}:`, error);
    }
  }
}
