const { cleanNumber, isGroupAdmin, extractTargetUser } = require("../../utils/helpers");

module.exports = {
  name: "demote",
  aliases: ["quitaradmin", "degradar"],
  description: "Quita el rango de administrador a un miembro del grupo.",
  async execute({ sock, msg, from, args }) {
    const botId = sock.user?.id;
    const botIsAdmin = await isGroupAdmin(sock, from, botId);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para quitar admin._" },
        { quoted: msg }
      );
      return;
    }

    const target = extractTargetUser(msg, args);
    if (!target) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐝𝐞𝐦𝐨𝐭𝐞 ✧ 」\n_Menciona a un administrador (`@usuario`) o responde a su mensaje._" },
        { quoted: msg }
      );
      return;
    }

    if (cleanNumber(target) === cleanNumber(botId) || cleanNumber(target) === cleanNumber(sock.user?.lid)) {
      await sock.sendMessage(from, { text: "_(・_・;) No puedo quitarme el admin a mí misma._" }, { quoted: msg });
      return;
    }

    const targetIsAdmin = await isGroupAdmin(sock, from, target);
    if (!targetIsAdmin) {
      await sock.sendMessage(
        from,
        {
          text: `「 ✧ 𝐀𝐯𝐢𝐬𝐨 ✧ 」\n_(・ω・) @${cleanNumber(target)} no es administrador del grupo._`,
          mentions: [target],
        },
        { quoted: msg }
      );
      return;
    }

    await sock.groupParticipantsUpdate(from, [target], "demote");
    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐀𝐝𝐦𝐢𝐧 𝐑𝐞𝐦𝐨𝐯𝐢𝐝𝐨 ✧ 〕──╮\n` +
          `│  (｀・ω・´)\n` +
          `│  *@${cleanNumber(target)}* ya no es administrador del grupo.\n` +
          `╰─────────────────────────╯`,
        mentions: [target],
      },
      { quoted: msg }
    );
  },
};
