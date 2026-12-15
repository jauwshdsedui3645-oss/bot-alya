const os = require("os");
const config = require("../../config/config");

function formatUptime(seconds) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${d > 0 ? `${d}d ` : ""}${h}h ${m}m ${s}s`;
}

module.exports = {
  name: "stats",
  aliases: ["estado", "ping", "info"],
  description: "Muestra el rendimiento, tiempo activo y estadísticas del bot.",
  async execute({ sock, msg, from }) {
    const start = Date.now();
    const { commands } = require("../../handlers/messageHandler");

    const uniqueCmds = new Set();
    for (const c of commands.values()) {
      uniqueCmds.add(c.name);
    }

    let totalGroups = 0;
    try {
      const groups = await sock.groupFetchAllParticipating();
      totalGroups = Object.keys(groups || {}).length;
    } catch (_) {}

    const usedMemMb = (process.memoryUsage().rss / 1024 / 1024).toFixed(1);
    const totalMemGb = (os.totalmem() / 1024 / 1024 / 1024).toFixed(1);
    const latency = Date.now() - start;

    const text =
      `╭───〔 ✧ 𝐄𝐒𝐓𝐀𝐃𝐎 · 𝐀𝐋𝐘𝐀 ✧ 〕───╮\n` +
      `│  (◕‿◕✿) *${config.botName || "𝐀𝐥𝐲𝐚 𝐊𝐮𝐣𝐨𝐮"}*\n` +
      `│\n` +
      `│  ✦ *Latencia:* ${latency} ms\n` +
      `│  ✦ *Activa:* ${formatUptime(process.uptime())}\n` +
      `│  ✦ *RAM usada:* ${usedMemMb} MB / ${totalMemGb} GB\n` +
      `│  ✦ *Comandos:* ${uniqueCmds.size} activos\n` +
      `│  ✦ *Grupos:* ${totalGroups} conectados\n` +
      `│  ✦ *Modo:* ${config.selfMode ? "Privado (ME)" : "Público (ALL)"}\n` +
      `│  ✦ *Plataforma:* ${os.platform()} (${os.arch()})\n` +
      `╰─────────────────────────╯`;

    await sock.sendMessage(from, { text }, { quoted: msg });
  },
};
