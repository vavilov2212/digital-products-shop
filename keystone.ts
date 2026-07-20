// Welcome to Keystone!
//
// This file is what Keystone uses as the entry-point to your headless backend
//
// Keystone imports the default export of this file, expecting a Keystone configuration object
//   you can find out more at https://keystonejs.com/docs/apis/config
import { config } from "@keystone-6/core";
// to keep this file tidy, we define our schema in a different file
import { lists } from "./schema";
// authentication is configured separately here too, but you might move this elsewhere
// when you write your list-level access control functions, as they typically rely on session data
import { withAuth, session } from "./auth";
import { File } from "./middleware";
import dotenv from "dotenv";
import type { Context } from '.keystone/types';
import { seedDemoData } from './seed';

const isDev = process.env.NODE_ENV !== "production";

if (isDev) {
  dotenv.config({ path: ".env.local" });
} else {
  dotenv.config();
}

const {
  DATABASE_URL,
  S3_BUCKET_NAME,
  S3_REGION,
  S3_ACCESS_KEY_ID,
  S3_SECRET_ACCESS_KEY,
  DB_NAME,
  DB_PASSWORD,
  DB_USER,
  DB_HOST,
  DB_PORT,
  KEYSTONE_PUBLIC_URL,
} = process.env;

/*
 * A full DATABASE_URL (managed Postgres: sslmode/pooling params live in the URL
 * itself) takes precedence; the discrete DB_* vars remain for the docker-compose
 * dev flow. Never log the resolved URL — it contains credentials.
 */
const postgresqlUrl =
  DATABASE_URL ||
  `postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;

export default withAuth(
  config({
    db: {
      provider: "postgresql",
      url: postgresqlUrl,
      useMigrations: true,
      // this is called by Keystone on start, or when connect() is called in script.ts
    onConnect: async context => {
      // Keystone restarts on every cold start in production (scale-to-zero
      // hosting), so seeding must be opt-in per environment.
      if (process.env.SEED_ON_STARTUP === 'true') {
        console.log('(keystone.ts)', 'onConnect: SEED_ON_STARTUP=true — running seedDemoData');
        await seedDemoData(context);
      } else {
        console.log('(keystone.ts)', 'onConnect: SEED_ON_STARTUP not set — skipping seed');
      }
    },
    },
    lists,
    session,
    server: {
      cors: { origin: "*" },
    },

    graphql: {
      cors: { origin: "*" },
      // Schema browsing is dev-only. In production the playground UI and
      // introspection are disabled so the public endpoint does not advertise its
      // full schema to anonymous callers. This is defense-in-depth: per-list
      // access control (schema/*.ts) is what actually protects the data.
      playground: isDev,
      apolloConfig: {
        introspection: isDev,
      },
    },
    storage: {
      s3: {
        kind: "s3",
        type: "image",
        preserve: false,
        bucketName: S3_BUCKET_NAME ?? "unused",
        region: S3_REGION ?? "unused",
        accessKeyId: S3_ACCESS_KEY_ID ?? "unused",
        secretAccessKey: S3_SECRET_ACCESS_KEY ?? "unused",
      },
      local: {
        kind: "local",
        type: "image",
        preserve: false,
        generateUrl: (path) => `${KEYSTONE_PUBLIC_URL || "http://localhost:4000"}/images${path}`,
        serverRoute: {
          path: "/images",
        },
        storagePath: "public/images",
        transformName: (fileName: string) =>
          new File({ fileName }).transformFileName(),
      },
    },
  })
);
