FROM node:20-slim

# Instalar ffmpeg y python3 (requerido internamente por yt-dlp)
RUN apt-get update && apt-get install -y \
    python3 \
    ffmpeg \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Descargar yt-dlp para Linux
RUN curl -L https://github.com -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp

WORKDIR /app

# Instalar librerías de JavaScript
COPY package*.json ./
RUN npm install

# Copiar todo tu código
COPY . .

# Truco: crear "atajos" con nombre .exe para no tener que editar tus archivos JS
RUN ln -sf /usr/local/bin/yt-dlp /app/yt-dlp.exe \
    && ln -sf /usr/bin/ffmpeg /app/ffmpeg.exe \
    && ln -sf /usr/bin/ffprobe /app/ffprobe.exe

CMD ["node", "index.js"]
