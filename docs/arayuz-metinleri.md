# Arayüz metinleri

Kullanıcıya görünen bütün metinler: ekranlar, düğmeler, sekmeler, uyarılar, bildirimler,
e-posta ve PDF şablonları. `npm run metinler` ile kaynaktan üretilir; elle düzenlenmez.
Yazım kuralı `src/test-utils/copy-style.ts`, kilidi `src/__tests__/ui-copy.test.ts`.

## Kural

- Cümle düzeni: yalnız ilk harf büyük (“Aile paneli”, “Aydınlatma metni”). Özel adlar,
  KVKK ve PDF gibi kısaltmalar, ay ve gün adları ile cümle içinde anılan ekran adları
  (Ayarlar, Bugün, İlaçlarım…) büyük harfle başlar.
- Düğme ve başlıkta nokta yok; tam cümlede nokta (ya da soru, ünlem) var.
- Tırnak “ ”; saat 08:30 biçiminde; kişi adına gelen ek kesmeyle (Murat’ın).
- Aynı şey her ekranda aynı adla geçer:

| Kullanılmaz | Kullanılır |
| --- | --- |
| Aile Paneli | Aile paneli |
| Aydınlatma Metni | Aydınlatma metni |
| KVKK Aydınlatma Metni | KVKK aydınlatma metni |
| Tahliller | Tahlilleri yönet |
| Rapor oluştur | Doktor için rapor |
| Kodla bağlan | Yakınımı bağla |

## Metinler (1017)

| Yer | Tür | Metin |
| --- | --- | --- |
| `app/(tabs)/gecmis.tsx:20` | Düğme/başlık | Geçmiş |
| `app/(tabs)/gecmis.tsx:25` | Metin | Önceki hafta |
| `app/(tabs)/gecmis.tsx:34` | Metin | Sonraki hafta |
| `app/(tabs)/gecmis.tsx:56` | Metin | Bu gün için doz yok. |
| `app/(tabs)/ilaclarim.tsx:21` | Düğme/başlık | İlaçlarım |
| `app/(tabs)/ilaclarim.tsx:27` | Metin | Henüz ilaç eklemediniz |
| `app/(tabs)/ilaclarim.tsx:30` | Metin | İlk ilacınızı ekleyerek hatırlatmaları başlatın. |
| `app/(tabs)/ilaclarim.tsx:33` | Düğme/başlık | İlaç ekle |
| `app/(tabs)/ilaclarim.tsx:39` | Düğme/başlık | İlaçlarım |
| `app/(tabs)/ilaclarim.tsx:42` | Düğme/başlık | Kayıtlı ilaçlar |
| `app/(tabs)/ilaclarim.tsx:45` | Metin | ${medications.length} ilaç · ${lowCount} tanesi bitmek üzere |
| `app/(tabs)/ilaclarim.tsx:46` | Metin | ${medications.length} ilaç |
| `app/(tabs)/ilaclarim.tsx:50` | Düğme/başlık | İlaç ekle |
| `app/(tabs)/index.tsx:58` | Düğme/başlık | Bugün |
| `app/(tabs)/index.tsx:72` | Metin | İlaç ekle |
| `app/(tabs)/index.tsx:77` | Metin | İlaç ekle |
| `app/(tabs)/index.tsx:94` | Metin | Henüz ilaç eklemediniz. Başlamak için “İlaç ekle” düğmesine basın. |
| `app/(tabs)/index.tsx:95` | Metin | Bugün için planlanmış doz yok. |
| `app/(tabs)/tahlillerim.tsx:10` | Düğme/başlık | Tahlillerim |
| `app/aile.tsx:34` | Metin | Henüz bağlı yakınınız yok |
| `app/aile.tsx:37` | Metin | Yakınınızdan uygulamadaki 6 haneli davet kodunu isteyin. |
| `app/aile.tsx:40` | Düğme/başlık | Yakınımı bağla |
| `app/aile.tsx:83` | Metin | Takip ettiğiniz kişi |
| `app/aile.tsx:83` | Metin | Takip ettiğiniz kişiler |
| `app/aile.tsx:89` | Düğme/başlık | Başka bir yakınımı bağla |
| `app/aile.tsx:111` | Metin | Son güncelleme: ${formatTime(at.getHours(), at.getMinutes())}. Durumlar saate göre hesaplanıyor. |
| `app/ailemi-bagla.tsx:26` | Metin | Yakınınızı bağlamak için sağlık verisi rızası gerekir. |
| `app/ailemi-bagla.tsx:28` | Metin | Bağladığınız yakınınız ilaçlarınızı görebilir ve ekleyebilir. Bunun için ilaç bilgilerinizin hesabınızda saklanmasına izin vermeniz gerekir. |
| `app/ailemi-bagla.tsx:32` | Düğme/başlık | Rıza ekranını aç |
| `app/ailemi-bagla.tsx:46` | Cümle | İlaç Takip uygulamasında beni bağlamak için davet kodum: ${formatted}. Kod 24 saat geçerlidir. |
| `app/ailemi-bagla.tsx:52` | Metin | Bu kodu yakınınıza söyleyin veya gönderin. |
| `app/ailemi-bagla.tsx:59` | Metin | Davet kodu ${invite.code.split('').join(' ')} |
| `app/ailemi-bagla.tsx:59` | Metin | Kod hazırlanıyor |
| `app/ailemi-bagla.tsx:64` | Metin | Kod 24 saat geçerlidir |
| `app/ailemi-bagla.tsx:68` | Düğme/başlık | Kodu paylaş |
| `app/ailemi-bagla.tsx:73` | Düğme/başlık | Yeni kod al |
| `app/ailemi-bagla.tsx:92` | Metin | Bağlı yakınlarım |
| `app/ailemi-bagla.tsx:96` | Metin | Henüz bağlı yakınınız yok. |
| `app/ailemi-bagla.tsx:104` | Düğme/başlık | Bağlantıyı kaldır |
| `app/ailemi-bagla.tsx:105` | Metin | ${link.name} bağlantısını kaldır |
| `app/ailemi-bagla.tsx:114` | Düğme/başlık | Bağlantıyı kaldırmak istiyor musunuz? |
| `app/ailemi-bagla.tsx:115` | Cümle | ${removing?.name ?? ''} artık ilaçlarınızı göremez ve ekleyemez. İsterseniz sonra yeni kodla yeniden bağlanabilirsiniz. |
| `app/ailemi-bagla.tsx:116` | Düğme/başlık | Bağlantıyı kaldır |
| `app/ailemi-bagla.tsx:136` | Düğme/başlık | Ailemi bağla |
| `app/ailemi-bagla.tsx:150` | Metin | Kodu yalnızca güvendiğiniz yakınınıza verin. Bağladığınız kişi ilaçlarınızı ve hangi dozu aldığınızı görür; başka hiç kimse göremez. |
| `app/ayarlar.tsx:29` | Metin | Verilmedi |
| `app/ayarlar.tsx:30` | Metin | Verildi |
| `app/ayarlar.tsx:32` | Metin | Verildi · ${formatDayMonth(date)} ${date.getFullYear()} |
| `app/ayarlar.tsx:50` | Düğme/başlık | Hesap |
| `app/ayarlar.tsx:53` | Düğme/başlık | Kullanım biçimi |
| `app/ayarlar.tsx:60` | Düğme/başlık | Yakınımı bağla |
| `app/ayarlar.tsx:83` | Düğme/başlık | Sağlık verisi ve aile |
| `app/ayarlar.tsx:86` | Düğme/başlık | Sağlık verisi rızası |
| `app/ayarlar.tsx:92` | Düğme/başlık | Ailemi bağla |
| `app/ayarlar.tsx:93` | Metin | Bunun için rıza gerekir |
| `app/ayarlar.tsx:102` | Düğme/başlık | Rızamı geri al |
| `app/ayarlar.tsx:128` | Düğme/başlık | Tamam |
| `app/ayarlar.tsx:141` | Düğme/başlık | Uygulama |
| `app/ayarlar.tsx:144` | Düğme/başlık | Bildirimler |
| `app/ayarlar.tsx:145` | Metin | Kapalı |
| `app/ayarlar.tsx:145` | Metin | Açık |
| `app/ayarlar.tsx:150` | Düğme/başlık | Yazı boyutu |
| `app/ayarlar.tsx:151` | Metin | Telefon ayarına uyar |
| `app/ayarlar.tsx:172` | Düğme/başlık | Çıkış yapmak istiyor musunuz? |
| `app/ayarlar.tsx:173` | Cümle | İlaçlarınız ve hatırlatmalarınız bu telefonda kalır. Yeniden giriş yaptığınızda kaldığınız yerden devam edersiniz. |
| `app/ayarlar.tsx:175` | Düğme/başlık | Yine de çıkış yap |
| `app/ayarlar.tsx:175` | Düğme/başlık | Evet, çıkış yap |
| `app/ayarlar.tsx:195` | Düğme/başlık | Ayarlar |
| `app/ayarlar.tsx:209` | Düğme/başlık | Rapor |
| `app/ayarlar.tsx:212` | Düğme/başlık | Doktor için rapor |
| `app/ayarlar.tsx:218` | Düğme/başlık | Gizlilik |
| `app/ayarlar.tsx:221` | Düğme/başlık | Aydınlatma metni |
| `app/ayarlar.tsx:225` | Düğme/başlık | Hakkında |
| `app/ayarlar.tsx:228` | Düğme/başlık | Uygulama hakkında |
| `app/ayarlar.tsx:229` | Metin | Sürüm ${APP_VERSION} |
| `app/ayarlar.tsx:234` | Düğme/başlık | Çıkış yap |
| `app/ayarlar.tsx:237` | Düğme/başlık | Hesabımı sil |
| `app/bildirim-ayarlari.tsx:28` | Düğme/başlık | Bildirimler |
| `app/bildirim-ayarlari.tsx:35` | Metin | Bildirim izni |
| `app/bildirim-ayarlari.tsx:39` | Metin | Bildirimler kapalı. Hatırlatmaların gelmesi için izin verin. |
| `app/bildirim-ayarlari.tsx:40` | Metin | Bildirimler açık. |
| `app/bildirim-ayarlari.tsx:44` | Düğme/başlık | Bildirimlere izin ver |
| `app/bildirim-ayarlari.tsx:67` | Metin | E-posta ile haber ver |
| `app/bildirim-ayarlari.tsx:70` | Metin | E-postalar ${email ?? 'hesabınızın'} adresine gider: kaçırılan, çok erken ve 2 saatten fazla geç alınan dozlar. |
| `app/bildirim-ayarlari.tsx:74` | Düğme/başlık | Açık |
| `app/bildirim-ayarlari.tsx:75` | Metin | Panelde ve e-postayla |
| `app/bildirim-ayarlari.tsx:80` | Düğme/başlık | Kapalı |
| `app/bildirim-ayarlari.tsx:81` | Metin | Yalnızca aile panelinde |
| `app/bildirim-izni.tsx:15` | Metin | İlaç saatinde hatırlatma |
| `app/bildirim-izni.tsx:16` | Metin | Hangi ilacı, kaç tane alacağınız |
| `app/bildirim-izni.tsx:17` | Metin | İnternet olmasa da çalışır |
| `app/bildirim-izni.tsx:55` | Metin | İlaç saatlerinizi kaçırmayın |
| `app/bildirim-izni.tsx:58` | Metin | İlaç saatiniz geldiğinde telefonunuz size bildirim gönderir. Bunun için bildirimlere izin vermeniz gerekir. |
| `app/bildirim-izni.tsx:77` | Düğme/başlık | Bildirimlere izin ver |
| `app/bildirim-izni.tsx:78` | Düğme/başlık | Şimdi değil |
| `app/giris.tsx:24` | Düğme/başlık | Tekrar hoş geldiniz |
| `app/giris.tsx:24` | Metin | E-posta adresiniz ve şifrenizle giriş yapın. |
| `app/giris.tsx:40` | Metin | Şifreniz |
| `app/giris.tsx:44` | Düğme/başlık | Şifremi unuttum |
| `app/giris.tsx:53` | Düğme/başlık | Giriş yapılıyor… |
| `app/giris.tsx:53` | Düğme/başlık | Giriş yap |
| `app/giris.tsx:59` | Metin | Hesabınız yok mu? |
| `app/giris.tsx:60` | Düğme/başlık | Hesap oluştur |
| `app/hesabi-sil.tsx:16` | Metin | Hesabınız |
| `app/hesabi-sil.tsx:17` | Metin | İlaçlarınız ve doz geçmişiniz |
| `app/hesabi-sil.tsx:18` | Metin | İlaç fotoğrafları |
| `app/hesabi-sil.tsx:19` | Metin | Aile bağlantıları ve uyarılar |
| `app/hesabi-sil.tsx:32` | Düğme/başlık | Hesabımı sil |
| `app/hesabi-sil.tsx:37` | Metin | Şunlar kalıcı olarak silinir: |
| `app/hesabi-sil.tsx:45` | Metin | Bu işlem geri alınamaz. |
| `app/hesabi-sil.tsx:48` | Metin | Onaylamak için şifrenizi yazın. |
| `app/hesabi-sil.tsx:52` | Metin | Şifreniz |
| `app/hesabi-sil.tsx:57` | Metin | İnternet bağlantısı gerekiyor |
| `app/hesabi-sil.tsx:68` | Düğme/başlık | Hesap siliniyor |
| `app/hesabi-sil.tsx:68` | Düğme/başlık | Hesabımı kalıcı olarak sil |
| `app/hesabi-sil.tsx:72` | Düğme/başlık | Vazgeç |
| `app/hos-geldiniz.tsx:36` | Metin | İlaç Takip |
| `app/hos-geldiniz.tsx:39` | Metin | İlaçlarınızı zamanında almanıza yardımcı olur. |
| `app/hos-geldiniz.tsx:47` | Düğme/başlık | Devam |
| `app/hos-geldiniz.tsx:52` | Metin | Zaten hesabım var |
| `app/hos-geldiniz.tsx:53` | Düğme/başlık | Giriş yap |
| `app/kayit.tsx:35` | Düğme/başlık | Hesap oluştur |
| `app/kayit.tsx:36` | Metin | Adınızı uygulamada size seslenmek ve ilaç hatırlatmalarınızı kişiselleştirmek için kullanacağız. |
| `app/kayit.tsx:39` | Düğme/başlık | Adınız |
| `app/kayit.tsx:40` | Cümle | Gerekli |
| `app/kayit.tsx:46` | Metin | Örn. Mustafa |
| `app/kayit.tsx:51` | Cümle | Gerekli |
| `app/kayit.tsx:66` | Metin | En az 8 karakter |
| `app/kayit.tsx:83` | Düğme/başlık | Hesap oluşturuluyor… |
| `app/kayit.tsx:83` | Düğme/başlık | Hesap oluştur |
| `app/kayit.tsx:89` | Metin | Zaten hesabım var |
| `app/kayit.tsx:90` | Düğme/başlık | Giriş yap |
| `app/kodla-baglan.tsx:18` | Metin | Diğer |
| `app/kodla-baglan.tsx:40` | Düğme/başlık | Yakınımı bağla |
| `app/kodla-baglan.tsx:45` | Metin | Yakınınız uygulamada Ayarlar &gt; “Ailemi bağla” bölümünden 6 haneli bir kod alır. O kodu buraya yazın. |
| `app/kodla-baglan.tsx:50` | Düğme/başlık | Davet kodu |
| `app/kodla-baglan.tsx:62` | Metin | Size yakınlığı |
| `app/kodla-baglan.tsx:78` | Düğme/başlık | Yakınlık |
| `app/kodla-baglan.tsx:81` | Metin | Örneğin: Teyzem |
| `app/kodla-baglan.tsx:89` | Düğme/başlık | Bağlan |
| `app/kullanim-bicimi.tsx:36` | Düğme/başlık | Kullanım biçimi |
| `app/kullanim-bicimi.tsx:40` | Metin | İlaçlarınız bu telefonda kalır; yalnızca ana ekranın görünümü değişir. |
| `app/kullanim-bicimi.tsx:44` | Düğme/başlık | Kaydediliyor… |
| `app/kullanim-bicimi.tsx:44` | Düğme/başlık | Kaydet |
| `app/kvkk.tsx:17` | Düğme/başlık | Aydınlatma metni |
| `app/kvkk.tsx:23` | Metin | Kişisel verilerinizin nasıl işlendiğini aşağıda kısaca anlatıyoruz. |
| `app/profil-hatasi.tsx:22` | Metin | Hesap bilgileri alınamadı |
| `app/profil-hatasi.tsx:27` | Düğme/başlık | Hesap bilgileriniz alınamadı |
| `app/profil-hatasi.tsx:28` | Metin | İlaçlarınız bu telefonda duruyor; hatırlatmalar çalışmaya devam eder. |
| `app/profil-hatasi.tsx:31` | Düğme/başlık | Yeniden dene |
| `app/profil-hatasi.tsx:32` | Düğme/başlık | Çıkış yap |
| `app/profil.tsx:25` | Düğme/başlık | Profil |
| `app/profil.tsx:25` | Metin | Adınız selamlamada ve yakınlarınızın ekranında görünür. |
| `app/profil.tsx:27` | Düğme/başlık | Adınız |
| `app/profil.tsx:29` | Metin | Örn. Ayşe Yılmaz |
| `app/profil.tsx:40` | Düğme/başlık | Kaydediliyor… |
| `app/profil.tsx:40` | Düğme/başlık | Kaydet |
| `app/sade.tsx:65` | Düğme/başlık | ${home.lastTaken} alındı olarak kaydedildi |
| `app/sade.tsx:77` | Düğme/başlık | Tahlillerim |
| `app/sade.tsx:131` | Metin | Bugün için başka ilacınız yok. |
| `app/sade.tsx:131` | Metin | Henüz ilacınız yok. |
| `app/sade.tsx:135` | Metin | Yeni ilaç saati gelince burada görünür. |
| `app/sade.tsx:136` | Metin | İlaçlarınızı yakınınız ekleyecek. |
| `app/sade.tsx:150` | Metin | Bugünkü ilaçlarınızın hepsini aldınız |
| `app/sade.tsx:154` | Metin | Yarın ilk ilacınız saat |
| `app/sade.tsx:160` | Metin | Tüm dozlar tamamlandı |
| `app/saglik-verisi-rizasi.tsx:69` | Metin | Telefonunuzdaki |
| `app/saglik-verisi-rizasi.tsx:69` | Metin | ilaç ve doz geçmişi hesabınıza yüklenecek. |
| `app/saglik-verisi-rizasi.tsx:76` | Düğme/başlık | Kabul ediyorum |
| `app/saglik-verisi-rizasi.tsx:77` | Düğme/başlık | Şimdilik hayır |
| `app/sifremi-unuttum.tsx:28` | Düğme/başlık | Şifremi unuttum |
| `app/sifremi-unuttum.tsx:29` | Metin | E-posta adresinizi yazın. Şifrenizi yenilemeniz için size bir bağlantı göndereceğiz. |
| `app/sifremi-unuttum.tsx:35` | Düğme/başlık | E-posta gönderildi |
| `app/sifremi-unuttum.tsx:36` | Metin | Bu adresle bir hesap varsa birkaç dakika içinde bağlantı gelir. Gelen kutunuza ve gereksiz klasörüne bakın. |
| `app/sifremi-unuttum.tsx:50` | Düğme/başlık | Gönderiliyor… |
| `app/sifremi-unuttum.tsx:50` | Düğme/başlık | Bağlantı gönder |
| `app/tahlil/index.tsx:17` | Düğme/başlık | Tahlillerim |
| `app/yakin/[kisiId]/index.tsx:30` | Düğme/başlık | ${name} ilaçları |
| `app/yakin/[kisiId]/index.tsx:36` | Düğme/başlık | İlaç ekle |
| `app/yakin/[kisiId]/index.tsx:47` | Düğme/başlık | Doktor için rapor |
| `app/yakin/[kisiId]/index.tsx:58` | Metin | için henüz ilaç eklenmedi. |
| `app/yakin/[kisiId]/tahliller/ekle.tsx:11` | Metin | ${subject?.name ?? ''} için |
| `app/yakin/[kisiId]/tahliller/index.tsx:22` | Düğme/başlık | ${subject?.name ?? ''} tahlilleri |
| `components/account-deleted-notice.tsx:13` | Düğme/başlık | Hesabınız silindi |
| `components/account-deleted-notice.tsx:14` | Metin | Bu telefondaki bilgileriniz de silindi. |
| `components/adherence-card.tsx:26` | Metin | Bu hafta |
| `components/adherence-card.tsx:26` | Metin | O hafta |
| `components/adherence-card.tsx:30` | Metin | sonuçlanmış doz yok. |
| `components/adherence-card.tsx:38` | Metin | uyum % |
| `components/adherence-card.tsx:41` | Düğme/başlık | Kaçırılan doz: ${missed} |
| `components/adherence-card.tsx:47` | Düğme/başlık | Atlanan doz: ${skipped} |
| `components/adherence-card.tsx:57` | Metin | ${week} uyum |
| `components/confirm-dialog.tsx:66` | Düğme/başlık | Vazgeç |
| `components/dose-card.tsx:43` | Metin | ${fromYesterday ? 'Dün · ' : ''}${time} · ${DAY_PERIOD_LABELS[dayPeriodOf(time)]} |
| `components/dose-card.tsx:43` | Metin | Dün · |
| `components/dose-card.tsx:44` | Metin | ${fromYesterday ? 'dün ' : ''}saat ${time} |
| `components/dose-card.tsx:68` | Düğme/başlık | Şimdi ${getMedicationForm(dose.medication.form).confirmLabel()} |
| `components/dose-card.tsx:103` | Düğme/başlık | Sıradaki doz |
| `components/dose-decision-buttons.tsx:12` | Düğme/başlık | Bu dozu atla |
| `components/dose-decision-buttons.tsx:20` | Düğme/başlık | Bu dozu atlamak istiyor musunuz? |
| `components/dose-decision-buttons.tsx:21` | Cümle | Atlanan doz geçmişte “Atlandı” görünür. |
| `components/dose-decision-buttons.tsx:22` | Düğme/başlık | Evet, atla |
| `components/dose-decision-buttons.tsx:50` | Düğme/başlık | Atlamayı geri al |
| `components/dose-decision-buttons.tsx:50` | Düğme/başlık | Geri al |
| `components/dose-decision-buttons.tsx:59` | Düğme/başlık | Atlamayı geri almak istiyor musunuz? |
| `components/dose-decision-buttons.tsx:60` | Düğme/başlık | Bu dozu alınmadı olarak işaretlemek istiyor musunuz? |
| `components/dose-decision-buttons.tsx:62` | Cümle | Doz yeniden bekleyen dozlar arasına döner. |
| `components/dose-decision-buttons.tsx:63` | Düğme/başlık | Evet, geri al |
| `components/dose-done.tsx:37` | Düğme/başlık | Bu doz atlandı |
| `components/dose-done.tsx:38` | Metin | Atlanan doz geçmişte “Atlandı” görünür. |
| `components/dose-done.tsx:39` | Metin | Atlandı |
| `components/dose-done.tsx:47` | Metin | Dozunuz kaydedildi. |
| `components/dose-done.tsx:48` | Metin | Tamamlandı |
| `components/dose-done.tsx:95` | Düğme/başlık | Ana sayfaya dön |
| `components/dose-done.tsx:113` | Metin | Kayıt özeti |
| `components/dose-done.tsx:130` | Metin | Kayıt saati: |
| `components/dose-done.tsx:144` | Metin | Sıradaki ilacınız ${nextDose.time} |
| `components/dose-done.tsx:144` | Metin | Bugün bekleyen ilacınız yok |
| `components/dose-prompt.tsx:25` | Metin | Sabah ilacı |
| `components/dose-prompt.tsx:26` | Metin | Öğle ilacı |
| `components/dose-prompt.tsx:27` | Metin | Akşam ilacı |
| `components/dose-prompt.tsx:34` | Metin | ${formatDayMonth(day)} · ${time} |
| `components/dose-prompt.tsx:36` | Metin | Şimdi · ${time} |
| `components/dose-prompt.tsx:36` | Metin | Saat ${time} |
| `components/dose-prompt.tsx:80` | Metin | Kapat |
| `components/dose-prompt.tsx:89` | Metin | ${medication.name} fotoğrafı |
| `components/dose-prompt.tsx:120` | Metin | Kullanım şekli |
| `components/dose-prompt.tsx:135` | Düğme/başlık | Ertelendi |
| `components/dose-prompt.tsx:136` | Metin | 10 dakika sonra tekrar hatırlatılacak. |
| `components/dose-prompt.tsx:149` | Düğme/başlık | 10 dakika sonra hatırlat |
| `components/error-boundary.tsx:31` | Metin | Ekran çizilirken hata oluştu: |
| `components/error-boundary.tsx:48` | Metin | Bir sorun oldu |
| `components/error-boundary.tsx:51` | Metin | Ekran açılırken beklenmeyen bir hata oldu. İlaç bilgileriniz silinmedi. |
| `components/error-boundary.tsx:53` | Düğme/başlık | Tekrar dene |
| `components/family/missed-alert.tsx:17` | Metin | Uyarı: ${title}. ${detail} |
| `components/family/person-card.tsx:19` | Metin | Sade mod |
| `components/family/person-card.tsx:20` | Metin | Standart mod |
| `components/family/person-card.tsx:21` | Metin | Aile |
| `components/family/person-card.tsx:32` | Metin | Henüz telefona ulaşmadı |
| `components/family/person-card.tsx:43` | Düğme/başlık | Çok erken |
| `components/family/person-card.tsx:82` | Metin | Bugün ${taken} / ${total} ilaç alındı |
| `components/family/person-card.tsx:107` | Düğme/başlık | İlaç ekle |
| `components/family/person-card.tsx:110` | Metin | ${person.link.name} için ilaç ekle |
| `components/family/person-card.tsx:115` | Düğme/başlık | İlaçları yönet |
| `components/family/person-card.tsx:116` | Metin | ${person.link.name}: ilaçları yönet |
| `components/family/person-card.tsx:120` | Düğme/başlık | Tahlilleri yönet |
| `components/family/person-card.tsx:121` | Metin | ${person.link.name}: tahlilleri yönet |
| `components/family/person-card.tsx:131` | Metin | Yükleniyor… |
| `components/family/person-card.tsx:133` | Metin | Bilgiler alınamadı. Biraz sonra tekrar deneyin. |
| `components/family/person-card.tsx:147` | Metin | Bugün için planlanmış doz yok. |
| `components/family/recent-alerts.tsx:36` | Metin | Yakınınız |
| `components/family/recent-alerts.tsx:40` | Metin | Son uyarılar |
| `components/family/recent-alerts.tsx:49` | Düğme/başlık | Gördüm |
| `components/form/consent-checkbox.tsx:30` | Metin | Kişisel verilerimin işlenmesine ilişkin aydınlatma metnini okudum ve kabul ediyorum |
| `components/form/consent-checkbox.tsx:37` | Metin | Kişisel verilerimin işlenmesine ilişkin aydınlatma metnini okudum ve kabul ediyorum. |
| `components/form/consent-checkbox.tsx:40` | Düğme/başlık | KVKK aydınlatma metni |
| `components/form/date-field.tsx:34` | Düğme/başlık | Bugün |
| `components/form/date-field.tsx:35` | Metin | ${label}ni bugün yap |
| `components/form/email-field.tsx:14` | Düğme/başlık | E-posta adresiniz |
| `components/form/password-field.tsx:19` | Metin | Şifre |
| `components/form/password-field.tsx:36` | Metin | Şifreyi gizle |
| `components/form/password-field.tsx:36` | Metin | Şifreyi göster |
| `components/form-screen.tsx:35` | Metin | Geri |
| `components/home-alerts.tsx:23` | Düğme/başlık | Bildirim izni kapalı |
| `components/home-alerts.tsx:24` | Metin | İzin vermezseniz ilaç saatinde hatırlatma alamazsınız. |
| `components/home-alerts.tsx:26` | Düğme/başlık | Ayarları aç |
| `components/home-alerts.tsx:26` | Düğme/başlık | İzin ver |
| `components/labs/lab-add-screen.tsx:41` | Düğme/başlık | Tahlil ekle |
| `components/labs/lab-add-screen.tsx:44` | Metin | Tahlil sonucunun fotoğrafını çekin veya galeriden seçin. |
| `components/labs/lab-add-screen.tsx:49` | Metin | Sayfalar (${form.pages.length}) |
| `components/labs/lab-add-screen.tsx:49` | Metin | Sayfalar |
| `components/labs/lab-add-screen.tsx:57` | Metin | ${index + 1}. sayfayı kaldır |
| `components/labs/lab-card.tsx:33` | Metin | ${lab.files.length} sayfa |
| `components/labs/lab-card.tsx:35` | Metin | Gönderilmedi |
| `components/labs/lab-detail-screen.tsx:69` | Düğme/başlık | Tahlil |
| `components/labs/lab-detail-screen.tsx:76` | Metin | Sayfalar (${lab.files.length}) |
| `components/labs/lab-detail-screen.tsx:144` | Düğme/başlık | Tahlil silinsin mi? |
| `components/labs/lab-detail-screen.tsx:145` | Cümle | “${lab.title}” ve ${lab.files.length} sayfası silinecek. Bu işlem geri alınamaz. |
| `components/labs/lab-detail-screen.tsx:146` | Düğme/başlık | Sil |
| `components/labs/lab-detail-screen.tsx:187` | Düğme/başlık | Bilgileri düzenle |
| `components/labs/lab-detail-screen.tsx:189` | Düğme/başlık | Tahlili sil |
| `components/labs/lab-detail-screen.tsx:212` | Metin | ${index + 1}. sayfa |
| `components/labs/lab-detail-screen.tsx:218` | Metin | ${number} (PDF), telefonda aç |
| `components/labs/lab-detail-screen.tsx:218` | Metin | ${number}, büyüterek aç |
| `components/labs/lab-detail-screen.tsx:231` | Metin | ${number}: yukarı taşı |
| `components/labs/lab-detail-screen.tsx:237` | Metin | ${number}: aşağı taşı |
| `components/labs/lab-detail-screen.tsx:243` | Metin | ${number}: kaldır |
| `components/labs/lab-edit-screen.tsx:28` | Düğme/başlık | Bilgileri düzenle |
| `components/labs/lab-filters.tsx:25` | Düğme/başlık | Ara |
| `components/labs/lab-filters.tsx:26` | Metin | Başlık, tür veya not |
| `components/labs/lab-filters.tsx:33` | Metin | Yıl |
| `components/labs/lab-filters.tsx:37` | Düğme/başlık | Tümü |
| `components/labs/lab-filters.tsx:38` | Metin | Bütün yıllar |
| `components/labs/lab-filters.tsx:46` | Metin | Yıl ${item} |
| `components/labs/lab-filters.tsx:55` | Metin | Tür |
| `components/labs/lab-filters.tsx:59` | Düğme/başlık | Tümü |
| `components/labs/lab-filters.tsx:60` | Metin | Bütün türler |
| `components/labs/lab-filters.tsx:68` | Metin | Tür ${LAB_KIND_LABELS[item]} |
| `components/labs/lab-form.tsx:37` | Düğme/başlık | Tahlil tarihi |
| `components/labs/lab-form.tsx:41` | Düğme/başlık | Kaydediliyor… |
| `components/labs/lab-form.tsx:41` | Düğme/başlık | Kaydet |
| `components/labs/lab-form.tsx:56` | Metin | Tür (birden çok seçilebilir) |
| `components/labs/lab-form.tsx:62` | Metin | Tür ${LAB_KIND_LABELS[kind]} |
| `components/labs/lab-form.tsx:72` | Düğme/başlık | Başlık |
| `components/labs/lab-form.tsx:73` | Cümle | Boş bırakırsanız önerilen başlık kullanılır. |
| `components/labs/lab-form.tsx:81` | Düğme/başlık | Yer (isteğe bağlı) |
| `components/labs/lab-form.tsx:82` | Metin | Hastane veya laboratuvar |
| `components/labs/lab-form.tsx:89` | Düğme/başlık | Not (isteğe bağlı) |
| `components/labs/lab-form.tsx:90` | Metin | Örn. Doktora götürülecek |
| `components/labs/lab-form.tsx:97` | Metin | Tahlil değerlerini buraya yazmanız gerekmez; uygulama sonuçları okumaz. |
| `components/labs/lab-grid.tsx:47` | Metin | ${month.label} ${year.year} |
| `components/labs/lab-library-view.tsx:16` | Metin | Uygulama tahlil sonuçlarınızı okumaz ve yorumlamaz. Sonuçlarınızı doktorunuzla değerlendirin. |
| `components/labs/lab-library-view.tsx:39` | Düğme/başlık | Tahlil ekle |
| `components/labs/lab-library-view.tsx:75` | Metin | Henüz tahlil eklemediniz |
| `components/labs/lab-library-view.tsx:78` | Metin | Tahlil sonucunun fotoğrafını çekerek saklayabilirsiniz. |
| `components/labs/lab-library-view.tsx:92` | Metin | ${total} tahlil |
| `components/labs/lab-library-view.tsx:92` | Metin | ${total} tahlilden ${shown} tanesi gösteriliyor |
| `components/labs/lab-library-view.tsx:96` | Metin | Aramanıza uyan tahlil yok. |
| `components/labs/lab-not-found.tsx:15` | Metin | Tahlil bulunamadı. |
| `components/labs/lab-not-found.tsx:18` | Metin | Silinmiş olabilir. |
| `components/labs/lab-not-found.tsx:20` | Düğme/başlık | Geri dön |
| `components/labs/lab-page-screen.tsx:35` | Metin | ${position + 1} / ${total} |
| `components/labs/lab-page-screen.tsx:39` | Metin | Kapat |
| `components/labs/lab-page-screen.tsx:49` | Düğme/başlık | ${lab.title}, ${position + 1}. sayfa |
| `components/labs/lab-page-screen.tsx:73` | Metin | PDF belgesi |
| `components/labs/lab-page-screen.tsx:75` | Düğme/başlık | PDF’i aç |
| `components/labs/lab-page-screen.tsx:91` | Düğme/başlık | Bu sayfayı paylaş |
| `components/labs/lab-page-screen.tsx:107` | Metin | Sayfa yüklenemedi. İnternet bağlantınızı kontrol edin. |
| `components/labs/lab-page-screen.tsx:118` | Düğme/başlık | Önceki |
| `components/labs/lab-page-screen.tsx:125` | Düğme/başlık | Sonraki |
| `components/labs/lab-page-sources.tsx:29` | Düğme/başlık | Fotoğraf çek |
| `components/labs/lab-page-sources.tsx:36` | Düğme/başlık | Galeriden seç |
| `components/labs/lab-page-sources.tsx:44` | Düğme/başlık | Dosya yükle (PDF) |
| `components/labs/lab-page-sources.tsx:52` | Metin | Bir tahlile en fazla 10 sayfa eklenebilir. |
| `components/labs/lab-page-thumb.tsx:29` | Metin | Sayfa |
| `components/labs/lab-share-button.tsx:22` | Metin | Bu tahlilin sayfalarını tek tek paylaşabilirsiniz. |
| `components/labs/lab-share-button.tsx:28` | Düğme/başlık | Hazırlanıyor… |
| `components/labs/lab-share-button.tsx:28` | Düğme/başlık | Paylaş |
| `components/labs/zoomable-image.tsx:90` | Metin | İki parmakla yakınlaştırabilir veya iki kez dokunabilirsiniz |
| `components/listen-button.tsx:13` | Düğme/başlık | Dinle |
| `components/listen-button.tsx:15` | Metin | ${medicationName}, saat ${time} dozunu sesli dinle |
| `components/low-stock-banner.tsx:18` | Metin | ${name}: ${left} |
| `components/low-stock-banner.tsx:26` | Düğme/başlık | Bir ilacınız bitmek üzere |
| `components/low-stock-banner.tsx:26` | Düğme/başlık | ${low.length} ilacınız bitmek üzere |
| `components/low-stock-banner.tsx:29` | Düğme/başlık | İlaçlarıma bak |
| `components/medication-card.tsx:65` | Düğme/başlık | ${medication.name} silinsin mi? |
| `components/medication-card.tsx:66` | Cümle | İlaç, fotoğrafı ve hatırlatmaları silinir. Bu işlem geri alınamaz. |
| `components/medication-card.tsx:68` | Metin | Vazgeç |
| `components/medication-card.tsx:69` | Metin | Sil |
| `components/medication-card.tsx:92` | Düğme/başlık | Süresi tamamlandı |
| `components/medication-card.tsx:95` | Düğme/başlık | Bitmek üzere |
| `components/medication-card.tsx:114` | Düğme/başlık | “Bitmek üzere” işaretini kaldır |
| `components/medication-card.tsx:115` | Düğme/başlık | Bitmek üzere olarak işaretle |
| `components/medication-card.tsx:125` | Düğme/başlık | Düzenle |
| `components/medication-card.tsx:128` | Metin | ${medication.name}: düzenle |
| `components/medication-card.tsx:142` | Metin | ${medication.name}: sil |
| `components/medication-photo.tsx:36` | Metin | ${medication.name} fotoğrafı |
| `components/needs-internet.tsx:13` | Metin | İnternet bağlantısı gerekiyor |
| `components/needs-internet.tsx:35` | Metin | Yakınınızın ilaçlarını değiştirmek için internete bağlanın. |
| `components/needs-internet.tsx:37` | Düğme/başlık | Geri dön |
| `components/not-found-message.tsx:15` | Metin | İlaç bulunamadı. |
| `components/not-found-message.tsx:17` | Düğme/başlık | Ana sayfaya dön |
| `components/number-stepper.tsx:25` | Metin | ${unit} azalt |
| `components/number-stepper.tsx:42` | Metin | ${unit} artır |
| `components/option-card.tsx:32` | Metin | ${label}, ${detail} |
| `components/profile-card.tsx:32` | Metin | Hesap |
| `components/profile-card.tsx:40` | Metin | Profili düzenle |
| `components/progress-card.tsx:13` | Metin | Bugünkü dozların hepsini aldınız, harika! |
| `components/progress-card.tsx:14` | Metin | Bugün ${remaining} dozunuz kaldı. |
| `components/progress-card.tsx:14` | Metin | Bugün bekleyen dozunuz yok. |
| `components/progress-card.tsx:24` | Metin | Günün ilerlemesi |
| `components/progress-card.tsx:27` | Metin | Bugün |
| `components/progress-card.tsx:27` | Metin | doz alındı |
| `components/progress-ring.tsx:13` | Metin | ${45 + (part / 50) * 180 - 180}deg |
| `components/progress-ring.tsx:23` | Metin | Günün ilerlemesi |
| `components/report/adherence-report-view.tsx:17` | Düğme/başlık | Son 7 gün |
| `components/report/adherence-report-view.tsx:18` | Düğme/başlık | Son 30 gün |
| `components/report/adherence-report-view.tsx:19` | Düğme/başlık | Son 3 ay |
| `components/report/adherence-report-view.tsx:20` | Düğme/başlık | Özel |
| `components/report/adherence-report-view.tsx:36` | Metin | ${dayText(report.period.from)} – ${dayText(report.period.to)} |
| `components/report/adherence-report-view.tsx:41` | Düğme/başlık | ${subject.name} için rapor |
| `components/report/adherence-report-view.tsx:41` | Düğme/başlık | Doktor için rapor |
| `components/report/adherence-report-view.tsx:47` | Metin | Seçtiğiniz dönemde alınan, kaçırılan ve atlanan dozlar PDF olarak hazırlanır. Doktora gönderebilir veya yazdırabilirsiniz. |
| `components/report/adherence-report-view.tsx:63` | Düğme/başlık | Başlangıç tarihi |
| `components/report/adherence-report-view.tsx:64` | Düğme/başlık | Bitiş tarihi |
| `components/report/adherence-report-view.tsx:73` | Düğme/başlık | Rapor hazırlanıyor |
| `components/report/adherence-report-view.tsx:73` | Düğme/başlık | PDF oluştur ve paylaş |
| `components/role-option.tsx:24` | Düğme/başlık | Sade kullanım |
| `components/role-option.tsx:25` | Metin | Büyük yazılar, tek dokunuşla onay. İlaçlarımı yakınım ekler. |
| `components/role-option.tsx:26` | Metin | Aa |
| `components/role-option.tsx:27` | Metin | İleri yaş için önerilir |
| `components/role-option.tsx:30` | Düğme/başlık | Standart kullanım |
| `components/role-option.tsx:31` | Metin | İlaçlarımı kendim ekler ve takip ederim. |
| `components/role-option.tsx:35` | Düğme/başlık | Yakınımı takip etmek istiyorum |
| `components/role-option.tsx:36` | Metin | Yakınımın ilaçlarını eklerim, kaçırılan dozlardan haberdar olurum. |
| `components/role-picker.tsx:20` | Metin | Uygulamayı nasıl kullanacaksınız? |
| `components/screen-header.tsx:25` | Metin | Geri |
| `components/screen-header.tsx:25` | Metin | Kapat |
| `components/settings/reminder-settings-cards.tsx:16` | Metin | Hatırlatmalar kapatılsın mı? |
| `components/settings/reminder-settings-cards.tsx:17` | Metin | İlaç vaktinde uyarı almazsınız. Kaçırılan dozlar yine ailenize bildirilir. |
| `components/settings/reminder-settings-cards.tsx:28` | Düğme/başlık | Sesli uyarı |
| `components/settings/reminder-settings-cards.tsx:29` | Metin | Telefon “İlaç vakti” der |
| `components/settings/reminder-settings-cards.tsx:30` | Düğme/başlık | Sesli uyarıyı dinle |
| `components/settings/reminder-settings-cards.tsx:34` | Düğme/başlık | Normal bildirim sesi |
| `components/settings/reminder-settings-cards.tsx:35` | Metin | Telefonun kendi bildirim sesi |
| `components/settings/reminder-settings-cards.tsx:36` | Düğme/başlık | Normal bildirim sesini dinle |
| `components/settings/reminder-settings-cards.tsx:38` | Düğme/başlık | Sessiz |
| `components/settings/reminder-settings-cards.tsx:38` | Metin | Yalnızca mesaj görünür |
| `components/settings/reminder-settings-cards.tsx:39` | Düğme/başlık | Hatırlatma istemiyorum |
| `components/settings/reminder-settings-cards.tsx:39` | Metin | İlaç vaktinde bildirim gelmez |
| `components/settings/reminder-settings-cards.tsx:45` | Metin | Vazgeç |
| `components/settings/reminder-settings-cards.tsx:46` | Metin | Kapat |
| `components/settings/reminder-settings-cards.tsx:76` | Metin | İlaç vaktinde nasıl uyarılmak istersiniz? |
| `components/settings/reminder-settings-cards.tsx:126` | Düğme/başlık | Uygulama açıkken sesli okuma |
| `components/settings/reminder-settings-cards.tsx:127` | Cümle | Uygulama açıkken ilacın adı ve dozu okunur. |
| `components/settings/reminder-settings-cards.tsx:132` | Düğme/başlık | 30 dk sonra ikinci hatırlatma |
| `components/settings/reminder-settings-cards.tsx:133` | Cümle | İlacı onaylamazsanız 30 dakika sonra bir kez daha hatırlatırız. |
| `components/settings/reminder-settings-cards.tsx:168` | Düğme/başlık | Dinle |
| `components/settings/reminder-settings-cards.tsx:193` | Düğme/başlık | Türkçe |
| `components/settings/reminder-settings-cards.tsx:194` | Metin | “İlaç vakti” der |
| `components/settings/reminder-settings-cards.tsx:200` | Düğme/başlık | English |
| `components/settings/reminder-settings-cards.tsx:201` | Metin | “Medicine time” der |
| `components/settings/reminder-settings-cards.tsx:245` | Düğme/başlık | Evet, hatırlatmaları kapat |
| `components/settings/reminder-settings-cards.tsx:250` | Düğme/başlık | Vazgeç |
| `components/settings-button.tsx:12` | Metin | Ayarlar |
| `components/simple/simple-dose-card.tsx:26` | Metin | Saat ${time} · ${formatMinutes(lateMinutes)} geçti |
| `components/simple/simple-dose-card.tsx:26` | Metin | Saat ${time} |
| `components/simple/simple-dose-card.tsx:33` | Metin | Sıradaki ilacınız |
| `components/simple/simple-dose-card.tsx:39` | Metin | Saati geçti |
| `components/simple/simple-progress.tsx:16` | Metin | Bugün |
| `components/simple/simple-progress.tsx:16` | Metin | ilaç alındı |
| `components/simple/simple-progress.tsx:25` | Metin | ${total === 0 ? 0 : (taken / total) * 100}% |
| `components/status-chip.tsx:26` | Metin | Alındı ${takenTime(dose.takenAt)} |
| `components/status-chip.tsx:33` | Düğme/başlık | Kaçırıldı |
| `components/status-chip.tsx:40` | Düğme/başlık | Yarın başlıyor |
| `components/status-chip.tsx:40` | Düğme/başlık | Sonra başlıyor |
| `components/status-chip.tsx:47` | Düğme/başlık | Atlandı |
| `components/status-chip.tsx:54` | Düğme/başlık | Bekliyor |
| `components/test-notification-button.tsx:15` | Düğme/başlık | 1 dakika sonra test bildirimi |
| `components/text-link.tsx:20` | Metin | ${prefix} ${label} |
| `components/text-link.tsx:24` | Metin | ${prefix} · |
| `components/time-stepper.tsx:23` | Metin | ${label} artır |
| `components/time-stepper.tsx:32` | Metin | ${label} azalt |
| `components/time-stepper.tsx:50` | Düğme/başlık | Saat |
| `components/time-stepper.tsx:51` | Düğme/başlık | Dakika |
| `components/toggle-row.tsx:23` | Metin | ${label}, ${description} |
| `components/very-early-prompt.tsx:28` | Metin | Bu dozun saati ${time}. Şimdi almak istediğinize emin misiniz? |
| `components/very-early-prompt.tsx:31` | Düğme/başlık | Evet, aldım |
| `components/very-early-prompt.tsx:32` | Düğme/başlık | Hayır, yanlışlıkla bastım |
| `components/week-days.tsx:13` | Düğme/başlık | Hepsi alındı |
| `components/week-days.tsx:15` | Düğme/başlık | Bazıları kaçırıldı |
| `components/week-days.tsx:21` | Düğme/başlık | Hiçbiri alınmadı |
| `components/week-days.tsx:27` | Düğme/başlık | Doz yok veya gün sürüyor |
| `components/week-days.tsx:50` | Metin | ${formatLongDate(day)}, ${look.label} |
| `components/wizard/dose-step.tsx:17` | Metin | 0,5 doz miktarı |
| `components/wizard/dose-step.tsx:18` | Metin | Tek doz |
| `components/wizard/dose-step.tsx:19` | Metin | Çift doz |
| `components/wizard/dose-step.tsx:44` | Düğme/başlık | ${formatAmount(amount)} ${form.unitName(dose.unit)} |
| `components/wizard/dose-step.tsx:52` | Düğme/başlık | Diğer miktar |
| `components/wizard/dose-step.tsx:71` | Düğme/başlık | İnce tabaka |
| `components/wizard/dose-step.tsx:72` | Metin | Bu ilaç için miktar sayıyla girilmez. |
| `components/wizard/dose-step.tsx:85` | Metin | Ölçü birimi |
| `components/wizard/dose-step.tsx:107` | Metin | Uygulama bölgesi |
| `components/wizard/dose-step.tsx:122` | Düğme/başlık | Uygulama bölgesi (isteğe bağlı) |
| `components/wizard/dose-step.tsx:125` | Metin | Örn. Sol kol |
| `components/wizard/dose-step.tsx:143` | Düğme/başlık | Bir seferde ne kadar? |
| `components/wizard/dose-step.tsx:148` | Düğme/başlık | Kayıtlı doz: ${keptDose} |
| `components/wizard/dose-step.tsx:149` | Metin | Aşağıdan yeni bir miktar seçmezseniz aynı kalır. |
| `components/wizard/dose-step.tsx:154` | Düğme/başlık | Doz |
| `components/wizard/dose-step.tsx:157` | Metin | Örn. Bir kapak |
| `components/wizard/draft-photo.tsx:30` | Metin | İlacın fotoğrafı |
| `components/wizard/form-step.tsx:13` | Düğme/başlık | İlaç ne şekilde? |
| `components/wizard/form-step.tsx:13` | Metin | İlacınıza uyan kutuyu seçin. |
| `components/wizard/meal-step.tsx:9` | Metin | Yemekten önce |
| `components/wizard/meal-step.tsx:10` | Metin | Yemekten sonra |
| `components/wizard/meal-step.tsx:11` | Düğme/başlık | Fark etmez |
| `components/wizard/meal-step.tsx:18` | Düğme/başlık | Aç mı, tok mu alınacak? |
| `components/wizard/medication-wizard.tsx:55` | Düğme/başlık | Çıkılsın mı? |
| `components/wizard/medication-wizard.tsx:55` | Cümle | Girdiğiniz bilgiler kaydedilmeyecek. |
| `components/wizard/medication-wizard.tsx:56` | Metin | Devam et |
| `components/wizard/medication-wizard.tsx:57` | Metin | Çık |
| `components/wizard/medication-wizard.tsx:78` | Düğme/başlık | ${subject.name} için |
| `components/wizard/medication-wizard.tsx:78` | Düğme/başlık | İlacı düzenle |
| `components/wizard/medication-wizard.tsx:78` | Düğme/başlık | İlaç ekle |
| `components/wizard/medication-wizard.tsx:81` | Düğme/başlık | Devam |
| `components/wizard/medication-wizard.tsx:81` | Düğme/başlık | Kaydediliyor… |
| `components/wizard/medication-wizard.tsx:81` | Düğme/başlık | Kaydet |
| `components/wizard/name-step.tsx:11` | Metin | Tansiyon ilacı |
| `components/wizard/name-step.tsx:11` | Metin | Şeker ilacı |
| `components/wizard/name-step.tsx:11` | Metin | Mide koruyucu |
| `components/wizard/name-step.tsx:11` | Metin | Kolesterol ilacı |
| `components/wizard/name-step.tsx:19` | Düğme/başlık | İlacın adı nedir? |
| `components/wizard/name-step.tsx:22` | Metin | Kutunun üzerindeki adı kontrol edin |
| `components/wizard/name-step.tsx:27` | Düğme/başlık | İlaç ismi (zorunlu) |
| `components/wizard/name-step.tsx:30` | Metin | Örn. Tansiyon ilacı |
| `components/wizard/name-step.tsx:32` | Metin | Hızlı seçenekler |
| `components/wizard/photo-step.tsx:15` | Düğme/başlık | İlacın kutusunun fotoğrafını çekin |
| `components/wizard/photo-step.tsx:17` | Düğme/başlık | Fotoğraf çek |
| `components/wizard/photo-step.tsx:18` | Düğme/başlık | Galeriden seç |
| `components/wizard/photo-step.tsx:22` | Düğme/başlık | Fotoğrafı kaldır |
| `components/wizard/photo-step.tsx:23` | Düğme/başlık | Fotoğrafsız devam et |
| `components/wizard/schedule-step.tsx:28` | Düğme/başlık | Ne sıklıkla alacaksınız? |
| `components/wizard/schedule-step.tsx:30` | Düğme/başlık | Her gün |
| `components/wizard/schedule-step.tsx:36` | Düğme/başlık | Haftanın belirli günleri |
| `components/wizard/schedule-step.tsx:57` | Metin | Ne kadar süre? |
| `components/wizard/schedule-step.tsx:60` | Düğme/başlık | Sürekli kullanım |
| `components/wizard/schedule-step.tsx:66` | Düğme/başlık | Belirli gün sayısı |
| `components/wizard/step-layout.tsx:46` | Metin | Adım |
| `components/wizard/step-layout.tsx:53` | Metin | ${(stepNumber / stepCount) * 100}% |
| `components/wizard/step-layout.tsx:71` | Düğme/başlık | Geri |
| `components/wizard/step-layout.tsx:83` | Metin | ${primaryLabel}, adım eksik |
| `components/wizard/stock-step.tsx:52` | Düğme/başlık | Stok takibi |
| `components/wizard/stock-step.tsx:56` | Düğme/başlık | ${form.label} adetle sayılmaz |
| `components/wizard/stock-step.tsx:57` | Metin | Bitmeye yaklaşınca İlaçlarım ekranında “Bitmek üzere olarak işaretle” düğmesine basın. |
| `components/wizard/stock-step.tsx:60` | Düğme/başlık | Bitmek üzere |
| `components/wizard/stock-step.tsx:61` | Metin | Şu anda elinizde az kaldıysa açın. |
| `components/wizard/stock-step.tsx:71` | Düğme/başlık | Kutuda kaç tane var? |
| `components/wizard/stock-step.tsx:71` | Düğme/başlık | Kutuda kaç ${unit} var? |
| `components/wizard/stock-step.tsx:84` | Metin | 10 azalt |
| `components/wizard/stock-step.tsx:89` | Metin | 10 artır |
| `components/wizard/stock-step.tsx:94` | Metin | Hızlı seçim |
| `components/wizard/stock-step.tsx:100` | Metin | ${stock} ${unit} |
| `components/wizard/stock-step.tsx:107` | Düğme/başlık | Bitmeye yakın uyarı |
| `components/wizard/stock-step.tsx:108` | Metin | Kutuda ${draft.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD} ${unit} kaldığında Bugün ekranında uyarılırsınız. |
| `components/wizard/summary-step.tsx:42` | Düğme/başlık | Düzenle |
| `components/wizard/summary-step.tsx:45` | Metin | ${title}: düzenle |
| `components/wizard/summary-step.tsx:55` | Düğme/başlık | Bilgileri kontrol edin |
| `components/wizard/summary-step.tsx:60` | Düğme/başlık | Tüm bilgiler tamam |
| `components/wizard/summary-step.tsx:61` | Metin | Kaydetmeden önce son kez göz atın. |
| `components/wizard/summary-step.tsx:64` | Metin | Fotoğraf |
| `components/wizard/summary-step.tsx:65` | Metin | İlaç adı |
| `components/wizard/summary-step.tsx:65` | Metin | Yazılmadı |
| `components/wizard/summary-step.tsx:66` | Metin | İlaç şekli |
| `components/wizard/summary-step.tsx:66` | Metin | Seçilmedi |
| `components/wizard/summary-step.tsx:67` | Metin | Doz miktarı |
| `components/wizard/summary-step.tsx:67` | Metin | Yazılmadı |
| `components/wizard/summary-step.tsx:71` | Metin | Sıklık ve süre |
| `components/wizard/summary-step.tsx:72` | Metin | ${describeSchedule(draft)} · ${describeDuration(draft)} |
| `components/wizard/summary-step.tsx:77` | Metin | Hatırlatma saatleri |
| `components/wizard/summary-step.tsx:87` | Metin | Aç / tok durumu |
| `components/wizard/summary-step.tsx:88` | Metin | Seçilmedi |
| `components/wizard/summary-step.tsx:90` | Metin | Kutu mevcudu ve uyarı |
| `components/wizard/summary-step.tsx:105` | Metin | Uyarı kapalı |
| `components/wizard/summary-step.tsx:106` | Metin | ${formatNumber(draft.lowStockThreshold)} kalınca uyarılır |
| `components/wizard/summary-step.tsx:107` | Metin | ${formatNumber(draft.stock)} ${form.stockUnit()} · ${warning} |
| `components/wizard/summary-step.tsx:109` | Metin | Bitmek üzere |
| `components/wizard/summary-step.tsx:109` | Metin | Adetle sayılmaz |
| `components/wizard/summary-step.tsx:113` | Düğme/başlık | Genel ayar |
| `components/wizard/summary-step.tsx:113` | Metin | Ayarlar’daki uyarı kullanılır |
| `components/wizard/summary-step.tsx:114` | Düğme/başlık | Sessiz |
| `components/wizard/summary-step.tsx:114` | Metin | Bildirim ses çalmadan gelir |
| `components/wizard/summary-step.tsx:115` | Düğme/başlık | Hatırlatma yok |
| `components/wizard/summary-step.tsx:115` | Metin | Bu ilaç için bildirim gelmez |
| `components/wizard/summary-step.tsx:132` | Metin | Bu ilaç için |
| `components/wizard/times-step.tsx:19` | Düğme/başlık | Günde 1 kez |
| `components/wizard/times-step.tsx:20` | Düğme/başlık | Günde 2 kez |
| `components/wizard/times-step.tsx:21` | Düğme/başlık | Günde 3 kez |
| `components/wizard/times-step.tsx:39` | Düğme/başlık | Hangi saatlerde alacaksınız? |
| `components/wizard/times-step.tsx:53` | Metin | ${time} saatini kaldır |
| `components/wizard/times-step.tsx:69` | Düğme/başlık | ${selected} saatini ekle |
| `components/wizard/times-step.tsx:71` | Düğme/başlık | Vazgeç |
| `components/wizard/times-step.tsx:79` | Düğme/başlık | Saat ekle |
| `components/wizard/times-step.tsx:79` | Düğme/başlık | Başka bir saat ekle |
| `components/wizard/times-step.tsx:85` | Metin | Hızlı saat seçenekleri |
| `components/wizard/times-step.tsx:90` | Düğme/başlık | ${option.label} (${option.times.join(', ')}) |
| `constants/about.ts:4` | Metin | İlaç Takip ve Aile Bilgilendirme Sistemi |
| `constants/about.ts:5` | Metin | Mustafa Bulut |
| `constants/about.ts:9` | Metin | ${PROJECT_NAME}\nSürüm ${version}\nGeliştirici: ${DEVELOPER_NAME} |
| `constants/about.ts:13` | Metin | Yazı boyutu telefonun ayarlarından değiştirilir. Uygulama bu ayara ${String( MAX_FONT_SCALE, ).replace('.', ',')} kata kadar uyar. |
| `constants/health-consent.ts:7` | Metin | İlaç bilgileriniz hesabınızda saklansın mı? |
| `constants/health-consent.ts:11` | Düğme/başlık | Hangi bilgi |
| `constants/health-consent.ts:12` | Metin | İlaçlarınızın adı, dozu, saatleri, kutudaki miktar, fotoğrafı ve hangi dozu ne zaman aldığınız. |
| `constants/health-consent.ts:14` | Düğme/başlık | Nerede |
| `constants/health-consent.ts:14` | Metin | Supabase sunucusunda, Avrupa Birliği'nde (İrlanda). |
| `constants/health-consent.ts:16` | Düğme/başlık | Kim görür |
| `constants/health-consent.ts:17` | Metin | Yalnızca siz ve davet koduyla bağladığınız yakınlarınız. Başka hiç kimse göremez. |
| `constants/health-consent.ts:20` | Düğme/başlık | Neden |
| `constants/health-consent.ts:21` | Metin | Telefonunuz değişse de ilaçlarınız kaybolmasın ve yakınlarınız ilaçlarınızı ekleyip dozlarınızı takip edebilsin. |
| `constants/health-consent.ts:24` | Düğme/başlık | Nasıl geri alırım |
| `constants/health-consent.ts:25` | Metin | İstediğiniz zaman Ayarlar > “Sağlık verisi ve aile” bölümünden rızanızı geri alabilirsiniz. O zaman sunucudaki ilaç bilgileriniz silinir, yakınlarınızla bağlantınız kalkar; ilaçlarınız ve hatırlatmalarınız bu telefonda kalmaya devam eder. |
| `constants/health-consent.ts:30` | Metin | Kabul etmezseniz uygulama yalnızca bu telefonda çalışır; hatırlatmalar yine gelir. |
| `constants/health-consent.ts:32` | Metin | Rızanızı geri almak istiyor musunuz? |
| `constants/health-consent.ts:34` | Metin | Sunucudaki ilaç bilgileriniz ve aile bağlantılarınız silinecek. Telefonunuzdaki ilaçlar ve hatırlatmalar devam eder. |
| `constants/kvkk.ts:7` | Düğme/başlık | Veri sorumlusu |
| `constants/kvkk.ts:8` | Cümle | Bu uygulama bir bitirme projesidir. Kişisel verileriniz, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında proje ekibi tarafından işlenir. |
| `constants/kvkk.ts:11` | Düğme/başlık | Hangi verileri işliyoruz? |
| `constants/kvkk.ts:12` | Cümle | Adınız, e-posta adresiniz, şifreniz (şifrelenmiş olarak) ve kullanım biçiminiz (sade, standart veya aile). İlaçlarınız, saatleri ve aldığınız dozlar şimdilik yalnızca bu telefonda tutulur. |
| `constants/kvkk.ts:15` | Düğme/başlık | Neden işliyoruz? |
| `constants/kvkk.ts:16` | Cümle | Hesabınızı açmak, size adınızla seslenmek, ilaç hatırlatmalarını göstermek ve izin verirseniz yakınınızın kaçırılan dozlardan haberdar olmasını sağlamak için. |
| `constants/kvkk.ts:19` | Düğme/başlık | Hukuki sebep |
| `constants/kvkk.ts:20` | Cümle | Hizmeti sunabilmek için gerekli olması ve açık rızanız. İlaç bilgileri sağlık verisi sayıldığı için yalnızca açık rızanızla işlenir. |
| `constants/kvkk.ts:23` | Düğme/başlık | Veriler nerede saklanır, kimlerle paylaşılır? |
| `constants/kvkk.ts:24` | Cümle | Hesap bilgileriniz Supabase hizmetinin Avrupa Birliği’ndeki sunucularında saklanır. Verileriniz satılmaz ve reklam için kullanılmaz. Yalnızca sizin bağladığınız aile üyeleri ilaç saatlerinizi ve doz durumunuzu görebilir. |
| `constants/kvkk.ts:27` | Düğme/başlık | Haklarınız |
| `constants/kvkk.ts:28` | Cümle | KVKK 11. madde uyarınca verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini isteme ve işlemeye itiraz etme hakkınız vardır. Hesabınızı uygulamadaki Ayarlar bölümünden silebileceksiniz. |
| `constants/tabs.ts:9` | Düğme/başlık | Bugün |
| `constants/tabs.ts:10` | Düğme/başlık | İlaçlarım |
| `constants/tabs.ts:11` | Düğme/başlık | Geçmiş |
| `constants/tabs.ts:12` | Düğme/başlık | Tahlillerim |
| `context/auth.tsx:94` | Cümle | Hesap bilgileriniz alınamadı. |
| `context/lab-results.tsx:109` | Cümle | Tahlilleriniz okunamadı. Lütfen yeniden açın. |
| `context/medications.tsx:88` | Cümle | Kayıtlı veriler okunamadı. Lütfen uygulamayı yeniden açın. |
| `errors/offline-error.ts:6` | Cümle | İnternet bağlantısı gerekiyor. |
| `errors/stale-lab-write-error.ts:15` | Cümle | Bu tahlil bu arada değiştirilmiş; güncel hâli gösteriliyor. |
| `errors/stale-write-error.ts:16` | Cümle | Bu ilaç bu arada değiştirilmiş; güncel hâli gösteriliyor. |
| `errors/validation-error.ts:10` | Cümle | Lütfen işaretli alanları düzeltin. |
| `hooks/useAdherenceReport.ts:17` | Metin | İlaç kullanım raporu |
| `hooks/useAdherenceReport.ts:61` | Cümle | Rapor hazırlanamadı. Lütfen yeniden deneyin. |
| `hooks/useCareLinks.ts:30` | Metin | Bağlı yakınlar alınamadı. İnternet bağlantınızı kontrol edin. |
| `hooks/useConfirmDose.ts:8` | Metin | Kaydedilemedi. Lütfen tekrar deneyin. |
| `hooks/useEmailAlerts.ts:25` | Cümle | Tercih okunamadı. İnternet bağlantınızı kontrol edin. |
| `hooks/useEmailAlerts.ts:40` | Cümle | Ayar kaydedilemedi. Lütfen tekrar deneyin. |
| `hooks/useFormSubmit.ts:29` | Cümle | Bir sorun oluştu. Lütfen yeniden deneyin. |
| `hooks/useInviteCode.ts:27` | Cümle | Kod alınamadı. Lütfen tekrar deneyin. |
| `hooks/useLabDetail.ts:27` | Cümle | Bir sorun oluştu. Lütfen yeniden deneyin. |
| `hooks/useLabFileActions.ts:25` | Cümle | Dosya açılamadı. Lütfen yeniden deneyin. |
| `hooks/useLabForm.ts:81` | Metin | Bir tahlile en fazla ${MAX_LAB_FILES} sayfa eklenebilir. |
| `hooks/useLabPagePicker.ts:32` | Metin | Yalnızca fotoğraf ve PDF eklenebilir. |
| `hooks/useLabPagePicker.ts:35` | Metin | Bir tahlile en fazla ${MAX_LAB_FILES} sayfa eklenebilir. |
| `hooks/useLabPagePicker.ts:48` | Metin | Kamera izni verilmedi. Galeriden seçebilir veya Ayarlar’dan izin verebilirsiniz. |
| `hooks/useMedicationList.ts:24` | Cümle | İşlem yapılamadı. Lütfen tekrar deneyin. |
| `hooks/useMedicationWizard.ts:127` | Cümle | İlaç kaydedilemedi. Lütfen tekrar deneyin. |
| `hooks/usePhotoPicker.ts:21` | Metin | Kamera izni verilmedi. Galeriden seçebilir veya Ayarlar’dan izin verebilirsiniz. |
| `hooks/useReminderSettings.ts:47` | Cümle | Ayar kaydedilemedi. Lütfen tekrar deneyin. |
| `hooks/useReminderSettings.ts:57` | Cümle | Örnek çalınamadı. Lütfen tekrar deneyin. |
| `hooks/useSignOut.ts:40` | Metin | Gönderilmemiş ${pending} kayıt var; internete bağlanınca gönderilir. |
| `hooks/useSnooze.ts:19` | Cümle | Hatırlatma ertelenemedi. Lütfen tekrar deneyin. |
| `hooks/useTestNotification.ts:14` | Metin | Bugün bekleyen doz yok. Test için şu andan sonraki bir saatle ilaç ekleyin. |
| `hooks/useTestNotification.ts:19` | Metin | ${nextDose.medication.name} için bildirim 1 dakika sonra gelecek. |
| `hooks/useTestNotification.ts:21` | Metin | Test bildirimi planlanamadı. Bildirim iznini kontrol edin. |
| `models/archived-medication.ts:8` | Metin | Silinmiş ilaç |
| `models/archived-medication.ts:29` | Metin | ${medication.name} (silindi) |
| `models/care.ts:26` | Metin | Annem |
| `models/care.ts:26` | Metin | Babam |
| `models/care.ts:26` | Metin | Eşim |
| `models/dose-timing.ts:34` | Metin | Erken alındı |
| `models/dose-timing.ts:35` | Metin | Çok erken alındı |
| `models/dose-timing.ts:36` | Metin | Geç alındı |
| `models/dose-timing.ts:49` | Metin | ${LABELS[timing.kind]} · ${formatMinutes(minutes)} ${direction} |
| `models/forms/capsule.ts:5` | Metin | Kapsül |
| `models/forms/capsule.ts:12` | Metin | Aldım |
| `models/forms/capsule.ts:16` | Metin | Aldınız, teşekkürler! |
| `models/forms/capsule.ts:20` | Metin | Bu doz alındı |
| `models/forms/cream.ts:5` | Metin | Krem / Merhem |
| `models/forms/cream.ts:8` | Metin | ince tabaka |
| `models/forms/cream.ts:12` | Metin | Sürdüm |
| `models/forms/cream.ts:16` | Metin | Sürdünüz, teşekkürler! |
| `models/forms/cream.ts:20` | Metin | Bu doz sürüldü |
| `models/forms/cream.ts:32` | Metin | İnce tabaka${LOCATION_SEPARATOR}${location.trim()} |
| `models/forms/cream.ts:32` | Metin | İnce tabaka |
| `models/forms/drops.ts:5` | Metin | Damla |
| `models/forms/drops.ts:12` | Metin | Damlattım |
| `models/forms/drops.ts:16` | Metin | Damlattınız, teşekkürler! |
| `models/forms/drops.ts:20` | Metin | Bu doz damlatıldı |
| `models/forms/drops.ts:24` | Metin | Sağ göz |
| `models/forms/drops.ts:24` | Metin | Sol göz |
| `models/forms/drops.ts:24` | Metin | İki göz |
| `models/forms/drops.ts:24` | Metin | Kulak |
| `models/forms/drops.ts:24` | Metin | Burun |
| `models/forms/injection.ts:5` | Metin | İğne |
| `models/forms/injection.ts:12` | Metin | Yaptım |
| `models/forms/injection.ts:16` | Metin | Yaptınız, teşekkürler! |
| `models/forms/injection.ts:20` | Metin | Bu doz yapıldı |
| `models/forms/medication-form.ts:43` | Metin | Yarım |
| `models/forms/medication-form.ts:123` | Metin | ${formatAmount(amount)} ${this.unitName(unit)} |
| `models/forms/medication-form.ts:129` | Metin | Lütfen dozu yazın. |
| `models/forms/medication-form.ts:132` | Metin | Lütfen geçerli bir miktar seçin. |
| `models/forms/medication-form.ts:133` | Metin | Lütfen ölçü birimini seçin. |
| `models/forms/medication-form.ts:144` | Metin | ${formatNumber(stock)} ${this.stockUnit()} kaldı |
| `models/forms/medication-form.ts:149` | Metin | ${medicationName} ilacını ${this.confirmLabel().toLocaleLowerCase('tr-TR')} |
| `models/forms/other.ts:5` | Metin | Diğer |
| `models/forms/other.ts:12` | Metin | Kullandım |
| `models/forms/other.ts:16` | Metin | Kullandınız, teşekkürler! |
| `models/forms/other.ts:20` | Metin | Bu doz kullanıldı |
| `models/forms/patch.ts:5` | Metin | Bant / Flaster |
| `models/forms/patch.ts:16` | Metin | Yapıştırdım |
| `models/forms/patch.ts:20` | Metin | Yapıştırdınız, teşekkürler! |
| `models/forms/patch.ts:24` | Metin | Bu doz yapıştırıldı |
| `models/forms/sachet.ts:5` | Metin | Saşe / Toz |
| `models/forms/sachet.ts:16` | Metin | İçtim |
| `models/forms/sachet.ts:20` | Metin | İçtiniz, teşekkürler! |
| `models/forms/sachet.ts:24` | Metin | Bu doz içildi |
| `models/forms/spray.ts:6` | Metin | Sprey |
| `models/forms/spray.ts:13` | Metin | Kullandım |
| `models/forms/spray.ts:17` | Metin | Kullandınız, teşekkürler! |
| `models/forms/spray.ts:21` | Metin | Bu doz kullanıldı |
| `models/forms/syrup.ts:5` | Metin | Şurup |
| `models/forms/syrup.ts:8` | Metin | tatlı kaşığı |
| `models/forms/syrup.ts:8` | Metin | yemek kaşığı |
| `models/forms/syrup.ts:12` | Metin | İçtim |
| `models/forms/syrup.ts:16` | Metin | İçtiniz, teşekkürler! |
| `models/forms/syrup.ts:20` | Metin | Bu doz içildi |
| `models/forms/tablet.ts:5` | Metin | Tablet |
| `models/forms/tablet.ts:12` | Metin | Aldım |
| `models/forms/tablet.ts:16` | Metin | Aldınız, teşekkürler! |
| `models/forms/tablet.ts:20` | Metin | Bu doz alındı |
| `models/lab-result.ts:12` | Metin | Kan |
| `models/lab-result.ts:13` | Metin | İdrar |
| `models/lab-result.ts:14` | Metin | Görüntüleme |
| `models/lab-result.ts:15` | Metin | Diğer |
| `models/lab-result.ts:62` | Metin | Kan tahlili |
| `models/lab-result.ts:63` | Metin | İdrar tahlili |
| `models/lab-result.ts:64` | Metin | Görüntüleme |
| `models/lab-result.ts:65` | Metin | Tahlil |
| `models/lab-result.ts:80` | Metin | ${name} – ${formatDayMonthYear(day)} |
| `models/schedule.ts:25` | Metin | Aç karnına |
| `models/schedule.ts:26` | Metin | Tok karnına |
| `models/schedule.ts:27` | Metin | Aç veya tok |
| `services/AccountDeletionService.ts:48` | Metin | Şifre boş |
| `services/AccountDeletionService.ts:48` | Metin | Şifrenizi yazın. |
| `services/AccountDeletionService.ts:50` | Metin | hesap silme |
| `services/AccountDeletionService.ts:55` | Metin | Şifre yanlış |
| `services/AccountDeletionService.ts:55` | Metin | Şifre yanlış. |
| `services/AuthService.ts:77` | Metin | Kayıttan sonra oturum açılmadı; e-posta doğrulaması açık olabilir |
| `services/AuthService.ts:78` | Metin | Hesabınız oluşturuldu ama giriş yapılamadı. Lütfen giriş yapmayı deneyin. |
| `services/AuthService.ts:144` | Metin | Geçersiz rol: ${String(role)} |
| `services/AuthService.ts:144` | Metin | Kullanım biçimini seçin. |
| `services/AuthService.ts:177` | Metin | Supabase adresi veya anahtarı eksik (app/.env) |
| `services/AuthService.ts:178` | Metin | Hesap sunucusu ayarlanmamış. Lütfen uygulamayı geliştirene haber verin. |
| `services/AuthService.ts:188` | Metin | Oturum yok |
| `services/AuthService.ts:189` | Metin | Oturumunuz kapanmış. Lütfen yeniden giriş yapın. |
| `services/CareService.ts:26` | Cümle | Kod geçersiz veya süresi dolmuş. Yakınınızdan yeni kod isteyin. |
| `services/CareService.ts:30` | Cümle | Çok fazla deneme yapıldı. Lütfen bir saat sonra tekrar deneyin. |
| `services/CareService.ts:36` | Cümle | Bağlanılamadı. Lütfen tekrar deneyin. |
| `services/FileSharer.ts:19` | Metin | Paylaşma kullanılamıyor |
| `services/FileSharer.ts:19` | Metin | Bu telefonda paylaşma açılamıyor. |
| `services/FileSharer.ts:27` | Metin | data:image/jpeg;base64,${await file.base64()} |
| `services/LabResultService.ts:24` | Metin | Dosya çok büyük. En fazla 10 MB olabilir. |
| `services/LabResultService.ts:25` | Metin | Tahlil alanınız doldu. Eski tahlillerden bazılarını silebilirsiniz. |
| `services/LabResultService.ts:26` | Metin | En fazla 200 tahlil saklanabilir. Eski tahlillerden bazılarını silebilirsiniz. |
| `services/LabResultService.ts:115` | Metin | Son sayfa silinemez. Tahlilin tamamını silebilirsiniz. |
| `services/LabResultService.ts:210` | Metin | Tahlil yok: ${id} |
| `services/LabResultService.ts:210` | Metin | Bu tahlil bulunamadı. Silinmiş olabilir. |
| `services/LabShareService.ts:40` | Metin | Tahlil bütün olarak paylaşılamaz |
| `services/LabShareService.ts:41` | Metin | Bu tahlilin sayfalarını tek tek paylaşabilirsiniz. |
| `services/LabShareService.ts:55` | Metin | Tahlil dosyası yok |
| `services/LabShareService.ts:56` | Metin | Dosya açılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin. |
| `services/MedicationService.ts:33` | Metin | hatırlatma kurulamadı. Bildirim iznini kontrol edin. |
| `services/MedicationService.ts:113` | Metin | İlaç bilgileri telefona kaydedilemedi. Lütfen tekrar deneyin. |
| `services/MedicationService.ts:120` | Metin | İlaç kaydedildi |
| `services/MedicationService.ts:120` | Metin | İlaç kaydedildi, ancak ${REMINDER_FAILED} |
| `services/MedicationService.ts:152` | Metin | Değişiklik kaydedilemedi. Lütfen tekrar deneyin. |
| `services/MedicationService.ts:157` | Metin | Değişiklik kaydedildi |
| `services/MedicationService.ts:166` | Metin | Değişiklik kaydedildi |
| `services/MedicationService.ts:167` | Metin | Değişiklik kaydedildi, ancak ${REMINDER_FAILED} |
| `services/MedicationService.ts:175` | Metin | İlaç silinemedi. Lütfen tekrar deneyin. |
| `services/MedicationService.ts:179` | Metin | İlaç silindi |
| `services/MedicationService.ts:251` | Metin | Fotoğraf kopyalanamadı |
| `services/MedicationService.ts:252` | Metin | Fotoğraf kaydedilemedi. Lütfen fotoğrafı yeniden seçip tekrar deneyin. |
| `services/MedicationService.ts:263` | Metin | İlaç listesi kaydedilemedi |
| `services/MedicationService.ts:272` | Metin | İlaç bulunamadı: ${id} |
| `services/MedicationService.ts:272` | Metin | İlaç bulunamadı. |
| `services/NotificationService.ts:216` | Metin | Bildirim planlanamadı |
| `services/NotificationService.ts:217` | Metin | Hatırlatma kurulamadı. Bildirim iznini kontrol edin. |
| `services/NotificationService.ts:225` | Metin | Hatırlatma ertelenemedi. Bildirim iznini kontrol edin. |
| `services/NotificationService.ts:228` | Metin | Bildirim izni yok |
| `services/NotificationService.ts:237` | Metin | Bildirim ertelenemedi |
| `services/NotificationService.ts:263` | Metin | Bildirim izni yok |
| `services/NotificationService.ts:264` | Metin | Dinlemek için bildirim izni gerekiyor. Önce bildirimlere izin verin. |
| `services/PdfExporter.ts:18` | Metin | Paylaşma kullanılamıyor |
| `services/PdfExporter.ts:19` | Metin | Bu telefonda paylaşma açılamıyor. Raporu yazdırmak için daha sonra yeniden deneyin. |
| `services/ProfileRepository.ts:38` | Metin | Profil bulunamadı veya bozuk: ${userId} |
| `services/ProfileRepository.ts:39` | Metin | Hesap bilgileriniz bulunamadı. Lütfen çıkış yapıp yeniden giriş yapın. |
| `services/ReminderPlanner.ts:123` | Düğme/başlık | İlaç saati: ${medication.name} |
| `services/ReminderPlanner.ts:124` | Cümle | ${time} dozunuz: ${medication.dose}. Onaylamak için dokunun. |
| `services/ReminderPlanner.ts:133` | Metin | İlaç vaktinde bildirim böyle gelir. |
| `services/ReminderPlanner.ts:134` | Düğme/başlık | Örnek hatırlatma |
| `services/ReminderPlanner.ts:267` | Metin | ${ReminderPlanner.notificationId(dose.medication.id, dose.time)}-${dose.date}-bilgi |
| `services/ReminderPlanner.ts:269` | Düğme/başlık | ${name}: tekrar almayın |
| `services/ReminderPlanner.ts:270` | Cümle | ${name} dozunu ${taken} aldınız. Tekrar almayın. |
| `services/ReminderPlanner.ts:309` | Metin | ${ReminderPlanner.notificationId(medication.id, time)}-${date}-t2 |
| `services/ReminderPlanner.ts:311` | Düğme/başlık | Hatırlatma: ${medication.name} |
| `services/ReminderPlanner.ts:312` | Cümle | ${time} dozunuz henüz alınmadı. Onaylamak için dokunun. |
| `services/ReminderPlanner.ts:329` | Cümle | ${reminder.content.body} Sonraki hatırlatmalar için uygulamayı açın. |
| `services/RemoteDoseLogRepository.ts:40` | Metin | Aile tarafında doz onayı yoktur |
| `services/RemoteDoseLogRepository.ts:41` | Metin | Dozu yalnızca yakınınız kendi telefonundan onaylayabilir. |
| `services/RemoteDoseLogRepository.ts:47` | Metin | Aile tarafında doz geri alınamaz |
| `services/RemoteDoseLogRepository.ts:48` | Metin | Dozu yalnızca yakınınız kendi telefonundan geri alabilir. |
| `services/RemoteDoseLogRepository.ts:58` | Metin | Sunucudaki ${invalid} doz kaydı okunamadı. |
| `services/RemoteLabResultRepository.ts:38` | Metin | Sunucudaki ${invalid} tahlil okunamadı. |
| `services/RemoteMedicationRepository.ts:42` | Metin | Sunucudaki ${invalid} ilaç okunamadı. |
| `services/SystemFileViewer.ts:18` | Metin | Önizleme yok |
| `services/SystemFileViewer.ts:19` | Metin | Bu dosyayı açabilecek bir uygulama bulunamadı. “Paylaş” ile başka bir uygulamada açabilirsiniz. |
| `services/auth-errors.ts:8` | Metin | İnternet bağlantısı yok. Bağlantınızı kontrol edip yeniden deneyin. |
| `services/auth-errors.ts:12` | Cümle | Bu e-posta adresiyle zaten bir hesap var. Giriş yapmayı deneyin. |
| `services/auth-errors.ts:16` | Cümle | Oturumunuz kapanmış. Lütfen yeniden giriş yapın. |
| `services/auth-errors.ts:20` | Cümle | Çok fazla deneme yapıldı. Birkaç dakika sonra yeniden deneyin. |
| `services/auth-errors.ts:30` | Cümle | E-posta adresi veya şifre yanlış. |
| `services/auth-errors.ts:36` | Cümle | Şifre çok zayıf. Harf ve rakam içeren, en az 8 karakterli bir şifre seçin. |
| `services/auth-errors.ts:38` | Cümle | E-posta adresi geçerli değil. |
| `services/auth-errors.ts:59` | Cümle | Bir sorun oluştu. Lütfen biraz sonra yeniden deneyin. |
| `services/auth-errors.ts:80` | Metin | ${String(fields.name ?? 'Hata')} ${String(fields.code ?? '')}: ${text} |
| `services/auth-errors.ts:80` | Metin | Hata |
| `services/cached-file.ts:56` | Metin | Tahlil dosyası indirilemedi |
| `services/cached-file.ts:57` | Metin | Dosya indirilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin. |
| `services/local/LocalDeviceStore.ts:47` | Metin | Kayıtlı ilaç listeniz okunamadı. Bozuk veri yedeklendi; lütfen ilaçlarınızı kontrol edin. |
| `services/local/LocalDeviceStore.ts:48` | Metin | Geçmiş doz kayıtlarınız okunamadı. Bozuk veri yedeklendi. |
| `services/local/LocalDeviceStore.ts:49` | Metin | Silinen ilaçların kaydı okunamadı. Bozuk veri yedeklendi. |
| `services/local/LocalDeviceStore.ts:53` | Metin | Kayıtlı veriler telefondan okunamadı. Verilerinizin üzerine yazılmaması için yeni kayıt kapatıldı. Lütfen uygulamayı kapatıp yeniden açın. |
| `services/local/LocalDeviceStore.ts:139` | Metin | Silinen ${count} ilacın kaydı okunamadı. |
| `services/local/LocalDeviceStore.ts:180` | Metin | Depolama okunamadı |
| `services/local/LocalDeviceStore.ts:197` | Metin | Kayıtlı ${count} ilaç okunamadı ve listeden çıkarıldı. |
| `services/local/LocalDeviceStore.ts:204` | Metin | Kayıtlı ${count} doz onayı okunamadı. |
| `services/local/LocalDeviceStore.ts:228` | Metin | Okuma başarısız olduğu için yazma kapalı |
| `services/local/LocalDeviceStore.ts:238` | Metin | AsyncStorage yazılamadı |
| `services/local/LocalDeviceStore.ts:239` | Metin | Bilgiler telefona kaydedilemedi. Lütfen tekrar deneyin. |
| `services/local/LocalDeviceStore.ts:271` | Metin | ${warningFor(invalidCount)} Bozuk veri yedeklendi. |
| `services/local/LocalLabResultRepository.ts:14` | Metin | Tahlilleriniz telefondan okunamadı. Lütfen uygulamayı kapatıp yeniden açın. |
| `services/local/LocalLabResultRepository.ts:15` | Metin | Tahlil telefona kaydedilemedi. Lütfen tekrar deneyin. |
| `services/local/LocalLabResultRepository.ts:36` | Metin | Tahliller okunamadı |
| `services/local/LocalLabResultRepository.ts:45` | Metin | Kayıtlı tahlilleriniz okunamadı. Bozuk veri yedeklendi. |
| `services/local/LocalLabResultRepository.ts:56` | Metin | Kayıtlı ${invalid} tahlil okunamadı. Bozuk veri yedeklendi. |
| `services/local/LocalLabResultRepository.ts:77` | Metin | Tahliller yazılamadı |
| `services/local/LocalLabResultRepository.ts:88` | Metin | Bozuk tahlil verisi yedeklenemedi |
| `services/local/UserScopedStore.ts:83` | Metin | Oturum yokken yerel depoya yazılamaz |
| `services/local/UserScopedStore.ts:84` | Metin | Bilgiler kaydedilemedi. Lütfen yeniden giriş yapın. |
| `services/migrations.ts:25` | Cümle | Form alanı olmayan ilaçlar tablet sayılır. |
| `services/migrations.ts:36` | Cümle | Miktar, sıklık, süre, aç/tok ve stok uyarısı eklenir. Eski ilaçlar her gün ve süresizdir; her doz bir adet düşürür. |
| `services/migrations.ts:48` | Cümle | Bulut eşitlemesi için son değişiklik anı (kayıt anı) ve boş sunucu fotoğraf yolu eklenir. |
| `services/migrations.ts:59` | Cümle | Yerel veri kullanıcıya özel anahtarlara taşındı (u:<kimlik>:medications). Kayıtların biçimi değişmez; oturum öncesi veriyi ilk giren kullanıcıya UserScopedStore taşır (ADR-027). |
| `services/notification-sound.ts:16` | Metin | İlaç hatırlatmaları |
| `services/notification-sound.ts:17` | Metin | İlaç hatırlatmaları (Türkçe ses) |
| `services/notification-sound.ts:18` | Metin | İlaç hatırlatmaları (English voice) |
| `services/notification-sound.ts:19` | Metin | İlaç hatırlatmaları (sessiz) |
| `services/remote/RealtimeMedicationChanges.ts:23` | Metin | medications-${ownerId}-${(channelCount += 1)} |
| `services/remote/SupabaseAccountDeletion.ts:46` | Metin | Hesap silinemedi: ${code} |
| `services/remote/SupabaseAccountDeletion.ts:47` | Metin | Oturumun süresi doldu. Şifrenizi yeniden yazıp tekrar deneyin. |
| `services/remote/SupabaseAccountDeletion.ts:51` | Metin | Hesap silinemedi: ${code ?? error.message} |
| `services/remote/SupabaseAccountDeletion.ts:52` | Metin | Hesabınız silinemedi. İnternet bağlantınızı kontrol edip yeniden deneyin. |
| `services/remote/SupabaseCareApi.ts:10` | Metin | İşlem tamamlanamadı. İnternet bağlantınızı kontrol edip tekrar deneyin. |
| `services/remote/SupabaseCareApi.ts:23` | Metin | Kod üretilemedi: ${error?.message} |
| `services/remote/SupabaseCareApi.ts:33` | Metin | Kod kullanılamadı: ${error?.message} |
| `services/remote/SupabaseCareApi.ts:45` | Metin | Bağlantılar okunamadı: ${error.message} |
| `services/remote/SupabaseCareApi.ts:51` | Metin | Bağlantı kaldırılamadı: ${error.message} |
| `services/remote/SupabaseConsentApi.ts:12` | Metin | İşlem tamamlanamadı. İnternet bağlantınızı kontrol edip tekrar deneyin. |
| `services/remote/SupabaseConsentApi.ts:26` | Metin | tahlil dosyaları silinemedi |
| `services/remote/SupabaseConsentApi.ts:32` | Metin | Oturum yok; ${action} |
| `services/remote/SupabaseConsentApi.ts:38` | Metin | Rıza kaydedilemedi: ${error.message} |
| `services/remote/SupabaseConsentApi.ts:43` | Metin | Rıza geri alınamadı: ${error.message} |
| `services/remote/SupabaseConsentApi.ts:48` | Metin | fotoğraflar silinemedi |
| `services/remote/SupabaseConsentApi.ts:52` | Metin | Fotoğraflar listelenemedi: ${listed.error.message} |
| `services/remote/SupabaseConsentApi.ts:56` | Metin | Fotoğraflar silinemedi: ${removed.error.message} |
| `services/remote/SupabaseDeviceStatus.ts:20` | Metin | Telefon durumu yazılamadı: ${error.message} |
| `services/remote/SupabaseDeviceStatus.ts:20` | Metin | Eşitlenemedi. |
| `services/remote/SupabaseDeviceStatus.ts:31` | Metin | Telefon durumu okunamadı: ${error.message} |
| `services/remote/SupabaseDeviceStatus.ts:31` | Metin | Bilgi alınamadı. |
| `services/remote/SupabaseDoseLogRows.ts:24` | Metin | Doz kayıtları okunamadı: ${error.message} |
| `services/remote/SupabaseDoseLogRows.ts:25` | Metin | Doz bilgileri alınamadı. İnternet bağlantınızı kontrol edin. |
| `services/remote/SupabaseFamilyAlerts.ts:67` | Metin | alert-deliveries-${caregiverId}-${(channelCount += 1)} |
| `services/remote/SupabaseFamilyAlerts.ts:85` | Metin | ${message}: ${cause.message} |
| `services/remote/SupabaseFamilyAlerts.ts:85` | Metin | Uyarılar alınamadı. |
| `services/remote/SupabaseLabRows.ts:12` | Metin | Tahlil sunucuya gönderilemedi. İnternet bağlantınızı kontrol edin. |
| `services/remote/SupabaseLabRows.ts:16` | Metin | Tahlil alanınız doldu. Eski tahlillerden bazılarını silebilirsiniz. |
| `services/remote/SupabaseLabRows.ts:17` | Metin | En fazla 200 tahlil saklanabilir. Eski tahlillerden bazılarını silebilirsiniz. |
| `services/remote/SupabaseLabRows.ts:78` | Metin | ${message}: ${cause.message} |
| `services/remote/SupabaseLabStorage.ts:14` | Metin | Tahlil dosyası ${action}: ${message} |
| `services/remote/SupabaseLabStorage.ts:15` | Metin | Tahlil dosyası gönderilemedi. İnternet bağlantınızı kontrol edin. |
| `services/remote/SupabaseLabStorage.ts:70` | Metin | adresi alınamadı |
| `services/remote/SupabaseMedicationRows.ts:12` | Metin | İlaç bilgileri sunucuya gönderilemedi. İnternet bağlantınızı kontrol edin. |
| `services/remote/SupabaseMedicationRows.ts:119` | Metin | ${message}: ${cause.message} |
| `services/remote/SupabasePhotoStorage.ts:12` | Metin | İlaç fotoğrafı ${action}: ${message} |
| `services/remote/SupabasePhotoStorage.ts:13` | Metin | Fotoğraf gönderilemedi. İnternet bağlantınızı kontrol edin. |
| `services/remote/SupabasePhotoStorage.ts:59` | Metin | adresi alınamadı |
| `utils/date.ts:4` | Metin | Ocak |
| `utils/date.ts:5` | Metin | Şubat |
| `utils/date.ts:6` | Metin | Mart |
| `utils/date.ts:7` | Metin | Nisan |
| `utils/date.ts:8` | Metin | Mayıs |
| `utils/date.ts:9` | Metin | Haziran |
| `utils/date.ts:10` | Metin | Temmuz |
| `utils/date.ts:11` | Metin | Ağustos |
| `utils/date.ts:12` | Metin | Eylül |
| `utils/date.ts:13` | Metin | Ekim |
| `utils/date.ts:14` | Metin | Kasım |
| `utils/date.ts:15` | Metin | Aralık |
| `utils/date.ts:24` | Metin | Pazar |
| `utils/date.ts:24` | Metin | Pazartesi |
| `utils/date.ts:24` | Metin | Salı |
| `utils/date.ts:24` | Metin | Çarşamba |
| `utils/date.ts:24` | Metin | Perşembe |
| `utils/date.ts:24` | Metin | Cuma |
| `utils/date.ts:24` | Metin | Cumartesi |
| `utils/date.ts:25` | Metin | Paz |
| `utils/date.ts:25` | Metin | Pzt |
| `utils/date.ts:25` | Metin | Sal |
| `utils/date.ts:25` | Metin | Çar |
| `utils/date.ts:25` | Metin | Per |
| `utils/date.ts:25` | Metin | Cum |
| `utils/date.ts:25` | Metin | Cmt |
| `utils/date.ts:58` | Metin | ${date.getDate()} ${MONTHS[date.getMonth()]} |
| `utils/date.ts:63` | Metin | ${formatDayMonth(date)} ${date.getFullYear()} |
| `utils/date.ts:68` | Metin | ${formatDayMonth(date)} ${WEEKDAYS[date.getDay()]} |
| `utils/date.ts:75` | Metin | ${start} – ${formatDayMonth(last)} |
| `utils/dose-announcement.ts:12` | Metin | İlaç vakti. |
| `utils/dose-announcement.ts:13` | Metin | Aç karnına alın. |
| `utils/dose-announcement.ts:13` | Metin | Tok karnına alın. |
| `utils/dose-announcement.ts:14` | Metin | Saat ${time}. |
| `utils/dose-announcement.ts:17` | Metin | Medicine time. |
| `utils/dose-announcement.ts:18` | Metin | Take on an empty stomach. |
| `utils/dose-announcement.ts:18` | Metin | Take with food. |
| `utils/dose-announcement.ts:19` | Metin | At ${time}. |
| `utils/dose-announcement.ts:36` | Metin | ${name}, ${dose}. |
| `utils/dose-announcement.ts:50` | Metin | ${PHRASES[language].opening} ${doseSpeech(medication, time, language)} |
| `utils/family-alert-text.ts:21` | Metin | Doz işaretlenmedi |
| `utils/family-alert-text.ts:22` | Metin | Doz çok erken alındı |
| `utils/family-alert-text.ts:23` | Metin | Doz geç alındı |
| `utils/family-alert-text.ts:24` | Metin | Doz atlandı |
| `utils/family-alert-text.ts:35` | Metin | ${patientName} ${clock(scheduled)} ${facts.medicationName} dozunu atladı. |
| `utils/family-alert-text.ts:37` | Metin | ${genitiveOf(patientName)} ${clock(scheduled)} ${facts.medicationName} dozu |
| `utils/family-alert-text.ts:40` | Metin | ${dose} ${clockWithDative(deadline)} kadar uygulamada işaretlenmedi. |
| `utils/family-alert-text.ts:45` | Metin | ${dose} ${clockWithLocative(clock(taken))} alındı olarak işaretlendi (doz saatinden ${formatMinutes(minutes)} ${side}). |
| `utils/family-alert-text.ts:54` | Metin | Telefon 24 saatten uzun süredir internete bağlanmadı. |
| `utils/family-alert-text.ts:56` | Metin | Telefon en son ${clockWithLocative(clock(last))} bağlandı. |
| `utils/family-alert-text.ts:73` | Metin | İlaç hatırlatması: ${patientName} |
| `utils/family-alert-text.ts:79` | Metin | Bu bildirim uygulamadaki kayıtlara dayanır. Ayarlar > Bildirimler'den kapatabilirsiniz. |
| `utils/family.ts:8` | Metin | ${minutes} dakika geçti |
| `utils/family.ts:8` | Metin | ${Math.floor(minutes / 60)} saat geçti |
| `utils/family.ts:16` | Düğme/başlık | ${relationLabel} ${dose.time} dozunu almadı |
| `utils/family.ts:17` | Metin | ${name} · ${elapsedText(atTime(day, dose.time), now)} |
| `utils/family.ts:42` | Metin | ${relationLabel} telefonundaki hatırlatmalar yakında bitiyor. Uygulamayı açması yeterli; yenileri kurulur. |
| `utils/family.ts:57` | Metin | ${patientName} ilaç hatırlatmalarını kapattı. Kaçırılan dozları size yine bildiririz. |
| `utils/family.ts:62` | Metin | ${patientName} şu ilaçların hatırlatmasını kapattı: ${names}. |
| `utils/id.ts:3` | Metin | ${now.getTime().toString(36)}${Math.random().toString(36).slice(2, 8)} |
| `utils/invite-code.ts:11` | Metin | ${code.slice(0, 3)} ${code.slice(3)} |
| `utils/lab-files.ts:32` | Metin | ${ownerId}/${labId}/${fileId}.${kind === 'pdf' ? 'pdf' : 'jpg'} |
| `utils/lab-library.ts:87` | Metin | ${labKindsLabel(lab.kinds)} · ${day ? formatDayMonthYear(day) : lab.takenOn} |
| `utils/lab-library.ts:99` | Metin | Tahlil silinsin mi? |
| `utils/lab-library.ts:100` | Metin | başka bir aile üyesi |
| `utils/lab-library.ts:101` | Metin | Bu tahlili ${author} ekledi. Silinsin mi? |
| `utils/lab-share.ts:32` | Düğme/başlık | ${lab.title}, ${index + 1}. sayfa |
| `utils/lab-share.ts:52` | Metin | <div class="page${index > 0 ? ' next' : ''}"><img src="${src}" alt="${index + 1}. sayfa"></div> |
| `utils/lab-share.ts:55` | Metin | <!doctype html><html><head><meta charset="utf-8"><style>${STYLE}</style></head><body> <h1>${escapeHtml(lab.title)}</h1> <p>${escapeHtml(labMetaOf(lab))}</p>${place} ${pages} </body></html> |
| `utils/report-html.ts:34` | Metin | Alınan ${counts.taken} · Kaçırılan ${counts.missed} · Atlanan ${counts.skipped} |
| `utils/report-html.ts:39` | Metin | ${name} <span class="not">(silindi: ${escapeHtml(formatDayMonth(new Date(medication.deletedAt)))})</span> |
| `utils/report-html.ts:43` | Metin | <tr> <td>${medicationName(medication)}</td> <td>${escapeHtml(medication.dose)}</td> <td>${escapeHtml(medication.times.join(', '))}</td> <td>${escapeHtml(MEAL_TIMING_LABELS[medication.mealTiming])}</td> <td class="sayi">${percent(medication.counts.adherence)}</td> <td>${escapeHtml(countsLine(medication.counts))}<br>Erken ${medication.counts.early} · Geç ${medication.counts.late}</td> </tr> |
| `utils/report-html.ts:54` | Metin | <h2>${title}</h2>\n<p class="bos">Yok</p> |
| `utils/report-html.ts:59` | Metin | <td>${entry.takenAt ? clockOf(entry.takenAt) : ''}</td><td>${escapeHtml(entry.timingLabel ?? '')}</td> |
| `utils/report-html.ts:64` | Metin | <h2>${title}</h2> <table><thead><tr><th>Tarih</th><th>Saat</th><th>İlaç</th>${head}</tr></thead> <tbody> ${rows} </tbody></table> |
| `utils/report-html.ts:88` | Metin | ${dayText(report.period.from)} – ${dayText(report.period.to)} |
| `utils/report-html.ts:89` | Metin | <!doctype html> <html lang="tr"><head><meta charset="utf-8"><title>İlaç kullanım raporu</title> <style>${STYLE}</style></head> <body> <h1>İlaç kullanım raporu</h1> <p><strong>${escapeHtml(report.patientName)}</strong></p> <p>Dönem: ${escapeHtml(period)}</p> <p>Oluşturulma: ${escapeHtml(`${formatDayMonthYear(created)} ${clockOf(report.createdAt)}`)}</p> <h2>Toplam</h2> <p class="ozet">Uyum ${percent(report.total.adherence)}: ${escapeHtml(countsLine(report.total))}</p> <p>Erken ${report.total.early} · Geç ${report.total.late}</p> <p class="not">Uyum = alınan / (alınan + kaçırılan + atlanan). Erken ve geç, saatinden 30 dakikadan fazla önce veya sonra alındı olarak işaretlenen dozlardır.</p> <h2>İlaçlar</h2> <table><thead><tr><th>İlaç</th><th>Doz</th><th>Saatler</th><th>Aç/tok</th><th>Uyum</th><th>Sayılar</th></tr></thead> <tbody> ${report.medications.map(medicationRow).join('\n')} </tbody></table> ${doseList('Kaçırılan dozlar', report.missed, false)} ${doseList('Atlanan dozlar', report.skipped, false)} ${doseList('Erken alınan dozlar', report.early, true)} ${doseList('Geç alınan dozlar', report.late, true)} <footer>Bu rapor hastanın uygulamada işaretlediği kayıtlara dayanır.</footer> </body></html> |
| `utils/report-html.ts:96` | Metin | ${formatDayMonthYear(created)} ${clockOf(report.createdAt)} |
| `utils/report-html.ts:109` | Metin | Kaçırılan dozlar |
| `utils/report-html.ts:110` | Metin | Atlanan dozlar |
| `utils/report-html.ts:111` | Metin | Erken alınan dozlar |
| `utils/report-html.ts:112` | Metin | Geç alınan dozlar |
| `utils/report-period.ts:20` | Metin | Tarihler okunamadı. |
| `utils/report-period.ts:21` | Metin | Bitiş tarihi bugünden sonra olamaz. |
| `utils/report-period.ts:22` | Metin | Başlangıç tarihi bitişten sonra olamaz. |
| `utils/report-period.ts:23` | Metin | Rapor en fazla 1 yıllık olabilir. |
| `utils/schedule.ts:52` | Metin | Her gün |
| `utils/schedule.ts:60` | Metin | Sürekli kullanım |
| `utils/schedule.ts:60` | Metin | ${duration.count} gün |
| `utils/time.ts:12` | Metin | ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} |
| `utils/time.ts:27` | Metin | Sabah |
| `utils/time.ts:28` | Metin | Öğle |
| `utils/time.ts:29` | Metin | Akşam ve gece |
| `utils/time.ts:51` | Metin | Günaydın |
| `utils/time.ts:52` | Metin | İyi günler |
| `utils/time.ts:52` | Metin | İyi akşamlar |
| `utils/time.ts:58` | Metin | ${greetingOf(now)} ${formatted} |
| `utils/time.ts:64` | Metin | ${total} dakika |
| `utils/time.ts:67` | Metin | ${hours} saat |
| `utils/time.ts:67` | Metin | ${hours} saat ${rest} dakika |
| `utils/turkish.ts:26` | Metin | ${trimmed}'${endsWithVowel ? 'n' : ''}${vowel}n |
| `validation/auth-input.ts:19` | Metin | E-posta adresinizi yazın. |
| `validation/auth-input.ts:22` | Metin | E-posta adresi doğru görünmüyor. Örnek: ornek@mail.com |
| `validation/auth-input.ts:29` | Metin | Adınızı yazın. |
| `validation/auth-input.ts:30` | Metin | Ad en fazla ${MAX_NAME_LENGTH} karakter olabilir. |
| `validation/auth-input.ts:50` | Metin | Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı. |
| `validation/auth-input.ts:52` | Metin | Kullanım biçimini seçin. |
| `validation/auth-input.ts:53` | Metin | Devam etmek için aydınlatma metnini onaylayın. |
| `validation/auth-input.ts:63` | Metin | Şifrenizi yazın. |
| `validation/care-input.ts:21` | Metin | Kod 6 rakamdan oluşur. |
| `validation/care-input.ts:22` | Metin | Yakınlığınızı seçin veya yazın. |
| `validation/care-input.ts:24` | Metin | Yakınlık en çok ${MAX_RELATION_LABEL_LENGTH} harf olabilir. |
| `validation/date-input.ts:4` | Metin | Tarihi gün, ay ve yıl olarak yazın. Örneğin: 07.12.2026 |
| `validation/date-input.ts:14` | Metin | Bu tarih takvimde yok. Gün ve ayı kontrol edin. |
| `validation/date-input.ts:15` | Metin | Yıl 1900 ya da sonrası olmalı. |
| `validation/lab-records.ts:56` | Metin | Tahlil |
| `validation/lab-result-input.ts:12` | Metin | Lütfen tahlilin tarihini seçin. |
| `validation/lab-result-input.ts:14` | Metin | Tahlil tarihi bugünden sonra olamaz. |
| `validation/lab-result-input.ts:18` | Metin | Lütfen en az bir tür seçin. |
| `validation/lab-result-input.ts:21` | Metin | Lütfen tahlilin türünü seçin. |
| `validation/lab-result-input.ts:32` | Metin | ${label} en fazla ${limit} karakter olabilir. |
| `validation/lab-result-input.ts:39` | Metin | Başlık |
| `validation/lab-result-input.ts:40` | Metin | Lütfen bir başlık yazın. |
| `validation/lab-result-input.ts:43` | Metin | Yer |
| `validation/lab-result-input.ts:44` | Metin | Not |
| `validation/lab-result-input.ts:51` | Metin | Lütfen en az bir sayfa ekleyin. |
| `validation/lab-result-input.ts:53` | Metin | Bir tahlile en fazla ${MAX_LAB_FILES} sayfa eklenebilir. |
| `validation/medication-input.ts:34` | Metin | Lütfen en az bir saat ekleyin. |
| `validation/medication-input.ts:36` | Metin | Saatlerden biri geçersiz. Lütfen kaldırıp yeniden ekleyin. |
| `validation/medication-input.ts:45` | Metin | Lütfen en az bir gün seçin. |
| `validation/medication-input.ts:53` | Metin | Lütfen ${DURATION_DAYS.min} ile ${DURATION_DAYS.max} arasında bir gün sayısı seçin. |
| `validation/medication-input.ts:60` | Metin | Lütfen 0 ile ${MAX_STOCK} arasında bir adet girin. |
| `validation/medication-input.ts:71` | Metin | Lütfen ilacın adını yazın. |
| `validation/medication-input.ts:72` | Metin | Lütfen ilacın şeklini seçin. |
| `validation/medication-input.ts:77` | Metin | Lütfen birini seçin. |
| `validation/medication-input.ts:145` | Metin | Lütfen ilacın adını yazın. |
| `validation/medication-input.ts:146` | Metin | Lütfen dozu yazın. |
| `validation/medication-input.ts:153` | Metin | Lütfen geçerli bir miktar seçin. |
| `validation/medication-input.ts:155` | Metin | İlaç formu geçersiz. |
| `validation/medication-input.ts:162` | Metin | Lütfen birini seçin. |
| `validation/schemas.ts:55` | Metin | ${issue.path.join('.') \|\| '(kayıt)'}: ${issue.message} |
| `validation/wizard-steps.ts:7` | Metin | Fotoğraf |
| `validation/wizard-steps.ts:8` | Metin | İlaç adı |
| `validation/wizard-steps.ts:9` | Metin | İlaç şekli |
| `validation/wizard-steps.ts:10` | Metin | Dozaj |
| `validation/wizard-steps.ts:11` | Metin | Sıklık ve süre |
| `validation/wizard-steps.ts:12` | Metin | Saatler |
| `validation/wizard-steps.ts:13` | Metin | Aç / tok |
| `validation/wizard-steps.ts:14` | Metin | Stok |
| `validation/wizard-steps.ts:15` | Metin | Özet |
| `supabase/functions/aile-bildirimi/index.ts:17` | Metin | id, patient_id, dose_id, medication_id, medication_name, kind, scheduled_at, taken_at |
| `supabase/functions/aile-bildirimi/index.ts:20` | Metin | İlaç Takip <onboarding@resend.dev> |
| `supabase/functions/aile-bildirimi/resend.ts:31` | Metin | Bearer ${this.apiKey} |
| `supabase/functions/hesabi-sil/index.ts:49` | Metin | Authorization |
