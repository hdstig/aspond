import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { mkdirSync } from "node:fs";
import path from "node:path";

const databaseUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";

function inferDatabaseProvider(url) {
  if (url.startsWith("file:") || url === ":memory:") {
    return "sqlite";
  }

  if (url.startsWith("postgresql:") || url.startsWith("postgres:")) {
    return "postgresql";
  }

  throw new Error(`Unsupported DATABASE_URL: ${url}`);
}

function resolveSqlitePath(url) {
  const filePath = url.replace(/^file:/, "");

  if (filePath === ":memory:") {
    return filePath;
  }

  return path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
}

function createPrismaClient(url, provider) {
  if (provider === "sqlite") {
    const resolvedPath = resolveSqlitePath(url);

    if (resolvedPath !== ":memory:") {
      mkdirSync(path.dirname(resolvedPath), {
        recursive: true,
      });
    }

    return new PrismaClient({
      adapter: new PrismaBetterSqlite3({
        url,
      }),
    });
  }

  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: url,
    }),
  });
}

const prisma = createPrismaClient(databaseUrl, inferDatabaseProvider(databaseUrl));

const adminName = process.env.ADMIN_BOOTSTRAP_NAME || "Aspond Admin";
const adminEmail = (process.env.ADMIN_BOOTSTRAP_EMAIL || "admin@aspond.local").toLowerCase();
const adminPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD || "aspond123";

async function main() {
  const passwordHash = await hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: {
      email: adminEmail,
    },
    update: {
      name: adminName,
      passwordHash,
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
    },
  });

  const cabins = [
    {
      slug: "vika-hytta",
      name: "Vika-hytta",
      shortDescription: "Lys familiehytte med kveldssol og kort veg ned til sjøen.",
      description:
        "Vika-hytta ligg skjerma i sørvest og passar godt for både helgeturar og lengre opphald. Hytta har open stove, kjøkkenløysing og fleire gode uteplassar rundt huset.",
      propertyInfo:
        "Eigedomen har naturtomt med svaberg, lett adkomst frå brygga og plass til utemøblar på nedsida. Området rundt huset er ope og solrikt gjennom ettermiddagen.",
      address: "Vika",
      latitude: 59.72764,
      longitude: 10.57192,
      yearBuilt: 1998,
      sleeps: 6,
      areaSqm: 84,
      isPublished: true,
      images: {
        create: [
          {
            src: "/demo/aspond-vika.svg",
            altText: "Illustrasjon av Vika-hytta",
            caption: "Sett frå den sørvestlege sida av eigedomen.",
            sortOrder: 0,
          },
        ],
      },
    },
    {
      slug: "neset-stua",
      name: "Neset-stua",
      shortDescription: "Kompakt hytte tett på stien rundt øya og med utsyn mot sundet.",
      description:
        "Neset-stua er ei mindre hytte som eignar seg godt for rolege opphald. Innandørs finn du stove, hems og eit lite kjøkken, medan uteområdet er skjerma mot vind frå nord.",
      propertyInfo:
        "Tomta er lett kupert med naturstein, lyng og utsyn mot vatnet. Eigedomen ligg nært stinettet og har fin plass til utandørs opphald på den låge terrassen.",
      address: "Neset",
      latitude: 59.72948,
      longitude: 10.57601,
      yearBuilt: 1987,
      sleeps: 4,
      areaSqm: 51,
      isPublished: true,
      images: {
        create: [
          {
            src: "/demo/aspond-neset.svg",
            altText: "Illustrasjon av Neset-stua",
            caption: "Hytta ligg høgt og ope med utsyn mot sundet.",
            sortOrder: 0,
          },
        ],
      },
    },
    {
      slug: "sundet-brygge",
      name: "Sundet bryggehytte",
      shortDescription: "Bryggenær hytte med god lagringsplass og enkel tilgang til båt.",
      description:
        "Sundet bryggehytte har fokus på enkel logistikk rundt sjøvegen. Planløysinga er open, og opphaldsrommet vender mot bryggja slik at du får utsyn og lys inn i stova.",
      propertyInfo:
        "Eigedomen har kort avstand til båtplass, lagringsbod og eit lite tun framfor inngangen. Bryggeområdet gir raske turar til og frå fastlandet i sommarhalvåret.",
      address: "Sundet",
      latitude: 59.72813,
      longitude: 10.57922,
      yearBuilt: 2006,
      sleeps: 5,
      areaSqm: 67,
      isPublished: true,
      images: {
        create: [
          {
            src: "/demo/aspond-sundet.svg",
            altText: "Illustrasjon av Sundet bryggehytte",
            caption: "Hovudfasaden vender mot brygga og sundet.",
            sortOrder: 0,
          },
        ],
      },
    },
  ];

  for (const cabin of cabins) {
    await prisma.cabin.upsert({
      where: {
        slug: cabin.slug,
      },
      update: {
        name: cabin.name,
        shortDescription: cabin.shortDescription,
        description: cabin.description,
        propertyInfo: cabin.propertyInfo,
        address: cabin.address,
        latitude: cabin.latitude,
        longitude: cabin.longitude,
        yearBuilt: cabin.yearBuilt,
        sleeps: cabin.sleeps,
        areaSqm: cabin.areaSqm,
        isPublished: cabin.isPublished,
      },
      create: cabin,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
