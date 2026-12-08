FROM node:26-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_USE_MOCKS=false
ARG VITE_SUPERSET_URL=/superset
ENV VITE_USE_MOCKS=${VITE_USE_MOCKS}
ENV VITE_SUPERSET_URL=${VITE_SUPERSET_URL}

RUN npm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html/front

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
