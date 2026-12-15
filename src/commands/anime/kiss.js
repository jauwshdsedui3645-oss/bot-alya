const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "kiss",
  aliases: ["besar", "beso"],
  description: "Envía un GIF de beso anime. Ejemplo: /kiss @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "💋", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("kiss");
      let caption;
      const mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐁𝐞𝐬𝐨 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (*/ω＼*) *¡Qué romántico!*\n` +
          `│  *@${senderNum}* le dio un tierno beso a *@${targetNum}*.\n` +
          `╰───────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐁𝐞𝐬𝐨 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (◕‿◕✿)\n` +
          `│  *@${senderNum}* lanzó un beso al aire...\n` +
          `╰───────────────────────╯`;
      }

      await sock.sendMessage(from, { video: mp4Buffer, gifPlayback: true, mimetype: "video/mp4", caption, mentions }, { quoted: msg });
    } catch (err) {
      console.error("Error en /kiss:", err?.message || err);
      await sock.sendMessage(from, { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF ahora mismo. Intenta de nuevo._" }, { quoted: msg });
    }
  },
};
