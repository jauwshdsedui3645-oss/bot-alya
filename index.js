const { startSubbot } = require("./src/connection/connect");

console.log("Iniciando subbot Alya Kujou...");
startSubbot().catch((err) => {
  console.error("Error fatal al iniciar el subbot:", err);
});
