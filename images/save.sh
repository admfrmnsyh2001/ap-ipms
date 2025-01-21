#!/bin/sh

docker pull directus/directus:11.4.0
docker save -o directus.tar directus/directus:11.4.0
docker pull nginx
docker save -o nginx.tar nginx
docker pull traefik:v3.0
docker save -o traefik.tar traefik:v3.0
docker pull mailhog/mailhog
docker save -o mailhog.tar mailhog/mailhog
