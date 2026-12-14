// Настройки приложения.
// Чтобы подключить общую базу, вставьте сюда данные из Supabase:
// Project Settings → API Keys → Project URL и Publishable key (или legacy anon key).
// anon-ключ публичный по замыслу Supabase: данные защищены правилами RLS (см. supabase/schema.sql).
// Пока поля пустые — приложение работает в демо-режиме (localStorage).

export const CONFIG = {
  SUPABASE_URL: 'https://iyakudmcfjijyuqzaboe.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_eYPRIQUUMB3gsTBEZ9A4Iw_36ueEBWL', // publishable-ключ: безопасен в браузере при включённом RLS

  SALON: {
    name: 'GOSHA',
    phone: '+996555000000',      // замените на настоящий номер салона
    whatsapp: '996555000000',    // номер для WhatsApp без «+»
    instagram: 'gosha.beauty',
    map2gis: 'https://2gis.kg/bishkek/search/%D0%A7%D1%83%D0%B9%20100',
  },
  VERSION: '1.0.0',
};

export const isDbConfigured = () => Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
