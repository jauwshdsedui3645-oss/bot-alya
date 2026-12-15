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
  name: "actalya",
  aliases: ["acentoalya", "alyapais"],
  description: "Activa un acento o estilo de país para que Alya te hable así (ej: /actalya venezuela).",
  async execute({ sock, msg, from, sender, args }) {
    const country = args.join(" ").trim();
    const userNum = cleanNumber(sender) || "default";
    const userTag = getUserTag(msg, sender);

    if (!country) {
      const accents = loadAccents();
      const current = accents[userNum];

      await sock.sendMessage(
        from,
        {
          text:
            `╭──〔 ✧ 𝐀𝐜𝐞𝐧𝐭𝐨 𝐝𝐞 𝐀𝐥𝐲𝐚 ✧ 〕──╮\n` +
            `│  (◕‿◕✿)\n` +
            `│  *Tu acento actual:* \`${current || "Normal (Sin acento)"}\`\n` +
            `│  _Es obligatorio escribir un país para activarlo._\n` +
            `│  ◈ *Ejemplo:* \`/actalya venezuela\`\n` +
            `│  ◈ *Quitar acento:* \`/alyaclear\`\n` +
            `╰──────────────────────────╯`,
        },
        { quoted: msg }
      );
      return;
    }

    const formattedCountry =
      country.charAt(0).toUpperCase() + country.slice(1).toLowerCase();

    const accents = loadAccents();
    accents[userNum] = formattedCountry;
    saveAccents(accents);

    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐀𝐜𝐞𝐧𝐭𝐨 𝐀𝐜𝐭𝐢𝐯𝐚𝐝𝐨 ✧ 〕──╮\n` +
          `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧\n` +
          `│  *Usuario:* ${userTag}\n` +
          `│  *Estilo elegido:* \`${formattedCountry}\`\n` +
          `│  _¡Listo! Desde ahora cuando uses \`/alya\`, te responderé con el acento y expresiones típicas de *${formattedCountry}* (solo para ti)._\n` +
          `╰──────────────────────────╯`,
        mentions: [sender],
      },
      { quoted: msg }
    );
  },
};
