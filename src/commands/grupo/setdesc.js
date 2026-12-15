const { isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "setdesc",
  aliases: ["descripcion", "desc"],
  description: "Cambia la descripción o reglas del grupo.",
  async execute({ sock, msg, from, args }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para cambiar la descripción._" },
        { quoted: msg }
      );
      return;
    }

    const newDesc = args.join(" ").trim();
    if (!newDesc) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐬𝐞𝐭𝐝𝐞𝐬𝐜 ✧ 」\n_Escribe la nueva descripción. Ejemplo:_ `/setdesc Bienvenidos, respeten las reglas.`" },
        { quoted: msg }
      );
      return;
    }

    await sock.groupUpdateDescription(from, newDesc);
    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐃𝐞𝐬𝐜𝐫𝐢𝐩𝐜𝐢ó𝐧 𝐀𝐜𝐭𝐮𝐚𝐥𝐢𝐳𝐚𝐝𝐚 ✧ 〕──╮\n` +
          `│  (•̀ᴗ•́)و _La descripción del grupo fue cambiada correctamente._\n` +
          `╰─────────────────────────────╯`,
      },
      { quoted: msg }
    );
  },
};
