const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFile } = require("child_process");
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { unwrapMessage } = require("../../utils/helpers");

const projectRoot = path.join(__dirname, "..", "..", "..");
const ffmpegBin = fs.existsSync(path.join(projectRoot, "ffmpeg.exe"))
  ? path.join(projectRoot, "ffmpeg.exe")
  : "ffmpeg";

function extractPlayableMedia(msg) {
  const unwrapped = unwrapMessage(msg?.message);
  if (!unwrapped) return null;

  if (unwrapped.videoMessage) {
    return { key: msg.key, message: { videoMessage: unwrapped.videoMessage } };
  }
  if (unwrapped.audioMessage) {
    return { key: msg.key, message: { audioMessage: unwrapped.audioMessage } };
  }

  const ctx =
    unwrapped.extendedTextMessage?.contextInfo ||
    unwrapped.videoMessage?.contextInfo ||
    unwrapped.audioMessage?.contextInfo;

  if (!ctx?.quotedMessage || !ctx?.stanzaId) return null;
  const quoted = unwrapMessage(ctx.quotedMessage);
  const quotedKey = {
    remoteJid: msg.key.remoteJid,
    fromMe: false,
    id: ctx.stanzaId,
    participant: msg.key.remoteJid.endsWith("@g.us") ? ctx.participant : undefined,
  };

  if (quoted?.videoMessage) {
    return { key: quotedKey, message: { videoMessage: quoted.videoMessage } };
  }
  if (quoted?.audioMessage) {
    return { key: quotedKey, message: { audioMessage: quoted.audioMessage } };
  }

  return null;
}

function convertToMp3(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i",
      inputPath,
      "-vn",
      "-acodec",
      "libmp3lame",
      "-ab",
      "192k",
      "-ar",
      "44100",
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
  name: "tomp3",
  aliases: ["toaudio", "extraeraudio", "mp3"],
  description: "Convierte cualquier video o nota de voz en un archivo MP3.",
  async execute({ sock, msg, from }) {
    const target = extractPlayableMedia(msg);

    if (!target) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐭𝐨𝐦𝐩𝟑 ✧ 」\n" +
            "_Envía o responde a un *video* o *nota de voz* con `/tomp3` para extraer el audio en MP3._",
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(from, { react: { text: "⏳", key: msg.key } }).catch(() => {});

    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const tempDir = os.tmpdir();
    const inPath = path.join(tempDir, `tomp3_in_${stamp}.media`);
    const outPath = path.join(tempDir, `tomp3_out_${stamp}.mp3`);

    try {
      const buffer = await downloadMediaMessage(
        target,
        "buffer",
        {},
        { logger: sock.logger, reuploadRequest: sock.updateMediaMessage }
      );

      fs.writeFileSync(inPath, buffer);
      await convertToMp3(inPath, outPath);

      const mp3Buffer = fs.readFileSync(outPath);

      await sock.sendMessage(
        from,
        {
          audio: mp3Buffer,
          mimetype: "audio/mpeg",
          fileName: "Alya_Audio.mp3",
          ptt: false,
        },
        { quoted: msg }
      );

      await sock.sendMessage(from, { react: { text: "✅", key: msg.key } }).catch(() => {});
    } catch (err) {
      console.error("Error en /tomp3:", err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude extraer el audio de ese archivo._",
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
