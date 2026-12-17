import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../thermo-schedule-card.js", import.meta.url), "utf8");
const sandbox = {
  HTMLElement: class {},
  document: { createElement() { return {}; } },
  window: { customCards: [] },
  customElements: { define() {} },
  console,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(
  src + "\nthis.__api = { tsScheduleItemToEntries, tsEntriesToSchedule, tsNormalizeDayEntries, tsEmptyEntries };",
  sandbox
);
const { tsScheduleItemToEntries, tsEntriesToSchedule, tsNormalizeDayEntries } = sandbox.__api;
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

console.log("unit tests passed");
