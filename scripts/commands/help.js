module.exports.config = {
  name: "help",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "the boneless",
  description: "قائمة الأوامر المتاحة",
  category: "System",
  prefix: true,
  usages: "",
  cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID } = event;
  const PREFIX = global.config?.PREFIX || "-";

  const commands = [
    {
      category: "👑  الملاك",
      emoji: "👹",
      list: [
        { name: "عبد",   desc: "اجعل عضواً خادماً — رد على رسالته" },
        { name: "اوروا", desc: "غيّر اسم الكروب واحمه من التغيير" },
        { name: "غراب",  desc: "أرسل رسالة الملك كل 30 ثانية" },
        { name: "نيم",   desc: "غيّر كنية الجميع دفعة واحدة" },
      ]
    },
    {
      category: "🤖  البوت",
      emoji: "⚙️",
      list: [
        { name: "uptime", desc: "حالة البوت والموارد والإحصائيات" },
        { name: "help",   desc: "هذه القائمة" },
      ]
    }
  ];

  const border  = "━━━━━━━━━━━━━━━━━━━━━━━━━━";
  const topLine = "╔" + border + "╗";
  const botLine = "╚" + border + "╝";
  const mid     = "╠" + border + "╣";

  let msg = "";
  msg += `\n${topLine}\n`;
  msg += `║  💀  T H E  B O N E L E S S  💀  ║\n`;
  msg += `║     المساعد الذي لا يُكسر أبداً     ║\n`;
  msg += `${mid}\n`;
  msg += `║  البادئة: ${PREFIX}   │  أوامر نشطة: ${commands.reduce((a, c) => a + c.list.length, 0)}  ║\n`;
  msg += `${mid}\n`;

  for (const cat of commands) {
    msg += `║  ${cat.category}  ║\n`;
    msg += `${mid}\n`;
    for (const cmd of cat.list) {
      const line = `  ${cat.emoji} ${PREFIX}${cmd.name}`;
      const padded = line.padEnd(27);
      msg += `║${padded}║\n`;
      const descLine = `     ↳ ${cmd.desc}`;
      msg += `║${descLine.padEnd(27)}║\n`;
    }
    msg += `${mid}\n`;
  }

  msg += `║  🔥 Events تلقائية:              ║\n`;
  msg += `║  • قل "ivar" → الكشف عن الهوية  ║\n`;
  msg += `║  • إضافته لكروب → يعيّن كنيته   ║\n`;
  msg += `${botLine}\n`;
  msg += `\n      ☠️ لا أحد يكسر العظام ☠️`;

  return api.sendMessage(msg, threadID, messageID);
};
