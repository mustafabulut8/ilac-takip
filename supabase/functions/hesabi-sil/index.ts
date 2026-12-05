// Edge Function `hesabi-sil` (tur3-plan I, ADR-037). Uygulama, şifreyi yeniden doğruladıktan
// hemen sonra kullanıcının taze erişim anahtarıyla çağırır. Ağ geçidinin JWT denetimi
// kapalıdır (verify_jwt = false); anahtar burada Auth sunucusuna doğrulatılır ve 5 dakikadan
// eski oturum reddedilir. service_role anahtarı yalnızca bu fonksiyonun ortamındadır.
import { createClient } from "npm:@supabase/supabase-js@2";

import { runAccountDeletion } from "./delete-account.ts";

const PHOTO_BUCKET = "medication-photos";

function admin() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

Deno.serve(async (request) => {
  if (request.method !== "POST")
    return new Response("Method Not Allowed", { status: 405 });
  const db = admin();
  const bucket = db.storage.from(PHOTO_BUCKET);
  const result = await runAccountDeletion(
    {
      verify: async (token) => {
        const { data, error } = await db.auth.getUser(token);
        return error ? null : (data.user?.id ?? null);
      },
      listPhotos: async (folder, offset) => {
        const { data, error } = await bucket.list(folder, {
          limit: 100,
          offset,
        });
        if (error) throw error;
        return data.map((file) => file.name);
      },
      removePhotos: async (paths) => {
        const { error } = await bucket.remove(paths);
        if (error) throw error;
      },
      deleteUser: async (userId) => {
        const { error } = await db.auth.admin.deleteUser(userId);
        if (error) throw error;
      },
    },
    request.headers.get("Authorization"),
    new Date(),
  );
  return Response.json(result.body, { status: result.status });
});
