const config = require("../../config/config");

module.exports = {
  name: "bc",
  aliases: ["broadcast", "anuncio", "difusion"],
  description: "Envía un comunicado oficial a todos los grupos del bot.",
  async execute({ sock, msg, from, args }) {
    const announcement = args.join(" ").trim();

    if (!announcement) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐛𝐜 ✧ 」\n" +
            "_Escribe el mensaje que deseas enviar a todos los grupos._\n" +
            "◈ *Ejemplo:* `/bc Hola a todos, el bot estará en mantenimiento 10 minutos.`",
        },
        { quoted: msg }
      );
      return;
    }

    const groupsObj = await sock.groupFetchAllParticipating();
    const groupJids = Object.keys(groupsObj || {});

    if (groupJids.length === 0) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐀𝐯𝐢𝐬𝐨 ✧ 」\n_(・ω・) No estoy en ningún grupo actualmente._" },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(
      from,
      {
        text: `「 ✧ 𝐄𝐧𝐯𝐢𝐚𝐧𝐝𝐨 𝐃𝐢𝐟𝐮𝐬𝐢ó𝐧 ✧ 」\n_(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ Enviando comunicado a *${groupJids.length}* grupos..._`,
      },
      { quoted: msg }
    );

    const broadcastText =
      `╭───〔 ✧ 𝐂𝐎𝐌𝐔𝐍𝐈𝐂𝐀𝐃𝐎 𝐎𝐅𝐈𝐂𝐈𝐀𝐋 ✧ 〕───╮\n` +
      `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ *De parte de mi creador*\n` +
      `│\n` +
      `│  ${announcement}\n` +
      `│\n` +
      `│  ✦ *Bot:* ${config.botName || "𝐀𝐥𝐲𝐚 𝐊𝐮𝐣𝐨𝐮"}\n` +
      `╰─────────────────────────────╯`;

    let sentCount = 0;
    for (const jid of groupJids) {
      try {
        await sock.sendMessage(jid, { text: broadcastText });
        sentCount++;
        await new Promise((r) => setTimeout(r, 1500));
      } catch (_) {}
    }

    await sock.sendMessage(
      from,
      {
        text: `「 ✧ 𝐃𝐢𝐟𝐮𝐬𝐢ó𝐧 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐚𝐝𝐚 ✧ 」\n_(◕‿◕✿) El mensaje se envió con éxito a *${sentCount}/${groupJids.length}* grupos._`,
      },
      { quoted: msg }
    );
  },
};
