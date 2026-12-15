FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    ffmpeg \
    && pip3 install --break-system-packages yt-dlp \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install && npm install qrcode

COPY . .

RUN ln -sf /usr/local/bin/yt-dlp /app/yt-dlp.exe \
    && ln -sf /usr/bin/ffmpeg /app/ffmpeg.exe \
    && ln -sf /usr/bin/ffprobe /app/ffprobe.exe

CMD ["node", "index.js"]
