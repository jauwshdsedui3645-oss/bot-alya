const fs = require("fs");
const path = require("path");
const config = require("../../config/config");
const { getUserTag } = require("../../utils/helpers");

const CATEGORY_ORDER = [
  "general",
  "ia",
  "descargas",
  "herramientas",
  "juegos",
  "anime",
  "stickers",
  "grupo",
  "owner",
];

const CATEGORY_TITLES = {
  general: "╭──〔 ✧ 𝐆𝐄𝐍𝐄𝐑𝐀𝐋 ✧ 〕──╮",
  ia: "╭──〔 ✧ 𝐈𝐀 · 𝐀𝐋𝐘𝐀 ✧ 〕──╮",
  descargas: "╭──〔 ✧ 𝐃𝐄𝐒𝐂𝐀𝐑𝐆𝐀𝐒 ✧ 〕──╮",
  herramientas: "╭──〔 ✧ 𝐇𝐄𝐑𝐑𝐀𝐌𝐈𝐄𝐍𝐓𝐀𝐒 ✧ 〕──╮",
  juegos: "╭──〔 ✧ 𝐉𝐔𝐄𝐆𝐎𝐒 ✧ 〕──╮",
  anime: "╭──〔 ✧ 𝐀𝐍𝐈𝐌𝐄 · 𝐀𝐂𝐂𝐈𝐎𝐍𝐄𝐒 ✧ 〕──╮",
  stickers: "╭──〔 ✧ 𝐒𝐓𝐈𝐂𝐊𝐄𝐑𝐒 ✧ 〕──╮",
  grupo: "╭──〔 ✧ 𝐆𝐑𝐔𝐏𝐎 · 𝐀𝐃𝐌𝐈𝐍𝐒 ✧ 〕──╮",
  owner: "╭──〔 ✧ 𝐂𝐑𝐄𝐀𝐃𝐎𝐑 ✧ 〕──╮",
};

function getMenuImagePath() {
  const dataDir = path.resolve(process.cwd(), "data");
  const candidates = ["menu.jpg", "menu.jpeg", "menu.png", "menu.webp"];
  for (const file of candidates) {
    const fullPath = path.join(dataDir, file);
    if (fs.existsSync(fullPath)) return fullPath;
  }
  return null;
}

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}h ${m}m ${s}s`;
}

module.exports = {
  name: "menu",
  aliases: ["help", "ayuda", "comandos"],
  description: "Muestra el panel principal de comandos con sus funciones.",
  async execute({ sock, msg, from, sender }) {
    const { commands } = require("../../handlers/messageHandler");
    const userTag = getUserTag(msg, sender);

    const grouped = {};
    const seen = new Set();

    for (const cmd of commands.values()) {
      if (seen.has(cmd.name)) continue;
      seen.add(cmd.name);

      const cat = (cmd.category || "general").toLowerCase();
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(cmd);
    }

    const modeLabel = config.selfMode ? "Privado (ME)" : "Público (ALL)";
    const uptime = formatUptime(process.uptime());

    let menuText =
      `╔═══════════════════════╗\n` +
      `║   ✧ *${config.botName || "𝐀𝐥𝐲𝐚 𝐊𝐮𝐣𝐨𝐮"}* ✧   ║\n` +
      `╚═══════════════════════╝\n\n` +
      `_(◕‿◕✿) ¡Hola, *${userTag}*! Aquí tienes mi lista de comandos:_\n\n` +
      `◈ *Prefijo:* \`${config.prefix}\`\n` +
      `◈ *Modo:* \`${modeLabel}\`\n` +
      `◈ *Activa:* \`${uptime}\`\n` +
      `◈ *Creador:* ${config.ownerContact || "+58 04146278396"}\n\n`;

    const allCategories = [
      ...CATEGORY_ORDER.filter((c) => grouped[c]),
      ...Object.keys(grouped).filter((c) => !CATEGORY_ORDER.includes(c)),
    ];

    for (const category of allCategories) {
      const cmds = grouped[category];
      const header = CATEGORY_TITLES[category] || `╭──〔 ✧ *${category.toUpperCase()}* ✧ 〕──╮`;
      menuText += `${header}\n`;

      for (const c of cmds) {
        const aliasText =
          Array.isArray(c.aliases) && c.aliases.length > 0
            ? ` _(${c.aliases.map((a) => config.prefix + a).join(", ")})_`
            : "";
        menuText += `│ ✦ *\`${config.prefix}${c.name}\`*${aliasText}\n`;
        menuText += `│   _${c.description || "Sin descripción."}_\n`;
      }
      menuText += `╰───────────────────────╯\n\n`;
    }

    menuText += `_✧ Tip: Responde a una imagen o video con \`${config.prefix}s\` o \`${config.prefix}sa\`._`;

    const imgPath = getMenuImagePath();

    if (imgPath) {
      try {
        await sock.sendMessage(
          from,
          {
            image: { url: imgPath },
            caption: menuText.trim(),
            mentions: [sender],
          },
          { quoted: msg }
        );
        return;
      } catch (err) {
        console.error("❌ Error al enviar foto en menú:", err);
      }
    }

    await sock.sendMessage(
      from,
      {
        text: menuText.trim(),
        mentions: [sender],
      },
      { quoted: msg }
    );
  },
};

