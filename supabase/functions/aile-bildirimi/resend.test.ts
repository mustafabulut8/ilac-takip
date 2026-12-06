import { assertEquals, assertRejects } from 'jsr:@std/assert@1';

import { ResendEmailSender } from './resend.ts';

Deno.test('Resend: anahtar başlıkta, gönderen ve alıcı gövdede', async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const sender = new ResendEmailSender(
    're_test',
    'İlaç Takip <onboarding@resend.dev>',
    (url, init) => {
      calls.push({ url, init });
      return Promise.resolve(new Response('{"id":"1"}', { status: 200 }));
    },
  );
  await sender.send({ to: 'aile@ornek.com', subject: 'Konu', text: 'Metin' });
  assertEquals(calls[0]?.url, 'https://api.resend.com/emails');
  assertEquals((calls[0]?.init.headers as Record<string, string>).Authorization, 'Bearer re_test');
  assertEquals(JSON.parse(String(calls[0]?.init.body)), {
    from: 'İlaç Takip <onboarding@resend.dev>',
    to: ['aile@ornek.com'],
    subject: 'Konu',
    text: 'Metin',
  });
});

Deno.test('Resend hatası durum koduyla fırlatılır; adresler hata metnine girmez', async () => {
  const sender = new ResendEmailSender('re_test', 'x', () =>
    Promise.resolve(
      new Response(
        'You can only send testing emails to your own email address (sahip@ornek.com).',
        {
          status: 403,
        },
      ),
    ),
  );
  await assertRejects(
    () => sender.send({ to: 'aile@ornek.com', subject: 'K', text: 'M' }),
    Error,
    'Resend 403: You can only send testing emails to your own email address (<adres>).',
  );
});
