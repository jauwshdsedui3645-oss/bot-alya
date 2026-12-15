const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { unwrapMessage } = require("../../utils/helpers");

module.exports = {
  name: "tag",
  aliases: ["hidetag", "todos", "all"],
  description: "Menciona a todos los integrantes del grupo con un texto o archivo multimedia.",
  async execute({ sock, msg, from, args }) {
    const metadata = await sock.groupMetadata(from);
    const participants = metadata.participants.map((p) => p.id);

    const unwrapped = unwrapMessage(msg.message);
    const ctx =
      unwrapped?.extendedTextMessage?.contextInfo ||
      unwrapped?.imageMessage?.contextInfo ||
      unwrapped?.videoMessage?.contextInfo;

    const quoted = ctx?.quotedMessage ? unwrapMessage(ctx.quotedMessage) : null;
    const quotedText =
      quoted?.conversation ||
      quoted?.extendedTextMessage?.text ||
      quoted?.imageMessage?.caption ||
      quoted?.videoMessage?.caption ||
      "";

    const announcement = args.join(" ").trim() || quotedText || "¡Atención a todos los miembros del grupo!";

    if (quoted && (quoted.imageMessage || quoted.videoMessage || quoted.stickerMessage)) {
      const fakeQuotedMsg = {
        key: {
          remoteJid: from,
          fromMe: false,
          id: ctx.stanzaId,
          participant: ctx.participant,
        },
        message: quoted,
      };

      const buffer = await downloadMediaMessage(
        fakeQuotedMsg,
        "buffer",
        {},
        { logger: sock.logger, reuploadRequest: sock.updateMediaMessage }
      );

      if (quoted.imageMessage) {
        await sock.sendMessage(from, {
          image: buffer,
          caption: `「 ✧ 𝐀𝐯𝐢𝐬𝐨 𝐆𝐞𝐧𝐞𝐫𝐚𝐥 ✧ 」\n\n*${announcement}*`,
          mentions: participants,
        });
        return;
      }

      if (quoted.videoMessage) {
        await sock.sendMessage(from, {
          video: buffer,
          caption: `「 ✧ 𝐀𝐯𝐢𝐬𝐨 𝐆𝐞𝐧𝐞𝐫𝐚𝐥 ✧ 」\n\n*${announcement}*`,
          mentions: participants,
        });
        return;
      }

      if (quoted.stickerMessage) {
        await sock.sendMessage(from, {
          sticker: buffer,
          mentions: participants,
        });
        return;
      }
    }

    await sock.sendMessage(
      from,
      {
        text: `「 ✧ 𝐀𝐯𝐢𝐬𝐨 𝐆𝐞𝐧𝐞𝐫𝐚𝐥 ✧ 」\n\n*${announcement}*`,
        mentions: participants,
      },
      { quoted: msg }
    );
  },
};
