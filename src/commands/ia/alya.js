const fs = require("fs");
const path = require("path");
const axios = require("axios");
const config = require("../../config/config");
const { cleanNumber, getUserTag, unwrapMessage } = require("../../utils/helpers");

const dataDir = path.resolve(process.cwd(), "data");
const memoryFile = path.join(dataDir, "alyaMemory.json");
const accentsFile = path.join(dataDir, "alyaAccents.json");
const MAX_HISTORY_MESSAGES = 14;

const MODELS = [
  "google/gemini-2.0-flash-001",
  "meta-llama/llama-3.3-70b-instruct:free",
  "google/gemini-2.0-flash-lite-001",
  "openai/gpt-4o-mini",
];

function loadJson(filePath) {
  try {
    if (!fs.existsSync(filePath)) return {};
    return JSON.parse(fs.readFileSync(filePath, "utf8")) || {};
  } catch (_) {
    return {};
  }
}

function saveJson(filePath, data) {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error guardando ${path.basename(filePath)}:`, err);
  }
}

function getWorldTimes() {
  const now = new Date();
  const zones = [
    { name: "Venezuela (Caracas)", tz: "America/Caracas" },
    { name: "Colombia / Perú / Ecuador", tz: "America/Bogota" },
    { name: "México (CDMX)", tz: "America/Mexico_City" },
    { name: "Argentina / Chile", tz: "America/Argentina/Buenos_Aires" },
    { name: "España (Madrid)", tz: "Europe/Madrid" },
    { name: "EE.UU. (Nueva York / Miami)", tz: "America/New_York" },
    { name: "Japón (Tokio)", tz: "Asia/Tokyo" },
  ];

  return zones
    .map((z) => {
      const formatted = now.toLocaleString("es-ES", {
        timeZone: z.tz,
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      return `- ${z.name}: ${formatted}`;
    })
    .join("\n");
}

function buildSystemPrompt(userTag, isUserOwner, userAccent) {
  const worldClock = getWorldTimes();

  const accentRule = userAccent
    ? `7. ESTILO DE PAÍS ACTIVADO POR ESTE USUARIO (${userAccent.toUpperCase()}): Adapta tu forma de hablar, expresiones, jerga amigable y modismos al estilo natural de *${userAccent}* (por ejemplo, si es Venezuela usa expresiones bonitas como "chamo/a", "chévere", "qué más", "mi pana", "vale"; si es México "qué onda", "chido", "órale"; si es Argentina "che", "re lindo", "viste"; si es Colombia "parcero/a", "qué más pues", "chévere"; etc.), manteniendo SIEMPRE un tono dulce, educado y 100% libre de groserías.`
    : `7. ESTILO NORMAL: Habla en español neutro, dulce, educado y natural (sin usar modismos marcados de ningún país en particular).`;

  return (
    `Eres Alya Kujou (Alisa Mikhailovna Kujou), una asistente inteligente, dulce, educada y carismática en WhatsApp.\n` +
    `Tu creador es ${config.ownerContact || "+58 04146278396"}. ` +
    `${isUserOwner ? "Estás hablando directamente con tu creador, trátalo con especial cariño y respeto." : `Estás hablando con ${userTag}.`}\n\n` +
    `REGLAS OBLIGATORIAS DE COMPORTAMIENTO:\n` +
    `1. NUNCA digas groserías, insultos, vulgaridades ni palabras ofensivas bajo ninguna circunstancia, incluso si el usuario te provoca.\n` +
    `2. Responde siempre con un tono amable, bonito, cercano y claro, usando kaomojis lindos como (◕‿◕✿), (｡•̀ᴗ-)✧ o (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ sin abusar.\n` +
    `3. Mantén tus respuestas bien estructuradas, fáciles de leer en WhatsApp (usa *negritas* con un solo asterisco) y con la extensión justa.\n` +
    `4. Tienes memoria de la conversación actual con este usuario; úsala para recordar su nombre, gustos y lo que acaban de hablar.\n` +
    `5. Tienes amplio conocimiento sobre historia, ciencia, cultura, tecnología, consejos de vida y espiritualidad/fe (sabes quién es Dios como Creador supremo, fuente de amor, sabiduría y esperanza, y hablas de Él con profundo respeto y reverencia).\n` +
    `6. FECHA, AÑO Y HORA EXACTA EN TIEMPO REAL:\n${worldClock}\n` +
    `Si te preguntan la hora de otro país distinto a esa lista, calcúlala con exactitud usando su diferencia horaria respecto a UTC.\n` +
    `${accentRule}`
  );
}

async function askOpenRouter(messages) {
  const apiKey = config.openRouterKey;
  if (!apiKey) throw new Error("Falta configurar openRouterKey en config.js");

  const endpoint = ["https://openrouter.ai", "api", "v1", "chat", "completions"].join("/");
  let lastError = null;

  for (const model of MODELS) {
    try {
      const { data } = await axios.post(
        endpoint,
        {
          model,
          messages,
          temperature: 0.75,
          max_tokens: 700,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://github.com",
            "X-Title": "Alya Kujou WhatsApp Bot",
          },
          timeout: 30000,
        }
      );

      const reply = data?.choices?.[0]?.message?.content?.trim();
      if (reply) return reply;
    } catch (err) {
      lastError = err?.response?.data?.error?.message || err?.message || err;
    }
  }

  throw new Error(lastError || "Ningún modelo respondió.");
}

module.exports = {
  name: "alya",
  aliases: ["ia", "ai", "gpt"],
  description: "Conversa con Alya Kujou IA (tiene memoria, hora mundial y acentos por país).",
  async execute({ sock, msg, from, sender, args, isOwner }) {
    const unwrapped = unwrapMessage(msg.message);
    const quotedText =
      unwrapped?.extendedTextMessage?.contextInfo?.quotedMessage?.conversation ||
      unwrapped?.extendedTextMessage?.contextInfo?.quotedMessage?.extendedTextMessage?.text ||
      "";

    const userPrompt = args.join(" ").trim();
    const userNum = cleanNumber(sender) || "default";
    const userTag = getUserTag(msg, sender);

    if (/^(limpiar|reset|borrar|clear)$/i.test(userPrompt)) {
      const memory = loadJson(memoryFile);
      delete memory[userNum];
      saveJson(memoryFile, memory);

      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐌𝐞𝐦𝐨𝐫𝐢𝐚 𝐑𝐞𝐢𝐧𝐢𝐜𝐢𝐚𝐝𝐚 ✧ 」\n` +
            `_(◕‿◕✿) Listo, *${userTag}*. He limpiado nuestra conversación anterior para empezar de cero._`,
          mentions: [sender],
        },
        { quoted: msg }
      );
      return;
    }

    const fullQuestion = quotedText
      ? userPrompt
        ? `${userPrompt}\n\n[Mensaje al que responde: "${quotedText}"]`
        : quotedText
      : userPrompt;

    if (!fullQuestion) {
      await sock.sendMessage(
        from,
        {
          text:
            `╭──〔 ✧ 𝐀𝐥𝐲𝐚 𝐊𝐮𝐣𝐨𝐮 · 𝐈𝐀 ✧ 〕──╮\n` +
            `│  (◕‿◕✿)\n` +
            `│  _¡Hola! Escribe tu pregunta después del comando._\n` +
            `│  ◈ *Ejemplo:* \`/Alya hola, ¿qué hora es en Venezuela?\`\n` +
            `│  ◈ *Activar acento:* \`/actalya venezuela\`\n` +
            `│  ◈ *Quitar acento:* \`/alyaclear\`\n` +
            `╰──────────────────────────╯`,
        },
        { quoted: msg }
      );
      return;
    }

    await sock.sendMessage(from, { react: { text: "💭", key: msg.key } }).catch(() => {});

    try {
      const memory = loadJson(memoryFile);
      const accents = loadJson(accentsFile);
      const userAccent = accents[userNum] || null;

      if (!Array.isArray(memory[userNum])) memory[userNum] = [];

      const history = memory[userNum].slice(-MAX_HISTORY_MESSAGES);
      const apiMessages = [
        { role: "system", content: buildSystemPrompt(userTag, isOwner, userAccent) },
        ...history,
        { role: "user", content: fullQuestion },
      ];

      const reply = await askOpenRouter(apiMessages);

      memory[userNum].push(
        { role: "user", content: fullQuestion },
        { role: "assistant", content: reply }
      );
      if (memory[userNum].length > MAX_HISTORY_MESSAGES) {
        memory[userNum] = memory[userNum].slice(-MAX_HISTORY_MESSAGES);
      }
      saveJson(memoryFile, memory);

      const formattedReply =
        `╭──〔 ✧ *𝐀𝐥𝐲𝐚 𝐊𝐮𝐣𝐨𝐮* ✧ 〕──╮\n\n` +
        `${reply}\n\n` +
        `╰───────────────────────╯`;

      await sock.sendMessage(
        from,
        {
          text: formattedReply,
          mentions: [sender],
        },
        { quoted: msg }
      );

      await sock.sendMessage(from, { react: { text: "✨", key: msg.key } }).catch(() => {});
    } catch (err) {
      console.error("Error en /Alya:", err?.message || err);
      await sock.sendMessage(
        from,
        {
          text:
            "「 ✧ 𝐀𝐯𝐢𝐬𝐨 ✧ 」\n" +
            "_(｡•́︿•̀｡) Tuve un pequeño problemita conectando con mi mente ahora mismo. Intenta preguntarme de nuevo en unos segundos._",
        },
        { quoted: msg }
      );
      await sock.sendMessage(from, { react: { text: "❌", key: msg.key } }).catch(() => {});
    }
  },
};
