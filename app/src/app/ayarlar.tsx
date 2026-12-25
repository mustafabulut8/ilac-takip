import Constants from 'expo-constants';
import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { ProfileCard } from '@/components/profile-card';
import { ROLE_OPTIONS } from '@/components/role-option';
import { SavedNotice } from '@/components/saved-notice';
import { ScreenHeader } from '@/components/screen-header';
import { SettingsRow } from '@/components/settings-row';
import { TestNotificationButton } from '@/components/test-notification-button';
import { aboutMessage, TEXT_SIZE_MESSAGE } from '@/constants/about';
import { WITHDRAW_MESSAGE, WITHDRAW_TITLE } from '@/constants/health-consent';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useConsent } from '@/hooks/useConsent';
import { useFormSubmit } from '@/hooks/useFormSubmit';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';
import { useSignOut } from '@/hooks/useSignOut';
import { formatDayMonth } from '@/utils/date';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

/** "Verildi · 27 Kasım 2026" */
function consentLabel(status: string | null, at: string | null) {
  if (status !== 'granted') return 'Verilmedi';
  if (!at) return 'Verildi';
  const date = new Date(at);
  return `Verildi · ${formatDayMonth(date)} ${date.getFullYear()}`;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <AppText size="small" weight="bold" color={Colors.textSecondary} accessibilityRole="header">
        {title}
      </AppText>
      <Card style={styles.card}>{children}</Card>
    </View>
  );
}

/** Kullanım biçimi; aile rolünde "Yakınımı bağla". */
function AccountGroup() {
  const { profile } = useAuth();
  return (
    <Group title="Hesap">
      <SettingsRow
        icon="mode"
        label="Kullanım biçimi"
        value={profile ? ROLE_OPTIONS[profile.role].label : undefined}
        onPress={() => router.push('/kullanim-bicimi')}
      />
      {profile?.role === 'aile' && (
        <SettingsRow
          icon="link"
          label="Yakınımı bağla"
          onPress={() => router.push('/kodla-baglan')}
        />
      )}
    </Group>
  );
}

/**
 * Sağlık verisi rızası ve aile bağlama. Rıza varsa satır geri alma onayını açar; geri
 * almada telefondaki ilaçlar ve hatırlatmalar kalır (ADR-021).
 */
function HealthDataGroup() {
  const consent = useConsent();
  const withdrawal = useFormSubmit();
  const [confirming, setConfirming] = useState(false);
  const granted = consent.status === 'granted';

  const onWithdraw = async () => {
    if (await withdrawal.submit(consent.withdraw)) setConfirming(false);
  };

  return (
    <Group title="Sağlık verisi ve aile">
      <SettingsRow
        icon="shield"
        label="Sağlık verisi rızası"
        value={consentLabel(consent.status, consent.at)}
        onPress={() => (granted ? setConfirming(true) : router.push('/saglik-verisi-rizasi'))}
      />
      <SettingsRow
        icon="family"
        label="Ailemi bağla"
        value={granted ? undefined : 'Bunun için rıza gerekir'}
        disabled={!granted}
        onPress={() => router.push('/ailemi-bagla')}
      />
      <ConfirmDialog
        visible={confirming}
        icon="shield"
        title={WITHDRAW_TITLE}
        message={WITHDRAW_MESSAGE}
        confirmLabel="Rızamı geri al"
        onConfirm={onWithdraw}
        onCancel={() => setConfirming(false)}
        busy={withdrawal.busy}
        error={withdrawal.error}
      />
    </Group>
  );
}

type InfoRowProps = Pick<ComponentProps<typeof SettingsRow>, 'icon' | 'label' | 'value'> & {
  message: string;
};

/** Basılınca kısa bilgi penceresi açan satır; pencerede yalnızca "Tamam" vardır. */
function InfoDialogRow({ icon, label, value, message }: InfoRowProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <SettingsRow icon={icon} label={label} value={value} onPress={() => setOpen(true)} />
      <ConfirmDialog
        visible={open}
        icon={icon}
        title={label}
        message={message}
        confirmLabel="Tamam"
        onConfirm={close}
        onCancel={close}
        showCancel={false}
      />
    </>
  );
}

/** Bildirimler (izin, ikinci hatırlatma veya e-posta tercihi) ve yazı boyutu. */
function AppGroup() {
  const permission = useNotificationPermission();
  return (
    <Group title="Uygulama">
      <SettingsRow
        icon="bell"
        label="Bildirimler"
        value={permission.missing ? 'Kapalı' : 'Açık'}
        onPress={() => router.push('/bildirim-ayarlari')}
      />
      <InfoDialogRow
        icon="textSize"
        label="Yazı boyutu"
        value="Telefon ayarına uyar"
        message={TEXT_SIZE_MESSAGE}
      />
    </Group>
  );
}

/**
 * Çıkış onayı (Stitch 20). Önce gönderilmeyi bekleyenler gönderilir; kalan varsa pencere
 * sayısını yazar ve düğme "Yine de çıkış yap" olur.
 */
function LogoutDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const logout = useSignOut();
  const cancel = () => {
    logout.reset();
    onClose();
  };
  return (
    <ConfirmDialog
      visible={visible}
      icon="logout"
      title="Çıkış yapmak istiyor musunuz?"
      message="İlaçlarınız ve hatırlatmalarınız bu telefonda kalır. Yeniden giriş yaptığınızda kaldığınız yerden devam edersiniz."
      notice={logout.notice}
      confirmLabel={logout.notice ? 'Yine de çıkış yap' : 'Evet, çıkış yap'}
      // Çıkıştan sonra kök düzen kendiliğinden rol seçimine yönlendirir.
      onConfirm={logout.confirm}
      onCancel={cancel}
      busy={logout.busy}
      error={logout.error}
    />
  );
}

/** Doktor için rapor (ilaçlarını kendisi tutan roller). */
function ReportGroup() {
  return (
    <Group title="Rapor">
      <SettingsRow
        icon="document"
        label="Doktor için rapor"
        onPress={() => router.push('/rapor')}
      />
    </Group>
  );
}

/** Kullanım biçimi kaydedilip dönülünce kısa onay. */
function UsageModeSaved() {
  const { profile } = useAuth();
  const { kaydedildi } = useLocalSearchParams<{ kaydedildi?: string }>();
  if (kaydedildi !== 'kullanim-bicimi' || !profile) return null;
  return <SavedNotice title={`Kullanım biçimi kaydedildi: ${ROLE_OPTIONS[profile.role].label}`} />;
}

/** Ayarlar - Hesap (Stitch 19) ve Çıkış onayı (Stitch 20). */
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { profile, session, homeRoute } = useAuth();
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const ownsMedications = profile?.role === 'sade' || profile?.role === 'standart';

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Ayarlar"
        onBack={() => (router.canGoBack() ? router.back() : router.replace(homeRoute))}
      />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <UsageModeSaved />
        <ProfileCard
          name={profile?.name}
          email={session?.user.email}
          onEdit={profile ? () => router.push('/profil') : undefined}
        />

        <AccountGroup />
        {ownsMedications && <HealthDataGroup />}
        {ownsMedications && <ReportGroup />}
        <AppGroup />
        <Group title="Gizlilik">
          <SettingsRow
            icon="document"
            label="Aydınlatma metni"
            onPress={() => router.push('/kvkk')}
          />
        </Group>
        <Group title="Hakkında">
          <InfoDialogRow
            icon="info"
            label="Uygulama hakkında"
            value={`Sürüm ${APP_VERSION}`}
            message={aboutMessage(APP_VERSION)}
          />
        </Group>
        <Card style={styles.card}>
          <SettingsRow icon="logout" label="Çıkış yap" onPress={() => setConfirmingLogout(true)} />
          <SettingsRow
            icon="trash"
            label="Hesabımı sil"
            danger
            onPress={() => router.push('/hesabi-sil')}
          />
        </Card>

        {__DEV__ && <TestNotificationButton />}
      </ScrollView>

      <LogoutDialog visible={confirmingLogout} onClose={() => setConfirmingLogout(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    gap: Spacing.screen,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.two,
  },
  group: {
    gap: Spacing.two,
  },
  card: {
    gap: 0,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
});
