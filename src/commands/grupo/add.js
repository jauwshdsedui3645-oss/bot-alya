const { cleanNumber, isGroupAdmin } = require("../../utils/helpers");

module.exports = {
  name: "add",
  aliases: ["agregar", "invitar"],
  description: "Añade un usuario al grupo mediante su número (ej: /add 584141234567).",
  async execute({ sock, msg, from, args }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para agregar miembros._" },
        { quoted: msg }
      );
      return;
    }

    const rawNum = cleanNumber(args.join(""));
    if (!rawNum || rawNum.length < 7) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐚𝐝𝐝 ✧ 」\n_Escribe el número con código de país (sin + ni 0). Ejemplo:_ `/add 584141234567`" },
        { quoted: msg }
      );
      return;
    }

    const targetJid = `${rawNum}@s.whatsapp.net`;
    const res = await sock.groupParticipantsUpdate(from, [targetJid], "add");
    const status = res?.[0]?.status;

    if (status === "200") {
      await sock.sendMessage(
        from,
        {
          text: `「 ✧ 𝐌𝐢𝐞𝐦𝐛𝐫𝐨 𝐀𝐠𝐫𝐞𝐠𝐚𝐝𝐨 ✧ 」\n_(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ @${rawNum} fue añadido al grupo._`,
          mentions: [targetJid],
        },
        { quoted: msg }
      );
    } else {
      await sock.sendMessage(
        from,
        {
          text: `「 ✧ 𝐀𝐯𝐢𝐬𝐨 ✧ 」\n_(・ω・) No pude añadir directamente a @${rawNum} (puede tener privacidad activada). Envía el enlace del grupo con \`/link\`._`,
          mentions: [targetJid],
        },
        { quoted: msg }
      );
    }
  },
};
