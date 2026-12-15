const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "pat",
  aliases: ["acariciar", "mimos"],
  description: "Envía un GIF acariciando la cabeza. Ejemplo: /pat @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "🥰", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("pat");
      let caption;
      const mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐂𝐚𝐫𝐢𝐜𝐢𝐚𝐬 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (◕‿◕✿) *¡Qué ternura!*\n` +
          `│  *@${senderNum}* acarició suavemente la cabeza de *@${targetNum}*.\n` +
          `╰─────────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐂𝐚𝐫𝐢𝐜𝐢𝐚𝐬 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (｡•́︿•̀｡)\n` +
          `│  *@${senderNum}* acarició el aire...\n` +
          `╰─────────────────────────╯`;
      }

      await sock.sendMessage(from, { video: mp4Buffer, gifPlayback: true, mimetype: "video/mp4", caption, mentions }, { quoted: msg });
    } catch (err) {
      console.error("Error en /pat:", err?.message || err);
      await sock.sendMessage(from, { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF ahora mismo. Intenta de nuevo._" }, { quoted: msg });
    }
  },
};
