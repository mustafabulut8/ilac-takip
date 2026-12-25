import { router } from 'expo-router';
import { useEffect } from 'react';

import { Banner } from './banner';

const NOTICE_DURATION_MS = 5 * 1000;

/**
 * Bir ayar kaydedilip bu ekrana dönülünce görünen kısa onay ("Kullanım biçimi kaydedildi").
 * 5 saniye sonra `kaydedildi` parametresini silerek kaybolur.
 */
export function SavedNotice({ title }: { title: string }) {
  useEffect(() => {
    const timer = setTimeout(() => router.setParams({ kaydedildi: undefined }), NOTICE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [title]);

  return <Banner tone="success" icon="check" title={title} />;
}
