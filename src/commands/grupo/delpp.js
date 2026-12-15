const { isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "delpp",
  aliases: ["borrarfoto", "removepp"],
  description: "Elimina la foto de perfil actual del grupo.",
  async execute({ sock, msg, from }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para quitar la foto._" },
        { quoted: msg }
      );
      return;
    }

    await sock.removeProfilePicture(from);
    await sock.sendMessage(
      from,
      { text: "「 ✧ 𝐅𝐨𝐭𝐨 𝐄𝐥𝐢𝐦𝐢𝐧𝐚𝐝𝐚 ✧ 」\n_(•̀ᴗ•́)و Se eliminó la foto de perfil del grupo._" },
      { quoted: msg }
    );
  },
};
