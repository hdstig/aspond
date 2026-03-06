# Aspond

Webapp for å vise hytter på Aspond på kart, med offentleg lesetilgang og adminavgrensa innlegging.

## Funksjonar

- Offentleg framside med kart over øya og klikkbare hytter
- Detaljside per hytte med tekst, eigedomsinformasjon og bilete
- Admininnlogging med passord og signert sesjonscookie
- CRUD for hytter, koordinatar og publiseringsstatus
- Lokal opplasting av bilete til `public/uploads`
- SQLite + Prisma for enkel lokal drift

## Kom i gang

1. Installer avhengigheiter:

   ```bash
   npm install
   ```

2. Kopier miljøvariablane dersom du vil endre standardane:

   ```bash
   cp .env.example .env
   ```

3. Opprett database og seed demo-innhald:

   ```bash
   npm run db:setup
   npm run db:seed
   ```

4. Start utviklingsserveren:

   ```bash
   npm run dev
   ```

5. Opne [http://localhost:3000](http://localhost:3000).

## Standard adminbrukar

Standardverdiane ligg i `.env`:

- E-post: `admin@aspond.local`
- Passord: `aspond123`

Byt desse før appen vert teken i bruk utover lokal utvikling.

## Teknisk oversikt

- `app/`: sider og server actions
- `components/`: kartkomponentar
- `lib/`: Prisma, auth, datatilgang og filopplasting
- `prisma/`: schema, migrasjonar og seed-script
- `public/demo/`: enkle demoillustrasjonar for seed-data

## Vidare arbeid

- Flytte bilete frå lokal disk til sky-lagring for produksjon
- Leggje til fleire adminbrukarar i eige skjema
- Lage søk, filtrering og kategorisering av hytter
