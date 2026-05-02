FROM node:24-slim

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend ./
EXPOSE 3000
CMD ["npm", "run", "dev"]
