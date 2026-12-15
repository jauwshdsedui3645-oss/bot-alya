const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const { downloadMediaMessage, S_WHATSAPP_NET } = require("@whiskeysockets/baileys");
const { isGroupAdmin, extractMediaMessage } = require("../../utils/helpers");

const rootDir = path.join(__dirname, "..", "..", "..");
const ffmpegBin = fs.existsSync(path.join(rootDir, "ffmpeg.exe"))
  ? path.join(rootDir, "ffmpeg.exe")
  : "ffmpeg";
const tempDir = path.join(rootDir, "data", "temp");

function resizeJpeg(inputPath, outputPath, size) {
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i",
      inputPath,
      "-vf",
      `scale=${size}:${size}:force_original_aspect_ratio=increase,crop=${size}:${size}`,
      "-pix_fmt",
      "yuvj420p",
      "-q:v",
      "3",
      "-frames:v",
      "1",
      outputPath,
    ];

    execFile(ffmpegBin, args, { windowsHide: true }, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

module.exports = {
  name: "setpp",
  aliases: ["fotogrupo", "setfotogrupo"],
  description: "Cambia la foto de perfil del grupo respondiendo a una imagen.",
  async execute({ sock, msg, from }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para cambiar la foto._" },
        { quoted: msg }
      );
      return;
    }

    const media = extractMediaMessage(msg);
    if (!media || media.type !== "image") {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐬𝐞𝐭𝐩𝐩 ✧ 」\n_Envía o responde a una *imagen* con `/setpp`._" },
        { quoted: msg }
      );
      return;
    }

    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const stamp = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const rawPath = path.join(tempDir, `setpp_in_${stamp}.img`);
    const imgPath = path.join(tempDir, `setpp_640_${stamp}.jpg`);
    const previewPath = path.join(tempDir, `setpp_96_${stamp}.jpg`);

    try {
      const waMessage = {
        key: media.key,
        message: media.message,
      };

      const rawBuffer = await downloadMediaMessage(
        waMessage,
        "buffer",
        {},
        { logger: sock.logger, reuploadRequest: sock.updateMediaMessage }
      );

      fs.writeFileSync(rawPath, rawBuffer);

      await resizeJpeg(rawPath, imgPath, 640);
      await resizeJpeg(rawPath, previewPath, 96);

      const imgBuffer = fs.readFileSync(imgPath);
      const previewBuffer = fs.readFileSync(previewPath);

      await sock.query({
        tag: "iq",
        attrs: {
          to: S_WHATSAPP_NET,
          type: "set",
          xmlns: "w:profile:picture",
          target: from,
        },
        content: [
          {
            tag: "picture",
            attrs: { type: "image" },
            content: imgBuffer,
          },
          {
            tag: "picture",
            attrs: { type: "preview" },
            content: previewBuffer,
          },
        ],
      });

      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐅𝐨𝐭𝐨 𝐀𝐜𝐭𝐮𝐚𝐥𝐢𝐳𝐚𝐝𝐚 ✧ 」\n_(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ La foto de perfil del grupo fue actualizada._" },
        { quoted: msg }
      );
    } catch (err) {
      console.error("Error en /setpp:", err);
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude actualizar la foto del grupo. Asegúrate de que el grupo permita cambiar la foto o inténtalo con otra imagen._" },
        { quoted: msg }
      );
    } finally {
      if (fs.existsSync(rawPath)) fs.unlinkSync(rawPath);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      if (fs.existsSync(previewPath)) fs.unlinkSync(previewPath);
    }
  },
};
