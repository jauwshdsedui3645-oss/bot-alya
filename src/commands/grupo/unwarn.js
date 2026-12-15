const fs = require("fs");
const path = require("path");
const { cleanNumber, extractTargetUser } = require("../../utils/helpers");

const dataDir = path.resolve(process.cwd(), "data");
const warnsFile = path.join(dataDir, "warns.json");

function loadWarns() {
  try {
    if (!fs.existsSync(warnsFile)) return {};
    return JSON.parse(fs.readFileSync(warnsFile, "utf8")) || {};
  } catch (_) {
    return {};
  }
}

function saveWarns(data) {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(warnsFile, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error guardando warns.json:", err);
  }
}

module.exports = {
  name: "unwarn",
  aliases: ["quitarwarn", "perdonar"],
  description: "Limpia las advertencias acumuladas de un miembro del grupo.",
  async execute({ sock, msg, from, args }) {
    const target = extractTargetUser(msg, args);
    if (!target) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐮𝐧𝐰𝐚𝐫𝐧 ✧ 」\n_Menciona a un usuario (`@usuario`) o responde a su mensaje._" },
        { quoted: msg }
      );
      return;
    }

    const targetNum = cleanNumber(target);
    const allWarns = loadWarns();

    if (!allWarns[from] || !allWarns[from][targetNum]) {
      await sock.sendMessage(
        from,
        {
          text: `「 ✧ 𝐀𝐯𝐢𝐬𝐨 ✧ 」\n_(・ω・) @${targetNum} no tiene advertencias registradas en este grupo._`,
          mentions: [target],
        },
        { quoted: msg }
      );
      return;
    }

    delete allWarns[from][targetNum];
    saveWarns(allWarns);

    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐀𝐝𝐯𝐞𝐫𝐭𝐞𝐧𝐜𝐢𝐚𝐬 𝐋𝐢𝐦𝐩𝐢𝐚𝐝𝐚𝐬 ✧ 〕──╮\n` +
          `│  (◕‿◕✿)\n` +
          `│  *Usuario:* @${targetNum}\n` +
          `│  *Estado:* \`0/3 advertencias\`\n` +
          `╰───────────────────────────╯`,
        mentions: [target],
      },
      { quoted: msg }
    );
  },
};
