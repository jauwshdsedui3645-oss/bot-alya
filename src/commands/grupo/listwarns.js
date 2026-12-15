const fs = require("fs");
const path = require("path");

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

module.exports = {
  name: "listwarns",
  aliases: ["warns", "advertencias"],
  description: "Muestra la lista de miembros que tienen advertencias activas en el grupo.",
  async execute({ sock, msg, from }) {
    const allWarns = loadWarns();
    const groupWarns = allWarns[from] || {};
    const entries = Object.entries(groupWarns).filter(([, count]) => count > 0);

    if (entries.length === 0) {
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐋𝐢𝐬𝐭𝐚 𝐝𝐞 𝐀𝐝𝐯𝐞𝐫𝐭𝐞𝐧𝐜𝐢𝐚𝐬 ✧ 」\n` +
            `_(◕‿◕✿) Ningún miembro tiene advertencias activas en este grupo._`,
        },
        { quoted: msg }
      );
      return;
    }

    const mentions = [];
    const lines = entries.map(([num, count], i) => {
      mentions.push(`${num}@s.whatsapp.net`);
      return `│ ${i + 1}. @${num} — \`${count}/3 advertencias\``;
    });

    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐀𝐝𝐯𝐞𝐫𝐭𝐞𝐧𝐜𝐢𝐚𝐬 𝐀𝐜𝐭𝐢𝐯𝐚𝐬 ✧ 〕──╮\n` +
          `${lines.join("\n")}\n` +
          `╰──────────────────────────╯`,
        mentions,
      },
      { quoted: msg }
    );
  },
};
