// Hesap silme (ADR-037, ADR-042). Saf çekirdek: Supabase'e bağımlılıklar
// `AccountDeletionDeps` ile gelir, testte sahteleri verilir. Sıra önemlidir: Storage,
// kullanıcı silinince dosyaları kendiliğinden silmez; önce kovalar (ilaç fotoğrafları,
// tahlil dosyaları) sırayla boşaltılır, biri başarısızsa kullanıcı silinmez (yarım silme
// yok, kullanıcı yeniden deneyebilir). Kullanıcı silinince profil ve ona bağlı bütün
// tablolar `on delete cascade` ile gider.

/** Klasördeki bir öğe: dosya ya da alt klasör (tahliller `<kişi>/<tahlil>/` altında). */
export type StorageEntry = { name: string; isFolder: boolean };

export type AccountDeletionDeps = {
  /** Anahtarı Auth sunucusuna doğrulatır; geçerliyse kullanıcı kimliği. */
  verify(token: string): Promise<string | null>;
  /** `folder` altındaki öğeler, `offset`'ten başlayarak en fazla 100. */
  listFiles(
    bucket: string,
    folder: string,
    offset: number,
  ): Promise<StorageEntry[]>;
  removeFiles(bucket: string, paths: string[]): Promise<void>;
  deleteUser(userId: string): Promise<void>;
};

/** Boşaltılacak kovalar ve hata kodları, sırayla. */
const BUCKETS = [
  { bucket: "medication-photos", error: "photos_failed" },
  { bucket: "lab-files", error: "files_failed" },
] as const;

export type DeletionResult = {
  status: number;
  body: { ok?: true; error?: string };
};

/** Şifre bu kadar süre içinde yeniden doğrulanmış olmalı. */
const FRESH_SESSION_MS = 5 * 60 * 1000;
const PAGE_SIZE = 100;
/** Storage bir istekte en fazla bu kadar dosya siler. */
const REMOVE_BATCH = 1000;

/** JWT'nin yükündeki `iat` (saniye); imza burada değil, `verify`'da denetlenir. */
function issuedAtOf(token: string): number | null {
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    const json = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    );
    return typeof json.iat === "number" ? json.iat : null;
  } catch {
    return null;
  }
}

/** Klasördeki bütün dosyaların yolları; alt klasörler de sayfa sayfa gezilir. */
async function allFiles(
  deps: AccountDeletionDeps,
  bucket: string,
  folder: string,
): Promise<string[]> {
  const paths: string[] = [];
  for (let offset = 0;; offset += PAGE_SIZE) {
    const page = await deps.listFiles(bucket, folder, offset);
    for (const entry of page) {
      const path = `${folder}/${entry.name}`;
      if (entry.isFolder) paths.push(...(await allFiles(deps, bucket, path)));
      else paths.push(path);
    }
    if (page.length < PAGE_SIZE) return paths;
  }
}

async function emptyFolder(
  deps: AccountDeletionDeps,
  bucket: string,
  folder: string,
) {
  const paths = await allFiles(deps, bucket, folder);
  for (let start = 0; start < paths.length; start += REMOVE_BATCH) {
    await deps.removeFiles(bucket, paths.slice(start, start + REMOVE_BATCH));
  }
}

const fail = (status: number, error: string): DeletionResult => ({
  status,
  body: { error },
});

export async function runAccountDeletion(
  deps: AccountDeletionDeps,
  authorization: string | null,
  now: Date,
): Promise<DeletionResult> {
  const token = authorization?.replace(/^Bearer\s+/i, "") ?? "";
  const userId = token ? await deps.verify(token) : null;
  if (!userId) return fail(401, "unauthorized");
  const issuedAt = issuedAtOf(token);
  if (issuedAt === null || now.getTime() - issuedAt * 1000 > FRESH_SESSION_MS) {
    return fail(401, "stale_session");
  }

  for (const { bucket, error: code } of BUCKETS) {
    try {
      await emptyFolder(deps, bucket, userId);
    } catch (error) {
      console.error(
        `${bucket} kovası boşaltılamadı:`,
        error instanceof Error ? error.message : error,
      );
      return fail(500, code);
    }
  }

  try {
    await deps.deleteUser(userId);
  } catch (error) {
    console.error(
      "Kullanıcı silinemedi:",
      error instanceof Error ? error.message : error,
    );
    return fail(500, "delete_failed");
  }
  return { status: 200, body: { ok: true } };
}
