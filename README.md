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

## Docker

### Køyre med Docker Compose (tilrådd for produksjon)

```bash
# Bygg og start
docker compose up --build -d

# Vis loggar
docker compose logs -f

# Stopp
docker compose down
```

Appen køyrer på [http://localhost:3000](http://localhost:3000).

Databasefila og opplasta bilete ligg i Docker-voluma `db-data` og `uploads`, og
overlever container-ombygg.

### Miljøvariablar i Docker

`docker-compose.yml` les `DATABASE_URL` og `AUTH_SECRET` frå ei `.env`-fil (sjå
`.env.example`). Verdiane nedanfor vert overstyrt av compose-fila:

| Variabel | Standardverdi i Docker |
|---|---|
| `DATABASE_URL` | `file:/data/aspond.db` (persistent volum) |
| `PORT` | `3000` |

### Bygge imaget åleine

```bash
docker build -t aspond .
docker run -p 3000:3000 \
  -v aspond-db:/data \
  -v aspond-uploads:/app/public/uploads \
  -e DATABASE_URL=file:/data/aspond.db \
  -e AUTH_SECRET=hemmeleg \
  aspond
```

## Vidare arbeid

- Flytte bilete frå lokal disk til sky-lagring for produksjon
- Leggje til fleire adminbrukarar i eige skjema
- Lage søk, filtrering og kategorisering av hytter
