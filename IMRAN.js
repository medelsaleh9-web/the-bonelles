module.exports = async ({ api, event }) => {
  const logger = require('./main/catalogs/IMRANC.js')

  const configCustom = {
    autosetbio: {
      status: false,
      bio: `البادئة: ${global.config.PREFIX}`,
      note: 'تغيير النبذة التعريفية للبوت تلقائياً'
    },
    greetings: {
      status: false,
      morning: `صباح الخير للجميع، يوم مبارك سعيد 🌅`,
      afternoon: `الظهيرة مباركة، لا تنسوا الغداء 🍽️`,
      evening: `مساء الخير على الجميع 🌙`,
      sleep: `تصبحون على خير، وقت النوم 😴`,
      note: 'تحيات صباحية ومسائية — المنطقة الزمنية الخليج/الرياض'
    },
    autoDeleteCache: {
      status: true,
      time: 10,
      note: 'حذف الكاش تلقائياً كل 10 دقائق'
    },
    autoRestart: {
      status: false,
      time: 60,
      note: 'إعادة تشغيل البوت تلقائياً كل 60 دقيقة لتجنب المشاكل'
    },
    accpetPending: {
      status: false,
      time: 10,
      note: 'قبول الرسائل المعلقة تلقائياً'
    }
  };

  function autosetbio(config) {
    if (!config.status) return;
    try {
      api.changeBio(config.bio, (err) => {
        if (err) return logger(`خطأ في تغيير النبذة: ${err}`, 'setbio');
        logger(`تم تغيير النبذة إلى: ${config.bio}`, 'setbio');
      });
    } catch (error) {
      logger(`خطأ غير متوقع في النبذة: ${error}`, 'setbio');
    }
  }

  function greetings(config) {
    if (!config.status) return;
    try {
      const schedule = [
        { timer: '05:00', message: config.morning },
        { timer: '12:00', message: config.afternoon },
        { timer: '18:00', message: config.evening },
        { timer: '22:00', message: config.sleep }
      ];
      setInterval(() => {
        const moment = require('moment-timezone');
        const now = moment().tz('Asia/Riyadh').format('HH:mm');
        const match = schedule.find(s => s.timer === now);
        if (match && global.data && global.data.allThreadID) {
          global.data.allThreadID.forEach(tid => {
            try { api.sendMessage(match.message, tid); } catch (e) {}
          });
        }
      }, 60000);
    } catch (error) {
      logger(`خطأ في التحيات: ${error}`, 'greetings');
    }
  }

  function autoDeleteCache(config) {
    if (!config.status) return;
    const { exec } = require('child_process');
    setInterval(() => {
      exec(
        'rm -rf ../../scripts/commands/cache && mkdir -p ../../scripts/commands/cache && rm -rf ../../scripts/events/cache && mkdir -p ../../scripts/events/cache',
        (error, stdout, stderr) => {
          if (error) return logger(`خطأ في الكاش: ${error}`, 'cache');
          logger('تم حذف الكاش بنجاح', 'cache');
        }
      );
    }, config.time * 60 * 1000);
  }

  function autoRestart(config) {
    if (!config.status) return;
    setTimeout(() => {
      logger('إعادة تشغيل تلقائية...', 'restart');
      process.exit(1);
    }, config.time * 60 * 1000);
  }

  function accpetPending(config) {
    if (!config.status) return;
    setInterval(async () => {
      try {
        const list = [
          ...(await api.getThreadList(1, null, ['PENDING'])),
          ...(await api.getThreadList(1, null, ['OTHER']))
        ];
        if (list[0]) {
          api.sendMessage('تمت الموافقة على هذه المحادثة تلقائياً.', list[0].threadID);
        }
      } catch (e) {}
    }, config.time * 60 * 1000);
  }

  autosetbio(configCustom.autosetbio);
  greetings(configCustom.greetings);
  autoDeleteCache(configCustom.autoDeleteCache);
  autoRestart(configCustom.autoRestart);
  accpetPending(configCustom.accpetPending);
};
