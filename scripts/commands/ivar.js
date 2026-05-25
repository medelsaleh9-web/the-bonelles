module.exports.config = {
  name: "ivar",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "the boneless",
  description: "يكشف عن هوية البوت عند سماع كلمة ivar",
  category: "Events",
  usages: "",
  cooldowns: 0,
  prefix: false
};

module.exports.handleEvent = async function ({ api, event }) {
  const { threadID, body, type } = event;
  if (!body || (type !== "message" && type !== "message_reply")) return;

  if (body.toLowerCase().includes("ivar")) {
    try {
      await api.sendMessage(
        "im IVAAAAAR THE BONELEEEEEEEEEES U CAN'T TOUCH ME IM A GOD 💀🔱",
        threadID
      );
    } catch (e) {}
  }
};

module.exports.run = async function ({ api, event }) {};
