const { isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "antisticker",
  aliases: ["antistickers"],
  description: "Activa o desactiva la eliminación automática de stickers enviados por miembros.",
  async execute({ sock, msg, from, args, antistickerGroups, saveGroupSettings }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para poder eliminar stickers._" },
        { quoted: msg }
      );
      return;
    }

    const option = (args[0] || "").toLowerCase();
    let enable;

    if (option === "on" || option === "activar" || option === "1") {
      enable = true;
    } else if (option === "off" || option === "desactivar" || option === "0") {
      enable = false;
    } else {
      enable = !antistickerGroups.has(from);
    }

    if (enable) {
      antistickerGroups.add(from);
      saveGroupSettings();
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐀𝐧𝐭𝐢-𝐒𝐭𝐢𝐜𝐤𝐞𝐫 𝐀𝐜𝐭𝐢𝐯𝐚𝐝𝐨 ✧ 」\n` +
            `_(•̀ᴗ•́)و Todos los stickers enviados por miembros (no admins) serán eliminados automáticamente._`,
        },
        { quoted: msg }
      );
    } else {
      antistickerGroups.delete(from);
      saveGroupSettings();
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐀𝐧𝐭𝐢-𝐒𝐭𝐢𝐜𝐤𝐞𝐫 𝐃𝐞𝐬𝐚𝐜𝐭𝐢𝐯𝐚𝐝𝐨 ✧ 」\n` +
            `_(・ω・)ノ Los miembros ya pueden volver a enviar stickers en el grupo._`,
        },
        { quoted: msg }
      );
    }
  },
};
