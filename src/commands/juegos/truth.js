const { cleanNumber } = require("../../utils/helpers");

const TRUTHS = [
  "¿Cuál es el mensaje más vergonzoso que has enviado por error?",
  "¿Quién de este grupo te cae mejor y por qué?",
  "¿Cuál ha sido tu mayor locura por alguien que te gustaba?",
  "¿Qué es lo primero que harías si te ganaras la lotería hoy?",
  "¿Alguna vez fingiste estar enfermo/a para no salir o no ir a estudiar/trabajar?",
  "¿Cuál es tu anime o serie favorita que te da pena admitir?",
  "¿Qué secreto nunca le has contado ni a tu mejor amigo/a?",
  "¿A quién de este grupo le confiarías tu teléfono desbloqueado por 10 minutos?",
  "¿Cuál fue tu peor cita o experiencia romántica?",
  "¿Qué harías si fueras invisible por un día completo?",
];

module.exports = {
  name: "truth",
  aliases: ["verdad"],
  description: "Lanza una pregunta de Verdad aleatoria.",
  async execute({ sock, msg, from, sender }) {
    const num = cleanNumber(sender);
    const question = TRUTHS[Math.floor(Math.random() * TRUTHS.length)];

    const text =
      `╭───〔 ✧ 𝐕𝐄𝐑𝐃𝐀𝐃 ✧ 〕───╮\n` +
      `│  (｀・ω・´) Para *@${num}*:\n` +
      `│\n` +
      `│  _${question}_\n` +
      `│\n` +
      `│  _¡Responde con total sinceridad!_\n` +
      `╰───────────────────╯`;

    await sock.sendMessage(
      from,
      { text, mentions: [sender] },
      { quoted: msg }
    );
  },
};
