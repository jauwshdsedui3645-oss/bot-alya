const { isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "grupo",
  aliases: ["group", "chat"],
  description: "Abre o cierra el grupo: /grupo abrir o /grupo cerrar.",
  async execute({ sock, msg, from, args }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para cambiar los ajustes del chat._" },
        { quoted: msg }
      );
      return;
    }

    const action = (args[0] || "").toLowerCase();

    if (action === "abrir" || action === "open" || action === "on") {
      await sock.groupSettingUpdate(from, "not_announcement");
      await sock.sendMessage(
        from,
        {
          text:
            `╭──〔 ✧ 𝐆𝐫𝐮𝐩𝐨 𝐀𝐛𝐢𝐞𝐫𝐭𝐨 ✧ 〕──╮\n` +
            `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧\n` +
            `│  _Todos los participantes pueden volver a enviar mensajes._\n` +
            `╰───────────────────────╯`,
        },
        { quoted: msg }
      );
      return;
    }

    if (action === "cerrar" || action === "close" || action === "off") {
      await sock.groupSettingUpdate(from, "announcement");
      await sock.sendMessage(
        from,
        {
          text:
            `╭──〔 ✧ 𝐆𝐫𝐮𝐩𝐨 𝐂𝐞𝐫𝐫𝐚𝐝𝐨 ✧ 〕──╮\n` +
            `│  (｀・ω・´)\n` +
            `│  _Ahora solo los administradores pueden enviar mensajes._\n` +
            `╰───────────────────────╯`,
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(
      from,
      {
        text:
          `「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐠𝐫𝐮𝐩𝐨 ✧ 」\n` +
          `◈ \`/grupo abrir\` — _Permite que todos escriban._\n` +
          `◈ \`/grupo cerrar\` — _Solo administradores escriben._`,
      },
      { quoted: msg }
    );
  },
};
