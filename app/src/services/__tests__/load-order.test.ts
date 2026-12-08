import { notYetLoaded, type LoadState } from '@/test-utils/load-order';

/**
 * Simülatördeki çökme (v0.6.1): "Cannot read property 'secondReminder' of undefined",
 * ReminderSettingsStore.ts:13. Modül yüklenirken başka modülden okunan sabit o anda
 * `undefined` olabilir (döngüsel import veya Metro'nun yarım güncellemesi). Şemalar
 * sabitleri yükleme anında değil, ilk kullanımda okumalıdır.
 */

/** Modelleri hem toplama dosyasından hem tanım dosyasından "henüz yüklenmemiş" gösterir. */
function mockModels(state: LoadState) {
  const paths: [string, string[]][] = [
    ['@/models/reminder-settings', ['REMINDER_ALERTS', 'SPEECH_LANGUAGES']],
    ['@/models/profile', ['USER_ROLES']],
    ['@/models/schedule', ['MEAL_TIMING_LABELS']],
    ['@/models/forms/medication-form', ['DEFAULT_LOW_STOCK_THRESHOLD']],
    [
      '@/models',
      [
        'REMINDER_ALERTS',
        'SPEECH_LANGUAGES',
        'USER_ROLES',
        'MEAL_TIMING_LABELS',
        'DEFAULT_LOW_STOCK_THRESHOLD',
      ],
    ],
  ];
  for (const [path, names] of paths) {
    jest.doMock(path, () => notYetLoaded(jest.requireActual(path), names, state));
  }
}

function loadInCycle<T>(modulePath: string): { module: T; state: LoadState } {
  const state: LoadState = { loaded: false };
  let module: T | undefined;
  jest.isolateModules(() => {
    mockModels(state);
    module = require(modulePath) as T;
  });
  state.loaded = true;
  return { module: module as T, state };
}

describe('modül yükleme sırası: şemalar sabitleri ilk kullanımda okur', () => {
  it('ReminderSettingsStore yüklenirken varsayılan ayar henüz yoksa çökmez; sonra varsayılanı kullanır', async () => {
    const { module } = loadInCycle<typeof import('../local/ReminderSettingsStore')>(
      '../local/ReminderSettingsStore',
    );
    const store = new module.ReminderSettingsStore(
      {
        getItem: async () =>
          JSON.stringify({ alert: 'bozuk', language: 'bozuk', secondReminder: 'bozuk' }),
        setItem: async () => {},
      } as never,
      async () => {
        throw new Error('varsayılan istenmemeli');
      },
    );
    expect(await store.load()).toEqual({
      alert: 'sound',
      language: 'tr',
      speakWhenOpen: false,
      secondReminder: true,
    });
  });

  it('ortak şemalar (rol, aç/tok) yüklenirken sabitler yoksa çökmez; sonra doğru doğrular', () => {
    const { module } = loadInCycle<typeof import('@/validation/schemas')>('@/validation/schemas');
    expect(module.userRoleSchema.safeParse('aile').success).toBe(true);
    expect(module.userRoleSchema.safeParse('yok').success).toBe(false);
    expect(module.mealTimingSchema.safeParse('full').success).toBe(true);
  });

  it('ilaç kaydında bozuk stok eşiği, yükleme anındaki değil gerçek varsayılana (5) döner', () => {
    const { module } = loadInCycle<typeof import('@/validation/stored-records')>(
      '@/validation/stored-records',
    );
    const medication = module.parseMedicationRecord({
      id: 'ilac1',
      name: 'Aspirin',
      lowStockThreshold: 'bozuk',
    });
    expect(medication?.lowStockThreshold).toBe(5);
  });
});
