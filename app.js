const dateInput = document.getElementById("dateInput");
const timeInput = document.getElementById("timeInput");
const birthInput = document.getElementById("birthInput");
const rangeInput = document.getElementById("rangeInput");
const methodInput = document.getElementById("methodInput");
const budgetInput = document.getElementById("budgetInput");

const generateBtn = document.getElementById("generateBtn");
const resultSection = document.getElementById("resultSection");

const dailyEnergy = document.getElementById("dailyEnergy");
const mainNumber = document.getElementById("mainNumber");
const backupNumbers = document.getElementById("backupNumbers");
const luckLevel = document.getElementById("luckLevel");
const scoreText = document.getElementById("scoreText");
const meterFill = document.getElementById("meterFill");
const reasonText = document.getElementById("reasonText");
const adviceText = document.getElementById("adviceText");

const copyBtn = document.getElementById("copyBtn");
const saveBtn = document.getElementById("saveBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const historyList = document.getElementById("historyList");

const STORAGE_KEY = "scratch_lucky_number_birth_history_v1";

let currentResult = null;

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getNowTime() {
  const now = new Date();
  const hour = String(now.getHours()).padStart(2, "0");
  const minute = String(now.getMinutes()).padStart(2, "0");
  return `${hour}:${minute}`;
}

dateInput.value = getTodayDate();
timeInput.value = getNowTime();

function digitSum(str) {
  return String(str)
    .replace(/\D/g, "")
    .split("")
    .reduce((sum, digit) => sum + Number(digit), 0);
}

function reduceToSingle(num) {
  let value = Math.abs(Number(num) || 0);

  while (value >= 10) {
    value = String(value)
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0);
  }

  return value;
}

function getLifeNumber(birthDate) {
  const sum = digitSum(birthDate);
  return reduceToSingle(sum);
}

function getBirthElement(lifeNumber) {
  if (lifeNumber === 1 || lifeNumber === 6) return "水";
  if (lifeNumber === 2 || lifeNumber === 7) return "火";
  if (lifeNumber === 3 || lifeNumber === 8) return "木";
  if (lifeNumber === 4 || lifeNumber === 9) return "金";
  return "土";
}

function formatNumber(number, range) {
  if (range === "double") {
    return String(number).padStart(2, "0");
  }

  return String(number);
}

function getWuxingName(num) {
  const last = Number(String(num).slice(-1));

  if (last === 1 || last === 6) return "水";
  if (last === 2 || last === 7) return "火";
  if (last === 3 || last === 8) return "木";
  if (last === 4 || last === 9) return "金";
  return "土";
}

function getWuxingText(element) {
  const map = {
    "水": "水象偏流动，适合顺手、轻松、小额试试。",
    "火": "火象偏手气，适合有冲劲，但不宜上头。",
    "木": "木象偏生发，适合把它当作一个小彩头。",
    "金": "金象偏收获，适合看重结果，但仍要克制。",
    "土": "土象偏稳定，适合保守尝试，不宜连续加注。"
  };

  return map[element] || "今日宜平常心。";
}

function getLuckText(score) {
  if (score >= 85) return "手气上扬";
  if (score >= 70) return "小试可行";
  if (score >= 55) return "平稳手气";
  if (score >= 40) return "谨慎尝试";
  return "观望为主";
}

function getAdvice(score, budget) {
  const budgetText = budget > 0
    ? `你填写的今日预算为 ${budget} 元，建议严格控制在预算内。`
    : "建议先设定一个很小的预算，避免临时加注。";

  if (score >= 80) {
    return `今日仪式感分数偏高，可以小额尝试一两张，但不建议连续追买。${budgetText}`;
  }

  if (score >= 60) {
    return `今日整体属于平稳手气，可以当作娱乐体验，不建议把它当作确定机会。${budgetText}`;
  }

  if (score >= 45) {
    return `今日更适合轻松试手，不适合抱太强期待。${budgetText}`;
  }

  return `今日建议以观望和娱乐为主，如果要买，也尽量只买一张体验手气。${budgetText}`;
}

function getMethodOffset(method, todaySeed, birthSeed, lifeNumber) {
  if (method === "meihua") {
    return reduceToSingle(todaySeed + birthSeed) * 7 + lifeNumber * 3;
  }

  if (method === "wuxing") {
    return reduceToSingle(birthSeed * 2 + todaySeed) * 5 + lifeNumber * 6;
  }

  return reduceToSingle(todaySeed * 3 + birthSeed * 2) * 9 + lifeNumber * 8;
}

function generateUniqueBackups(main, max, baseSeed) {
  const backups = [];
  let step = 3;

  while (backups.length < 2) {
    const next = (main + baseSeed + step * (backups.length + 1)) % max;

    if (next !== main && !backups.includes(next)) {
      backups.push(next);
    }

    step += 2;
  }

  return backups;
}

function generateLuckyNumber() {
  const date = dateInput.value;
  const time = timeInput.value;
  const birthDate = birthInput.value;
  const range = rangeInput.value;
  const method = methodInput.value;
  const budget = Number(budgetInput.value) || 0;

  if (!date || !time) {
    alert("请先选择今日日期和当前时间");
    return;
  }

  if (!birthDate) {
    alert("请先填写你的出生日期");
    return;
  }

  const todaySeed = digitSum(`${date}${time}`);
  const birthSeed = digitSum(birthDate);
  const lifeNumber = getLifeNumber(birthDate);
  const birthElement = getBirthElement(lifeNumber);

  const methodOffset = getMethodOffset(method, todaySeed, birthSeed, lifeNumber);
  const totalSeed = todaySeed * 11 + birthSeed * 17 + lifeNumber * 23 + methodOffset;

  const max = range === "double" ? 100 : 10;
  const main = Math.abs(totalSeed) % max;
  const backups = generateUniqueBackups(main, max, todaySeed + birthSeed + lifeNumber);

  const score = 35 + Math.abs(totalSeed % 61);
  const resultElement = getWuxingName(main);
  const luck = getLuckText(score);

  const formattedMain = formatNumber(main, range);
  const formattedBackups = backups.map(num => formatNumber(num, range));

  const methodNameMap = {
    meihua: "梅花起数感",
    wuxing: "五行数字感",
    mix: "综合仪式感"
  };

  const reason = `今日输入为 ${date} ${time}，你的出生日期为 ${birthDate}。系统先提取今日数字起数 ${todaySeed}，再结合出生日期起数 ${birthSeed}，推得你的生命数字为 ${lifeNumber}，对应五行偏向「${birthElement}」。本次使用「${methodNameMap[method]}」，综合今日时点与出生数字能量后，得到主推尾号 ${formattedMain}。该尾号对应五行「${resultElement}」，${getWuxingText(resultElement)}`;

  const advice = getAdvice(score, budget);

  currentResult = {
    id: Date.now(),
    createdAt: new Date().toLocaleString("zh-CN"),
    date,
    time,
    birthDate,
    range,
    method: methodNameMap[method],
    main: formattedMain,
    backups: formattedBackups,
    score,
    luck,
    lifeNumber,
    birthElement,
    resultElement,
    reason,
    advice
  };

  renderResult(currentResult);
}

function renderResult(result) {
  resultSection.classList.add("show");

  dailyEnergy.textContent = result.luck;
  mainNumber.textContent = result.main;
  mainNumber.classList.remove("pop");
  void mainNumber.offsetWidth;
  mainNumber.classList.add("pop");

  luckLevel.textContent = result.luck;
  scoreText.textContent = `${result.score} / 100`;
  meterFill.style.width = `${result.score}%`;

  backupNumbers.innerHTML = result.backups.map(num => `<span>${num}</span>`).join("");

  reasonText.textContent = result.reason;
  adviceText.textContent = result.advice;

  resultSection.scrollIntoView({ behavior: "smooth" });
}

function copyResult() {
  if (!currentResult) {
    alert("请先生成幸运尾号");
    return;
  }

  const text = `
刮刮乐幸运尾号参考

今日日期：${currentResult.date}
当前时间：${currentResult.time}
出生日期：${currentResult.birthDate}

生命数字：${currentResult.lifeNumber}
出生五行偏向：${currentResult.birthElement}

今日主推尾号：${currentResult.main}
备选尾号：${currentResult.backups.join("、")}
幸运指数：${currentResult.score} / 100
今日手气：${currentResult.luck}

起数说明：
${currentResult.reason}

今日提示：
${currentResult.advice}

仅供娱乐和仪式感参考，不构成中奖预测。请理性购彩，小额娱乐。
`.trim();

  navigator.clipboard.writeText(text).then(() => {
    alert("已复制结果");
  }).catch(() => {
    alert("复制失败，可以手动选择页面文字复制");
  });
}

function loadHistory() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveHistory() {
  if (!currentResult) {
    alert("请先生成幸运尾号");
    return;
  }

  const history = loadHistory();
  history.unshift(currentResult);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));

  renderHistory();
  alert("已保存本次记录");
}

function renderHistory() {
  const history = loadHistory();

  if (history.length === 0) {
    historyList.innerHTML = `<p class="empty">暂无历史记录</p >`;
    return;
  }

  historyList.innerHTML = history.map(item => `
    <div class="history-item">
      <h3>${item.date} ${item.time} · 主推尾号 ${item.main}</h3>
      <p><strong>出生日期：</strong>${item.birthDate}</p >
      <p><strong>生命数字：</strong>${item.lifeNumber} · ${item.birthElement}</p >
      <p><strong>备选尾号：</strong>${item.backups.join("、")}</p >
      <p><strong>幸运指数：</strong>${item.score} / 100 · ${item.luck}</p >
      <p><strong>起数方式：</strong>${item.method}</p >
      <p><strong>提示：</strong>${item.advice}</p >
    </div>
  `).join("");
}

function clearHistory() {
  const history = loadHistory();

  if (history.length === 0) {
    alert("当前没有历史记录");
    return;
  }

  if (!confirm("确定清空全部历史记录吗？")) return;

  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
}

generateBtn.addEventListener("click", generateLuckyNumber);
copyBtn.addEventListener("click", copyResult);
saveBtn.addEventListener("click", saveHistory);
clearHistoryBtn.addEventListener("click", clearHistory);

renderHistory();
