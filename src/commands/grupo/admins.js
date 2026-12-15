const { cleanNumber } = require("../../utils/helpers");

module.exports = {
  name: "admins",
  aliases: ["staff", "administradores"],
  description: "Muestra y etiqueta a todos los administradores del grupo.",
  async execute({ sock, msg, from }) {
    const metadata = await sock.groupMetadata(from);
    const admins = metadata.participants.filter(
      (p) => p.admin === "admin" || p.admin === "superadmin"
    );

    const listText = admins
      .map((a, i) => `│ ${i + 1}. @${cleanNumber(a.id)} ${a.admin === "superadmin" ? "👑" : "⭐"}`)
      .join("\n");

    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐀𝐝𝐦𝐢𝐧𝐢𝐬𝐭𝐫𝐚𝐝𝐨𝐫𝐞𝐬 ✧ 〕──╮\n` +
          `│  *Grupo:* ${metadata.subject}\n` +
          `│  *Total:* \`${admins.length}\`\n` +
          `│\n` +
          `${listText}\n` +
          `╰──────────────────────────╯`,
        mentions: admins.map((a) => a.id),
      },
      { quoted: msg }
    );
  },
};
