FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 \
    ffmpeg \
    curl \
    && rm -rf /var/lib/apt/lists/*

RUN curl -L https://github.com -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN ln -sf /usr/local/bin/yt-dlp /app/yt-dlp.exe \
    && ln -sf /usr/bin/ffmpeg /app/ffmpeg.exe \
    && ln -sf /usr/bin/ffprobe /app/ffprobe.exe

CMD ["node", "index.js"]
