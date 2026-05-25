module.exports.config = {
  name: "جاغوار",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "كاڪو",
  description: "يرد على من يذكر كلمة جاغوار",
  category: "Events",
  prefix: false,
  usages: "",
  cooldowns: 0
};

module.exports.handleEvent = async function({ api, event }) {
  const { threadID, messageID, body, senderID } = event;
  if (!body) return;
  if (body.toLowerCase().includes("جاغوار")) {
    await api.sendMessage("جاغوار اضعف خلق الله 💀", threadID, messageID);
  }
};

module.exports.run = async function() {};
