const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "poke",
  aliases: ["picar", "tocar"],
  description: "Envía un GIF picando la mejilla. Ejemplo: /poke @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "👉", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("poke");
      let caption;
      const mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐓𝐨𝐪𝐮𝐞 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (｡•̀ᴗ-)✧ *¡Boop!*\n` +
          `│  *@${senderNum}* le picó la mejilla a *@${targetNum}*.\n` +
          `╰───────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐓𝐨𝐪𝐮𝐞 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (・ω・)\n` +
          `│  *@${senderNum}* picó el aire con el dedo...\n` +
          `╰───────────────────────╯`;
      }

      await sock.sendMessage(from, { video: mp4Buffer, gifPlayback: true, mimetype: "video/mp4", caption, mentions }, { quoted: msg });
    } catch (err) {
      console.error("Error en /poke:", err?.message || err);
      await sock.sendMessage(from, { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF ahora mismo. Intenta de nuevo._" }, { quoted: msg });
    }
  },
};
