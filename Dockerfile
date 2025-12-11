# Use the official Node.js 20 LTS image (Slim version for smaller size)
FROM node:20-slim

# Set the working directory inside the container
WORKDIR /app

# Copy package files first to leverage Docker cache
COPY package*.json ./

# Install dependencies
# This automatically downloads the correct Sharp binaries for this container
RUN npm install --omit=dev

# Copy the rest of the application code
COPY . .

# Create the images directory just in case it doesn't exist
# (Though we will usually map a real folder here)
RUN mkdir -p images

# Expose the port the app runs on
EXPOSE 3000

# set environment to production for better performance
ENV NODE_ENV=production

# Start the application
CMD ["node", "index.js"]
