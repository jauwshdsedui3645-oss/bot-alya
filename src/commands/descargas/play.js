const yts = require("yt-search");
const { downloadYouTubeAudio, MAX_DURATION_SECONDS } = require("../../utils/downloader");

function formatViews(views) {
  const num = Number(views || 0);
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B (${num.toLocaleString("en-US")})`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M (${num.toLocaleString("en-US")})`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K (${num.toLocaleString("en-US")})`;
  return num.toLocaleString("en-US");
}

module.exports = {
  name: "play",
  aliases: ["musica", "song", "ytmp3"],
  description: "Busca y descarga música de YouTube en audio con su portada oficial.",
  async execute({ sock, msg, from, args }) {
    const query = args.join(" ").trim();

    if (!query) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐩𝐥𝐚𝐲 ✧ 」\n" +
            "_(｀・ω・´) Escribe el nombre de la canción que quieres buscar en YouTube._\n" +
            "◈ *Ejemplo:* `/play bebesita`",
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(from, { react: { text: "⏳", key: msg.key } }).catch(() => {});

    try {
      const searchResult = await yts(query);
      const video = searchResult?.videos?.[0];

      if (!video) {
        await sock.sendMessage(
          from,
          { text: "「 ✧ 𝐒𝐢𝐧 𝐑𝐞𝐬𝐮𝐥𝐭𝐚𝐝𝐨𝐬 ✧ 」\n_(｡•́︿•̀｡) No encontré ningún video con ese nombre en YouTube._" },
          { quoted: msg }
        );
        return;
      }

      if (Number(video.seconds || 0) > MAX_DURATION_SECONDS) {
        await sock.sendMessage(
          from,
          {
            text:
              `╭──〔 ✧ 𝐋í𝐦𝐢𝐭𝐞 𝐝𝐞 𝐃𝐮𝐫𝐚𝐜𝐢ó𝐧 ✧ 〕──╮\n` +
              `│  (｡•́︿•̀｡)\n` +
              `│  *Duración:* \`${video.timestamp}\`\n` +
              `│  *Máximo permitido:* \`1 hora (60:00)\`\n` +
              `│  _Este audio es demasiado largo para descargarlo. Intenta con una versión más corta._\n` +
              `╰──────────────────────────╯`,
          },
          { quoted: msg }
        );
        await sock.sendMessage(from, { react: { text: "⏱️", key: msg.key } }).catch(() => {});
        return;
      }

      const cardCaption =
        `✿🍧°○--- *YOUTUBE DESCARGA*---○🍧✿\n` +
        `· · ─────── ·本· ─────── · ·\n` +
        `   ─☆ *Título:* ${video.title}\n` +
        `   ─☆ *Vistas:* ${formatViews(video.views)}\n` +
        `   ─☆ *Duración:* ${video.timestamp || "N/A"}\n` +
        `   ─☆ *Publicado:* ${video.ago || "N/A"}\n` +
        `   ─☆ *Enlace:* ${video.url}\n` +
        `   ─☆ *Canal:* ${video.author?.name || "Desconocido"}\n\n` +
        `_(n..n) Espera un momento mientras se prepara tu archivo..._`;

      const officialThumb = video.image || video.thumbnail;

      if (officialThumb) {
        await sock.sendMessage(
          from,
          {
            image: { url: officialThumb },
            caption: cardCaption,
          },
          { quoted: msg }
        );
      } else {
        await sock.sendMessage(from, { text: cardCaption }, { quoted: msg });
      }

      const audioBuffer = await downloadYouTubeAudio(video.url);

      await sock.sendMessage(
        from,
        {
          audio: audioBuffer,
          mimetype: "audio/mpeg",
          fileName: `${video.title}.mp3`,
        },
        { quoted: msg }
      );

      await sock.sendMessage(from, { react: { text: "✅", key: msg.key } }).catch(() => {});
    } catch (err) {
      console.error("Error en /play:", err?.message || err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude descargar ese audio de YouTube. Intenta de nuevo en unos segundos._",
        },
        { quoted: msg }
      );
      await sock.sendMessage(from, { react: { text: "❌", key: msg.key } }).catch(() => {});
    }
  },
};
