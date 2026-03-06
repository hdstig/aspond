# Aspond

Webapp for å vise hytter på Aspond på kart, med offentleg lesetilgang og adminavgrensa innlegging.

## Funksjonar

- Offentleg framside med kart over øya og klikkbare hytter
- Detaljside per hytte med tekst, eigedomsinformasjon og bilete
- Admininnlogging med passord og signert sesjonscookie
- CRUD for hytter, koordinatar og publiseringsstatus
- Lokal opplasting av bilete til `public/uploads`
- SQLite + Prisma for enkel lokal drift, og PostgreSQL i Docker-oppsettet

## Kom i gang

1. Installer avhengigheiter:

   ```bash
   npm install
   ```

2. Kopier miljøvariablane dersom du vil endre standardane:

   ```bash
   cp .env.example .env
   ```

   Standardoppsettet for lokal utvikling brukar SQLite via
   `DATABASE_URL="file:./prisma/dev.db"`.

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

PostgreSQL-data og opplasta bilete ligg i Docker-voluma `postgres-data` og
`uploads`, og overlever container-ombygg. Ved første oppstart synkroniserer
appen Prisma-skjemaet mot databasen og opprettar adminbrukaren frå
`ADMIN_BOOTSTRAP_*`.

### Miljøvariablar i Docker

`docker-compose.yml` les `DATABASE_URL` og `AUTH_SECRET` frå ei `.env`-fil (sjå
`.env.example`). `.env.example` er sett opp for lokal SQLite-bruk, medan
verdiane nedanfor vert overstyrte av compose-fila slik at Docker brukar
PostgreSQL:

| Variabel | Standardverdi i Docker |
|---|---|
| `DATABASE_URL` | `postgresql://POSTGRES_USER:POSTGRES_PASSWORD@db:5432/POSTGRES_DB` |
| `PORT` | `3000` |
| `POSTGRES_DB` | `aspond` |
| `POSTGRES_USER` | `aspond` |

### Bygge imaget åleine

```bash
docker network create aspond-net
docker volume create aspond-postgres
docker volume create aspond-uploads

docker run -d --name aspond-db \
  --network aspond-net \
  -v aspond-postgres:/var/lib/postgresql/data \
  -e POSTGRES_DB=aspond \
  -e POSTGRES_USER=aspond \
  -e POSTGRES_PASSWORD=change-me \
  postgres:16-alpine

docker build -t aspond .
docker run -p 3000:3000 \
  --network aspond-net \
  -v aspond-uploads:/app/public/uploads \
  -e DATABASE_URL=postgresql://aspond:change-me@aspond-db:5432/aspond \
  -e AUTH_SECRET=hemmeleg \
  -e ADMIN_BOOTSTRAP_EMAIL=admin@aspond.local \
  -e ADMIN_BOOTSTRAP_PASSWORD=aspond123 \
  aspond
```

## Vidare arbeid

- Flytte bilete frå lokal disk til sky-lagring for produksjon
- Leggje til fleire adminbrukarar i eige skjema
- Lage søk, filtrering og kategorisering av hytter
