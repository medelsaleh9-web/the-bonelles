module.exports.config = {
  name: "leave",
  version: "1.0.0",
  credits: "the boneless",
  description: "معالج حدث مغادرة الأعضاء",
  eventType: ["log:unsubscribe"]
};

module.exports.run = async function ({ api, event }) {
  const { threadID, logMessageType } = event;
  if (logMessageType !== "log:unsubscribe") return;
};
