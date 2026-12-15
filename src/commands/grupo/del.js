const { isGroupAdmin, unwrapMessage } = require("../../utils/helpers");

module.exports = {
  name: "del",
  aliases: ["delete", "borrar", "eliminar"],
  description: "Elimina un mensaje del grupo al responderle con /del.",
  async execute({ sock, msg, from }) {
    const botIsAdmin = await isGroupAdmin(sock, from, sock.user?.id);
    if (!botIsAdmin) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐄𝐫𝐫𝐨𝐫 ✧ 」\n_(｡•́︿•̀｡) Necesito ser *administrador* del grupo para borrar mensajes de otros._" },
        { quoted: msg }
      );
      return;
    }

    const unwrapped = unwrapMessage(msg.message);
    const ctx = unwrapped?.extendedTextMessage?.contextInfo;

    if (!ctx?.stanzaId) {
      await sock.sendMessage(
        from,
        { text: "「 ✧ 𝐔𝐬𝐨 𝐝𝐞 /𝐝𝐞𝐥 ✧ 」\n_Responde al mensaje que quieres eliminar usando `/del`._" },
        { quoted: msg }
      );
      return;
    }

    const targetKey = {
      remoteJid: from,
      fromMe: false,
      id: ctx.stanzaId,
      participant: ctx.participant,
    };

    await sock.sendMessage(from, { delete: targetKey });
    await sock.sendMessage(from, { delete: msg.key }).catch(() => {});
  },
};
