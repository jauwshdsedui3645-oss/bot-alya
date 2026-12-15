const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "dance",
  aliases: ["bailar", "baile"],
  description: "Envía un GIF bailando anime. Ejemplo: /dance @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "💃", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("dance");
      let caption;
      const mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐁𝐚𝐢𝐥𝐞 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ *¡A bailar!*\n` +
          `│  *@${senderNum}* se puso a bailar con *@${targetNum}*.\n` +
          `╰───────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐁𝐚𝐢𝐥𝐞 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧\n` +
          `│  *@${senderNum}* se puso a bailar con mucha energía...\n` +
          `╰───────────────────────╯`;
      }

      await sock.sendMessage(from, { video: mp4Buffer, gifPlayback: true, mimetype: "video/mp4", caption, mentions }, { quoted: msg });
    } catch (err) {
      console.error("Error en /dance:", err?.message || err);
      await sock.sendMessage(from, { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF ahora mismo. Intenta de nuevo._" }, { quoted: msg });
    }
  },
};
