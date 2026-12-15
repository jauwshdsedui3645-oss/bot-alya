const { cleanNumber, unwrapMessage } = require("../../utils/helpers");

module.exports = {
  name: "tagadmins",
  aliases: ["avisoadmins", "reportar"],
  description: "Envía un llamado o aviso mencionando únicamente a los administradores.",
  async execute({ sock, msg, from, args }) {
    const metadata = await sock.groupMetadata(from);
    const admins = metadata.participants.filter(
      (p) => p.admin === "admin" || p.admin === "superadmin"
    );

    const unwrapped = unwrapMessage(msg.message);
    const quotedText =
      unwrapped?.extendedTextMessage?.contextInfo?.quotedMessage?.conversation ||
      unwrapped?.extendedTextMessage?.contextInfo?.quotedMessage?.extendedTextMessage?.text ||
      "";

    const alertText = args.join(" ").trim() || quotedText || "¡Se solicita la atención de los administradores!";
    const adminTags = admins.map((a) => `│ ◈ @${cleanNumber(a.id)}`).join("\n");

    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐋𝐥𝐚𝐦𝐚𝐝𝐨 𝐚 𝐀𝐝𝐦𝐢𝐧𝐬 ✧ 〕──╮\n` +
          `│  *Mensaje:* ${alertText}\n` +
          `│\n` +
          `${adminTags}\n` +
          `╰──────────────────────────╯`,
        mentions: admins.map((a) => a.id),
      },
      { quoted: msg }
    );
  },
};
