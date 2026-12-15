const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "kill",
  aliases: ["matar", "pelea"],
  description: "Envía un GIF de combate anime. Ejemplo: /kill @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "⚔️", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("kill");

      let caption;
      let mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐂𝐨𝐦𝐛𝐚𝐭𝐞 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (｀・ω・´) *¡Golpe crítico!*\n` +
          `│  *@${senderNum}* derrotó en batalla a *@${targetNum}*.\n` +
          `╰───────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐂𝐨𝐦𝐛𝐚𝐭𝐞 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (・_・;)\n` +
          `│  *@${senderNum}* lanzó un ataque al aire...\n` +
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
      console.error("Error en /kill:", err?.message || err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF de combate ahora mismo. Intenta de nuevo._",
        },
        { quoted: msg }
      );
    }
  },
};
