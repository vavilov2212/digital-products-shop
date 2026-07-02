## Local development with docker

```Bash
sudo docker compose \
--progress plain \
-f docker-compose.dev.yml \
up \
--build
```

## Local development

### Postgres

To run with postgres locally, initialize empty database
```Bash
initDb ./postgres -U postgres -W
```

Run postgres server on *localhost:5432*
```Bash
postgres -D ./postgres
```

Check migrations
```Bash
npx dotenv-cli -e .env.local -- npx keystone prisma migrate status
```

Apply pending migrations
```Bash
npx dotenv-cli -e .env.local -- npx keystone prisma migrate dev
```

### Next.js

```Bash
npm run next:dev
```

### Keystone admin and api routes

```Bash
npm run keystone:dev
```

## Production

To create production build localy pass .env variables
```Bash
npx dotenv-cli -e .env.local -- next build
```

## Test production build
sudo docker compose --progress plain -f docker-compose.prd.yml build --no-cache db && \
sudo docker compose --progress plain -f docker-compose.prd.yml up -d db && \
sudo docker compose --progress plain -f docker-compose.prd.yml up --build
