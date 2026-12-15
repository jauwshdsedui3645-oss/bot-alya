const { isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "antilink",
  aliases: ["antilinks"],
  description: "Activa o desactiva la eliminación automática de enlaces en el grupo.",
  async execute({ sock, msg, from, args, antilinkGroups, saveGroupSettings }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para poder borrar enlaces._" },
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
      enable = !antilinkGroups.has(from);
    }

    if (enable) {
      antilinkGroups.add(from);
      saveGroupSettings();
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐀𝐧𝐭𝐢-𝐋𝐢𝐧𝐤 𝐀𝐜𝐭𝐢𝐯𝐚𝐝𝐨 ✧ 」\n` +
            `_(•̀ᴗ•́)و Cualquier enlace enviado por miembros (no admins) será eliminado automáticamente._`,
        },
        { quoted: msg }
      );
    } else {
      antilinkGroups.delete(from);
      saveGroupSettings();
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐀𝐧𝐭𝐢-𝐋𝐢𝐧𝐤 𝐃𝐞𝐬𝐚𝐜𝐭𝐢𝐯𝐚𝐝𝐨 ✧ 」\n` +
            `_(・ω・)ノ El filtro de enlaces ha sido desactivado en este grupo._`,
        },
        { quoted: msg }
      );
    }
  },
};
