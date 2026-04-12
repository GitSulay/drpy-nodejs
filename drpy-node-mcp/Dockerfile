FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY drpy-node-mcp/package*.json ./

# Install dependencies
RUN npm install

# Copy MCP source code
COPY drpy-node-mcp/ .

# Copy libs_drpy (required by dsHelper.js for DS source decoding)
COPY libs_drpy/ /libs_drpy/

# Expose port for SSE/HTTP mode
EXPOSE 57579

# Default command to run in SSE mode
CMD ["node", "index.js", "sse"]