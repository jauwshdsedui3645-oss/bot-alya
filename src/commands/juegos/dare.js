const { cleanNumber } = require("../../utils/helpers");

const DARES = [
  "Envía una nota de voz cantando el coro de tu canción favorita durante 10 segundos.",
  "Pon de foto de perfil la imagen que elija la siguiente persona que escriba en el grupo durante 15 minutos.",
  "Envía el tercer sticker más reciente de tu lista sin dar explicaciones.",
  "Manda un audio imitando a un personaje de anime diciendo '¡Onii-chan!' o '¡Baka!'.",
  "Escribe un cumplido exagerado para el último administrador que habló en el chat.",
  "Envía una captura de tu pantalla de inicio o fondo de pantalla actual.",
  "Habla usando solo emojis durante los próximos 5 minutos en este grupo.",
  "Confiesa tu comida más rara favorita en un audio de 5 segundos.",
];

module.exports = {
  name: "dare",
  aliases: ["reto"],
  description: "Lanza un Reto divertido aleatorio.",
  async execute({ sock, msg, from, sender }) {
    const num = cleanNumber(sender);
    const challenge = DARES[Math.floor(Math.random() * DARES.length)];

    const text =
      `╭───〔 ✧ 𝐑𝐄𝐓𝐎 ✧ 〕───╮\n` +
      `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ Para *@${num}*:\n` +
      `│\n` +
      `│  _${challenge}_\n` +
      `│\n` +
      `│  _¡No vale rendirse!_\n` +
      `╰──────────────────╯`;

    await sock.sendMessage(
      from,
      { text, mentions: [sender] },
      { quoted: msg }
    );
  },
};
