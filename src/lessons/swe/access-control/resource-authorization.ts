import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Kiểm tra quyền trên tài nguyên", en: "Check access to the resource" }, kind: "problem",
      body: { vi: "Đơn thuộc Alice trong tenant north. Handler đã có identity đáng tin và cần quyết định đọc đơn này.", en: "The order belongs to Alice in tenant north. The handler has a trusted identity and must decide whether it can read this order." },
      lines: [1], watch: { state: "Order 42" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Cho chính chủ đọc", en: "Allow the owner" }, kind: "concept",
      body: { vi: "Alice cùng tenant và trùng owner nên được đọc.", en: "Alice is in the tenant and matches the owner, so she can read the order." },
      lines: [4], watch: { state: "Owner allow" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Từ chối tài khoản khác", en: "Deny the other account" }, kind: "step",
      body: { vi: "Bob cùng tenant nhưng không phải owner và không có vai trò support.", en: "Bob shares the tenant but is neither the owner nor support." },
      lines: [8], watch: { state: "Other deny" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra cả scope hỗ trợ", en: "Scope the support role" }, kind: "answer",
      body: { vi: "Support trong north được đọc. Support ở south và phiên thiếu identity đều bị từ chối.", en: "Support in north can read. Support in south and requests without identity are denied." },
      lines: [11], watch: { state: "Support allow" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chạy ma trận quyền", en: "Run the authorization matrix" }, kind: "recap",
      body: { vi: "Chạy test rồi thêm một role chưa định nghĩa. Handler nên từ chối theo mặc định.", en: "Run the test and add an undefined role. The handler should default to denial." },
      lines: [13], watch: { state: "Deny by default" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge13: { p: 1 },
        edge34: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Order 42", w: 96, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Owner allow", w: 126, h: 38 }), x: 0, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Other deny", w: 116, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Support allow", w: 146, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Deny by default", w: 166, h: 38 }), x: 0, y: 7.5, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
