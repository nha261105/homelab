import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "software-security", slug: "trust-boundaries",
  title: { vi: "Threat Modeling với Trust Boundaries", en: "Threat modeling with trust boundaries" },
  added: "2026-11-29",
  summary: { vi: "Browser gửi request, API xử lý và DB lưu đơn. Đánh dấu điểm dữ liệu đi từ Client vào server.", en: "The browser sends a request, the API handles it, and the database stores the order. Mark where client data crosses into server code." },
  level: "medium", minutes: 8, time: "Security", memory: "Policy Tests",
  goal: { vi: "Đối chiếu <code>DB write</code>.", en: "Verify <code>DB write</code>." },
  codeLang: "TypeScript",
  code: [
    "import assert from \"node:assert/strict\";",
    "const orders = new Map&lt;number, {owner: string; qty: number}&gt;();",
    "function create(identity: {id: string} | null, body: {qty?: unknown}) {",
    "  if (!identity) return 401;",
    "  if (typeof body.qty !== \"number\" || !Number.isInteger(body.qty) || body.qty &lt; 1) return 422;",
    "  orders.set(42,{owner:identity.id,qty:body.qty});",
    "  return 201;",
    "}",
    "assert.equal(create(null,{qty:1}),401);",
    "assert.equal(create({id:\"alice\"},{qty:0}),422);",
    "assert.equal(create({id:\"alice\"},{qty:2}),201);",
    "assert.equal(orders.get(42)?.owner,\"alice\");",
    "console.log(\"401, 422, 201; owner=alice\");",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "OWASP", name: "Authorization Cheat Sheet", lv: "★☆☆", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "tle", label: { vi: "bị từ chối", en: "rejected" } },
    { cls: "ac", label: { vi: "đã ghi / đã test", en: "written / tested" } },
  ],
  entrance: ["client", "api", "db", "auth"],
  steps: [
    {
      title: { vi: "Vẽ đường đi dữ liệu", en: "Draw the data flow" }, kind: "problem",
      body: { vi: "Browser gửi request, API xử lý và DB lưu đơn. Đánh dấu điểm dữ liệu đi từ Client vào server.", en: "The browser sends a request, the API handles it, and the database stores the order. Mark where client data crosses into server code." },
      lines: [1], watch: { state: "Browser" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active", text: "qty: 2" },
        api: { text: "create()" },
        auth: { text: "identity", o: 0.5 },
        db: { text: "empty" },
        req: { p: 1, from: { p: 0 }, dur: 380 },
        store: { p: 1, from: { p: 0 }, delay: 640, dur: 380 },
        pkQty: { follow: "req", at: 0.5, from: { at: 0.14, o: 0 }, text: "qty: 2", o: 1, delay: 280, dur: 420 },
        boundary: { o: 1, delay: 700 },
      },
    },
    {
      title: { vi: "Chốt nguồn Identity", en: "Establish a trusted identity" }, kind: "concept",
      body: { vi: "API cần identity do lớp xác thực cung cấp. Test 401 xác nhận không ghi khi thiếu identity.", en: "The API needs an identity supplied by authentication. The 401 test verifies no write without it." },
      lines: [4], watch: { state: "Identity" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "qty: 1" },
        api: { cls: "is-warn", text: "401", delay: 420, fx: "shake" },
        auth: { cls: "is-warn", text: "null" },
        db: { text: "empty", o: 0.55 },
        boundary: { o: 1 },
        req: { p: 1 },
        res: { p: 1, from: { p: 0 }, delay: 420, dur: 340, cls: "v-lt" },
        who: { p: 1, from: { p: 0 }, dur: 380, cls: "v-lt" },
        pkQty: { follow: "req", at: 0.95, from: { at: 0.14, o: 1 }, text: "qty: 1", o: 0, dur: 300 },
        pkRes: { follow: "res", at: 0.55, from: { at: 0.14, o: 0 }, text: "401", cls: "is-warn", o: 1, delay: 480, dur: 420 },
      },
    },
    {
      title: { vi: "Kiểm tra trước khi lưu", en: "Validate before writing" }, kind: "step",
      body: { vi: "Số lượng phải nguyên dương ở server. Client nhận 422 nếu sai.", en: "Quantity must be a positive integer according to the server. Invalid input receives 422." },
      lines: [8], watch: { state: "Validated qty" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "qty: 0" },
        api: { cls: "is-warn", text: "422", delay: 520, fx: "shake" },
        auth: { cls: "is-active", text: "alice" },
        db: { text: "empty", o: 0.55 },
        boundary: { o: 1 },
        req: { p: 1 },
        res: { p: 1, from: { p: 0 }, delay: 520, dur: 340, cls: "v-lt" },
        who: { p: 1, from: { p: 0 }, dur: 380, cls: "v-eq" },
        pkWho: { follow: "who", at: 0.5, from: { at: 0.14, o: 0 }, o: 1, delay: 120, dur: 380 },
        pkQty: { follow: "req", at: 0.95, from: { at: 0.14, o: 1 }, text: "qty: 0", o: 0, delay: 200, dur: 300 },
        pkRes: { follow: "res", at: 0.55, from: { at: 0.14, o: 0 }, text: "422", cls: "is-warn", o: 1, delay: 580, dur: 420 },
      },
    },
    {
      title: { vi: "Ghi Owner từ Identity", en: "Write ownership from identity" }, kind: "answer",
      body: { vi: "API ghi owner Alice từ identity đã xác thực. Test đọc lại dữ liệu để kiểm tra ranh giới này.", en: "The API uses the authenticated identity to set owner Alice. The test reads back storage to verify that boundary." },
      lines: [11], watch: { state: "DB write" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-good", text: "qty: 2", delay: 860 },
        api: { cls: "is-active", text: "201" },
        auth: { cls: "is-active", text: "alice" },
        db: { cls: "is-good", text: "#42 alice", delay: 640, fx: { type: "hop", amp: 0.2 } },
        boundary: { o: 1 },
        req: { p: 1 },
        res: { p: 1, from: { p: 0 }, delay: 640, dur: 340, cls: "v-eq" },
        who: { p: 1, cls: "v-eq" },
        store: { p: 1, from: { p: 0 }, delay: 320, dur: 340, cls: "v-eq" },
        pkWho: { follow: "who", at: 0.5, o: 1 },
        pkQty: { follow: "req", at: 0.95, from: { at: 0.14, o: 1 }, text: "qty: 2", o: 0, dur: 300 },
        pkRow: { follow: "store", at: 0.5, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 400 },
        pkRes: { follow: "res", at: 0.55, from: { at: 0.14, o: 0 }, text: "201", cls: "is-good", o: 1, delay: 700, dur: 420 },
      },
    },
    {
      title: { vi: "Gắn mỗi biện pháp với test", en: "Attach a test to each control" }, kind: "recap",
      body: { vi: "Trên sơ đồ của bạn, nối ba yêu cầu xác thực, validation và quyền sở hữu với assertion tương ứng.", en: "On your diagram, connect authentication, validation, and ownership requirements to their assertions." },
      lines: [13], watch: { state: "3 controls" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "qty: 2" },
        api: { cls: "is-good", text: "create()", delay: 420 },
        auth: { cls: "is-good", text: "alice", delay: 200 },
        db: { cls: "is-good", text: "#42 alice", delay: 640 },
        boundary: { o: 1 },
        req: { p: 1 },
        who: { p: 1, cls: "v-eq" },
        store: { p: 1, cls: "v-eq" },
        t401: { cls: "is-good", o: 1, from: { o: 0, s: 0.7 }, dur: 340 },
        t422: { cls: "is-good", o: 1, from: { o: 0, s: 0.7 }, delay: 220, dur: 340 },
        tOwner: { cls: "is-good", o: 1, from: { o: 0, s: 0.7 }, delay: 440, dur: 340 },
        c401: { p: 1, from: { p: 0 }, delay: 160, dur: 340, cls: "v-eq" },
        c422: { p: 1, from: { p: 0 }, delay: 380, dur: 340, cls: "v-eq" },
        cOwner: { p: 1, from: { p: 0 }, delay: 600, dur: 340, cls: "v-eq" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("zone", { shape: shapes.frame({ h: 345, top: -275 }), x: 1.74, y: 0, w: 531, layer: "back" });
  scene.add("boundary", { shape: shapes.pill({ text: "TRUST BOUNDARY" }), x: -2.5, y: 2.6, o: 0 });
  scene.add("client", { shape: shapes.browser({ title: "CLIENT", label: "qty: 2" }), x: -5, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ title: "API", label: "create()" }), x: 0, y: 0, shadow: true });
  scene.add("auth", { shape: shapes.entity({ icon: "lock", title: "AUTH", label: "identity" }), x: 0, y: -5.5, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "ORDERS DB", label: "empty" }), x: 4.6, y: 0, shadow: true });
  scene.add("t401", { shape: shapes.tile({ icon: "lock", label: "401 test" }), x: -3.6, y: -5.5, o: 0, shadow: true });
  scene.add("t422", { shape: shapes.tile({ icon: "filter", label: "422 test" }), x: 0, y: 4.5, o: 0, shadow: true });
  scene.add("tOwner", { shape: shapes.tile({ icon: "user", label: "owner test" }), x: 4.6, y: 4.5, o: 0, shadow: true });
  scene.link("req", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0.5 });
  scene.link("res", { from: "api", to: "client", anchor: "center", arrow: true, bend: 0.5 });
  scene.link("who", { from: "auth", to: "api", anchor: "center", arrow: true, bend: 0 });
  scene.link("store", { from: "api", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("c401", { from: "t401", to: "auth", anchor: "center", arrow: true, bend: 0 });
  scene.link("c422", { from: "t422", to: "api", anchor: "center", arrow: true, bend: 0 });
  scene.link("cOwner", { from: "tOwner", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.add("pkQty", { shape: shapes.packet({ text: "qty: 2" }), o: 0, follow: "req", at: 0.55 });
  scene.add("pkRes", { shape: shapes.packet({ text: "201" }), o: 0, follow: "res", at: 0.55 });
  scene.add("pkWho", { shape: shapes.packet({ text: "alice" }), o: 0, follow: "who", at: 0.55 });
  scene.add("pkRow", { shape: shapes.packet({ text: "alice·2" }), o: 0, follow: "store", at: 0.55 });
}
