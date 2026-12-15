const fs = require("fs");
const path = require("path");
const config = require("../config/config");
const {
  isOwner,
  isGroupAdmin,
  invalidateGroupCache,
  cleanNumber,
  normalizeParticipantJid,
  isAnyStickerMessage,
  extractText,
  unwrapMessage,
} = require("../utils/helpers");

const commands = new Map();
const commandsBaseDir = path.join(__dirname, "..", "commands");
const dataDir = path.join(__dirname, "..", "..", "data");
const groupDataFile = path.join(dataDir, "groupSettings.json");

const antilinkGroups = new Set();
const antistickerGroups = new Set();
const antiaudioGroups = new Set();
const welcomeGroups = new Set();
const mutedUsers = new Map();

let deleteQueue = Promise.resolve();
function safeDeleteMessage(sock, jid, key) {
  deleteQueue = deleteQueue
    .then(async () => {
      await sock.sendMessage(jid, { delete: key });
      await new Promise((r) => setTimeout(r, 350));
    })
    .catch(() => {});
  return deleteQueue;
}

function loadGroupSettings() {
  try {
    if (!fs.existsSync(groupDataFile)) return;
    const raw = JSON.parse(fs.readFileSync(groupDataFile, "utf8"));
    if (Array.isArray(raw.antilink)) raw.antilink.forEach((g) => antilinkGroups.add(g));
    if (Array.isArray(raw.antisticker)) raw.antisticker.forEach((g) => antistickerGroups.add(g));
    if (Array.isArray(raw.antiaudio)) raw.antiaudio.forEach((g) => antiaudioGroups.add(g));
    if (Array.isArray(raw.welcome)) raw.welcome.forEach((g) => welcomeGroups.add(g));
    if (raw.muted && typeof raw.muted === "object") {
      for (const [groupJid, users] of Object.entries(raw.muted)) {
        if (Array.isArray(users) && users.length > 0) {
          mutedUsers.set(groupJid, new Set(users));
        }
      }
    }
  } catch (err) {
    console.error("Error cargando groupSettings.json:", err);
  }
}

function saveGroupSettings() {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    const mutedObj = {};
    for (const [groupJid, set] of mutedUsers.entries()) {
      if (set.size > 0) mutedObj[groupJid] = Array.from(set);
    }
    const payload = {
      antilink: Array.from(antilinkGroups),
      antisticker: Array.from(antistickerGroups),
      antiaudio: Array.from(antiaudioGroups),
      welcome: Array.from(welcomeGroups),
      muted: mutedObj,
    };
    fs.writeFileSync(groupDataFile, JSON.stringify(payload, null, 2));
  } catch (err) {
    console.error("Error guardando groupSettings.json:", err);
  }
}

loadGroupSettings();

function loadCommands(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      loadCommands(fullPath);
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      const cmd = require(fullPath);
      if (cmd && cmd.name) {
        cmd.category = path.basename(dir);
        commands.set(cmd.name.toLowerCase(), cmd);
        if (Array.isArray(cmd.aliases)) {
          for (const alias of cmd.aliases) {
            commands.set(alias.toLowerCase(), cmd);
          }
        }
      }
    }
  }
}

loadCommands(commandsBaseDir);

async function sendUnknownCommandReply(sock, from, msg, sender, rawCommand) {
  const vcard =
    "BEGIN:VCARD\n" +
    "VERSION:3.0\n" +
    "N:;NON-EXISTENT COMMAND;;;\n" +
    "FN:NON-EXISTENT COMMAND\n" +
    "TEL;type=CELL;type=VOICE;waid=0:+0\n" +
    "END:VCARD";

  const quotedContact = {
    key: {
      fromMe: false,
      participant: "0@s.whatsapp.net",
      remoteJid: from,
    },
    message: {
      contactMessage: {
        displayName: "NON-EXISTENT COMMAND",
        vcard,
      },
    },
  };

  await sock
    .sendMessage(
      from,
      {
        text:
          `(՞..՞) *El comando ${rawCommand} no existe,*\n` +
          `*para ver los comandos usa:*\n` +
          `┃ *${config.prefix}menu*`,
      },
      { quoted: quotedContact }
    )
    .catch(() => {});
}

const LINK_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+|chat\.whatsapp\.com\/[^\s]+|wa\.me\/[^\s]+|t\.me\/[^\s]+)/i;

async function getUserProfilePicture(sock, participantJid, num) {
  const candidates = [];
  if (num) candidates.push(`${num}@s.whatsapp.net`);
  if (participantJid && !candidates.includes(participantJid)) {
    candidates.push(participantJid);
  }

  for (const jid of candidates) {
    try {
      const url = await sock.profilePictureUrl(jid, "image");
      if (url) return { url };
    } catch (_) {}
  }

  const fallbackImg = path.join(dataDir, "menu.jpg");
  if (fs.existsSync(fallbackImg)) {
    return fs.readFileSync(fallbackImg);
  }
  return null;
}

async function handleGroupParticipants(sock, update) {
  try {
    const groupJid = update.id;
    if (!groupJid) return;
    invalidateGroupCache(groupJid);

    if (!welcomeGroups.has(groupJid)) return;
    if (update.action !== "add" && update.action !== "remove") return;

    const metadata = await sock.groupMetadata(groupJid);
    const groupName = metadata?.subject || "el grupo";
    const totalMembers = metadata?.participants?.length || 0;
    const rawDesc = (metadata?.desc || "").trim();
    const shortDesc = rawDesc
      ? rawDesc.length > 180
        ? `${rawDesc.slice(0, 180)}...`
        : rawDesc
      : "Respeta a todos los miembros y sigue las indicaciones de los administradores.";

    const botNum = cleanNumber(sock.user?.id);
    const botLid = cleanNumber(sock.user?.lid);

    for (const participant of update.participants || []) {
      const participantJid = normalizeParticipantJid(participant);
      const num = cleanNumber(participant);

      if (!participantJid || !num) continue;
      if ((botNum && num === botNum) || (botLid && num === botLid)) continue;

      const ppMedia = await getUserProfilePicture(sock, participantJid, num);

      if (update.action === "add") {
        const welcomeCaption =
          `╭───〔 ✧ 𝐁𝐢𝐞𝐧𝐯𝐞𝐧𝐢𝐝𝐨/𝐚 ✧ 〕───╮\n` +
          `│  (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧\n` +
          `│\n` +
          `│  ¡Hola *@${num}*! Qué alegría tenerte\n` +
          `│  por aquí en *${groupName}*.\n` +
          `│\n` +
          `│  ✦ *Miembros actuales:* ${totalMembers}\n` +
          `│  ✦ *Reglas / Descripción:*\n` +
          `│  _${shortDesc}_\n` +
          `│\n` +
          `│  ¡Preséntate, pásala genial y si\n` +
          `│  necesitas ayuda usa *${config.prefix}menu*!\n` +
          `╰─────────────────────────╯`;

        if (ppMedia) {
          await sock.sendMessage(groupJid, {
            image: ppMedia,
            caption: welcomeCaption,
            mentions: [participantJid],
          });
        } else {
          await sock.sendMessage(groupJid, {
            text: welcomeCaption,
            mentions: [participantJid],
          });
        }
      } else if (update.action === "remove") {
        const byeCaption =
          `╭────〔 ✧ 𝐃𝐞𝐬𝐩𝐞𝐝𝐢𝐝𝐚 ✧ 〕────╮\n` +
          `│  (｡•́︿•̀｡)\n` +
          `│\n` +
          `│  *@${num}* ha abandonado\n` +
          `│  *${groupName}*...\n` +
          `│\n` +
          `│  ✦ *Miembros restantes:* ${totalMembers}\n` +
          `│  _Esperamos volver a verte pronto._\n` +
          `│  _¡Cuídate mucho y éxitos en todo!_\n` +
          `╰─────────────────────────╯`;

        if (ppMedia) {
          await sock.sendMessage(groupJid, {
            image: ppMedia,
            caption: byeCaption,
            mentions: [participantJid],
          });
        } else {
          await sock.sendMessage(groupJid, {
            text: byeCaption,
            mentions: [participantJid],
          });
        }
      }
    }
  } catch (err) {
    console.error("Error en handleGroupParticipants:", err?.message || err);
  }
}
async function handleMessages(sock, upsert) {
  if (upsert.type !== "notify") return;

  for (const msg of upsert.messages) {
    if (!msg.message) continue;

    const from = msg.key.remoteJid;
    if (!from || from === "status@broadcast") continue;

    const isGroup = from.endsWith("@g.us");
    const sender = msg.key.fromMe
      ? sock.user?.id
      : msg.key.participant || msg.key.remoteJid;

    const senderNum = cleanNumber(sender);
    const owner = isOwner(sender, sock.user?.id, msg.key);
    const unwrapped = unwrapMessage(msg.message);
    const text = extractText(msg.message);

    // 1. Moderación automática en grupos (con cola anti rate-overlimit)
    if (isGroup && !msg.key.fromMe && !owner) {
      const groupMuted = mutedUsers.get(from);
      if (groupMuted && groupMuted.has(senderNum)) {
        safeDeleteMessage(sock, from, msg.key);
        continue;
      }

      if (antilinkGroups.has(from) && text && LINK_REGEX.test(text)) {
        const senderIsAdmin = await isGroupAdmin(sock, from, sender);
        if (!senderIsAdmin) {
          safeDeleteMessage(sock, from, msg.key);
          await sock
            .sendMessage(from, {
              text: `「 ✧ 𝐀𝐧𝐭𝐢-𝐋𝐢𝐧𝐤 ✧ 」\n_(｀・ω・´) @${senderNum}, los enlaces no están permitidos en este grupo._`,
              mentions: [sender],
            })
            .catch(() => {});
          continue;
        }
      }

      if (antistickerGroups.has(from) && isAnyStickerMessage(msg)) {
        const senderIsAdmin = await isGroupAdmin(sock, from, sender);
        if (!senderIsAdmin) {
          safeDeleteMessage(sock, from, msg.key);
          continue;
        }
      }

      const isAudio = Boolean(
        unwrapped?.audioMessage ||
        msg.message?.audioMessage
      );

      if (antiaudioGroups.has(from) && isAudio) {
        const senderIsAdmin = await isGroupAdmin(sock, from, sender);
        if (!senderIsAdmin) {
          safeDeleteMessage(sock, from, msg.key);
          continue;
        }
      }
    }

    // 2. Modo privado (/perm me)
    if (config.selfMode && !owner) continue;
    if (!text.startsWith(config.prefix)) continue;

    const parts = text.slice(config.prefix.length).trim().split(/\s+/);
    const rawCommand = parts.shift() || "";
    const commandName = rawCommand.toLowerCase();
    const args = parts;

    if (!commandName || !/^[a-z0-9áéíóúñ]+$/i.test(commandName)) continue;

    const command = commands.get(commandName);

    // 3. Aviso cuando el comando no existe
    if (!command) {
      await sendUnknownCommandReply(sock, from, msg, sender, rawCommand);
      continue;
    }

    // 4. Protección por categoría
    if (command.category === "owner" && !owner) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐀𝐜𝐜𝐞𝐬𝐨 𝐃𝐞𝐧𝐞𝐠𝐚𝐝𝐨 ✧ 」\n_(｀・ω・´) Este comando es exclusivo para mi creador._" },
        { quoted: msg }
      );
      continue;
    }

    if (command.category === "grupo") {
      if (!isGroup) {
        await sock.sendMessage(
          from,
          { text: "「 ✧ 𝐀𝐯𝐢𝐬𝐨 ✧ 」\n_(・ω・) Este comando solo se puede usar dentro de grupos._" },
          { quoted: msg }
        );
        continue;
      }

      const senderIsAdmin = owner || (await isGroupAdmin(sock, from, sender));
      if (!senderIsAdmin) {
        await sock.sendMessage(
          from,
          { text: "「 ✧ 𝐒𝐨𝐥𝐨 𝐀𝐝𝐦𝐢𝐧𝐬 ✧ 」\n_(｀・ω・´) Necesitas ser administrador del grupo para usar este comando._" },
          { quoted: msg }
        );
        continue;
      }
    }

    try {
      await command.execute({
        sock,
        msg,
        from,
        sender,
        args,
        isOwner: owner,
        antilinkGroups,
        antistickerGroups,
        antiaudioGroups,
        welcomeGroups,
        mutedUsers,
        saveGroupSettings,
      });
    } catch (err) {
      console.error(`Error ejecutando ${config.prefix}${commandName}:`, err);
      await sock
        .sendMessage(
          from,
          { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Ocurrió un problema inesperado al ejecutar el comando._" },
          { quoted: msg }
        )
        .catch(() => {});
    }
  }
}

module.exports = { handleMessages, handleGroupParticipants, commands };
