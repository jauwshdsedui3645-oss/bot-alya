module.exports = {
  name: "welcome",
  aliases: ["bienvenida", "wel"],
  description: "Activa o desactiva los mensajes de bienvenida y despedida en el grupo.",
  async execute({ sock, msg, from, args, welcomeGroups, saveGroupSettings }) {
    const option = (args[0] || "").toLowerCase();
    let enable;

    if (option === "on" || option === "activar" || option === "1") {
      enable = true;
    } else if (option === "off" || option === "desactivar" || option === "0") {
      enable = false;
    } else {
      enable = !welcomeGroups.has(from);
    }

    if (enable) {
      welcomeGroups.add(from);
      saveGroupSettings();
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐁𝐢𝐞𝐧𝐯𝐞𝐧𝐢𝐝𝐚 𝐀𝐜𝐭𝐢𝐯𝐚𝐝𝐚 ✧ 」\n` +
            `_(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ Saludaré a cada miembro nuevo y me despediré cuando alguien salga._`,
        },
        { quoted: msg }
      );
    } else {
      welcomeGroups.delete(from);
      saveGroupSettings();
      await sock.sendMessage(
        from,
        {
          text:
            `「 ✧ 𝐁𝐢𝐞𝐧𝐯𝐞𝐧𝐢𝐝𝐚 𝐃𝐞𝐬𝐚𝐜𝐭𝐢𝐯𝐚𝐝𝐚 ✧ 」\n` +
            `_(・ω・)ノ Los mensajes de bienvenida y despedida han sido desactivados._`,
        },
        { quoted: msg }
      );
    }
  },
};
