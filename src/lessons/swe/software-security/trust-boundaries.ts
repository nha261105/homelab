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
  steps: [
    {
      title: { vi: "Vẽ đường đi dữ liệu", en: "Draw the data flow" }, kind: "problem",
      body: { vi: "Browser gửi request, API xử lý và DB lưu đơn. Đánh dấu điểm dữ liệu đi từ Client vào server.", en: "The browser sends a request, the API handles it, and the database stores the order. Mark where client data crosses into server code." },
      lines: [1], watch: { state: "Browser" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chốt nguồn Identity", en: "Establish a trusted identity" }, kind: "concept",
      body: { vi: "API cần identity do lớp xác thực cung cấp. Test 401 xác nhận không ghi khi thiếu identity.", en: "The API needs an identity supplied by authentication. The 401 test verifies no write without it." },
      lines: [4], watch: { state: "Identity" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra trước khi lưu", en: "Validate before writing" }, kind: "step",
      body: { vi: "Số lượng phải nguyên dương ở server. Client nhận 422 nếu sai.", en: "Quantity must be a positive integer according to the server. Invalid input receives 422." },
      lines: [8], watch: { state: "Validated qty" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Ghi Owner từ Identity", en: "Write ownership from identity" }, kind: "answer",
      body: { vi: "API ghi owner Alice từ identity đã xác thực. Test đọc lại dữ liệu để kiểm tra ranh giới này.", en: "The API uses the authenticated identity to set owner Alice. The test reads back storage to verify that boundary." },
      lines: [11], watch: { state: "DB write" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Gắn mỗi biện pháp với test", en: "Attach a test to each control" }, kind: "recap",
      body: { vi: "Trên sơ đồ của bạn, nối ba yêu cầu xác thực, validation và quyền sở hữu với assertion tương ứng.", en: "On your diagram, connect authentication, validation, and ownership requirements to their assertions." },
      lines: [13], watch: { state: "3 controls" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1 },
        edge34: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Browser", w: 86, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Identity", w: 96, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Validated qty", w: 146, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "DB write", w: 96, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "3 controls", w: 116, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
