// Hesap silme (ADR-037). Saf çekirdek: Supabase'e bağımlılıklar `AccountDeletionDeps`
// ile gelir, testte sahteleri verilir. Sıra önemlidir: Storage, kullanıcı silinince
// dosyaları kendiliğinden silmez; önce fotoğraflar silinir, biri başarısızsa kullanıcı
// silinmez (yarım silme yok, kullanıcı yeniden deneyebilir). Kullanıcı silinince profil ve
// ona bağlı bütün tablolar `on delete cascade` ile gider.

export type AccountDeletionDeps = {
  /** Anahtarı Auth sunucusuna doğrulatır; geçerliyse kullanıcı kimliği. */
  verify(token: string): Promise<string | null>;
  /** `folder` altındaki dosya adları, `offset`'ten başlayarak en fazla 100. */
  listPhotos(folder: string, offset: number): Promise<string[]>;
  removePhotos(paths: string[]): Promise<void>;
  deleteUser(userId: string): Promise<void>;
};

export type DeletionResult = {
  status: number;
  body: { ok?: true; error?: string };
};

/** Şifre bu kadar süre içinde yeniden doğrulanmış olmalı. */
const FRESH_SESSION_MS = 5 * 60 * 1000;
const PAGE_SIZE = 100;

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

async function allPhotos(deps: AccountDeletionDeps, folder: string) {
  const names: string[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = await deps.listPhotos(folder, offset);
    names.push(...page);
    if (page.length < PAGE_SIZE)
      return names.map((name) => `${folder}/${name}`);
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

  try {
    const paths = await allPhotos(deps, userId);
    if (paths.length > 0) await deps.removePhotos(paths);
  } catch (error) {
    console.error(
      "Fotoğraflar silinemedi:",
      error instanceof Error ? error.message : error,
    );
    return fail(500, "photos_failed");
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
