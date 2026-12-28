import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../thermo-schedule-card.js", import.meta.url), "utf8");
const sandbox = {
  HTMLElement: class { attachShadow() { return { querySelector() { return null; } }; } },
  document: { createElement() { return {}; } },
  window: { customCards: [] },
  customElements: { define(name, cls) { if (name === "thermo-schedule-card") sandbox.__cardClass = cls; } },
  setTimeout,
  clearTimeout,
  console,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(
  src + "\nthis.__api = { tsScheduleItemToEntries, tsEntriesToSchedule, tsNormalizeDayEntries, tsEmptyEntries };",
  sandbox
);
const { tsScheduleItemToEntries, tsEntriesToSchedule, tsNormalizeDayEntries, tsEmptyEntries } = sandbox.__api;
const card = new sandbox.__cardClass();
const plain = (value) => JSON.parse(JSON.stringify(value));

const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

// Roundtrip: typical workday/weekend schedule
const buero = {
  monday: [{ from: "15:00:00", to: "20:00:00" }],
  tuesday: [{ from: "15:00:00", to: "20:00:00" }],
  wednesday: [{ from: "15:00:00", to: "20:00:00" }],
  thursday: [{ from: "15:00:00", to: "22:00:00" }],
  friday: [{ from: "11:00:00", to: "20:00:00" }],
  saturday: [{ from: "08:00:00", to: "20:00:00" }],
  sunday: [{ from: "08:00:00", to: "20:00:00" }],
};
const bueroEntries = plain(tsScheduleItemToEntries(buero));
assert.deepEqual(bueroEntries.monday, [
  { time: "15:00", mode: "K" },
  { time: "20:00", mode: "E" },
]);
assert.deepEqual(bueroEntries.friday, [
  { time: "11:00", mode: "K" },
  { time: "20:00", mode: "E" },
]);
assert.deepEqual(bueroEntries.thursday, [
  { time: "15:00", mode: "K" },
  { time: "22:00", mode: "E" },
]);
assert.deepEqual(plain(tsEntriesToSchedule(bueroEntries)), buero);

// Overnight + adjacent intervals collapse into clean transitions
const mixed = {
  monday: [
    { from: "00:00:00", to: "06:00:00" },
    { from: "22:00:00", to: "24:00:00" },
  ],
  tuesday: [],
  wednesday: [],
  thursday: [],
  friday: [],
  saturday: [],
  sunday: [
    { from: "06:00:00", to: "10:00:00" },
    { from: "10:00:00", to: "12:00:00" },
  ],
};
const mixedEntries = plain(tsScheduleItemToEntries(mixed));
assert.deepEqual(mixedEntries.monday, [
  { time: "00:00", mode: "K" },
  { time: "06:00", mode: "E" },
  { time: "22:00", mode: "K" },
]);
assert.deepEqual(mixedEntries.sunday, [
  { time: "06:00", mode: "K" },
  { time: "12:00", mode: "E" },
]);
assert.deepEqual(plain(tsEntriesToSchedule(mixedEntries)), {
  monday: [
    { from: "00:00:00", to: "06:00:00" },
    { from: "22:00:00", to: "24:00:00" },
  ],
  tuesday: [],
  wednesday: [],
  thursday: [],
  friday: [],
  saturday: [],
  sunday: [{ from: "06:00:00", to: "12:00:00" }],
});

// 24h comfort block
const allDay = plain(tsEntriesToSchedule({
  ...Object.fromEntries(days.map((d) => [d, []])),
  monday: [{ time: "00:00", mode: "K" }],
}));
assert.deepEqual(allDay.monday, [{ from: "00:00:00", to: "24:00:00" }]);

// Redundant entries are normalized away
assert.deepEqual(
  plain(tsNormalizeDayEntries([
    { time: "06:00", mode: "E" },
    { time: "10:00", mode: "K" },
    { time: "12:00", mode: "K" },
    { time: "17:00", mode: "E" },
  ])),
  [
    { time: "10:00", mode: "K" },
    { time: "17:00", mode: "E" },
  ]
);

// Active highlight cell follows the weekly timeline across midnight
const activeEntries = Object.fromEntries(
  days.map((d) => [
    d,
    d === "saturday" || d === "sunday"
      ? [{ time: "17:00", mode: "K" }, { time: "22:00", mode: "E" }]
      : [
          { time: "06:00", mode: "K" },
          { time: "10:00", mode: "E" },
          { time: "17:00", mode: "K" },
          { time: "22:00", mode: "E" },
        ],
  ])
);
const activePlan = { entries: activeEntries };
assert.deepEqual(
  plain(card._activeScheduleCell(activePlan, new Date(2026, 11, 18, 0, 5))),
  { dayKey: "thursday", time: "22:00" }
);
assert.deepEqual(
  plain(card._activeScheduleCell(activePlan, new Date(2026, 11, 18, 6, 0))),
  { dayKey: "friday", time: "06:00" }
);
assert.deepEqual(
  plain(card._activeScheduleCell(activePlan, new Date(2026, 11, 19, 6, 30))),
  { dayKey: "friday", time: "22:00" }
);
assert.deepEqual(
  plain(card._activeScheduleCell(activePlan, new Date(2026, 11, 19, 17, 0))),
  { dayKey: "saturday", time: "17:00" }
);
assert.deepEqual(
  plain(card._activeScheduleCell(activePlan, new Date(2026, 11, 21, 0, 2))),
  { dayKey: "sunday", time: "22:00" }
);
assert.deepEqual(
  plain(card._activeScheduleCell({ entries: tsEmptyEntries() }, new Date(2026, 11, 18, 12, 0))),
  { dayKey: null, time: null }
);

// Failed saves keep the plan dirty and schedule a retry
const savePlan = {
  item: { id: "test", name: "Test" },
  entries: tsEmptyEntries(),
  dirty: true,
  saving: false,
  queued: false,
  saveTimer: null,
  saveRetries: 0,
  status: "",
  statusError: false,
};
card._config = {};
card._plans = [savePlan];
card._selectedPlanIndex = 0;
card._render = () => {};
card._hass = {
  language: "en",
  states: {},
  callWS: async () => {
    throw new Error("boom");
  },
};
await card._saveNow(savePlan);
assert.equal(savePlan.dirty, true);
assert.equal(savePlan.statusError, true);
assert.equal(savePlan.saveRetries, 1);
assert.ok(savePlan.saveTimer, "retry timer should be scheduled");
clearTimeout(savePlan.saveTimer);
savePlan.saveTimer = null;
card._hass.callWS = async () => ({ id: "test", name: "Test" });
await card._saveNow(savePlan);
assert.equal(savePlan.dirty, false);
assert.equal(savePlan.statusError, false);
assert.equal(savePlan.saveRetries, 0);
assert.equal(savePlan.saveTimer, null);

console.log("unit tests passed");
