// shortcut: "CSDL" là mảng trong file này; trần = khi cần multi-user/cloud thì tách JSON/backend.

const majors = [
  { id: "se",  name: "Kỹ thuật phần mềm", en: "Software Engineering", ready: true },
  { id: "cs",  name: "Khoa học máy tính", en: "Computer Science", ready: false },
  { id: "is",  name: "Hệ thống thông tin", en: "Information Systems", ready: false },
  { id: "net", name: "Mạng máy tính và Truyền thông dữ liệu", en: "Networking", ready: false },
  { id: "sec", name: "An toàn thông tin / An ninh mạng", en: "Cyber Security", ready: false },
  { id: "ai",  name: "Trí tuệ nhân tạo", en: "Artificial Intelligence", ready: false },
  { id: "ds",  name: "Khoa học dữ liệu", en: "Data Science", ready: false },
  { id: "ce",  name: "Kỹ thuật máy tính", en: "Computer Engineering", ready: false },
];

const years = [
  { id: 2, label: "Năm 2", note: "Ưu tiên", ready: true },
  { id: 3, label: "Năm 3", note: "Ưu tiên", ready: true },
  { id: 1, label: "Năm 1", note: "Đang cập nhật", ready: false },
  { id: 4, label: "Năm 4", note: "Đang cập nhật", ready: false },
];

// Mốc học kỳ: từ năm đã chọn trở đi (năm 2 → HK3..HK6, năm 3 → HK5..HK6).
const milestones = ["HK3", "HK4", "HK5", "HK6"];
const milestoneInfo = {
  HK3: { year: 2, label: "Năm 2 · học kỳ 1" },
  HK4: { year: 2, label: "Năm 2 · học kỳ 2" },
  HK5: { year: 3, label: "Năm 3 · học kỳ 1" },
  HK6: { year: 3, label: "Năm 3 · học kỳ 2" },
};

// 1 thẻ = { id, name, type: skill|cert|req, milestone, majors, desc, link }
const cards = [
  { id: "git", name: "Git & GitHub", type: "skill", milestone: "HK3", majors: ["se"], desc: "Đủ khi tạo được repo, commit, push và mở PR.", link: "https://docs.github.com/vi/getting-started" },
  { id: "java", name: "Java/OOP cơ bản", type: "skill", milestone: "HK3", majors: ["se"], desc: "Đủ khi viết được class, kế thừa, interface nhỏ.", link: "" },
  { id: "sql", name: "SQL & Cơ sở dữ liệu", type: "skill", milestone: "HK3", majors: ["se", "is", "ds"], desc: "Đủ khi viết được join, group by, index cơ bản.", link: "" },

  { id: "dsa", name: "Cấu trúc dữ liệu & Giải thuật", type: "skill", milestone: "HK4", majors: ["se", "cs", "ai"], desc: "Đủ khi làm được mảng, danh sách liên kết, stack, queue, sort/search.", link: "" },
  { id: "rest", name: "REST API", type: "skill", milestone: "HK4", majors: ["se"], desc: "Đủ khi tự thiết kế endpoint + status code hợp lý.", link: "" },
  { id: "web", name: "Web nền tảng (HTML/CSS/JS)", type: "skill", milestone: "HK4", majors: ["se"], desc: "Đủ khi tự dựng được trang tĩnh có tương tác.", link: "" },

  { id: "test", name: "Kiểm thử unit", type: "skill", milestone: "HK5", majors: ["se"], desc: "Đủ khi có test cho module chính của dự án.", link: "" },
  { id: "docker", name: "Docker cơ bản", type: "skill", milestone: "HK5", majors: ["se"], desc: "Đủ khi đóng gói và chạy app bằng container.", link: "" },
  { id: "cert-cloud", name: "AWS Cloud Practitioner (tuỳ chọn)", type: "cert", milestone: "HK5", majors: ["se"], desc: "Đủ khi hiểu các dịch vụ cloud chính — không bắt buộc.", link: "" },

  { id: "portfolio", name: "2 project cá nhân có README", type: "req", milestone: "HK6", majors: ["se"], desc: "Đủ khi repo sạch, README rõ, demo chạy được.", link: "" },
  { id: "internship", name: "CV + hồ sơ thực tập", type: "req", milestone: "HK6", majors: ["se"], desc: "Đủ khi CV 1 trang, link project + LinkedIn đầy đủ.", link: "" },
];

const STORAGE_KEY = "roadmap-cntt-state";
const state = { major: "se", year: 2, setupDone: false, done: [], hidden: [], custom: [] };
try { Object.assign(state, JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")); } catch (_) {}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
}

const allCards = () => cards.concat(state.custom);
const activeMilestones = () => milestones.filter(m => milestoneInfo[m].year >= state.year);
const visibleCards = () => allCards().filter(c =>
  c.majors.includes(state.major) &&
  !state.hidden.includes(c.id) &&
  milestoneInfo[c.milestone] && milestoneInfo[c.milestone].year >= state.year
);

function show(step) {
  ["setup", "customize", "dashboard"].forEach(s => {
    document.getElementById("step-" + s).hidden = s !== step;
  });
  document.getElementById("progress-panel").hidden = step !== "dashboard";
}

function renderSetup() {
  const mg = document.getElementById("major-grid");
  mg.innerHTML = "";
  majors.forEach(m => {
    const btn = document.createElement("button");
    btn.className = "select-card" + (m.id === state.major ? " selected" : "") + (m.ready ? "" : " disabled-card");
    btn.disabled = !m.ready;
    btn.innerHTML = `<span class="name">${m.name}</span><span class="en">${m.en}</span>
      <span class="state">${m.ready ? "● Chọn" : "○ Đang cập nhật"}</span>`;
    btn.addEventListener("click", () => { state.major = m.id; save(); renderSetup(); });
    mg.appendChild(btn);
  });

  const yg = document.getElementById("year-grid");
  yg.innerHTML = "";
  years.forEach(y => {
    const btn = document.createElement("button");
    btn.className = "select-card year-card" + (y.id === state.year ? " selected" : "") + (y.ready ? "" : " disabled-card");
    btn.disabled = !y.ready;
    btn.innerHTML = `<span class="name">${y.label}</span><span class="state">${y.note}</span>`;
    btn.addEventListener("click", () => { state.year = y.id; save(); renderSetup(); });
    yg.appendChild(btn);
  });
}

function cardBody(c) {
  const link = c.link ? `<a class="card-link" href="${c.link}" target="_blank" rel="noopener">Tài liệu ↗</a> ` : "";
  return `<span class="card-body"><span class="card-name">${c.name}
    <span class="card-type type-${c.type}">${c.type}</span></span>
    <div class="card-desc">${c.desc}</div>${link}</span>`;
}

function buildMilestones(host, withCheckbox, withRemove) {
  host.innerHTML = "";
  const list = visibleCards();
  activeMilestones().forEach(ms => {
    const sec = document.createElement("section");
    sec.className = "milestone";
    sec.innerHTML = `<h3>${ms}</h3><div class="meta">${milestoneInfo[ms].label}</div>`;
    const wrap = document.createElement("div");
    wrap.className = "cards";

    list.filter(c => c.milestone === ms).forEach(c => {
      const row = document.createElement(withCheckbox ? "label" : "div");
      row.className = "card" + (withCheckbox && state.done.includes(c.id) ? " done" : "");
      const input = withCheckbox
        ? `<input type="checkbox" ${state.done.includes(c.id) ? "checked" : ""} data-id="${c.id}">`
        : "";
      const remove = withRemove ? `<button class="remove-btn" data-id="${c.id}" title="Bớt kỹ năng">✕</button>` : "";
      row.innerHTML = input + cardBody(c) + remove;

      const box = row.querySelector("input");
      if (box) box.addEventListener("change", () => {
        box.checked ? state.done.push(c.id) : state.done = state.done.filter(x => x !== c.id);
        save();
        buildMilestones(host, true, false);
        renderProgress();
      });
      const rm = row.querySelector(".remove-btn");
      if (rm) rm.addEventListener("click", () => {
        state.hidden.push(c.id);
        state.done = state.done.filter(x => x !== c.id);
        save();
        renderCustomize();
      });
      wrap.appendChild(row);
    });
    sec.appendChild(wrap);
    host.appendChild(sec);
  });
}

function renderCustomize() {
  const major = majors.find(m => m.id === state.major);
  document.getElementById("customize-title").textContent =
    `Lộ trình đề xuất — ${major.name} · Năm ${state.year}`;
  buildMilestones(document.getElementById("customize-milestones"), false, true);

  const sel = document.getElementById("new-milestone");
  sel.innerHTML = "";
  activeMilestones().forEach(ms => {
    const opt = document.createElement("option");
    opt.value = ms;
    opt.textContent = `${ms} · ${milestoneInfo[ms].label}`;
    sel.appendChild(opt);
  });
}

function renderDashboard() {
  const major = majors.find(m => m.id === state.major);
  document.getElementById("dashboard-title").textContent =
    `Lộ trình của bạn — ${major.name} · Năm ${state.year}`;
  buildMilestones(document.getElementById("dashboard-milestones"), true, false);
  renderProgress();
}

function renderProgress() {
  const list = visibleCards();
  const total = list.length;
  const count = list.filter(c => state.done.includes(c.id)).length;
  const pct = total ? Math.round(count / total * 100) : 0;
  document.getElementById("progress-count").textContent = `${count} / ${total}`;
  document.getElementById("progress-percent").textContent = `${pct}%`;
  document.getElementById("progress-fill").style.width = `${pct}%`;

  const ul = document.getElementById("done-list");
  ul.innerHTML = "";
  list.filter(c => state.done.includes(c.id)).forEach(c => {
    const li = document.createElement("li");
    li.textContent = `${c.milestone} · ${c.name}`;
    ul.appendChild(li);
  });
}

document.getElementById("btn-propose").addEventListener("click", () => {
  state.setupDone = false;
  save();
  renderCustomize();
  show("customize");
});
document.getElementById("btn-back-setup").addEventListener("click", () => {
  renderSetup();
  show("setup");
});
document.getElementById("btn-edit").addEventListener("click", () => {
  renderCustomize();
  show("customize");
});
document.getElementById("btn-finish").addEventListener("click", () => {
  state.setupDone = true;
  save();
  renderDashboard();
  show("dashboard");
});
document.getElementById("add-form").addEventListener("submit", e => {
  e.preventDefault();
  const input = document.getElementById("new-skill");
  const name = input.value.trim();
  if (!name) return;
  state.custom.push({
    id: "custom-" + Date.now(),
    name,
    type: "skill",
    milestone: document.getElementById("new-milestone").value,
    majors: [state.major],
    desc: "Kỹ năng tự thêm vào lộ trình.",
    link: "",
  });
  input.value = "";
  save();
  renderCustomize();
});

if (state.setupDone && state.major && state.year) {
  renderDashboard();
  show("dashboard");
} else {
  renderSetup();
  show("setup");
}
