docker compose -f docker-compose.dev.yml down --remove-orphans
#docker compose --progress plain -f docker-compose.dev.yml up -V --build
docker compose -f docker-compose.dev.yml up -d --build
docker compose -f docker-compose.dev.yml logs -f
