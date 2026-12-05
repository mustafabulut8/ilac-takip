// Resend e-posta adaptörü (tur3-plan F, ADR-034). Anahtar yalnızca Supabase secrets'ta
// (RESEND_API_KEY); uygulamaya, .env'e veya koda girmez. Başka servise geçmek bu dosyayı
// değiştirmektir; kanallar yalnızca EmailSender portunu bilir.
import type { EmailSender } from '../_shared/kurallar/domain/server-rules.ts';

type Fetch = (input: string, init: RequestInit) => Promise<Response>;

/** Hata metnindeki e-posta adresleri kayda yazılmaz. */
function withoutAddresses(text: string) {
  return text.replace(
    /[^\s"'<>()@]+@[^\s"'<>()@]+\.[^\s"'<>()@.]+(?:\.[^\s"'<>()@.]+)*/g,
    '<adres>',
  );
}

export class ResendEmailSender implements EmailSender {
  private readonly apiKey: string;
  private readonly from: string;
  private readonly fetch: Fetch;

  constructor(apiKey: string, from: string, fetchFn: Fetch = fetch) {
    this.apiKey = apiKey;
    this.from = from;
    this.fetch = fetchFn;
  }

  async send(message: { to: string; subject: string; text: string }) {
    const response = await this.fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
      }),
    });
    if (!response.ok) {
      const detail = withoutAddresses(await response.text()).slice(0, 300);
      throw new Error(`Resend ${response.status}: ${detail}`);
    }
  }
}
