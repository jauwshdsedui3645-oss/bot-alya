const { isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "link",
  aliases: ["enlace", "linkgrupo"],
  description: "Obtiene el enlace de invitación actual del grupo.",
  async execute({ sock, msg, from }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para obtener el enlace._" },
        { quoted: msg }
      );
      return;
    }

    const code = await sock.groupInviteCode(from);
    const metadata = await sock.groupMetadata(from);
    const inviteUrl = ["https://whatsapp.com", code].join("/");

    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐄𝐧𝐥𝐚𝐜𝐞 𝐝𝐞𝐥 𝐆𝐫𝐮𝐩𝐨 ✧ 〕──╮\n` +
          `│  *Grupo:* ${metadata.subject}\n` +
          `│  *Enlace:* ${inviteUrl}\n` +
          `╰─────────────────────────╯`,
      },
      { quoted: msg }
    );
  },
};
