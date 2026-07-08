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
  S3_BUCKET_NAME,
  S3_REGION,
  S3_ACCESS_KEY_ID,
  S3_SECRET_ACCESS_KEY,
  DB_NAME,
  DB_PASSWORD,
  DB_USER,
  DB_HOST,
  DB_PORT,
} = process.env;

/*
 * PostgreSQL connect pattern:
 * postgres://<user>:<password>@<server>:<port>/<dbname>
 */
const postgresqlUrl = `postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;
console.log("postgresqlUrl", postgresqlUrl);

export default withAuth(
  config({
    db: {
      provider: "postgresql",
      url: postgresqlUrl,
      useMigrations: true,
      // this is called by Keystone on start, or when connect() is called in script.ts
    onConnect: async context => {
      console.log('(keystone.ts)', 'onConnect')
      await seedDemoData(context);
    },
    },
    lists,
    session,
    server: {
      cors: { origin: "*" },
    },

    graphql: {
      cors: { origin: "*" },
    },
    storage: {
      s3: {
        kind: "s3",
        type: "image",
        preserve: false,
        bucketName: S3_BUCKET_NAME as string,
        region: S3_REGION as string,
        accessKeyId: S3_ACCESS_KEY_ID as string,
        secretAccessKey: S3_SECRET_ACCESS_KEY as string,
      },
      local: {
        kind: "local",
        type: "image",
        preserve: false,
        generateUrl: (path) => `http://localhost:4000/images${path}`,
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
