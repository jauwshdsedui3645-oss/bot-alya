const fs = require("fs");
const path = require("path");
const os = require("os");
const axios = require("axios");
const ffmpeg = require("fluent-ffmpeg");

const projectRoot = path.resolve(__dirname, "..", "..");
const localFfmpeg = path.join(projectRoot, "ffmpeg.exe");
if (fs.existsSync(localFfmpeg)) ffmpeg.setFfmpegPath(localFfmpeg);

const cacheBaseDir = path.join(projectRoot, "data", "anime_cache");
const MAX_CACHED_PER_ACTION = 8;

const HEADERS = {
  "User-Agent": "AlyaKujouBot/1.0",
  Accept: "application/json",
};

const NEKOS_MAP = {
  kill: ["punch", "shoot", "kick"],
  bonk: ["bonk", "punch"],
  cuddle: ["cuddle", "hug"],
};

const OTAKU_MAP = {
  kill: "kill",
  bonk: "slap",
};

function getActionEndpoints(action) {
  const waifuHost = ["api", "waifu", "pics"].join(".");
  const otakuHost = ["api", "otakugifs", "xyz"].join(".");
  const nekosHost = ["nekos", "best"].join(".");

  const nekosList = NEKOS_MAP[action] || [action];
  const nekosAction = nekosList[Math.floor(Math.random() * nekosList.length)];
  const otakuAction = OTAKU_MAP[action] || action;

  return [
    async () => {
      const { data } = await axios.get(`https://${waifuHost}/sfw/${action}`, {
        headers: HEADERS,
        timeout: 5000,
      });
      return data?.url;
    },
    async () => {
      const { data } = await axios.get(`https://${otakuHost}/gif?reaction=${otakuAction}`, {
        headers: HEADERS,
        timeout: 5000,
      });
      return data?.url;
    },
    async () => {
      const { data } = await axios.get(`https://${nekosHost}/api/v2/${nekosAction}`, {
        headers: HEADERS,
        timeout: 5000,
      });
      return data?.results?.[0]?.url;
    },
  ];
}

async function fetchFastGifUrl(action) {
  const tasks = getActionEndpoints(action).map(async (fn) => {
    const url = await fn();
    if (!url || typeof url !== "string") throw new Error("URL vacía");
    return url;
  });

  return await Promise.any(tasks);
}

function gifToFastMp4(inputGifPath, outputMp4Path) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputGifPath)
      .outputOptions([
        "-movflags faststart",
        "-pix_fmt yuv420p",
        "-vf fps=15,scale=360:-2:flags=fast_bilinear,pad=ceil(iw/2)*2:ceil(ih/2)*2",
        "-c:v libx264",
        "-preset ultrafast",
        "-crf 28",
        "-an",
      ])
      .output(outputMp4Path)
      .on("end", () => resolve())
      .on("error", (err) => reject(err))
      .run();
  });
}

async function downloadAndConvertFresh(action, saveToCache = true) {
  const gifUrl = await fetchFastGifUrl(action);
  const tempId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const gifPath = path.join(os.tmpdir(), `anime_${action}_${tempId}.gif`);
  const mp4Path = path.join(os.tmpdir(), `anime_${action}_${tempId}.mp4`);

  try {
    const res = await axios.get(gifUrl, {
      responseType: "arraybuffer",
      headers: HEADERS,
      timeout: 12000,
    });
    fs.writeFileSync(gifPath, Buffer.from(res.data));

    await gifToFastMp4(gifPath, mp4Path);
    const buffer = fs.readFileSync(mp4Path);

    if (saveToCache && buffer.length > 1000) {
      try {
        const actionDir = path.join(cacheBaseDir, action);
        if (!fs.existsSync(actionDir)) fs.mkdirSync(actionDir, { recursive: true });
        const cachedFiles = fs.readdirSync(actionDir).filter((f) => f.endsWith(".mp4"));
        if (cachedFiles.length < MAX_CACHED_PER_ACTION) {
          fs.writeFileSync(path.join(actionDir, `${tempId}.mp4`), buffer);
        }
      } catch (_) {}
    }

    return buffer;
  } finally {
    if (fs.existsSync(gifPath)) try { fs.unlinkSync(gifPath); } catch (_) {}
    if (fs.existsSync(mp4Path)) try { fs.unlinkSync(mp4Path); } catch (_) {}
  }
}

async function getAnimeActionMp4(action) {
  const actionDir = path.join(cacheBaseDir, action);
  let cachedFiles = [];

  if (fs.existsSync(actionDir)) {
    cachedFiles = fs.readdirSync(actionDir).filter((f) => f.endsWith(".mp4"));
  }

  if (cachedFiles.length >= 3) {
    const randomFile = cachedFiles[Math.floor(Math.random() * cachedFiles.length)];
    const buffer = fs.readFileSync(path.join(actionDir, randomFile));

    if (cachedFiles.length < MAX_CACHED_PER_ACTION) {
      downloadAndConvertFresh(action, true).catch(() => {});
    }
    return buffer;
  }

  return await downloadAndConvertFresh(action, true);
}

module.exports = { getAnimeActionMp4 };
