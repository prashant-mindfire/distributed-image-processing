
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY services/image-api/package*.json ./services/image-api/

RUN npm install

COPY tsconfig.base.json ./
COPY services/image-api ./services/image-api

WORKDIR /app/services/image-api

EXPOSE 3001

CMD ["npm", "run", "dev"]
