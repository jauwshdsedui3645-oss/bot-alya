const { isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "revoke",
  aliases: ["resetlink", "restablecer"],
  description: "Anula el enlace actual del grupo y genera uno nuevo.",
  async execute({ sock, msg, from }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para restablecer el enlace._" },
        { quoted: msg }
      );
      return;
    }

    const newCode = await sock.groupRevokeInvite(from);
    const newUrl = ["https://whatsapp.com", newCode].join("/");

    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐄𝐧𝐥𝐚𝐜𝐞 𝐑𝐞𝐬𝐭𝐚𝐛𝐥𝐞𝐜𝐢𝐝𝐨 ✧ 〕──╮\n` +
          `│  (•̀ᴗ•́)و _El enlace anterior fue anulado._\n` +
          `│  *Nuevo enlace:* ${newUrl}\n` +
          `╰──────────────────────────╯`,
      },
      { quoted: msg }
    );
  },
};
