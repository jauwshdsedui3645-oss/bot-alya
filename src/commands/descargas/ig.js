const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFile } = require("child_process");

const projectRoot = path.join(__dirname, "..", "..", "..");
const ytdlpBin = fs.existsSync(path.join(projectRoot, "yt-dlp.exe"))
  ? path.join(projectRoot, "yt-dlp.exe")
  : "yt-dlp";
const ffmpegBin = fs.existsSync(path.join(projectRoot, "ffmpeg.exe"))
  ? path.join(projectRoot, "ffmpeg.exe")
  : "ffmpeg";

function downloadInstagram(url, outputPath) {
  return new Promise((resolve, reject) => {
    const args = [
      "--no-playlist",
      "--ffmpeg-location",
      ffmpegBin,
      "-f",
      "best[ext=mp4]/best",
      "--merge-output-format",
      "mp4",
      "-o",
      outputPath,
      url,
    ];
    execFile(ytdlpBin, args, { windowsHide: true, timeout: 120000 }, (err) => {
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
  name: "ig",
  aliases: ["instagram", "reel", "igdl"],
  description: "Descarga Reels y videos públicos de Instagram.",
  async execute({ sock, msg, from, args }) {
    const url = (args[0] || "").trim();

    if (!url || !/instagram\.com/i.test(url)) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐢𝐠 ✧ 」\n" +
            "_Pega un enlace válido de un Reel o video de Instagram._\n" +
            "◈ *Ejemplo:* `/ig https://instagram.com...`",
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(from, { react: { text: "⏳", key: msg.key } }).catch(() => {});

    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const outPath = path.join(os.tmpdir(), `ig_${stamp}.mp4`);

    try {
      await downloadInstagram(url, outPath);
      const buffer = fs.readFileSync(outPath);

      await sock.sendMessage(
        from,
        {
          video: buffer,
          mimetype: "video/mp4",
          caption: "「 ✧ 𝐈𝐧𝐬𝐭𝐚𝐠𝐫𝐚𝐦 · 𝐃𝐞𝐬𝐜𝐚𝐫𝐠𝐚 ✧ 」\n_(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ Aquí tienes tu video de Instagram._",
        },
        { quoted: msg }
      );

      await sock.sendMessage(from, { react: { text: "✅", key: msg.key } }).catch(() => {});
    } catch (err) {
      console.error("Error en /ig:", err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude descargar ese enlace. Asegúrate de que la cuenta sea pública._",
        },
        { quoted: msg }
      );
      await sock.sendMessage(from, { react: { text: "❌", key: msg.key } }).catch(() => {});
    } finally {
      safeUnlink(outPath);
    }
  },
};
