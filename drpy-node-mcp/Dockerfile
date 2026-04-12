FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose port for SSE/HTTP mode
EXPOSE 57579

# Default command to run in SSE mode
CMD ["node", "index.js", "sse"]