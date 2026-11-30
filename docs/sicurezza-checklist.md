# Controllo di sicurezza di fine sessione

Da ripetere alla fine di ogni sessione di lavoro (thread "Controllo di sicurezza di fine sessione").
Claude controlla e corregge il **codice** via PR; le risorse **Cloudflare** le modifica Luca, con la guida di Claude.
Esito di ogni giro: in fondo a questo file (registro), una riga per giro.

## 1. Chiavi e segreti esposti

- [ ] Storia git di tutti i branch: nessun token o chiave
  `git log --all -p | grep -nEi 're_[A-Za-z0-9_]{20,}|sk_(live|test)_|eyJ[a-zA-Z0-9_-]{30,}\.|ghp_|AKIA[0-9A-Z]{16}|secret\s*[:=]\s*["'\''][^"'\'' ]{12,}'`
  (la Site key Turnstile `0x4AAAAAAGRhX…` è pubblica per natura, non conta).
- [ ] Nessun `.env`, `*.pem`, credenziale tra i file tracciati (`git ls-files`).
- [ ] Bundle buildato (`npm run build`, poi grep su `dist/`): nessun segreto, solo URL attesi
  (Worker, Turnstile, Esri, wa.me, Airbnb).
- [ ] `worker/richieste.js` legge i segreti solo da `env.*` (SESSION_SECRET, TURNSTILE_SECRET,
  RESEND_API_KEY, AIRBNB_ICAL_URL): mai scritti nel file.
- [ ] Cartella condivisa del progetto (`/mnt/project-files/`, esclusa node_modules): grep come sopra,
  più `ical?s=` e `airbnb.*/calendar/ical` (il link iCal di Airbnb è un segreto).
  Gli screenshot della dashboard non si possono cercare col grep: non condividere schermate con secret visibili.
- [ ] Worker online uguale a `worker/richieste.js` (lettura con il connettore Cloudflare, sola lettura).

## 2. Dati personali e privacy policy

- [ ] Cosa esce verso Resend = quanto scritto nella policy (oggi: email, nome di battesimo,
  date, notti, ospiti, prezzo indicativo; mai il messaggio). Tutte e 4 le lingue.
- [ ] Conservazione: `MESI_RICHIESTE` nel Worker = `requestMonths` in `src/data/privacy.ts`;
  `limiti_ip` pulita dopo 24 h nel Cron; arrivo massimo `MAX_GIORNI_AVANTI` (nessuna richiesta eterna).
- [ ] Nessun dato personale nei `console.log` del Worker oltre a messaggi d'errore tecnici.
- [ ] Nuovi servizi esterni (font, mappe, analytics, embed) → aggiungerli alla policy.
- [ ] Data `updated` della policy aggiornata se il testo cambia.

## 3. Falle nel codice

- [ ] SQL: solo `prepare(...).bind(...)`, nessun valore incollato nel testo SQL
  (`grep -n 'prepare(`' + controllo dei template literal).
- [ ] Mail HTML: ogni testo variabile passa da `esc()`; nel nome solo lettere; nessun testo libero dell'ospite.
- [ ] Oggetto/replyTo delle mail senza a capo (`unaRiga`).
- [ ] Gestione: tutte le `/api/` dietro `sessioneValida`; controllo `Origin` sui metodi non GET;
  cookie `__Host-`, HttpOnly, Secure, SameSite=Strict; codici solo come HMAC; tentativi atomici.
- [ ] Pagina gestione: testi solo con `textContent`/`el()`, mai `innerHTML`.
- [ ] CORS: solo il sito e localhost:5173.
- [ ] Validazione modulo: lunghezze, date vere (`dataVera`), notti 1–90, ospiti ≤ max, privacy, honeypot,
  Turnstile con hostname controllato.
- [ ] `npm audit --omit=dev`: 0 avvisi (quelli solo di sviluppo non finiscono nel sito).

## 4. Overload e DoS

- [ ] Richieste false (senza Turnstile) non toccano il database.
- [ ] Corpo massimo `MAX_CORPO` (16 KB) su modulo e gestione.
- [ ] `/calendario` in cache in memoria (`MS_CACHE_CALENDARIO`) + `Cache-Control` 5 min.
- [ ] Limiti: 2/persona e 5/IP in 24 h; conferme max 2/indirizzo e 20/giorno (Resend free = 100/giorno);
  codici login 1/minuto e 10/giorno.
- [ ] Cloudflare (lo controlla Luca): uso Workers del giorno lontano da 100.000 richieste;
  regola di rate limiting attiva (vedi rapporto); niente picchi strani in Analytics.

## 5. Account e dominio (Luca)

- [ ] 2FA su GitHub, Cloudflare, Gmail, Resend, Register.it; blocco trasferimento dominio su Register.it.
- [ ] DMARC pubblicato; DNSSEC.
- [ ] Nessun secret inutile su GitHub (es. CALENDAR_KEY, VITE_SUPABASE_*).
- [ ] Dependabot alerts e secret scanning attivi sul repo (è pubblico).

## Registro

| Data | Esito | PR |
|---|---|---|
| 2026-11-30 | Nessun segreto esposto. Corretti: date impossibili/lontane, corpo enorme, letture DB prima di Turnstile, cache /calendario, HSTS, policy (FR senza paragrafo Resend, contenuto conferma), react-router. Aperti lato Cloudflare: rate limiting (serve dominio api.), Dependabot, DMARC/DNSSEC, 2FA Register.it. | questa |
