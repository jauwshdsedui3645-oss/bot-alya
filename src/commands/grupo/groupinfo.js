const { cleanNumber } = require("../../utils/helpers");

module.exports = {
  name: "groupinfo",
  aliases: ["infogrupo", "ginfo"],
  description: "Muestra la información detallada y estadísticas del grupo.",
  async execute({ sock, msg, from, antilinkGroups, antistickerGroups, antiaudioGroups, welcomeGroups }) {
    const metadata = await sock.groupMetadata(from);
    const totalMembers = metadata.participants.length;
    const admins = metadata.participants.filter((p) => p.admin === "admin" || p.admin === "superadmin");
    const ownerJid = metadata.owner || admins.find((a) => a.admin === "superadmin")?.id;

    const createdDate = metadata.creation
      ? new Date(metadata.creation * 1000).toLocaleDateString("es-ES")
      : "N/A";

    const mentions = ownerJid ? [ownerJid] : [];

    const infoText =
      `╭──〔 ✧ 𝐈𝐧𝐟𝐨 𝐝𝐞𝐥 𝐆𝐫𝐮𝐩𝐨 ✧ 〕──╮\n` +
      `│  *Nombre:* ${metadata.subject}\n` +
      `│  *Creador:* ${ownerJid ? `@${cleanNumber(ownerJid)}` : "Desconocido"}\n` +
      `│  *Creado el:* \`${createdDate}\`\n` +
      `│  *Miembros:* \`${totalMembers}\` (${admins.length} admins)\n` +
      `│  *Chat:* \`${metadata.announce ? "Cerrado (Solo Admins)" : "Abierto (Todos)"}\`\n` +
      `│  *Bienvenida:* \`${welcomeGroups.has(from) ? "ON" : "OFF"}\`\n` +
      `│  *Anti-Link:* \`${antilinkGroups.has(from) ? "ON" : "OFF"}\`\n` +
      `│  *Anti-Sticker:* \`${antistickerGroups.has(from) ? "ON" : "OFF"}\`\n` +
      `│  *Anti-Audio:* \`${antiaudioGroups.has(from) ? "ON" : "OFF"}\`\n` +
      `╰─────────────────────────╯\n\n` +
      `*Descripción:*\n_${metadata.desc || "Sin descripción."}_`;

    await sock.sendMessage(from, { text: infoText, mentions }, { quoted: msg });
  },
};
