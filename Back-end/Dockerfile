# Backend image: Node.js + Express.
# MongoDB Atlas is reached through MONGO_URI, so there is no database container.
FROM node:22-bookworm-slim

WORKDIR /app

# Install only the production dependencies.
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the backend source code.
COPY src ./src

EXPOSE 4090

CMD ["npm", "start"]
