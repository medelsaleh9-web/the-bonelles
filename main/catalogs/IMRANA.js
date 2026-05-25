console.clear();
const { spawn } = require("child_process");
const express = require("express");
const fs = require("fs");
const app = express();
const chalk = require('chalk');
const logger = require("./IMRANC.js");
const path = require('path');
const PORT = process.env.PORT || 8080;

const CONFIG_PATH = path.join(__dirname, '../../Config.json');
const APPSTATE_PATH = path.join(__dirname, '../../appstate.json');
const DASHBOARD_PATH = path.join(__dirname, '../../dashboard');

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(DASHBOARD_PATH));

let botProcess = null;
let restartCount = 0;
let isBotRunning = false;
let stopRequested = false;
const MAX_RESTART_DELAY = 30000;

function getRestartDelay() {
  const delay = Math.min(3000 * Math.pow(1.5, restartCount), MAX_RESTART_DELAY);
  return Math.floor(delay);
}

function startBot(message) {
  if (message) logger(message, "starting");
  console.log(chalk.blue('DEPLOYING MAIN SYSTEM'));

  botProcess = spawn("node", ["--trace-warnings", "--async-stack-traces", "IMRANB.js"], {
    cwd: __dirname,
    stdio: "inherit",
    shell: true
  });

  isBotRunning = true;
  stopRequested = false;

  botProcess.on("close", (codeExit) => {
    isBotRunning = false;
    if (stopRequested) {
      logger("البوت متوقف بشكل يدوي.", "stop");
      return;
    }
    const delay = getRestartDelay();
    restartCount++;
    logger(`البوت توقف (exit: ${codeExit}) — إعادة التشغيل خلال ${delay / 1000}s... (محاولة #${restartCount})`, "restart");
    setTimeout(() => startBot(), delay);
  });

  botProcess.on("error", function(error) {
    logger("حدث خطأ غير متوقع: " + JSON.stringify(error), "error");
  });
}

function authenticate(req, res, next) {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    const password = req.headers['x-password'] || req.body?.password;
    if (!password || password !== config.DASHBOARD_PASSWORD) {
      return res.status(401).json({ error: 'كلمة المرور غير صحيحة' });
    }
    next();
  } catch (e) {
    res.status(500).json({ error: 'خطأ في قراءة الإعدادات' });
  }
}

app.get('/api/status', (req, res) => {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    res.json({
      running: isBotRunning,
      uptime: process.uptime(),
      botName: config.BOTNAME || 'the boneless',
      prefix: config.PREFIX || '!',
      restarts: restartCount,
      admins: config.ADMINBOT || []
    });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/appstate', authenticate, (req, res) => {
  try {
    const cookies = req.body.cookies;
    if (!cookies || !Array.isArray(cookies)) {
      return res.status(400).json({ error: 'تنسيق الكوكيز غير صحيح — يجب أن يكون مصفوفة JSON' });
    }
    fs.writeFileSync(APPSTATE_PATH, JSON.stringify(cookies, null, 2));
    if (botProcess) botProcess.kill('SIGTERM');
    restartCount = 0;
    res.json({ success: true, message: 'تم تحديث الكوكيز، جاري إعادة تشغيل البوت...' });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/add', authenticate, (req, res) => {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    const uid = String(req.body.uid || '').trim();
    if (!uid) return res.status(400).json({ error: 'أدخل معرف المستخدم' });
    if (!config.ADMINBOT.includes(uid)) {
      config.ADMINBOT.push(uid);
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
    }
    res.json({ success: true, admins: config.ADMINBOT, message: `تمت إضافة ${uid} كمشرف` });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/remove', authenticate, (req, res) => {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    const uid = String(req.body.uid || '').trim();
    config.ADMINBOT = config.ADMINBOT.filter(id => id !== uid);
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
    res.json({ success: true, admins: config.ADMINBOT, message: `تمت إزالة ${uid}` });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/restart', authenticate, (req, res) => {
  stopRequested = false;
  restartCount = 0;
  if (botProcess) botProcess.kill('SIGTERM');
  res.json({ success: true, message: 'جاري إعادة تشغيل البوت...' });
});

app.post('/api/stop', authenticate, (req, res) => {
  stopRequested = true;
  if (botProcess) botProcess.kill('SIGTERM');
  isBotRunning = false;
  res.json({ success: true, message: 'تم إيقاف البوت' });
});

app.get('/ping', (req, res) => {
  res.json({ status: 'alive', bot: 'the boneless', uptime: process.uptime() });
});

app.listen(PORT, () => {
  logger.loader(`تم تشغيل الخادم على المنفذ ${chalk.blueBright(PORT)}`);
  startBot();
});
