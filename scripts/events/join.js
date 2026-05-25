module.exports.config = {
  name: "join",
  version: "1.0.0",
  credits: "the boneless",
  description: "عندما يُضاف البوت لكروب يضع كنيته ivaaar[bot]",
  eventType: ["log:subscribe"]
};

module.exports.run = async function ({ api, event }) {
  const { threadID, logMessageType, logMessageData } = event;

  if (logMessageType !== "log:subscribe") return;

  const botID = String(api.getCurrentUserID());
  const addedIDs = (logMessageData?.addedParticipants || []).map(p =>
    String(p.userFbId || p.id || "")
  );

  if (addedIDs.includes(botID)) {
    try {
      await api.changeNickname("ivaaar[bot]", threadID, botID);
    } catch (e) {}

    try {
      await api.sendMessage(
        `im IVAAAAAR THE BONELEEEEEEEEEES U CAN'T TOUCH ME IM A GOD 💀🔱\n\nالبادئة: ${global.config?.PREFIX || "-"}`,
        threadID
      );
    } catch (e) {}
  }
};
