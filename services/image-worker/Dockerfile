
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY services/image-worker/package*.json ./services/image-worker/

RUN npm install

COPY tsconfig.base.json ./
COPY services/image-worker ./services/image-worker

WORKDIR /app/services/image-worker

CMD ["npm", "run", "dev"]
