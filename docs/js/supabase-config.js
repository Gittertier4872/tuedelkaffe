/* Tüdelkaffe – Verbindung zur Datenbank (Supabase)
   Beide Werte sind öffentlich und dürfen in die Website: Was jemand damit
   lesen oder ändern darf, regeln die Rechte (Row Level Security) in der Datenbank.
   Hier NIE den Secret Key (sb_secret_…, früher service_role) eintragen.
   Woher: Supabase > Project Settings > API Keys (Publishable key)
          und Project Settings > Data API (Project URL). */
window.TUEDEL_SUPABASE = {
  url: 'https://iocsurvjphzbouwfodtf.supabase.co',
  publishableKey: 'sb_publishable_VuW8NUsvWXaKdq8Lt5NMOw_c-G4YKbg'
};
