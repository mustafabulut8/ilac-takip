// Hesap silme (ADR-037): taze oturum, önce fotoğraflar, sonra kullanıcı.
import { assertEquals } from "jsr:@std/assert@1";

import {
  type AccountDeletionDeps,
  runAccountDeletion,
} from "./delete-account.ts";

const NOW = new Date("2026-12-05T18:00:00Z");
const seconds = (date: Date) => Math.floor(date.getTime() / 1000);

/** Yalnızca yükü okunur; imzayı `verify` (Auth sunucusu) denetler. */
function tokenIssuedAt(issuedAt: Date) {
  const payload = btoa(JSON.stringify({ sub: "kisi1", iat: seconds(issuedAt) }))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `baslik.${payload}.imza`;
}

function setup(overrides: Partial<AccountDeletionDeps> = {}) {
  const calls: string[] = [];
  const files = Array.from({ length: 150 }, (_, index) => `ilac${index}-1.jpg`);
  const deps: AccountDeletionDeps = {
    verify: (token) =>
      Promise.resolve(token.endsWith(".imza") ? "kisi1" : null),
    listPhotos: (folder, offset) => {
      calls.push(`list ${folder} ${offset}`);
      return Promise.resolve(files.slice(offset, offset + 100));
    },
    removePhotos: (paths) => {
      calls.push(`remove ${paths.length} ${paths[0]}`);
      return Promise.resolve();
    },
    deleteUser: (userId) => {
      calls.push(`delete ${userId}`);
      return Promise.resolve();
    },
    ...overrides,
  };
  const run = (header: string | null) => runAccountDeletion(deps, header, NOW);
  return { calls, run };
}

Deno.test(
  "anahtar yoksa veya geçersizse 401; hiçbir şey silinmez",
  async () => {
    const { calls, run } = setup();
    assertEquals((await run(null)).status, 401);
    assertEquals((await run("Bearer bozuk")).status, 401);
    assertEquals(calls, []);
  },
);

Deno.test(
  "oturum 5 dakikadan eskiyse 401 (şifre yeniden sorulmalı)",
  async () => {
    const { calls, run } = setup();
    const old = new Date(NOW.getTime() - 6 * 60 * 1000);
    const result = await run(`Bearer ${tokenIssuedAt(old)}`);
    assertEquals([result.status, result.body.error], [401, "stale_session"]);
    assertEquals(calls, []);
  },
);

Deno.test(
  "önce bütün fotoğraflar (sayfa sayfa), sonra kullanıcı silinir",
  async () => {
    const { calls, run } = setup();
    const result = await run(
      `Bearer ${tokenIssuedAt(new Date(NOW.getTime() - 60 * 1000))}`,
    );
    assertEquals(result.status, 200);
    assertEquals(calls, [
      "list kisi1 0",
      "list kisi1 100",
      "list kisi1 150",
      "remove 150 kisi1/ilac0-1.jpg",
      "delete kisi1",
    ]);
  },
);

Deno.test(
  "fotoğraf silinemezse kullanıcı silinmez (yarım silme yok)",
  async () => {
    const { calls, run } = setup({
      removePhotos: () => Promise.reject(new Error("storage")),
    });
    const result = await run(`Bearer ${tokenIssuedAt(NOW)}`);
    assertEquals([result.status, result.body.error], [500, "photos_failed"]);
    assertEquals(calls.includes("delete kisi1"), false);
  },
);

Deno.test("kullanıcı silinemezse 500", async () => {
  const { run } = setup({
    deleteUser: () => Promise.reject(new Error("auth")),
  });
  const result = await run(`Bearer ${tokenIssuedAt(NOW)}`);
  assertEquals([result.status, result.body.error], [500, "delete_failed"]);
});
