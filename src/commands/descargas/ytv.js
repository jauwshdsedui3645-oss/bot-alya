const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFile } = require("child_process");
const yts = require("yt-search");

const projectRoot = path.join(__dirname, "..", "..", "..");
const ytdlpBin = fs.existsSync(path.join(projectRoot, "yt-dlp.exe"))
  ? path.join(projectRoot, "yt-dlp.exe")
  : "yt-dlp";
const ffmpegBin = fs.existsSync(path.join(projectRoot, "ffmpeg.exe"))
  ? path.join(projectRoot, "ffmpeg.exe")
  : "ffmpeg";

const MAX_SECONDS = 3600;

function downloadYtMp4(videoUrl, outputTemplate) {
  return new Promise((resolve, reject) => {
    const args = [
      "--no-playlist",
      "--ffmpeg-location",
      ffmpegBin,
      "-f",
      "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best[ext=mp4]/best",
      "--merge-output-format",
      "mp4",
      "-o",
      outputTemplate,
      videoUrl,
    ];
    execFile(ytdlpBin, args, { windowsHide: true, timeout: 180000 }, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

function safeUnlink(filePath) {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (_) {}
  }
}

module.exports = {
  name: "ytv",
  aliases: ["video", "ytmp4", "playvideo"],
  description: "Descarga videos de YouTube en MP4 (máx. 1 hora).",
  async execute({ sock, msg, from, args }) {
    const query = args.join(" ").trim();

    if (!query) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐲𝐭𝐯 ✧ 」\n" +
            "_Escribe el nombre o pega el enlace de YouTube._\n" +
            "◈ *Ejemplo:* `/ytv Opening Alya Sometimes Hides Her Feelings in Russian`",
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(from, { react: { text: "🔎", key: msg.key } }).catch(() => {});

    let videoInfo = null;
    try {
      const searchRes = await yts(query);
      videoInfo = searchRes?.videos?.[0] || null;
    } catch (_) {}

    const targetUrl = query.startsWith("http") ? query : videoInfo?.url;

    if (!targetUrl) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐒𝐢𝐧 𝐑𝐞𝐬𝐮𝐥𝐭𝐚𝐝𝐨𝐬 ✧ 」\n_(｡•́︿•̀｡) No encontré ningún video con ese nombre._" },
        { quoted: msg }
      );
      return;
    }

    if (videoInfo && videoInfo.seconds > MAX_SECONDS) {
      await sock.sendMessage(
        from,
        {
          text: `「 ✧ 𝐋í𝐦𝐢𝐭𝐞 𝐝𝐞 𝐓𝐢𝐞𝐦𝐩𝐨 ✧ 」\n_(｡•́︿•̀｡) El video dura *${videoInfo.timestamp}*. El límite máximo permitido es de *1 hora*._`,
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(from, { react: { text: "⏳", key: msg.key } }).catch(() => {});

    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const outPath = path.join(os.tmpdir(), `ytv_${stamp}.mp4`);

    try {
      await downloadYtMp4(targetUrl, outPath);
      const buffer = fs.readFileSync(outPath);

      const caption =
        `╭───〔 ✧ 𝐘𝐎𝐔𝐓𝐔𝐁𝐄 · 𝐕𝐈𝐃𝐄𝐎 ✧ 〕───╮\n` +
        `│  ✦ *Título:* ${videoInfo?.title || "Video de YouTube"}\n` +
        `│  ✦ *Canal:* ${videoInfo?.author?.name || "YouTube"}\n` +
        `│  ✦ *Duración:* ${videoInfo?.timestamp || "Desconocida"}\n` +
        `╰──────────────────────────╯`;

      await sock.sendMessage(
        from,
        {
          video: buffer,
          mimetype: "video/mp4",
          caption,
        },
        { quoted: msg }
      );

      await sock.sendMessage(from, { react: { text: "✅", key: msg.key } }).catch(() => {});
    } catch (err) {
      console.error("Error en /ytv:", err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude descargar el video. Puede que tenga restricción de edad o sea demasiado pesado._",
        },
        { quoted: msg }
      );
      await sock.sendMessage(from, { react: { text: "❌", key: msg.key } }).catch(() => {});
    } finally {
      safeUnlink(outPath);
    }
  },
};
