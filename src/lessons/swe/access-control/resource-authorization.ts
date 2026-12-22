import type { Lesson } from "../../../lib/types";

const USERS = [
  { icon: "user", label: "alice", sub: "north" },
  { icon: "user", label: "bob", sub: "north" },
  { icon: "eye", label: "support", sub: "north" },
  { icon: "eye", label: "support", sub: "south" },
  { icon: "x", label: "null", sub: "no identity" },
  { icon: "user", label: "auditor", sub: "north" },
];
const GRANT = [true, false, true, false, false, false];
const XS = [-4, -2, 0, 2, 4, 6];
// users already decided keep their colour and verdict; `now` is the one(s) being checked; the rest are dimmed
const matrix = (decided: number[], now: number[] = decided) => {
  const out: Record<string, object> = {};
  USERS.forEach((_, k) => {
    const hidden = k === 5 && !decided.includes(5);
    const done = decided.includes(k);
    out[`u${k}`] = { cls: done ? (GRANT[k] ? "is-good" : "is-warn") : "", o: hidden ? 0 : done || !decided.length ? 1 : 0.55 };
    out[`v${k}`] = { cls: GRANT[k] ? "v-eq" : "v-gt", o: done ? 1 : 0, delay: now.includes(k) ? 640 : 0 };
    if (now.includes(k)) out[`l${k}`] = { p: 1, from: { p: 0 }, delay: 200, dur: 340, cls: GRANT[k] ? "v-eq" : "v-gt" };
  });
  return out;
};
const ask = (k: number) => ({ follow: `l${k}`, at: 0.5, from: { at: 0.14, o: 0 }, dur: 420, o: 1, cls: "is-active" });

export const lesson: Lesson = {
  track: "swe", topic: "access-control", slug: "resource-authorization",
  title: { vi: "Authorization cho từng đơn", en: "Per-resource authorization" },
  added: "2026-11-29",
  summary: { vi: "Đơn thuộc Alice trong tenant north. Handler đã có identity đáng tin và cần quyết định đọc đơn này.", en: "The order belongs to Alice in tenant north. The handler has a trusted identity and must decide whether it can read this order." },
  level: "medium", minutes: 8, time: "HTTP", memory: "Authorization Matrix",
  goal: { vi: "Đối chiếu <code>Support allow</code>.", en: "Verify <code>Support allow</code>." },
  codeLang: "TypeScript",
  code: [
    "import assert from \"node:assert/strict\";",
    "const order = {owner:\"alice\",tenant:\"north\"};",
    "function canRead(user: {id?: string; tenant: string; role?: string} | null) {",
    "  if (!user || user.tenant !== order.tenant) return false;",
    "  return user.id === order.owner || user.role === \"support\";",
    "}",
    "const users = [",
    "  {id:\"alice\",tenant:\"north\"}, {id:\"bob\",tenant:\"north\"},",
    "  {role:\"support\",tenant:\"north\"}, {role:\"support\",tenant:\"south\"}, null",
    "];",
    "const grants = users.map(canRead);",
    "assert.deepEqual(grants,[true,false,true,false,false]);",
    "console.log(grants.map(x =&gt; x ? \"allow\" : \"deny\").join(\" \"));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "OWASP", name: "Authorization Cheat Sheet", lv: "★☆☆", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "allow", en: "allow" } },
    { cls: "wa", label: { vi: "deny", en: "deny" } },
  ],
  entrance: ["guard", "db", "u0", "u1", "u2", "u3", "u4"],
  steps: [
    {
      title: { vi: "Kiểm tra quyền trên tài nguyên", en: "Check access to the resource" }, kind: "problem",
      body: { vi: "Đơn thuộc Alice trong tenant north. Handler đã có identity đáng tin và cần quyết định đọc đơn này.", en: "The order belongs to Alice in tenant north. The handler has a trusted identity and must decide whether it can read this order." },
      lines: [1], watch: { state: "Order 42" }, verdict: "run", fit: "all",
      scene: {
        ...matrix([]),
        guard: { cls: "is-active", text: "allow?" },
        db: { cls: "is-active" },
        g2db: { p: 1, from: { p: 0 }, dur: 340 },
        pRead: { follow: "g2db", at: 0.55, from: { at: 0.14, o: 0 }, delay: 200, dur: 420, o: 1, cls: "is-active" },
      },
    },
    {
      title: { vi: "Cho chính chủ đọc", en: "Allow the owner" }, kind: "concept",
      body: { vi: "Alice cùng tenant và trùng owner nên được đọc.", en: "Alice is in the tenant and matches the owner, so she can read the order." },
      lines: [4], watch: { state: "Owner allow" }, verdict: "run", fit: "all",
      scene: {
        ...matrix([0]),
        guard: { cls: "is-good", text: "owner ✓", delay: 640 },
        g2db: { p: 1 },
        p0: ask(0),
      },
    },
    {
      title: { vi: "Từ chối tài khoản khác", en: "Deny the other account" }, kind: "step",
      body: { vi: "Bob cùng tenant nhưng không phải owner và không có vai trò support.", en: "Bob shares the tenant but is neither the owner nor support." },
      lines: [8], watch: { state: "Other deny" }, verdict: "run", fit: "all",
      scene: {
        ...matrix([0, 1], [1]),
        guard: { cls: "is-warn", text: "not owner", delay: 640, fx: "shake" },
        g2db: { p: 1 },
        p1: ask(1),
      },
    },
    {
      title: { vi: "Kiểm tra cả scope hỗ trợ", en: "Scope the support role" }, kind: "answer",
      body: { vi: "Support trong north được đọc. Support ở south và phiên thiếu identity đều bị từ chối.", en: "Support in north can read. Support in south and requests without identity are denied." },
      lines: [11], watch: { state: "Support allow" }, verdict: "ac", fit: "all",
      scene: {
        ...matrix([0, 1, 2, 3, 4], [2, 3, 4]),
        guard: { cls: "is-good", text: "support ✓", delay: 640 },
        g2db: { p: 1 },
        p2: ask(2),
      },
    },
    {
      title: { vi: "Chạy ma trận quyền", en: "Run the authorization matrix" }, kind: "recap",
      body: { vi: "Chạy test rồi thêm một role chưa định nghĩa. Handler nên từ chối theo mặc định.", en: "Run the test and add an undefined role. The handler should default to denial." },
      lines: [13], watch: { state: "Deny by default" }, verdict: "ac", fit: "all",
      scene: {
        ...matrix([0, 1, 2, 3, 4, 5], [5]),
        guard: { cls: "is-warn", text: "default: deny", delay: 640 },
        g2db: { p: 1 },
        p5: ask(5),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("guard", { shape: shapes.shield({ title: "canRead()", label: "allow?", w: 192 }), x: 0, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "ORDERS", label: "order 42", sub: "alice · north" }), x: 5, y: 0.3, shadow: true });
  scene.link("g2db", { from: "guard", to: "db", anchor: "center", arrow: true, bend: 0 });
  USERS.forEach((u, k) => {
    scene.add(`u${k}`, { shape: shapes.tile(u), x: XS[k], y: 6.4, o: k === 5 ? 0 : 1, shadow: true });
    scene.add(`v${k}`, { shape: shapes.pill({ text: GRANT[k] ? "allow" : "deny" }), x: XS[k], y: 8.8, o: 0 });
    scene.link(`l${k}`, { from: `u${k}`, to: "guard", anchor: "center", arrow: true, bend: 0 });
  });
  scene.add("pRead", { shape: shapes.packet({ text: "42", icon: "search" }), o: 0, at: 0.5 });
  [0, 1, 2, 5].forEach((k) => scene.add(`p${k}`, { shape: shapes.packet({ text: "GET" }), o: 0, at: 0.5 }));
}
