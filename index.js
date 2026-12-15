const http = require("http");
const QRCode = require("qrcode");
const { startSubbot, getConnectionStatus } = require("./src/connection/connect");

const port = process.env.PORT || 3000;

http.createServer(async (req, res) => {
  const { qr, connected } = getConnectionStatus();

  if (connected) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end("<h1>✅ Subbot Alya Kujou conectado y funcionando</h1>");
  }

  if (qr) {
    try {
      const qrImage = await QRCode.toDataURL(qr);
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(`
        <html>
          <head><meta http-equiv="refresh" content="15"></head>
          <body style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;background:#111;color:#fff;">
            <h2>Escanea este QR en WhatsApp</h2>
            <p>Dispositivos vinculados &gt; Vincular un dispositivo</p>
            <img src="${qrImage}" alt="QR" style="width:280px;height:280px;border-radius:10px;" />
            <p><small>La página se actualiza cada 15 segundos automáticamente.</small></p>
          </body>
        </html>
      `);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "text/plain" });
      return res.end("Error generando imagen QR");
    }
  }

  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end("<h2>⏳ Iniciando bot y generando código QR... Recarga en 5 segundos.</h2>");
}).listen(port, () => {
  console.log(`Servidor web escuchando en el puerto ${port}`);
});

console.log("Iniciando subbot Alya Kujou...");
startSubbot().catch((err) => {
  console.error("Error fatal al iniciar el subbot:", err);
});
