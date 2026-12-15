const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const config = require("../config/config");
const { handleMessages, handleGroupParticipants } = require("../handlers/messageHandler");

const logger = pino({ level: "silent" });

let currentQR = null;
let isConnected = false;

function getConnectionStatus() {
  return { qr: currentQR, connected: isConnected };
}

async function startSubbot(attempt = 1) {
  const { state, saveCreds } = await useMultiFileAuthState(config.sessionFolder);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    browser: ["Ubuntu", "Chrome", "20.0.04"],
    printQRInTerminal: true,
    markOnlineOnConnect: true,
    syncFullHistory: false,
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      currentQR = qr;
      isConnected = false;
      console.log("📱 Nuevo código QR generado. Ábrelo en tu enlace de Render para escanearlo.");
    }

    if (connection === "open") {
      currentQR = null;
      isConnected = true;
      console.log("✅ Subbot Alya Kujou conectado correctamente.");
    } else if (connection === "close") {
      isConnected = false;
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = statusCode === DisconnectReason.loggedOut;

      console.log(`⚠️ Conexión cerrada (código: ${statusCode || "desconocido"}).`);

      if (loggedOut) {
        currentQR = null;
        console.log("Sesión cerrada en WhatsApp. Borra la carpeta session y vuelve a vincular.");
        return;
      }

      if (attempt >= 5) {
        console.log("Se alcanzó el límite de reintentos automáticos.");
        return;
      }

      const delay = Math.min(attempt * 5000, 20000);
      console.log(`Reintentando en ${delay / 1000}s... (intento ${attempt}/5)`);
      setTimeout(() => {
        startSubbot(attempt + 1);
      }, delay);
    }
  });

  sock.ev.on("messages.upsert", (upsert) => handleMessages(sock, upsert));
  sock.ev.on("group-participants.update", (update) => handleGroupParticipants(sock, update));
}

module.exports = { startSubbot, getConnectionStatus };
