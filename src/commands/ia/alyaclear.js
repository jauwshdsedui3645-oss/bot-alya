const fs = require("fs");
const path = require("path");
const { cleanNumber, getUserTag } = require("../../utils/helpers");

const dataDir = path.resolve(process.cwd(), "data");
const accentsFile = path.join(dataDir, "alyaAccents.json");

function loadAccents() {
  try {
    if (!fs.existsSync(accentsFile)) return {};
    return JSON.parse(fs.readFileSync(accentsFile, "utf8")) || {};
  } catch (_) {
    return {};
  }
}

function saveAccents(accents) {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(accentsFile, JSON.stringify(accents, null, 2));
  } catch (err) {
    console.error("Error guardando alyaAccents.json:", err);
  }
}

module.exports = {
  name: "alyaclear",
  aliases: ["clearacento", "resetacento"],
  description: "Elimina el acento de país establecido y vuelve al modo normal de Alya.",
  async execute({ sock, msg, from, sender }) {
    const userNum = cleanNumber(sender) || "default";
    const userTag = getUserTag(msg, sender);
    const accents = loadAccents();

    if (!accents[userNum]) {
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐀𝐯𝐢𝐬𝐨 ✧ 」\n` +
            `_(・ω・) *${userTag}*, no tenías ningún acento activado. Ya te estoy hablando en mi estilo normal._`,
          mentions: [sender],
        },
        { quoted: msg }
      );
      return;
    }

    const previousCountry = accents[userNum];
    delete accents[userNum];
    saveAccents(accents);

    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐀𝐜𝐞𝐧𝐭𝐨 𝐄𝐥𝐢𝐦𝐢𝐧𝐚𝐝𝐨 ✧ 〕──╮\n` +
          `│  (◕‿◕✿)\n` +
          `│  *Usuario:* ${userTag}\n` +
          `│  *Acento anterior:* \`${previousCountry}\`\n` +
          `│  _¡Listo! Ya limpié tu acento y volveré a hablarte en mi estilo normal de siempre._\n` +
          `╰──────────────────────────╯`,
        mentions: [sender],
      },
      { quoted: msg }
    );
  },
};
