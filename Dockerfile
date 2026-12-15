FROM node:20-slim

# Instalar python3, ffmpeg y dependencias necesarias en Linux
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    ffmpeg \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Descargar yt-dlp para Linux y darle permisos de ejecución
RUN curl -L https://github.com -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp

WORKDIR /app

# Copiar package.json e instalar librerías de Node
COPY package*.json ./
RUN npm install

# Copiar el resto del código
COPY . .

# Iniciar el bot
CMD ["node", "index.js"]
