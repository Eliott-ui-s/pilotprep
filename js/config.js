// Comptes et synchronisation des stats (Supabase). Voir README « Comptes » et supabase.sql.
// Laisser vide : l'app marche sans compte, tout reste sur l'appareil.
// La clé « publishable » est faite pour être publique (elle est dans le code de toutes les
// apps Supabase) : ce qui protège les stats, ce sont les règles de la base, où chaque
// compte ne peut lire et écrire que sa propre ligne.
export const SUPABASE_URL = 'https://iclovxaydmbmpmrteaim.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_4WDrY6bH1YjRkKAmp3LQeg_fzKbyBow';
