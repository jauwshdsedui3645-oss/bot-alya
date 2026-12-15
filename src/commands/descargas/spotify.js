const axios = require("axios");
const yts = require("yt-search");
const { downloadYouTubeAudio, MAX_DURATION_SECONDS } = require("../../utils/downloader");

function formatDurationMs(ms = 0) {
  const totalSec = Math.floor(Number(ms) / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = String(totalSec % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

module.exports = {
  name: "spotify",
  aliases: ["sp", "spotifydl"],
  description: "Busca y descarga música con carátula oficial en formato audio.",
  async execute({ sock, msg, from, args }) {
    const query = args.join(" ").trim();

    if (!query) {
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐬𝐩𝐨𝐭𝐢𝐟𝐲 ✧ 」\n" +
            "_(｀・ω・´) Es obligatorio escribir el nombre de la canción._\n" +
            "◈ *Ejemplo:* `/spotify anuel aa`",
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(from, { react: { text: "⏳", key: msg.key } }).catch(() => {});

    try {
      const apiBase = ["https://apple.com", "search?media=music&limit=1&term="].join("/");
      const { data: itunesRes } = await axios.get(apiBase + encodeURIComponent(query), {
        timeout: 15000,
      });
      const track = itunesRes?.results?.[0];

      const title = track?.trackName || query;
      const artist = track?.artistName || "Desconocido";
      const album = track?.collectionName || title;
      const releaseYear = track?.releaseDate ? track.releaseDate.split("-")[0] : "N/A";
      const officialCover = track?.artworkUrl100
        ? track.artworkUrl100.replace("100x100bb", "600x600bb")
        : null;

      const searchResult = await yts(`${title} ${artist} official audio`);
      const video = searchResult?.videos?.[0];

      if (!video) {
        throw new Error("No se encontró el audio oficial de la canción.");
      }

      if (Number(video.seconds || 0) > MAX_DURATION_SECONDS) {
        await sock.sendMessage(
          from,
          {
            text:
              `╭──〔 ✧ 𝐋í𝐦𝐢𝐭𝐞 𝐝𝐞 𝐃𝐮𝐫𝐚𝐜𝐢ó𝐧 ✧ 〕──╮\n` +
              `│  (｡•́︿•̀｡)\n` +
              `│  *Máximo permitido:* \`1 hora (60:00)\`\n` +
              `│  _Esta pista es demasiado larga para descargarla._\n` +
              `╰──────────────────────────╯`,
          },
          { quoted: msg }
        );
        await sock.sendMessage(from, { react: { text: "⏱️", key: msg.key } }).catch(() => {});
        return;
      }

      const spotifySearchLink =
        ["https://spotify.com", "search", encodeURIComponent(`${title} ${artist}`)].join("/");

      const cardCaption =
        `✿🍧°○--- *SPOTIFY DESCARGA*---○🍧✿\n` +
        `· · ─────── ·本· ─────── · ·\n` +
        `   ─☆ *Título:* ${title}\n` +
        `   ─☆ *Artista:* ${artist}\n` +
        `   ─☆ *Álbum:* ${album}\n` +
        `   ─☆ *Fecha:* ${releaseYear}\n` +
        `   ─☆ *Duración:* ${track?.trackTimeMillis ? formatDurationMs(track.trackTimeMillis) : video.timestamp}\n` +
        `   ─☆ *Enlace:* ${spotifySearchLink}\n\n` +
        `_(n..n) Espera un momento mientras se prepara tu archivo..._`;

      const coverToSend = officialCover || video.image || video.thumbnail;

      if (coverToSend) {
        await sock.sendMessage(
          from,
          {
            image: { url: coverToSend },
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
          fileName: `${title} - ${artist}.mp3`,
        },
        { quoted: msg }
      );

      await sock.sendMessage(from, { react: { text: "✅", key: msg.key } }).catch(() => {});
    } catch (err) {
      console.error("Error en /spotify:", err?.message || err);
      await sock.sendMessage(
        from,
        {
          text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) No pude descargar esa canción de Spotify. Intenta con otro nombre o artista._",
        },
        { quoted: msg }
      );
      await sock.sendMessage(from, { react: { text: "❌", key: msg.key } }).catch(() => {});
    }
  },
};
