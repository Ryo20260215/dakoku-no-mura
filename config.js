// 打刻の村 — 設定ファイル（公開してよい値だけを書く）
//
// MODÈLE VIERGE — à remplir à l'installation avec les valeurs du projet
// Supabase de Ryo. Aucune clé d'un autre projet ne doit être recopiée ici.
//
// Fonctionnement : l'état du jeu publié par le MJ est lu depuis la base
// (tables game_state, residents, missions, shop_offers, aparte_scripts)
// et les écritures du joueur partent dans player_inputs / player_state.
// REPLI AUTOMATIQUE : si Supabase est injoignable, l'appli retombe sur
// state.json (état MJ) + localStorage (état joueur) et ne casse jamais.
// La clé ci-dessous est la clé « anon » publique du projet (conçue pour
// être embarquée côté client, accès encadré par les policies RLS).
window.APP_CONFIG = {
  STATE_SOURCE: "supabase", // "supabase" (boucle MJ) — repli auto sur "json" si la base est injoignable
  STATE_URL: "state.json",
  SUPABASE_URL: "https://eijhkmtamggpspnqhdqk.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_FvBFhd5v7MsA5s4L4fqG1Q_Xw_2Bu06",
  APP_URL: "https://ryo20260215.github.io/dakoku-no-mura/",
  // Clé publique VAPID du rappel du soir (notifications push) —
  // la clé privée ne quitte jamais le serveur d'envoi.
  VAPID_PUBLIC_KEY: ""
};
