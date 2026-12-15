const { cleanNumber, extractTargetUser } = require("../../utils/helpers");
const { getAnimeActionMp4 } = require("../../utils/animeGif");

module.exports = {
  name: "cuddle",
  aliases: ["acurrucar", "mimar"],
  description: "Envía un GIF acurrucándose. Ejemplo: /cuddle @usuario (no es obligatorio mencionar).",
  async execute({ sock, msg, from, sender, args }) {
    const senderNum = cleanNumber(sender);
    const target = extractTargetUser(msg, args);
    const targetNum = target ? cleanNumber(target) : null;

    await sock.sendMessage(from, { react: { text: "💞", key: msg.key } }).catch(() => {});

    try {
      const mp4Buffer = await getAnimeActionMp4("cuddle");
      let caption;
      const mentions = [sender];

      if (target && targetNum && targetNum !== senderNum) {
        caption =
          `╭──〔 ✧ 𝐀𝐜𝐮𝐫𝐫𝐮𝐜𝐚𝐫 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ *¡Acurrucados!*\n` +
          `│  *@${senderNum}* se acurrucó tiernamente junto a *@${targetNum}*.\n` +
          `╰──────────────────────────╯`;
        mentions.push(target);
      } else {
        caption =
          `╭──〔 ✧ 𝐀𝐜𝐮𝐫𝐫𝐮𝐜𝐚𝐫 𝐀𝐧𝐢𝐦𝐞 ✧ 〕──╮\n` +
          `│  (－_－) zzZ\n` +
          `│  *@${senderNum}* se acurrucó abrazando el aire...\n` +
          `╰──────────────────────────╯`;
      }

      await sock.sendMessage(from, { video: mp4Buffer, gifPlayback: true, mimetype: "video/mp4", caption, mentions }, { quoted: msg });
    } catch (err) {
      console.error("Error en /cuddle:", err?.message || err);
      await sock.sendMessage(from, { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude cargar el GIF ahora mismo. Intenta de nuevo._" }, { quoted: msg });
    }
  },
};
