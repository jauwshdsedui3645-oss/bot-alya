const { cleanNumber, unwrapMessage } = require("../../utils/helpers");

function buildProgressBar(percent) {
  const filled = Math.round(percent / 10);
  const empty = 10 - filled;
  return "█".repeat(filled) + "░".repeat(empty);
}

function getAlyaComment(percent) {
  if (percent >= 90) return "El destino los unió. ¡Prácticamente son almas gemelas!";
  if (percent >= 70) return "Hay muchísima química aquí... deberían hablar más seguido.";
  if (percent >= 45) return "No está nada mal, con un poco de esfuerzo podría funcionar.";
  if (percent >= 20) return "Mmm... mejor quédense como buenos amigos por ahora.";
  return "Cero compatibilidad... ni yo en ruso podría arreglar esto.";
}

module.exports = {
  name: "ship",
  aliases: ["pareja", "love", "compatibilidad"],
  description: "Calcula la compatibilidad entre dos personas del grupo.",
  async execute({ sock, msg, from, sender, args }) {
    const unwrapped = unwrapMessage(msg?.message);
    const mentioned = unwrapped?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    const quotedParticipant = unwrapped?.extendedTextMessage?.contextInfo?.participant;

    let user1 = sender;
    let user2 = null;

    if (mentioned.length >= 2) {
      user1 = mentioned[0];
      user2 = mentioned[1];
    } else if (mentioned.length === 1) {
      user2 = mentioned[0];
    } else if (quotedParticipant) {
      user2 = quotedParticipant;
    } else if (args[0]) {
      const num = cleanNumber(args[0]);
      if (num.length >= 7) user2 = `${num}@s.whatsapp.net`;
    }

    if (!user2) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐬𝐡𝐢𝐩 ✧ 」\n" +
            "_Menciona a **1 o 2 personas** o responde a un mensaje con `/ship`._",
        },
        { quoted: msg }
      );
      return;
    }

    const num1 = cleanNumber(user1);
    const num2 = cleanNumber(user2);
    const percent = Math.floor(Math.random() * 101);
    const bar = buildProgressBar(percent);
    const comment = getAlyaComment(percent);

    const text =
      `╭───〔 ✧ 𝐌𝐄𝐃𝐈𝐃𝐎𝐑 𝐃𝐄 𝐀𝐌𝐎𝐑 ✧ 〕───╮\n` +
      `│  (⁄ ⁄•⁄ω⁄•⁄ ⁄) *Compatibilidad*\n` +
      `│\n` +
      `│  💞 *@${num1}*  ×  *@${num2}*\n` +
      `│  ✦ *Resultado:* *${percent}%*\n` +
      `│  ✦ [${bar}]\n` +
      `│\n` +
      `│  _${comment}_\n` +
      `╰─────────────────────────╯`;

    await sock.sendMessage(
      from,
      { text, mentions: [user1, user2] },
      { quoted: msg }
    );
  },
};
