/**
 * @jest-environment node
 */
import { ESLint } from 'eslint';

// Projede Node tipleri yok; testin kullandığı fonksiyonların tipi burada.
declare const __dirname: string;
const path = jest.requireActual<{
  join(...parts: string[]): string;
  resolve(...parts: string[]): string;
}>('path');

/**
 * Tarih yalnızca ortak `DateField` ile yazılır (rakam, otomatik nokta, "Bugün"). Eski gün/ay
 * düğmeli adımlayıcı ve takvim seçicileri ESLint kuralıyla yasaktır; bu test kuralın
 * gerçekten çalıştığını kilitler.
 */
const appRoot = path.resolve(__dirname, '../..');
// Yapılandırma dosyası require ile alınır: ESLint kendisi dinamik import kullanır, Jest'te çalışmaz.
const eslint = new ESLint({
  cwd: appRoot,
  overrideConfigFile: true,
  overrideConfig: jest.requireActual(path.join(appRoot, 'eslint.config.js')),
});

async function restrictedMessages(code: string) {
  const [result] = await eslint.lintText(code, {
    filePath: path.join(appRoot, 'src/components/labs/ornek.tsx'),
  });
  return (result?.messages ?? []).filter((message) =>
    ['no-restricted-imports', 'no-restricted-syntax'].includes(message.ruleId ?? ''),
  );
}

jest.setTimeout(60_000);

describe('Ortak tarih alanı kuralı', () => {
  it.each([
    ["import { DateStepper } from '../report/date-stepper';\nexport const x = DateStepper;\n"],
    ["import { LabDateField } from './lab-date-field';\nexport const x = LabDateField;\n"],
    [
      "import DateTimePicker from '@react-native-community/datetimepicker';\nexport const x = DateTimePicker;\n",
    ],
    ["import DatePicker from 'react-native-date-picker';\nexport const x = DatePicker;\n"],
  ])('eski tarih bileşenini içe aktarmak yasak: %s', async (code) => {
    const messages = await restrictedMessages(code);
    expect(messages.map((message) => message.ruleId)).toContain('no-restricted-imports');
    expect(messages[0]?.message).toContain('DateField');
  });

  it.each([
    ['export function DateStepper() {\n  return null;\n}\n'],
    ['export const LabDateField = () => null;\n'],
  ])('eski tarih bileşenini yeniden yazmak yasak: %s', async (code) => {
    const messages = await restrictedMessages(code);
    expect(messages.map((message) => message.ruleId)).toContain('no-restricted-syntax');
  });

  it('ortak DateField serbesttir', async () => {
    const code = "import { DateField } from '../form/date-field';\n\nexport const x = DateField;\n";
    expect(await restrictedMessages(code)).toEqual([]);
  });
});
