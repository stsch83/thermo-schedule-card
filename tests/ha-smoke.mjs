import assert from "node:assert/strict";
import WebSocket from "ws";
import { chromium } from "playwright";

const HA_URL = (process.env.HA_URL || "http://localhost:8123").replace(/\/$/, "");
const CLIENT_ID = HA_URL + "/";
const USERNAME = "test";
const PASSWORD = "testtesttest";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForHA(timeoutMs = 240000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(HA_URL + "/api/onboarding");
      if (res.ok) return await res.json();
    } catch (_) {
      /* still starting */
    }
    await sleep(2000);
  }
  throw new Error("Home Assistant did not become ready in time");
}

async function postJson(path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(HA_URL + path, { method: "POST", headers, body: JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new Error(`POST ${path} failed (${res.status}): ${text}`);
  return text ? JSON.parse(text) : {};
}

async function api(path, token) {
  const res = await fetch(HA_URL + path, { headers: { Authorization: "Bearer " + token } });
  if (!res.ok) throw new Error(`GET ${path} failed (${res.status})`);
  return res.json();
}

async function onboard() {
  const status = await waitForHA();
  const done = (step) => status.some((s) => s.step === step && s.done);
  if (done("user")) throw new Error("Onboarding already completed; start a fresh HA container");

  const created = await postJson("/api/onboarding/users", {
    client_id: CLIENT_ID,
    name: "Test User",
    username: USERNAME,
    password: PASSWORD,
    language: "en",
  });
  const tokenRes = await fetch(HA_URL + "/auth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: created.auth_code,
      client_id: CLIENT_ID,
    }),
  });
  if (!tokenRes.ok) throw new Error("Token exchange failed: " + (await tokenRes.text()));
  const token = (await tokenRes.json()).access_token;

  if (!done("core_config")) await postJson("/api/onboarding/core_config", {}, token);
  if (!done("analytics")) await postJson("/api/onboarding/analytics", {}, token);
  if (!done("integration")) {
    await postJson("/api/onboarding/integration", { client_id: CLIENT_ID, redirect_uri: CLIENT_ID }, token);
  }
  const after = await api("/api/onboarding", token);
  assert.ok(after.every((s) => s.done), "Onboarding not completed: " + JSON.stringify(after));
  return token;
}

function connectWS(token) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(HA_URL.replace(/^http/, "ws") + "/api/websocket");
    let nextId = 1;
    const pending = new Map();
    let authenticated = false;

    ws.on("message", (raw) => {
      const msg = JSON.parse(raw.toString());
      if (msg.type === "auth_required") {
        ws.send(JSON.stringify({ type: "auth", access_token: token }));
        return;
      }
      if (msg.type === "auth_ok") {
        authenticated = true;
        resolve({
          call(type, payload = {}) {
            return new Promise((res, rej) => {
              const id = nextId++;
              pending.set(id, { res, rej });
              ws.send(JSON.stringify({ id, type, ...payload }));
            });
          },
          close() {
            ws.close();
          },
        });
        return;
      }
      if (msg.type === "auth_invalid") {
        reject(new Error("WebSocket authentication failed"));
        return;
      }
      if (msg.type === "result") {
        const p = pending.get(msg.id);
        if (!p) return;
        pending.delete(msg.id);
        if (msg.success) p.res(msg.result);
        else p.rej(new Error("WS " + msg.error?.code + ": " + msg.error?.message));
      }
    });
    ws.on("error", (err) => {
      if (!authenticated) reject(err);
    });
  });
}

async function waitForEntity(token, entityId, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const res = await fetch(HA_URL + "/api/states/" + entityId, {
      headers: { Authorization: "Bearer " + token },
    });
    if (res.ok) return await res.json();
    await sleep(500);
  }
  throw new Error("Entity did not appear: " + entityId);
}

async function waitForSchedule(ws, scheduleId, predicate, timeoutMs = 15000) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeoutMs) {
    const items = await ws.call("schedule/list");
    last = items.find((i) => i.id === scheduleId);
    if (last && predicate(last)) return last;
    await sleep(400);
  }
  throw new Error("Schedule did not reach expected state: " + JSON.stringify(last));
}

async function waitForCard(page, fn, arg, timeout = 30000) {
  await page.waitForFunction(
    ({ arg }) => {
      const card = document.querySelector("thermo-schedule-card");
      if (!card || !card.shadowRoot) return false;
      const root = card.shadowRoot;
      // function is evaluated in page context below via string
      return window.__thermoCheck(root, arg);
    },
    { arg },
    { timeout }
  );
}

const main = async () => {
  console.log("Waiting for Home Assistant at", HA_URL);
  const token = await onboard();
  console.log("Onboarding completed");

  const ws = await connectWS(token);
  const week = ["monday", "tuesday", "wednesday", "thursday", "friday"];
  const workday = [{ from: "06:00:00", to: "10:00:00" }, { from: "17:00:00", to: "22:00:00" }];
  const weekend = [{ from: "17:00:00", to: "22:00:00" }];
  const holiday = [{ from: "08:00:00", to: "22:00:00" }];

  await ws.call("schedule/create", {
    name: "Heizplan Test",
    ...Object.fromEntries(week.map((d) => [d, workday])),
    saturday: weekend,
    sunday: weekend,
  });
  await ws.call("schedule/create", {
    name: "Heizplan Test Ferien",
    ...Object.fromEntries(week.map((d) => [d, holiday])),
    saturday: holiday,
    sunday: holiday,
  });
  await ws.call("input_number/create", {
    name: "Heizplan Test Komfort",
    min: 10,
    max: 30,
    step: 0.5,
    initial: 21,
    mode: "box",
    unit_of_measurement: "°C",
  });
  await ws.call("input_number/create", {
    name: "Heizplan Test Eco",
    min: 10,
    max: 30,
    step: 0.5,
    initial: 18,
    mode: "box",
    unit_of_measurement: "°C",
  });
  await ws.call("input_select/create", {
    name: "Anwesenheit Test",
    options: ["home", "vacation"],
    initial: "home",
  });

  await Promise.all([
    waitForEntity(token, "schedule.heizplan_test"),
    waitForEntity(token, "schedule.heizplan_test_ferien"),
    waitForEntity(token, "input_number.heizplan_test_komfort"),
    waitForEntity(token, "input_number.heizplan_test_eco"),
    waitForEntity(token, "input_select.anwesenheit_test"),
  ]);
  console.log("Helpers created");

  await ws.call("lovelace/resources/create", {
    res_type: "module",
    url: "/local/thermo-schedule-card.js?v=smoke",
  });
  await ws.call("lovelace/dashboards/create", {
    url_path: "thermo-test",
    title: "Thermo Test",
    icon: "mdi:calendar-clock",
    show_in_sidebar: true,
    require_admin: false,
  });
  await ws.call("lovelace/config/save", {
    url_path: "thermo-test",
    config: {
      title: "Thermo Test",
      views: [
        {
          title: "Test",
          path: "test",
          type: "sections",
          max_columns: 4,
          sections: [
            {
              type: "grid",
              column_span: 4,
              cards: [
                {
                  type: "custom:thermo-schedule-card",
                  title: "Heizplan Test",
                  comfort_entity: "input_number.heizplan_test_komfort",
                  eco_entity: "input_number.heizplan_test_eco",
                  plans: [
                    {
                      name: "Standard",
                      entity: "schedule.heizplan_test",
                      visibility: [
                        { condition: "state", entity: "input_select.anwesenheit_test", state_not: "vacation" },
                      ],
                    },
                    {
                      name: "Ferien",
                      entity: "schedule.heizplan_test_ferien",
                      visibility: [
                        { condition: "state", entity: "input_select.anwesenheit_test", state: "vacation" },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  });
  console.log("Dashboard and resource created");

  const resourceRes = await fetch(HA_URL + "/local/thermo-schedule-card.js?v=smoke");
  const resourceText = await resourceRes.text();
  console.log("Card resource:", resourceRes.status, resourceRes.headers.get("content-type"), resourceText.length, resourceText.slice(0, 60).replace(/\n/g, " "));
  assert.ok(resourceRes.ok, "card resource not served");

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const pageErrors = [];
  page.on("pageerror", (err) => {
    console.log("PAGE ERROR:", err.message, err.stack);
    pageErrors.push(err.message);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") console.log("PAGE CONSOLE ERROR:", msg.text());
  });
  await page.addInitScript(() => {
    window.addEventListener("error", (ev) => {
      console.error("WINDOW ERROR: " + ev.message + " | " + (ev.error?.stack || ""));
    });
    window.addEventListener("unhandledrejection", (ev) => {
      console.error("UNHANDLED REJECTION: " + (ev.reason?.stack || ev.reason));
    });
  });

  try {
    await page.goto(`${HA_URL}/thermo-test`, { waitUntil: "domcontentloaded" });

    // Login
    const userInput = page.locator("input").first();
    await userInput.waitFor({ timeout: 60000 });
    await userInput.fill(USERNAME);
    const passInput = page.locator('input[type="password"]');
    await passInput.fill(PASSWORD);
    await passInput.press("Enter");
    await page.waitForURL(/\/thermo-test/, { timeout: 60000 });

    // Card rendered with auto-selected active plan "Standard"
    const card = page.locator("thermo-schedule-card");
    await card.waitFor({ timeout: 60000 });
    const debug = await page.evaluate(() => {
      const el = document.querySelector("thermo-schedule-card");
      return {
        defined: !!customElements.get("thermo-schedule-card"),
        ctor: customElements.get("thermo-schedule-card")?.toString().slice(0, 120),
        parent: el?.parentElement?.tagName,
        outer: el?.outerHTML.slice(0, 300),
        hasShadow: !!el?.shadowRoot,
        shadow: el?.shadowRoot ? el.shadowRoot.innerHTML.slice(0, 800) : null,
        resources: performance.getEntriesByType("resource").map((r) => r.name).filter((n) => n.includes("thermo")),
      };
    });
    console.log("Card debug:", JSON.stringify(debug));
    await page.waitForFunction(() => {
      const root = document.querySelector("thermo-schedule-card")?.shadowRoot;
      const active = root?.querySelector(".ts-plan-tab.active");
      return active && active.textContent.includes("Standard") && root.querySelectorAll("tbody tr").length >= 4;
    });
    assert.equal(await card.locator(".ts-plan-tab").count(), 2, "expected two plan tabs");
    assert.match(await card.locator(".ts-plan-tab.selected").innerText(), /Standard/);
    console.log("Card rendered; active plan Standard selected");

    // Cell cycle: Monday 06:00 Comfort -> Eco -> save
    await card.locator('[data-action="cycle"][data-day="monday"][data-time="06:00"]').click();
    const updated = await waitForSchedule(ws, "heizplan_test", (item) => {
      return JSON.stringify(item.monday) === JSON.stringify([{ from: "17:00:00", to: "22:00:00" }]);
    });
    assert.equal(updated.monday.length, 1);
    console.log("Cell cycle saved to schedule helper");

    // Visibility: switch input_select to vacation -> Ferien becomes active
    await postJson(
      "/api/services/input_select/select_option",
      { entity_id: "input_select.anwesenheit_test", option: "vacation" },
      token
    );
    await page.waitForFunction(() => {
      const root = document.querySelector("thermo-schedule-card")?.shadowRoot;
      const active = root?.querySelector(".ts-plan-tab.active");
      return active && active.textContent.includes("Ferien");
    });
    console.log("Visibility condition highlights Ferien plan");

    // Switch plan and edit time via time picker (08:00 -> 07:30)
    await card.locator(".ts-plan-tab", { hasText: "Ferien" }).click();
    await card.locator(".ts-time-cell .ts-time-btn, .ts-time-btn").first().click();
    await page.waitForFunction(() => {
      const root = document.querySelector("thermo-schedule-card")?.shadowRoot;
      return root?.querySelector(".ts-picker-title")?.textContent.includes("Uhrzeit ändern");
    });
    await card.locator('[data-dialog-hour="07"]').click();
    await card.locator('[data-dialog-minute="30"]').click();
    await card.locator("[data-dialog-save]").click();
    await waitForSchedule(ws, "heizplan_test_ferien", (item) =>
      JSON.stringify(item.monday) === JSON.stringify([{ from: "07:30:00", to: "22:00:00" }])
    );
    console.log("Time picker saved row time");

    // Temperature stepper
    await card.locator('.temp-step-btn[data-temp="komfort"][data-temp-step="1"]').click();
    const started = Date.now();
    let comfort = "21.0";
    while (Date.now() - started < 10000) {
      comfort = (await api("/api/states/input_number.heizplan_test_komfort", token)).state;
      if (comfort === "21.5") break;
      await sleep(300);
    }
    assert.equal(comfort, "21.5");
    console.log("Temperature stepper updated input_number");

    assert.deepEqual(pageErrors, [], "page errors: " + pageErrors.join("; "));
    console.log("HA smoke test passed");
  } finally {
    await browser.close();
    ws.close();
  }
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
