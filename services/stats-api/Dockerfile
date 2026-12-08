
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY services/stats-api/package*.json ./services/stats-api/

RUN npm install

COPY tsconfig.base.json ./
COPY services/stats-api ./services/stats-api

WORKDIR /app/services/stats-api

EXPOSE 3003

CMD ["npm", "run", "dev"]
