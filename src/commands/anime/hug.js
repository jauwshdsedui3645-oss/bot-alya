const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "hug",
  aliases: ["abrazar", "abrazo"],
  description: "Envía un GIF de abrazo anime. Ejemplo: /hug @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "🤗", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("hug");

      let caption;
      let mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐀𝐛𝐫𝐚𝐳𝐨 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (◕‿◕✿) *¡Qué lindo momento!*\n` +
          `│  *@${senderNum}* le dio un cálido abrazo a *@${targetNum}*.\n` +
          `╰───────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐀𝐛𝐫𝐚𝐳𝐨 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (｡•́︿•̀｡)\n` +
          `│  *@${senderNum}* abrazó al aire...\n` +
          `╰───────────────────────╯`;
      }

      await sock.sendMessage(
        from,
        {
          video: mp4Buffer,
          gifPlayback: true,
          mimetype: "video/mp4",
          caption,
          mentions,
        },
        { quoted: msg }
      );
    } catch (err) {
      console.error("Error en /hug:", err?.message || err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF de abrazo ahora mismo. Intenta de nuevo._",
        },
        { quoted: msg }
      );
    }
  },
};
