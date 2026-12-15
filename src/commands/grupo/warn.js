const fs = require("fs");
const path = require("path");
const { cleanNumber, isGroupAdmin, extractTargetUser } = require("../../utils/helpers");

const dataDir = path.resolve(process.cwd(), "data");
const warnsFile = path.join(dataDir, "warns.json");
const MAX_WARNS = 3;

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
  name: "warn",
  aliases: ["advertir", "aviso"],
  description: "Advierte a un miembro (al llegar a 3 advertencias lo expulsa automáticamente).",
  async execute({ sock, msg, from, args }) {
    const botId = sock.user?.id;
    const botIsAdmin = await isGroupAdmin(sock, from, botId);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para advertir y expulsar._" },
        { quoted: msg }
      );
      return;
    }

    const target = extractTargetUser(msg, args);
    if (!target) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐰𝐚𝐫𝐧 ✧ 」\n_Menciona a un usuario (`@usuario`) o responde a su mensaje con `/warn [motivo]`._" },
        { quoted: msg }
      );
      return;
    }

    const targetNum = cleanNumber(target);
    if (targetNum === cleanNumber(botId) || targetNum === cleanNumber(sock.user?.lid)) return;

    const targetIsAdmin = await isGroupAdmin(sock, from, target);
    if (targetIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐀𝐯𝐢𝐬𝐨 ✧ 」\n_(｀・ω・´) No se puede advertir a otro administrador del grupo._" },
        { quoted: msg }
      );
      return;
    }

    const reasonText = args
      .filter((a) => !a.includes("@"))
      .join(" ")
      .trim() || "Incumplimiento de las reglas del grupo";

    const allWarns = loadWarns();
    if (!allWarns[from]) allWarns[from] = {};
    const currentCount = (allWarns[from][targetNum] || 0) + 1;

    if (currentCount >= MAX_WARNS) {
      delete allWarns[from][targetNum];
      saveWarns(allWarns);

      await sock.sendMessage(
        from,
        {
          text:
            `╭──〔 ✧ 𝐋í𝐦𝐢𝐭𝐞 𝐝𝐞 𝐀𝐝𝐯𝐞𝐫𝐭𝐞𝐧𝐜𝐢𝐚𝐬 ✧ 〕──╮\n` +
            `│  (ノಠ益ಠ)ノ彡┻━┻\n` +
            `│  *Usuario:* @${targetNum}\n` +
            `│  *Advertencias:* \`${MAX_WARNS}/${MAX_WARNS}\`\n` +
            `│  *Motivo:* ${reasonText}\n` +
            `│  _Has alcanzado el límite y serás expulsado del grupo._\n` +
            `╰───────────────────────────╯`,
          mentions: [target],
        },
        { quoted: msg }
      );

      await sock.groupParticipantsUpdate(from, [target], "remove");
      return;
    }

    allWarns[from][targetNum] = currentCount;
    saveWarns(allWarns);

    await sock.sendMessage(
      from,
      {
        text:
          `╭──〔 ✧ 𝐀𝐝𝐯𝐞𝐫𝐭𝐞𝐧𝐜𝐢𝐚 ✧ 〕──╮\n` +
          `│  (｀・ω・´)\n` +
          `│  *Usuario:* @${targetNum}\n` +
          `│  *Total:* \`${currentCount}/${MAX_WARNS}\`\n` +
          `│  *Motivo:* ${reasonText}\n` +
          `╰───────────────────────╯`,
        mentions: [target],
      },
      { quoted: msg }
    );
  },
};
