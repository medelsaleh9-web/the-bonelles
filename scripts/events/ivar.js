module.exports.config = {
  name: "ivar",
  version: "1.0.0",
  credits: "the boneless",
  description: "When someone says ivar, the bot reveals itself",
};

module.exports.run = async function ({ api, event }) {
  const { threadID, body, type } = event;

  if (type !== "message" && type !== "message_reply") return;
  if (!body) return;

  if (body.toLowerCase().includes("ivar")) {
    return api.sendMessage(
      "im IVAAAAAR THE BONELEEEEEEEEEES U CAN'T TOUCH ME IM A GOD 💀🔱",
      threadID
    );
  }
};
