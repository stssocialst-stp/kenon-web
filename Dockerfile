FROM node:26-alpine AS build

RUN apk add --no-cache openssl && \
    mkdir -p /etc/ssl/private && \
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
      -keyout /etc/ssl/private/privkey.pem \
      -out /etc/ssl/private/fullchain.pem \
      -subj "/C=ST/ST=_/L=_/O=KENON/OU=_/CN=localhost"

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_USE_MOCKS=false
ARG VITE_SUPERSET_URL=/superset
ENV VITE_USE_MOCKS=${VITE_USE_MOCKS}
ENV VITE_SUPERSET_URL=${VITE_SUPERSET_URL}

RUN npm run build

FROM nginx:latest

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html/front
COPY --from=build /etc/ssl/private/ /etc/nginx/ssl/live/host
COPY script/entrypoint.sh /script/entrypoint.sh

RUN openssl dhparam -out /etc/nginx/dhparam.pem 2048 && \
    chmod a+x /script/entrypoint.sh

ENV DATA_UPLOAD_MAX_MEMORY_SIZE=12582912
ENV NEW_OPENIMIS_HOST="localhost"
ENV PUBLIC_URL="front"
ENV REACT_APP_API_URL="api"
ENV ROOT_MOBILEAPI="rest"
ENV FORCE_RELOAD=""
ENV OPENSEARCH_PROXY_ROOT="opensearch"

EXPOSE 80 443
ENTRYPOINT ["/bin/bash", "/script/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
