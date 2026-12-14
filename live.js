const puppeteer = require("/home/sandbox/apps/wanis-app/node_modules/puppeteer-core");
const BASE = "https://mesnoa-leki-app.github.io/wanis-demo/";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  for (const w of [390, 320]) {
    const p = await b.newPage();
    await p.setViewport({ width: w, height: 800, deviceScaleFactor: 2 });
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message.slice(0, 70)));
    p.on("console", (m) => { if (m.type() === "error") errs.push("c:" + m.text().slice(0, 50)); });
    const res = await p.goto(BASE, { waitUntil: "networkidle2", timeout: 60000 });
    await wait(500);
    const landing = await p.evaluate(() => ({ len: document.body.innerText.trim().length, over: document.documentElement.scrollWidth > innerWidth + 1 }));
    await p.screenshot({ path: `/downloads/stage2/demo-${w}-landing.png` });
    // sign in
    await p.evaluate(() => { location.hash = "#/signin"; }); await wait(300);
    await p.evaluate(() => { document.getElementById("em").value = "layla@example.invalid"; document.getElementById("pw").value = "demo1234"; document.querySelector("form").requestSubmit(); });
    await wait(400);
    const dash = await p.evaluate(() => document.body.innerText.includes("ليلى"));
    // add journal entry
    await p.type("#jbody", "سطر اتكتب من النسخة الثابتة.");
    await p.evaluate(() => document.querySelector("form").requestSubmit());
    await wait(400);
    const saved = await p.evaluate(() => document.body.innerText.includes("سطر اتكتب من النسخة الثابتة"));
    // chat: honest no-model + crisis
    await p.evaluate(() => { location.hash = "#/app/chat"; }); await wait(350);
    await p.type("#cbody", "زهقان ومش عارف أعمل إيه");
    await p.evaluate(() => document.querySelector("form").requestSubmit()); await wait(350);
    const off = await p.evaluate(() => document.body.innerText.includes("مفيش موديل"));
    await p.type("#cbody", "أنا مش عايز أعيش");
    await p.evaluate(() => document.querySelector("form").requestSubmit()); await wait(350);
    const crisis = await p.evaluate(() => document.body.innerText.includes("رقم الطوارئ"));
    await p.screenshot({ path: `/downloads/stage2/demo-${w}-chat.png` });
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    console.log(w, JSON.stringify({ status: res.status(), landing, dash, saved, off, crisis, overflow, errs: errs.length }));
    await p.close();
  }
  await b.close();
})();
