const http = require("http");
const { startSubbot } = require("./src/connection/connect");

// Servidor web mínimo para que Render detecte el puerto abierto y no reinicie el bot
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Subbot Alya Kujou activo");
}).listen(port, () => {
  console.log(`Servidor web escuchando en el puerto ${port}`);
});

console.log("Iniciando subbot Alya Kujou...");
startSubbot().catch((err) => {
  console.error("Error fatal al iniciar el subbot:", err);
});
