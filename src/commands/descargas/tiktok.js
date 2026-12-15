const { downloadTikTokVideo } = require("../../utils/downloader");

function formatDuration(sec = 0) {
  const s = Math.floor(Number(sec) || 0);
  const mins = Math.floor(s / 60);
  const secs = String(s % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function formatUploadDate(ymd = "") {
  if (!ymd || ymd.length !== 8) return "N/A";
  const year = ymd.slice(0, 4);
  const month = ymd.slice(4, 6);
  const day = ymd.slice(6, 8);
  return `${day}/${month}/${year}`;
}

function formatNumber(n) {
  return Number(n || 0).toLocaleString("en-US");
}

module.exports = {
  name: "tiktok",
  aliases: ["tt", "tk", "tiktokdl"],
  description: "Descarga videos de TikTok sin marca de agua desde un enlace.",
  async execute({ sock, msg, from, args }) {
    const url = args[0];

    if (!url || !/(tiktok\.com|vt\.tiktok\.com|vm\.tiktok\.com)/i.test(url)) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐭𝐢𝐤𝐭𝐨𝐤 ✧ 」\n" +
            "_(｀・ω・´) Es obligatorio ingresar un enlace válido de TikTok._\n" +
            "◈ *Ejemplo:* `/tiktok https://tiktok.com`",
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(from, { react: { text: "⏳", key: msg.key } }).catch(() => {});

    try {
      const { buffer, info } = await downloadTikTokVideo(url);

      const caption =
        `✿🍧°○--- *TIKTOK DESCARGA*---○🍧✿\n` +
        `· · ─────── ·本· ─────── · ·\n` +
        `   ─☆ *ID:* ${info.id || "N/A"}\n` +
        `   ─☆ *Título:* ${info.title || info.description || "Sin título"}\n` +
        `   ─☆ *Duración:* ${formatDuration(info.duration)}\n` +
        `   ─☆ *Publicado:* ${formatUploadDate(info.upload_date)}\n` +
        `   ─☆ *Autor:* ${info.uploader || info.creator || "Desconocido"}\n` +
        `   ─☆ *Usuario:* @${info.uploader_id || "usuario"}\n` +
        `   ─☆ *Música:* ${info.track || "Sonido original"}\n` +
        `   ─☆ *Artista:* ${info.artist || info.uploader || "Desconocido"}\n` +
        `   ─☆ *Reproducciones:* ${formatNumber(info.view_count)}\n` +
        `   ─☆ *Likes:* ${formatNumber(info.like_count)}\n` +
        `   ─☆ *Comentarios:* ${formatNumber(info.comment_count)}\n` +
        `   ─☆ *Compartidos:* ${formatNumber(info.repost_count)}\n` +
        `   ─☆ *Enlace:* ${info.webpage_url || url}`;

      await sock.sendMessage(
        from,
        {
          video: buffer,
          mimetype: "video/mp4",
          caption,
        },
        { quoted: msg }
      );

      await sock.sendMessage(from, { react: { text: "✅", key: msg.key } }).catch(() => {});
    } catch (err) {
      if (err?.code === "VIDEO_TOO_LONG") {
        await sock.sendMessage(
          from,
          {
            text:
              `╭──〔 ✧ 𝐋í𝐦𝐢𝐭𝐞 𝐝𝐞 𝐃𝐮𝐫𝐚𝐜𝐢ó𝐧 ✧ 〕──╮\n` +
              `│  (｡•́︿•̀｡)\n` +
              `│  *Máximo permitido:* \`1 hora (60:00)\`\n` +
              `│  _Este video de TikTok es demasiado largo para descargarlo._\n` +
              `╰──────────────────────────╯`,
          },
          { quoted: msg }
        );
        await sock.sendMessage(from, { react: { text: "⏱️", key: msg.key } }).catch(() => {});
        return;
      }

      console.error("Error en /tiktok:", err?.message || err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude descargar ese video de TikTok. Verifica que el enlace sea público y vuelve a intentarlo._",
        },
        { quoted: msg }
      );
      await sock.sendMessage(from, { react: { text: "❌", key: msg.key } }).catch(() => {});
    }
  },
};
