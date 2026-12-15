const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFile } = require("child_process");
const axios = require("axios");
const { unwrapMessage, extractText } = require("../../utils/helpers");

const projectRoot = path.join(__dirname, "..", "..", "..");
const ffmpegBin = fs.existsSync(path.join(projectRoot, "ffmpeg.exe"))
  ? path.join(projectRoot, "ffmpeg.exe")
  : "ffmpeg";

function convertToOpusPtt(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i",
      inputPath,
      "-c:a",
      "libopus",
      "-b:a",
      "64k",
      "-ar",
      "48000",
      "-ac",
      "1",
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
  name: "tts",
  aliases: ["voz", "decir", "hablar"],
  description: "Convierte texto en una nota de voz en español.",
  async execute({ sock, msg, from, args }) {
    let textToSpeak = args.join(" ").trim();

    if (!textToSpeak) {
      const unwrapped = unwrapMessage(msg?.message);
      const quoted = unwrapped?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (quoted) {
        textToSpeak = extractText(quoted);
      }
    }

    if (!textToSpeak) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐭𝐭𝐬 ✧ 」\n" +
            "_Escribe un texto después de `/tts` o responde a un mensaje con `/tts`._\n" +
            "◈ *Ejemplo:* `/tts Hola, soy Alya Kujou`",
        },
        { quoted: msg }
      );
      return;
    }

    const cleanText = textToSpeak.slice(0, 200);
    await sock.sendMessage(from, { react: { text: "🗣️", key: msg.key } }).catch(() => {});

    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const tempDir = os.tmpdir();
    const mp3Path = path.join(tempDir, `tts_in_${stamp}.mp3`);
    const oggPath = path.join(tempDir, `tts_out_${stamp}.ogg`);

    try {
      const host = ["translate", "google", "com"].join(".");
      const endpoint = `https://${host}/translate_tts`;

      const res = await axios.get(endpoint, {
        params: {
          ie: "UTF-8",
          q: cleanText,
          tl: "es",
          client: "tw-ob",
        },
        responseType: "arraybuffer",
        timeout: 10000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
          Referer: `https://${host}/`,
        },
      });

      const contentType = String(res.headers["content-type"] || "");
      if (!contentType.includes("audio") && !contentType.includes("mpeg")) {
        throw new Error(`Respuesta inválida del servidor TTS: ${contentType}`);
      }

      fs.writeFileSync(mp3Path, Buffer.from(res.data));
      await convertToOpusPtt(mp3Path, oggPath);

      const audioBuffer = fs.readFileSync(oggPath);

      await sock.sendMessage(
        from,
        {
          audio: audioBuffer,
          mimetype: "audio/ogg; codecs=opus",
          ptt: true,
        },
        { quoted: msg }
      );

      await sock.sendMessage(from, { react: { text: "✅", key: msg.key } }).catch(() => {});
    } catch (err) {
      console.error("Error en /tts:", err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude generar la nota de voz en este momento._",
        },
        { quoted: msg }
      );
      await sock.sendMessage(from, { react: { text: "❌", key: msg.key } }).catch(() => {});
    } finally {
      safeUnlink(mp3Path);
      safeUnlink(oggPath);
    }
  },
};
