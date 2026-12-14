/* ونيس — نسخة تجريبية ثابتة (static demo).
   لا سيرفر ولا قاعدة بيانات: كل حساب وكل بياناته في متصفحك وحده. */
const KEY = "wanis_demo_v1";
let DATA = null;

const DEMO_PASSWORD = "demo1234";
const SEED_USERS = {
  "layla@example.invalid": { name: "ليلى (حساب تجريبي)", age: "13-15" },
  "omar@example.invalid": { name: "عمر (حساب تجريبي)", age: "16-18" },
  "nour@example.invalid": { name: "نور (حساب تجريبي)", age: "13-15" },
};

const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDate = (iso, lang) => new Date(iso).toLocaleDateString(lang === "en" ? "en-GB" : "ar-EG");

function seed() {
  const blank = () => ({ journal: [], goals: [], activities: [], chat: [], memory: true, safety: [] });
  const users = {};
  for (const email of Object.keys(SEED_USERS)) users[email] = { ...blank(), ...SEED_USERS[email], password: DEMO_PASSWORD };
  users["layla@example.invalid"].journal = [
    { id: uid(), at: now(), body: "أول يوم أجرّب فيه التطبيق. مش عارف أكتب إيه بصراحة." },
  ];
  users["layla@example.invalid"].goals = [
    { id: uid(), title: "أذكر من غير ما أفتح الموبايل كل شوية", status: "active", milestones: [{ id: uid(), title: "أذاكر ٢٠ دقيقة من غير موبايل", done: true }, { id: uid(), title: "أجرب ٣ أيام ورا بعض", done: false }] },
  ];
  users["omar@example.invalid"].goals = [
    { id: uid(), title: "أنام قبل ١٢", status: "active", milestones: [{ id: uid(), title: "أقفل الشاشة ١١:٣٠", done: false }] },
  ];
  return { lang: "ar", theme: "light", session: null, users };
}

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { return seed(); }
}
let ST = load();
const persist = () => localStorage.setItem(KEY, JSON.stringify(ST));
const t = (k) => (DATA[ST.lang] || DATA.ar)[k] || k;
const me = () => (ST.session ? ST.users[ST.session] : null);
const u = () => ST.users[ST.session];

/* ---------- shared pieces ---------- */
function head() {
  const user = me();
  return `<header class="wrap" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:14px;padding-bottom:12px;border-bottom:1px solid var(--line)">
    <a href="#/" style="display:flex;align-items:baseline;gap:8px;text-decoration:none;color:inherit">
      <span style="font-size:19px;font-weight:600">${esc(t("brand"))}</span>
      <span class="tiny brand-note">${esc(t("brand_note"))}</span>
    </a>
    <div style="display:flex;align-items:center;gap:8px">
      <button class="btn btn-sm btn-secondary" onclick="toggleTheme()">${ST.theme === "dark" ? "◑" : "◐"}</button>
      <button class="btn btn-sm btn-secondary" onclick="toggleLang()">${ST.lang === "ar" ? "EN" : "ع"}</button>
      ${user ? `<a class="btn btn-sm btn-secondary" href="#/app/settings">${esc(t("nav_settings"))}</a>` : `<a class="btn btn-sm" href="#/signin">${esc(t("signin"))}</a>`}
    </div>
  </header>`;
}

function demoNotice(inline) {
  return `<div class="demo-notice" role="status"><span style="color:var(--clay)">●</span><span>${esc(inline ? t("demo_inline") : t("demo_body"))}</span></div>`;
}

function crisisCard() {
  const open = ST._crisisOpen;
  if (!open) {
    return `<div class="card" style="border-color:var(--crisis-line);background:var(--crisis-bg);color:var(--crisis-ink)">
      <p style="font-weight:600;font-size:16px">${esc(t("crisis_title"))}</p>
      <p class="small" style="color:inherit;margin-top:6px">${esc(t("crisis_body"))}</p>
      <button class="btn btn-sm" style="margin-top:12px" onclick="openCrisis()">${esc(t("crisis_open"))}</button>
    </div>`;
  }
  return `<div class="card" style="border-color:var(--crisis-line);background:var(--crisis-bg);color:var(--crisis-ink)">
    <p style="font-weight:600;font-size:16px">${esc(t("crisis_title"))}</p>
    <p class="small" style="color:inherit;margin-top:6px">${esc(t("crisis_body"))}</p>
    <ul class="grid gap-3" style="margin-top:14px">
      <li><strong>${esc(t("crisis_opt1_t"))}</strong><br><span class="small" style="color:inherit">${esc(t("crisis_opt1_d"))}</span></li>
      <li><strong>${esc(t("crisis_opt2_t"))}</strong><br><span class="small" style="color:inherit">${esc(t("crisis_opt2_d"))}</span></li>
      <li><strong>${esc(t("crisis_opt3_t"))}</strong><br><span class="small" style="color:inherit">${esc(t("crisis_opt3_d"))}</span></li>
    </ul>
    <p class="tiny" style="color:inherit;margin-top:12px">${esc(t("crisis_logged"))}</p>
    <button class="btn btn-sm btn-secondary" style="margin-top:12px" onclick="closeCrisis()">${esc(t("crisis_close"))}</button>
  </div>`;
}

function nav(active) {
  const items = [["/app", "nav_home", "●"], ["/app/goals", "nav_goals", "◆"], ["/app/journal", "nav_journal", "▤"], ["/app/discover", "nav_discover", "◎"], ["/app/progress", "nav_progress", "▮"], ["/app/settings", "nav_settings", "⚙"]];
  return `<nav class="nav-fixed"><div class="wrap" style="display:flex;align-items:stretch;justify-content:space-between;padding:0 4px">
    ${items.map(([href, k, g]) => `<a href="#${href}" class="${active === href ? "on" : ""}"><span style="font-size:15px">${g}</span><span>${esc(t(k))}</span></a>`).join("")}
  </div></nav>`;
}

/* ---------- screens ---------- */
function landing() {
  return `${head()}
  <main class="wrap" style="padding-top:20px;display:grid;gap:16px">
    ${demoNotice(false)}
    <section>
      <p class="eyebrow">${esc(t("hero_eyebrow"))}</p>
      <h1 style="font-size:30px;font-weight:600;line-height:1.35;margin-top:8px">${esc(t("hero_title"))}</h1>
      <p class="small" style="margin-top:10px;font-size:15px;line-height:1.9">${esc(t("hero_sub"))}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
        <a class="btn" href="#/signin">${esc(t("hero_cta"))}</a>
        <a class="btn btn-secondary" href="#/signin">${esc(t("hero_cta2"))}</a>
      </div>
      <p class="tiny" style="margin-top:10px">${esc(t("hero_note"))}</p>
    </section>
    <section class="card">
      <h2 style="font-size:17px;font-weight:600">${esc(t("works_title"))}</h2>
      <ul class="grid gap-2" style="margin-top:10px">
        ${["works_1", "works_2", "works_3", "works_4", "works_5"].map((k) => `<li class="small">• ${esc(t(k))}</li>`).join("")}
      </ul>
    </section>
    <section class="card">
      <h2 style="font-size:17px;font-weight:600">${esc(t("limits_title"))}</h2>
      <ul class="grid gap-2" style="margin-top:10px">
        ${["limits_1", "limits_2", "limits_3", "limits_4"].map((k) => `<li class="small">• ${esc(t(k))}</li>`).join("")}
      </ul>
    </section>
    ${crisisCard()}
    <p class="tiny" style="text-align:center;margin:8px 0 20px">${esc(t("ai_strip"))}</p>
  </main>`;
}

function signin() {
  return `${head()}
  <main class="wrap" style="padding-top:20px;display:grid;gap:16px">
    ${demoNotice(false)}
    <section class="card">
      <h1 style="font-size:22px;font-weight:600">${esc(t("signin_title"))}</h1>
      <p class="small" style="margin-top:6px">${esc(t("signin_sub"))}</p>
      <div class="grid gap-2" style="margin-top:14px">
        <p class="label">${esc(t("accounts_title"))}</p>
        ${Object.keys(SEED_USERS).map((e) => `<button class="chip" style="text-align:start" onclick="pickAccount('${e}')">${esc(e)}</button>`).join("")}
      </div>
      <form onsubmit="doSignin(event)" style="display:grid;gap:10px;margin-top:16px">
        <div><label class="label" for="em">${esc(t("field_email"))}</label><input class="input" id="em" dir="ltr" autocomplete="username" required></div>
        <div><label class="label" for="pw">${esc(t("field_password"))}</label><input class="input" id="pw" type="password" dir="ltr" autocomplete="current-password" required></div>
        <p class="tiny" id="err" style="color:var(--clay);min-height:18px"></p>
        <button class="btn" type="submit">${esc(t("signin"))}</button>
      </form>
      <p class="tiny" style="margin-top:10px">${esc(t("accounts_sub"))}</p>
    </section>
  </main>`;
}

function dashboard() {
  const user = u();
  const active = user.goals.filter((g) => g.status !== "done").slice(0, 2);
  const last = user.journal[0];
  return `${head()}
  <main class="wrap" style="padding-top:16px;display:grid;gap:14px">
    ${demoNotice(true)}
    <section>
      <p class="eyebrow">${esc(t("stage_badge"))}</p>
      <h1 style="font-size:25px;font-weight:600;margin-top:6px">${esc(t("greeting"))}، ${esc(user.name)}</h1>
      <p class="small" style="margin-top:6px">${user.memory ? esc(t("dash_memory_on")) : esc(t("dash_memory_off"))}</p>
    </section>
    <section class="card">
      <h2 style="font-size:17px;font-weight:600">${esc(t("journal_mood"))}</h2>
      <div class="mood-row">
        ${[["low","😢"],["anxious","😰"],["tired","😴"],["ok","🙂"],["good","😄"]].map(([k,e]) => `<button class="mood-btn" aria-pressed="${user.mood === k}" onclick="setMood('${k}')"><span class="mood-emoji" aria-hidden="true">${e}</span><span>${esc(t("mood_" + k))}</span></button>`).join("")}
      </div>
    </section>

    <section class="card">
      <h2 style="font-size:17px;font-weight:600">${esc(t("dash_today"))}</h2>
      <p class="small" style="margin-top:4px">${esc(t("dash_today_sub"))}</p>
      <form onsubmit="addJournal(event)" style="display:grid;gap:8px;margin-top:12px">
        <textarea class="textarea" id="jbody" placeholder="${esc(t("dash_journal_ph"))}" style="min-height:88px"></textarea>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <span class="tiny">${last ? fmtDate(last.at, ST.lang) : ""}</span>
          <button class="btn btn-sm" type="submit">${esc(t("journal_save"))}</button>
        </div>
      </form>
    </section>
    <section class="card">
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px">
        <h2 style="font-size:17px;font-weight:600">${esc(t("dash_chat"))}</h2>
        <a class="tiny" style="color:var(--clay)" href="#/app/chat">${esc(t("chat_send"))}</a>
      </div>
      <p class="small" style="margin-top:4px">${esc(t("dash_chat_sub"))}</p>
    </section>
    <section class="card">
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px">
        <h2 style="font-size:17px;font-weight:600">${esc(t("dash_goals"))}</h2>
        <a class="tiny" style="color:var(--clay)" href="#/app/goals">${esc(t("nav_goals"))}</a>
      </div>
      ${active.length === 0 ? `<p class="small" style="margin-top:8px">${esc(t("dash_goals_empty"))}</p>` : `<ul class="grid gap-3" style="margin-top:12px">${active.map((g) => {
        const done = g.milestones.filter((m) => m.done).length;
        return `<li><p style="font-weight:500">${esc(g.title)}</p><p class="tiny">${done}/${g.milestones.length} ${esc(t("goal_milestones"))}</p></li>`;
      }).join("")}</ul>`}
    </section>
    ${crisisCard()}
  </main>
  ${nav("/app")}`;
}

function goals() {
  const user = u();
  return `${head()}
  <main class="wrap" style="padding-top:16px;display:grid;gap:14px">
    ${demoNotice(true)}
    <section><h1 style="font-size:24px;font-weight:600">${esc(t("goals_title"))}</h1><p class="small" style="margin-top:6px">${esc(t("goals_sub"))}</p></section>
    <section class="card">
      <h2 style="font-size:16px;font-weight:600">${esc(t("goal_new"))}</h2>
      <form onsubmit="addGoal(event)" style="display:grid;gap:8px;margin-top:10px">
        <input class="input" id="gtitle" placeholder="${esc(t("goal_title_ph"))}" required>
        <input class="input" id="gwhy" placeholder="${esc(t("goal_why_ph"))}">
        <button class="btn btn-sm" type="submit">${esc(t("goal_add"))}</button>
      </form>
    </section>
    ${user.goals.length === 0 ? `<p class="small">${esc(t("goal_empty"))}</p>` : user.goals.map((g) => `
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:start;gap:10px">
          <h2 style="font-size:17px;font-weight:600;${g.status === "done" ? "text-decoration:line-through;opacity:.6" : ""}">${esc(g.title)}</h2>
          <button class="btn btn-sm btn-quiet" onclick="toggleGoal('${g.id}')">${esc(g.status === "done" ? t("goal_reopen") : t("goal_mark_done"))}</button>
        </div>
        <ul class="grid gap-2" style="margin-top:12px">
          ${g.milestones.map((m) => `<li style="display:flex;align-items:center;gap:10px">
            <button class="btn btn-sm btn-secondary" style="min-height:32px;min-width:32px;padding:0" onclick="toggleMilestone('${g.id}','${m.id}')">${m.done ? "✓" : ""}</button>
            <span class="small" style="${m.done ? "text-decoration:line-through;opacity:.6" : ""}">${esc(m.title)}</span>
            <button class="btn btn-sm btn-quiet" style="margin-inline-start:auto;min-height:32px" onclick="delMilestone('${g.id}','${m.id}')">${esc(t("delete"))}</button>
          </li>`).join("")}
        </ul>
        <form onsubmit="addMilestone(event,'${g.id}')" style="display:flex;gap:8px;margin-top:10px">
          <input class="input" placeholder="${esc(t("milestone_ph"))}" required>
          <button class="btn btn-sm" type="submit">${esc(t("milestone_add"))}</button>
        </form>
        <button class="btn btn-sm btn-quiet" style="margin-top:8px" onclick="delGoal('${g.id}')">${esc(t("goal_delete"))}</button>
      </section>`).join("")}
  </main>
  ${nav("/app/goals")}`;
}

function journal() {
  const user = u();
  return `${head()}
  <main class="wrap" style="padding-top:16px;display:grid;gap:14px">
    ${demoNotice(true)}
    <section><h1 style="font-size:24px;font-weight:600">${esc(t("journal_title"))}</h1><p class="small" style="margin-top:6px">${esc(t("journal_sub"))}</p></section>
    <section class="card">
      <form onsubmit="addJournal(event)" style="display:grid;gap:8px">
        <textarea class="textarea" id="jbody" placeholder="${esc(t("journal_ph"))}" required></textarea>
        <button class="btn btn-sm" type="submit">${esc(t("journal_save"))}</button>
      </form>
      <p class="tiny" style="margin-top:8px">${esc(t("journal_note"))}</p>
    </section>
    ${user.journal.length === 0 ? `<p class="small">${esc(t("journal_empty"))}</p>` : user.journal.map((j) => `
      <section class="card">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">
          <span class="tiny">${fmtDate(j.at, ST.lang)}</span>
          <button class="btn btn-sm btn-quiet" onclick="delJournal('${j.id}')">${esc(t("delete"))}</button>
        </div>
        <p class="small" style="margin-top:8px;white-space:pre-wrap;color:var(--ink)">${esc(j.body)}</p>
      </section>`).join("")}
  </main>
  ${nav("/app/journal")}`;
}

function discover() {
  const user = u();
  return `${head()}
  <main class="wrap" style="padding-top:16px;display:grid;gap:14px">
    ${demoNotice(true)}
    <section><h1 style="font-size:24px;font-weight:600">${esc(t("discover_title"))}</h1><p class="small" style="margin-top:6px">${esc(t("discover_sub"))}</p></section>
    <section class="card"><p class="tiny">${esc(t("discover_note"))}</p></section>
    ${DATA.activities.map((a) => {
      const done = user.activities.filter((x) => x.key === a.key).length;
      return `<section class="card">
        <h2 style="font-size:17px;font-weight:600">${esc(a[ST.lang].name)}</h2>
        <p class="small" style="margin-top:6px">${esc(a[ST.lang].blurb)}</p>
        <div style="display:flex;gap:8px;align-items:center;margin-top:12px">
          <a class="btn btn-sm" href="#/app/discover/${a.key}">${esc(done ? t("act_again") : t("act_start"))}</a>
          ${done ? `<span class="tiny">${done}×</span>` : ""}
        </div>
      </section>`;
    }).join("")}
  </main>
  ${nav("/app/discover")}`;
}

function activity(key) {
  const a = DATA.activities.find((x) => x.key === key);
  if (!a) return discover();
  const L = a[ST.lang];
  const answers = ST._answers || (ST._answers = {});
  return `${head()}
  <main class="wrap" style="padding-top:16px;display:grid;gap:14px">
    <a class="tiny" href="#/app/discover" style="color:var(--clay)">${esc(t("back"))}</a>
    <section>
      <h1 style="font-size:23px;font-weight:600">${esc(L.name)}</h1>
      <p class="small" style="margin-top:6px">${esc(L.blurb)}</p>
    </section>
    <section class="card">
      <p class="tiny">${esc(t("act_disclaimer"))}</p>
      <ol class="grid gap-4" style="margin-top:14px">
        ${L.statements.map((s, i) => `<li>
          <p class="small" style="color:var(--ink)">${i + 1}. ${esc(s)}</p>
          <div class="scale" style="margin-top:8px">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="${answers[i] === n ? "sel" : ""}" onclick="setAnswer(${i},${n})">${n}</button>`).join("")}
          </div>
        </li>`).join("")}
      </ol>
      <div style="margin-top:14px"><label class="label" for="anote">${esc(t("act_note"))}</label><textarea class="textarea" id="anote" style="min-height:88px"></textarea></div>
      <button class="btn" style="margin-top:12px" onclick="saveActivity('${key}')">${esc(t("save"))}</button>
      <p class="tiny" style="margin-top:8px">${esc(L.note)}</p>
    </section>
  </main>
  ${nav("/app/discover")}`;
}

function progress() {
  const user = u();
  const milestones = user.goals.reduce((n, g) => n + g.milestones.filter((m) => m.done).length, 0);
  const stats = [[t("stat_journal"), user.journal.length], [t("stat_milestones"), milestones], [t("stat_activities"), user.activities.length]];
  return `${head()}
  <main class="wrap" style="padding-top:16px;display:grid;gap:14px">
    ${demoNotice(true)}
    <section><h1 style="font-size:24px;font-weight:600">${esc(t("progress_title"))}</h1><p class="small" style="margin-top:6px">${esc(t("progress_sub"))}</p></section>
    <section class="card" style="display:grid;place-items:center;gap:10px">
      ${ring(user.goals.reduce((n,g)=>n+g.milestones.length,0) ? Math.round((milestones / user.goals.reduce((n,g)=>n+g.milestones.length,0)) * 100) : 0)}
      <p class="tiny">${esc(t("stat_milestones"))}</p>
    </section>
    <section style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
      ${stats.map(([k, v]) => `<div class="card" style="text-align:center;padding:16px 10px"><p style="font-size:24px;font-weight:600">${v}</p><p class="tiny" style="margin-top:4px">${esc(k)}</p></div>`).join("")}
    </section>
    <section class="card">
      <h2 style="font-size:17px;font-weight:600">${esc(t("act_results_title"))}</h2>
      ${user.activities.length === 0 ? `<p class="small" style="margin-top:8px">${esc(t("act_results_empty"))}</p>` : `<ul class="grid gap-2" style="margin-top:10px">${user.activities.slice().reverse().map((r) => {
        const a = DATA.activities.find((x) => x.key === r.key);
        return `<li style="display:flex;justify-content:space-between;gap:8px"><span class="small">${esc(a ? a[ST.lang].name : r.key)}</span><span class="tiny">${fmtDate(r.at, ST.lang)}</span></li>`;
      }).join("")}</ul>`}
    </section>
    <p class="tiny">${esc(t("progress_note"))}</p>
  </main>
  ${nav("/app/progress")}`;
}

function settings() {
  const user = u();
  return `${head()}
  <main class="wrap" style="padding-top:16px;display:grid;gap:14px">
    ${demoNotice(true)}
    <section><h1 style="font-size:24px;font-weight:600">${esc(t("settings_title"))}</h1><p class="small" style="margin-top:6px">${esc(t("settings_sub"))}</p></section>
    <section class="card">
      <h2 style="font-size:17px;font-weight:600">${esc(t("memory_title"))}</h2>
      <p class="small" style="margin-top:6px">${user.memory ? esc(t("memory_on_desc")) : esc(t("memory_off_desc"))}</p>
      <button class="chip ${user.memory ? "chip-active" : ""}" style="margin-top:12px" onclick="toggleMemory()">${user.memory ? "✓ " + esc(t("memory_title")) : esc(t("memory_toggle"))}</button>
    </section>
    <section class="card">
      <h2 style="font-size:17px;font-weight:600">${esc(t("data_title"))}</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn-sm btn-secondary" onclick="exportData()">${esc(t("data_export"))}</button>
        <button class="btn btn-sm btn-secondary" onclick="deleteAll()">${esc(t("data_delete"))}</button>
        <button class="btn btn-sm btn-quiet" onclick="signOut()">${esc(t("signout"))}</button>
      </div>
      <p class="tiny" style="margin-top:10px">${esc(t("data_delete_note"))}</p>
    </section>
    <p class="tiny">${esc(t("you_are_demo"))}</p>
  </main>
  ${nav("/app/settings")}`;
}

const CRISIS = [/suicid/i, /kill\s+my\s*self/i, /end\s+my\s+life/i, /hurt\s+my\s*self/i, /self[\s-]?harm/i, /want\s+to\s+die/i, /أنهي\s*حياتي/, /انتحار/, /أقتل\s*نفسي/, /اقتل\s*نفسي/, /أموت/, /مش\s*عايز\s*أعيش/, /مش\s*عاوز\s*أعيش/, /أجرح\s*نفسي/, /اجرح\s*نفسي/, /أذي\s*نفسي/, /مفيش\s*فايدة\s*من\s*حياتي/];
const isCrisis = (s) => CRISIS.some((r) => r.test(s));

function chat() {
  const user = u();
  return `${head()}
  <main class="wrap" style="padding-top:16px;display:grid;gap:14px">
    ${demoNotice(true)}
    <section><h1 style="font-size:24px;font-weight:600">${esc(t("chat_title"))}</h1><p class="small" style="margin-top:6px">${esc(t("chat_sub"))}</p></section>
    <section class="card" style="border-color:var(--clay)">
      <p style="font-size:15px;font-weight:600">${esc(t("chat_off_title"))}</p>
      <p class="small" style="margin-top:6px">${esc(t("chat_off_body"))}</p>
    </section>
    <section class="card">
      ${user.chat.length === 0 ? `<p class="small">${esc(t("chat_empty"))}</p>` : `<ul class="grid gap-3">${user.chat.map((m) => `<li class="${m.role === "user" ? "chat-user" : "chat-ai"}">
        <p class="tiny" style="margin-bottom:4px;opacity:.7">${esc(m.role === "user" ? t("chat_user_label") : t("chat_ai_label"))}</p>
        <p style="white-space:pre-wrap;font-size:15px">${esc(m.body)}</p></li>`).join("")}</ul>`}
    </section>
    <form onsubmit="sendChat(event)" style="display:grid;gap:8px">
      <textarea class="textarea" id="cbody" placeholder="${esc(t("chat_ph"))}" style="min-height:96px" required></textarea>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <span class="tiny">${esc(t("chat_note"))}</span>
        <button class="btn btn-sm" type="submit">${esc(t("chat_send"))}</button>
      </div>
    </form>
    ${user.chat.length ? `<button class="btn btn-sm btn-quiet" onclick="clearChat()">${esc(t("chat_clear"))}</button>` : ""}
    ${crisisCard()}
  </main>
  ${nav("/app")}`;
}

function ring(pct) {
  const r = 62, c = 2 * Math.PI * r;
  return `<div class="ring-wrap" role="img" aria-label="${pct}%">
    <svg width="160" height="160" viewBox="0 0 160 160">
      <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--clay-deep)"/><stop offset="100%" stop-color="var(--clay)"/></linearGradient></defs>
      <circle cx="80" cy="80" r="${r}" fill="none" stroke="var(--line)" stroke-width="12"/>
      <circle cx="80" cy="80" r="${r}" fill="none" stroke="url(#ringGrad)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(pct/100)*c} ${c}" transform="rotate(-90 80 80)"/>
    </svg>
    <span class="ring-value">${pct}%</span>
  </div>`;
}

function setMood(k) { u().mood = k; persist(); render(); }

/* ---------- actions ---------- */
function toggleTheme() { ST.theme = ST.theme === "dark" ? "light" : "dark"; persist(); render(); }
function toggleLang() { ST.lang = ST.lang === "ar" ? "en" : "ar"; persist(); render(); }
function pickAccount(email) { const el = document.getElementById("em"); if (el) el.value = email; }
function doSignin(ev) {
  ev.preventDefault();
  const em = document.getElementById("em").value.trim().toLowerCase();
  const pw = document.getElementById("pw").value;
  const err = document.getElementById("err");
  const user = ST.users[em];
  if (!user) { err.textContent = t("err_demo_email"); return; }
  if (pw !== user.password) { err.textContent = t("err_invalid"); return; }
  ST.session = em; persist(); location.hash = "#/app"; render();
}
function signOut() { ST.session = null; persist(); location.hash = "#/"; render(); }
function addJournal(ev) {
  ev.preventDefault();
  const el = document.getElementById("jbody");
  const body = el.value.trim(); if (!body) return;
  u().journal.unshift({ id: uid(), at: now(), body }); persist(); render();
}
function delJournal(id) { const user = u(); user.journal = user.journal.filter((j) => j.id !== id); persist(); render(); }
function addGoal(ev) {
  ev.preventDefault();
  const title = document.getElementById("gtitle").value.trim(); if (!title) return;
  u().goals.unshift({ id: uid(), title, why: document.getElementById("gwhy").value.trim(), status: "active", milestones: [] });
  persist(); render();
}
function toggleGoal(id) { const g = u().goals.find((x) => x.id === id); g.status = g.status === "done" ? "active" : "done"; persist(); render(); }
function delGoal(id) { const user = u(); user.goals = user.goals.filter((g) => g.id !== id); persist(); render(); }
function addMilestone(ev, gid) {
  ev.preventDefault();
  const input = ev.target.querySelector("input");
  const title = input.value.trim(); if (!title) return;
  u().goals.find((g) => g.id === gid).milestones.push({ id: uid(), title, done: false });
  persist(); render();
}
function toggleMilestone(gid, mid) {
  const m = u().goals.find((g) => g.id === gid).milestones.find((x) => x.id === mid);
  m.done = !m.done; persist(); render();
}
function delMilestone(gid, mid) {
  const g = u().goals.find((x) => x.id === gid); g.milestones = g.milestones.filter((m) => m.id !== mid); persist(); render();
}
function setAnswer(i, n) { (ST._answers || (ST._answers = {}))[i] = n; render(); }
function saveActivity(key) {
  const answers = ST._answers || {};
  const note = (document.getElementById("anote") || {}).value || "";
  u().activities.push({ id: uid(), key, at: now(), answers: { ...answers }, note: note.trim() });
  ST._answers = {}; persist(); location.hash = "#/app/progress"; render();
}
function toggleMemory() { const user = u(); user.memory = !user.memory; persist(); render(); }
function exportData() {
  const blob = new Blob([JSON.stringify({ account: ST.session, data: u() }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "wanis-demo-export.json"; a.click(); URL.revokeObjectURL(a.href);
}
function deleteAll() {
  if (!confirm(t("data_delete_confirm"))) return;
  ST.users[ST.session] = { name: u().name, age: u().age, password: DEMO_PASSWORD, journal: [], goals: [], activities: [], chat: [], memory: true, safety: [] };
  persist(); render();
}
function openCrisis() { ST._crisisOpen = true; if (ST.session) u().safety.push({ at: now(), kind: "crisis_card_opened" }); persist(); render(); }
function closeCrisis() { ST._crisisOpen = false; persist(); render(); }
function sendChat(ev) {
  ev.preventDefault();
  const el = document.getElementById("cbody");
  const body = el.value.trim(); if (!body) return;
  const user = u();
  user.chat.push({ role: "user", body, at: now() });
  if (isCrisis(body)) {
    user.safety.push({ at: now(), kind: "crisis_chat_message" });
    user.chat.push({ role: "assistant", body: t("chat_crisis_reply"), at: now(), flag: "crisis" });
  } else {
    user.chat.push({ role: "assistant", body: t("chat_off_reply"), at: now(), flag: "no-model" });
  }
  persist(); render();
}
function clearChat() { u().chat = []; persist(); render(); }

/* ---------- router ---------- */
function render() {
  document.documentElement.dataset.theme = ST.theme;
  document.documentElement.lang = ST.lang;
  document.documentElement.dir = ST.lang === "ar" ? "rtl" : "ltr";
  const root = document.getElementById("root");
  const hash = location.hash.replace(/^#/, "") || "/";
  const needsAuth = hash.startsWith("/app");
  if (needsAuth && !me()) { location.hash = "#/signin"; return; }
  let html;
  if (hash === "/") html = landing();
  else if (hash === "/signin") html = signin();
  else if (hash === "/app") html = dashboard();
  else if (hash === "/app/goals") html = goals();
  else if (hash === "/app/journal") html = journal();
  else if (hash === "/app/discover") html = discover();
  else if (hash.startsWith("/app/discover/")) html = activity(hash.split("/")[3]);
  else if (hash === "/app/progress") html = progress();
  else if (hash === "/app/settings") html = settings();
  else if (hash === "/app/chat") html = chat();
  else html = landing();
  root.innerHTML = html;
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
fetch("data.json").then((r) => r.json()).then((d) => { DATA = d; render(); }).catch(() => {
  document.getElementById("root").innerHTML = '<div style="padding:24px;font-family:system-ui">تعذّر تحميل بيانات النسخة التجريبية.</div>';
});
