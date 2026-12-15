const { isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "antiaudio",
  aliases: ["antiaudios", "antivoz"],
  description: "Activa o desactiva la eliminación automática de notas de voz y audios.",
  async execute({ sock, msg, from, args, antiaudioGroups, saveGroupSettings }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para poder eliminar audios._" },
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
      enable = !antiaudioGroups.has(from);
    }

    if (enable) {
      antiaudioGroups.add(from);
      saveGroupSettings();
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐀𝐧𝐭𝐢-𝐀𝐮𝐝𝐢𝐨 𝐀𝐜𝐭𝐢𝐯𝐚𝐝𝐨 ✧ 」\n` +
            `_(•̀ᴗ•́)و Las notas de voz y audios enviados por miembros (no admins) serán eliminados._`,
        },
        { quoted: msg }
      );
    } else {
      antiaudioGroups.delete(from);
      saveGroupSettings();
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐀𝐧𝐭𝐢-𝐀𝐮𝐝𝐢𝐨 𝐃𝐞𝐬𝐚𝐜𝐭𝐢𝐯𝐚𝐝𝐨 ✧ 」\n` +
            `_(・ω・)ノ Los miembros ya pueden volver a enviar notas de voz y audios._`,
        },
        { quoted: msg }
      );
    }
  },
};
