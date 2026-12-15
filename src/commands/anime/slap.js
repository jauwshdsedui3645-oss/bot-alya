const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "slap",
  aliases: ["bofetada", "cachetada"],
  description: "Envía un GIF de bofetada anime. Ejemplo: /slap @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "👋", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("slap");
      let caption;
      const mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐁𝐨𝐟𝐞𝐭𝐚𝐝𝐚 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (｀・ω・´) *¡¡PLAF!!*\n` +
          `│  *@${senderNum}* le dio una tremenda bofetada a *@${targetNum}*.\n` +
          `╰─────────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐁𝐨𝐟𝐞𝐭𝐚𝐝𝐚 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (・_・;)\n` +
          `│  *@${senderNum}* dio una bofetada al aire...\n` +
          `╰─────────────────────────╯`;
      }

      await sock.sendMessage(from, { video: mp4Buffer, gifPlayback: true, mimetype: "video/mp4", caption, mentions }, { quoted: msg });
    } catch (err) {
      console.error("Error en /slap:", err?.message || err);
      await sock.sendMessage(from, { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF ahora mismo. Intenta de nuevo._" }, { quoted: msg });
    }
  },
};
