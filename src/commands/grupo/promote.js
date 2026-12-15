const { cleanNumber, isGroupAdmin, extractTargetUser } = require("../../utils/helpers");

module.exports = {
  name: "promote",
  aliases: ["admin", "daradmin", "promover"],
  description: "Asciende a un miembro a administrador del grupo.",
  async execute({ sock, msg, from, args }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para poder dar admin._" },
        { quoted: msg }
      );
      return;
    }

    const target = extractTargetUser(msg, args);
    if (!target) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐩𝐫𝐨𝐦𝐨𝐭𝐞 ✧ 」\n_Menciona a un usuario (`@usuario`) o responde a su mensaje._" },
        { quoted: msg }
      );
      return;
    }

    const alreadyAdmin = await isGroupAdmin(sock, from, target);
    if (alreadyAdmin) {
      await sock.sendMessage(
        from,
        {
          text: `「 ✧ 𝐀𝐯𝐢𝐬𝐨 ✧ 」\n_(・ω・) @${cleanNumber(target)} ya es administrador del grupo._`,
          mentions: [target],
        },
        { quoted: msg }
      );
      return;
    }

    await sock.groupParticipantsUpdate(from, [target], "promote");
    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐍𝐮𝐞𝐯𝐨 𝐀𝐝𝐦𝐢𝐧 ✧ 〕──╮\n` +
          `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧\n` +
          `│  *@${cleanNumber(target)}* ahora es administrador del grupo.\n` +
          `╰───────────────────────╯`,
        mentions: [target],
      },
      { quoted: msg }
    );
  },
};
