const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "cry",
  aliases: ["llorar", "triste"],
  description: "Envía un GIF llorando anime. Ejemplo: /cry @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "😭", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("cry");
      let caption;
      const mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐋𝐥𝐚𝐧𝐭𝐨 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (｡•́︿•̀｡) *¡Qué tristeza!*\n` +
          `│  *@${senderNum}* se puso a llorar por culpa de *@${targetNum}*.\n` +
          `╰───────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐋𝐥𝐚𝐧𝐭𝐨 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (｡•́︿•̀｡)\n` +
          `│  *@${senderNum}* se puso a llorar desconsoladamente...\n` +
          `╰───────────────────────╯`;
      }

      await sock.sendMessage(from, { video: mp4Buffer, gifPlayback: true, mimetype: "video/mp4", caption, mentions }, { quoted: msg });
    } catch (err) {
      console.error("Error en /cry:", err?.message || err);
      await sock.sendMessage(from, { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF ahora mismo. Intenta de nuevo._" }, { quoted: msg });
    }
  },
};
