const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFile } = require("child_process");
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { extractVideoMessage } = require("../../utils/helpers");

const projectRoot = path.join(__dirname, "..", "..", "..");
const ffmpegBin = fs.existsSync(path.join(projectRoot, "ffmpeg.exe"))
  ? path.join(projectRoot, "ffmpeg.exe")
  : "ffmpeg";

const MAX_PTV_SECONDS = 60;

function renderRoundVideoNote(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i",
      inputPath,
      "-t",
      String(MAX_PTV_SECONDS),
      "-vf",
      "scale=480:480:force_original_aspect_ratio=increase,crop=480:480,fps=30",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "26",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "96k",
      "-movflags",
      "+faststart",
      outputPath,
    ];

    execFile(ffmpegBin, args, { windowsHide: true }, (err) => {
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
  name: "ptv",
  aliases: ["videonota", "redondo", "nota"],
  description: "Convierte cualquier video en una nota de video redonda (máx. 60s).",
  async execute({ sock, msg, from }) {
    const videoTarget = extractVideoMessage(msg);

    if (!videoTarget) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐩𝐭𝐯 ✧ 」\n" +
            "_Envía o responde a un *video* con `/ptv` para convertirlo en una nota de video circular (máximo 60s)._",
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(from, { react: { text: "⏳", key: msg.key } }).catch(() => {});

    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const tempDir = os.tmpdir();
    const inPath = path.join(tempDir, `ptv_in_${stamp}.mp4`);
    const outPath = path.join(tempDir, `ptv_out_${stamp}.mp4`);

    try {
      const buffer = await downloadMediaMessage(
        videoTarget,
        "buffer",
        {},
        { logger: sock.logger, reuploadRequest: sock.updateMediaMessage }
      );

      fs.writeFileSync(inPath, buffer);
      await renderRoundVideoNote(inPath, outPath);

      const finalBuffer = fs.readFileSync(outPath);

      await sock.sendMessage(
        from,
        {
          video: finalBuffer,
          ptv: true,
          mimetype: "video/mp4",
        },
        { quoted: msg }
      );

      await sock.sendMessage(from, { react: { text: "✅", key: msg.key } }).catch(() => {});
    } catch (err) {
      console.error("Error en /ptv:", err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude convertir el video en nota circular. Intenta con otro video._",
        },
        { quoted: msg }
      );
      await sock.sendMessage(from, { react: { text: "❌", key: msg.key } }).catch(() => {});
    } finally {
      safeUnlink(inPath);
      safeUnlink(outPath);
    }
  },
};
