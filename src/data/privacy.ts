/**
 * Dati usati nella privacy policy (src/i18n/privacy.ts).
 * I periodi di conservazione devono coincidere con quelli del Worker
 * (Worker Cloudflare "richieste", funzione pulizia: MESI_RICHIESTE): se ne cambi uno, cambia anche l'altro.
 */
export const PRIVACY = {
    /** Chi decide come e perché si usano i dati (il "titolare del trattamento"). */
    controller: 'Luca Di Belardino',
    email: 'gestionehtv@gmail.com',
    /** Richieste dal modulo: cancellate in automatico N mesi dopo la data di partenza. */
    requestMonths: 3,
    /** Email di notifica e corrispondenza con gli ospiti (Gmail): da cancellare a mano entro N mesi. */
    emailMonths: 12,
    /** Ultimo aggiornamento della policy (AAAA-MM-GG). */
    updated: '2026-11-30',
};
