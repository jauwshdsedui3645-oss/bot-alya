const { isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "setname",
  aliases: ["nombregrupo", "subject"],
  description: "Cambia el nombre oficial del grupo.",
  async execute({ sock, msg, from, args }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para cambiar el nombre._" },
        { quoted: msg }
      );
      return;
    }

    const newName = args.join(" ").trim();
    if (!newName) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐬𝐞𝐭𝐧𝐚𝐦𝐞 ✧ 」\n_Escribe el nuevo nombre del grupo. Ejemplo:_ `/setname ✧ Club Alya ✧`" },
        { quoted: msg }
      );
      return;
    }

    await sock.groupUpdateSubject(from, newName);
    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐍𝐨𝐦𝐛𝐫𝐞 𝐀𝐜𝐭𝐮𝐚𝐥𝐢𝐳𝐚𝐝𝐨 ✧ 〕──╮\n` +
          `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧\n` +
          `│  *Nuevo nombre:* ${newName}\n` +
          `╰──────────────────────────╯`,
      },
      { quoted: msg }
    );
  },
};
