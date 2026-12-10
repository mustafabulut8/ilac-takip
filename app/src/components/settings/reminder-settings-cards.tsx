import { useState } from 'react';
import { Alert, Modal, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useReminderSettings } from '@/hooks/useReminderSettings';
import type { ReminderAlert, ReminderSettings, SpeechLanguage } from '@/models';

import { AppText } from '../app-text';
import { Card } from '../card';
import { Icon } from '../icon';
import { OptionCard } from '../option-card';
import { SecondaryButton } from '../secondary-button';
import { ToggleRow } from '../toggle-row';

const OFF_TITLE = 'Hatırlatmalar kapatılsın mı?';
const OFF_MESSAGE = 'İlaç vaktinde uyarı almazsınız. Kaçırılan dozlar yine ailenize bildirilir.';

/** Dört seçenek; "Dinle" yalnızca sesi olanlarda (ADR-045). */
const ALERTS: {
  value: ReminderAlert;
  label: string;
  detail: string;
  listen?: { label: string; alert: 'voice' | 'sound' };
}[] = [
  {
    value: 'voice',
    label: 'Sesli uyarı',
    detail: 'Telefon “İlaç vakti” der',
    listen: { label: 'Sesli uyarıyı dinle', alert: 'voice' },
  },
  {
    value: 'sound',
    label: 'Normal bildirim sesi',
    detail: 'Telefonun kendi bildirim sesi',
    listen: { label: 'Normal bildirim sesini dinle', alert: 'sound' },
  },
  { value: 'silent', label: 'Sessiz', detail: 'Yalnızca mesaj görünür' },
  { value: 'off', label: 'Hatırlatma istemiyorum', detail: 'İlaç vaktinde bildirim gelmez' },
];

/** Standart mod: telefonun onay penceresi. */
function confirmOffNatively(onConfirm: () => void) {
  Alert.alert(OFF_TITLE, OFF_MESSAGE, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Kapat', style: 'destructive', onPress: onConfirm },
  ]);
}

/**
 * Hastanın bildirim ayarları (ADR-045). Kartlar tek ayar durumunu paylaşır; her kart kancayı
 * ayrı çağırsaydı birinin eski kopyası öbürünün değişikliğini geri yazardı.
 */
export function ReminderSettingsCards() {
  const reminders = useReminderSettings();
  const { profile } = useAuth();
  const simple = profile?.role === 'sade';
  const [confirmingOff, setConfirmingOff] = useState(false);
  const { settings } = reminders;

  const choose = (alert: ReminderAlert) => {
    if (alert !== 'off' || settings?.alert === 'off') {
      setConfirmingOff(false);
      void reminders.setAlert(alert);
      return;
    }
    // Sade: onay ekranın içinde, büyük ve kırmızı; Standart: telefonun onay penceresi.
    if (simple) setConfirmingOff(true);
    else confirmOffNatively(() => void reminders.setAlert('off'));
  };

  return (
    <>
      <Card style={styles.section}>
        <AppText size="subtitle" weight="bold" accessibilityRole="header">
          İlaç vaktinde nasıl uyarılmak istersiniz?
        </AppText>
        <View accessibilityRole="radiogroup" style={styles.options}>
          {ALERTS.map((option) => (
            <AlertOption
              key={option.value}
              option={option}
              settings={settings}
              onChoose={choose}
              onListen={(alert) => void reminders.preview(alert)}
              onLanguage={(language) => void reminders.setLanguage(language)}
            />
          ))}
        </View>
        <OffConfirmation
          visible={confirmingOff}
          onCancel={() => setConfirmingOff(false)}
          onConfirm={() => {
            setConfirmingOff(false);
            void reminders.setAlert('off');
          }}
        />
        {reminders.error && (
          <AppText color={Colors.danger} accessibilityLiveRegion="polite">
            {reminders.error}
          </AppText>
        )}
      </Card>
      <ReminderToggles
        settings={settings}
        onSpeak={(value) => void reminders.setSpeakWhenOpen(value)}
        onSecond={(value) => void reminders.setSecondReminder(value)}
      />
    </>
  );
}

/** Açıkken okuma ve ikinci hatırlatma; açıklamalar tek kısa cümle. */
function ReminderToggles({
  settings,
  onSpeak,
  onSecond,
}: {
  settings: ReminderSettings | null;
  onSpeak: (value: boolean) => void;
  onSecond: (value: boolean) => void;
}) {
  return (
    <Card style={styles.section}>
      <ToggleRow
        label="Uygulama açıkken sesli okuma"
        description="Uygulama açıkken ilacın adı ve dozu okunur."
        value={settings?.speakWhenOpen ?? false}
        onChange={onSpeak}
      />
      <ToggleRow
        label="30 dk sonra ikinci hatırlatma"
        description="İlacı onaylamazsanız 30 dakika sonra bir kez daha hatırlatırız."
        value={settings?.secondReminder ?? true}
        onChange={onSecond}
      />
    </Card>
  );
}

type AlertChoice = (typeof ALERTS)[number];

/** Bir uyarı seçeneği: kart, varsa "Dinle", sesli uyarı seçiliyse altında dil. */
function AlertOption({
  option,
  settings,
  onChoose,
  onListen,
  onLanguage,
}: {
  option: AlertChoice;
  settings: ReminderSettings | null;
  onChoose: (alert: ReminderAlert) => void;
  onListen: (alert: 'voice' | 'sound') => void;
  onLanguage: (language: SpeechLanguage) => void;
}) {
  const { listen } = option;
  return (
    <View style={styles.option}>
      <OptionCard
        label={option.label}
        detail={option.detail}
        selected={settings?.alert === option.value}
        onPress={() => onChoose(option.value)}
      />
      {listen && (
        <SecondaryButton
          label="Dinle"
          icon="speaker"
          compact
          accessibilityLabel={listen.label}
          onPress={() => onListen(listen.alert)}
        />
      )}
      {option.value === 'voice' && settings?.alert === 'voice' && (
        <LanguageChoice language={settings.language} onChange={onLanguage} />
      )}
    </View>
  );
}

/** Sesli uyarının dili; yalnızca sesli uyarı seçiliyken, onun altında. */
function LanguageChoice({
  language,
  onChange,
}: {
  language: SpeechLanguage;
  onChange: (language: SpeechLanguage) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" style={styles.languages}>
      <OptionCard
        label="Türkçe"
        detail="“İlaç vakti” der"
        selected={language === 'tr'}
        onPress={() => onChange('tr')}
        style={styles.language}
      />
      <OptionCard
        label="English"
        detail="“Medicine time” der"
        selected={language === 'en'}
        onPress={() => onChange('en')}
        style={styles.language}
      />
    </View>
  );
}

/**
 * Sade modda belirgin onay: ekranın ortasında açılan pencere (kaydırılan listenin içinde
 * kalıp görünmez olmasın), kırmızı çerçeve, büyük yazı, iki büyük düğme.
 */
function OffConfirmation({
  visible,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      testID="hatirlatma-kapatma-onayi"
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.confirm} accessibilityViewIsModal>
          <View style={styles.confirmTitle}>
            <Icon name="warning" size={32} color={Colors.danger} />
            <AppText
              size="title"
              weight="bold"
              accessibilityRole="alert"
              accessibilityLiveRegion="assertive"
              style={styles.flex}>
              {OFF_TITLE}
            </AppText>
          </View>
          <AppText size="subtitle">{OFF_MESSAGE}</AppText>
          <SecondaryButton
            label="Evet, hatırlatmaları kapat"
            variant="danger"
            icon="bell"
            onPress={onConfirm}
          />
          <SecondaryButton label="Vazgeç" variant="outline" onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.three },
  options: { gap: Spacing.three },
  option: { gap: Spacing.two },
  languages: { gap: Spacing.two, paddingLeft: Spacing.four },
  language: {},
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.four,
    backgroundColor: Colors.overlay,
  },
  confirm: {
    gap: Spacing.three,
    padding: Spacing.four,
    borderWidth: 3,
    borderColor: Colors.danger,
    borderRadius: Radius.card,
    backgroundColor: Colors.dangerSoft,
  },
  confirmTitle: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
