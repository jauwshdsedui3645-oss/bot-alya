const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "bonk",
  aliases: ["golpe", "mazo"],
  description: "Envía un GIF dando un bonk en la cabeza. Ejemplo: /bonk @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "🔨", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("bonk");
      let caption;
      const mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐁𝐨𝐧𝐤 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (｀・ω・´) *¡¡BONK!!*\n` +
          `│  *@${senderNum}* le dio un buen bonk en la cabeza a *@${targetNum}*.\n` +
          `╰───────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐁𝐨𝐧𝐤 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (・_・;)\n` +
          `│  *@${senderNum}* dio un bonk al aire...\n` +
          `╰───────────────────────╯`;
      }

      await sock.sendMessage(from, { video: mp4Buffer, gifPlayback: true, mimetype: "video/mp4", caption, mentions }, { quoted: msg });
    } catch (err) {
      console.error("Error en /bonk:", err?.message || err);
      await sock.sendMessage(from, { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF ahora mismo. Intenta de nuevo._" }, { quoted: msg });
    }
  },
};
