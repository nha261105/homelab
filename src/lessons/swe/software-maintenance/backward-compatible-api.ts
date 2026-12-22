import type { Lesson } from "../../../lib/types";

const draw = { p: 1, from: { p: 0 }, delay: 280, dur: 380 };
const send = (link: string, text: string, cls: string) => ({ follow: link, text, cls, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 440, dur: 420 });

export const lesson: Lesson = {
  track: "swe", topic: "software-maintenance", slug: "backward-compatible-api",
  title: { vi: "Backward Compatibility của API", en: "Backward-compatible APIs" },
  added: "2026-11-29",
  summary: { vi: "Client cũ yêu cầu field số id. Hành vi này phải được giữ khi rollout server.", en: "The old client expects numeric id. Preserve it through the server rollout." },
  level: "medium", minutes: 8, time: "Compatibility", memory: "Contract Tests",
  goal: { vi: "Đối chiếu <code>Rename id</code>.", en: "Verify <code>Rename id</code>." },
  codeLang: "TypeScript",
  code: [
    "import assert from \"node:assert/strict\";",
    "const oldClient = (row: object) =&gt; {",
    "  assert(\"id\" in row &amp;&amp; typeof row.id === \"number\");",
    "  return row.id;",
    "};",
    "const newClient = (row: {id: number; status?: string}) =&gt; [oldClient(row),row.status ?? \"unknown\"];",
    "const old = {id:42};",
    "const additive = {id:42,status:\"pending\"};",
    "assert.equal(oldClient(additive),42);",
    "assert.deepEqual(newClient(old),[42,\"unknown\"]);",
    "assert.deepEqual(newClient(additive),[42,\"pending\"]);",
    "assert.throws(() =&gt; oldClient({orderId:42}));",
    "console.log(\"compatible: add; breaking: rename\");",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google", name: "Software Engineering at Google", lv: "★☆☆", url: "https://abseil.io/resources/swe-book" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang trả response", en: "responding" } },
    { cls: "ac", label: { vi: "client đọc được", en: "client passes" } },
    { cls: "wa", label: { vi: "rủi ro", en: "risk" } },
    { cls: "tle", label: { vi: "vỡ hợp đồng", en: "contract broken" } },
  ],
  entrance: ["oldc", "api", "newc", "body"],
  steps: [
    {
      title: { vi: "Chốt hợp đồng cũ", en: "Capture the old contract" }, kind: "problem",
      body: { vi: "Client cũ yêu cầu field số <code>id</code>. Hành vi này phải được giữ khi rollout server.", en: "The old client expects numeric <code>id</code>. Preserve it through the server rollout." },
      lines: [2, 3, 7], watch: { state: "v1 id" }, verdict: "run", fit: "all",
      scene: {
        api: { cls: "is-active", text: "v1" },
        body: { text: "{id:42}" },
        oldc: { cls: "is-active", sub: "id → 42" },
        newc: { o: 0.5, sub: "—" },
        strict: { o: 0, text: "strict keys" },
        emit: { p: 1 },
        toOld: { ...draw },
        pOld: send("toOld", "{id:42}", "is-active"),
      },
    },
    {
      title: { vi: "Thêm field tùy chọn", en: "Add an optional field" }, kind: "concept",
      body: { vi: "Bản mới thêm <code>status</code> và giữ <code>id</code>. Client cũ bỏ qua field chưa dùng.", en: "The new version adds <code>status</code> and retains <code>id</code>. The old client ignores the unused field." },
      lines: [8, 9], watch: { state: "Add status" }, verdict: "run", fit: "all",
      scene: {
        api: { cls: "is-active", text: "v2" },
        body: { cls: "is-active", text: "{id:42,status:\"pending\"}", fx: "squash" },
        oldc: { cls: "is-good", sub: "id → 42", delay: 800 },
        newc: { o: 0.5, sub: "—" },
        strict: { o: 0, text: "strict keys" },
        emit: { ...draw, delay: 0 },
        toOld: { ...draw, cls: "v-eq" },
        pOld: send("toOld", "+status", "is-good"),
      },
    },
    {
      title: { vi: "Đọc dữ liệu phiên bản cũ", en: "Read the old response" }, kind: "step",
      body: { vi: "Client mới dùng fallback khi server cũ chưa trả <code>status</code>.", en: "The new client uses a fallback when the old server omits <code>status</code>." },
      lines: [6, 10, 11], watch: { state: "Old response" }, verdict: "run", fit: "all",
      scene: {
        api: { text: "v1" },
        body: { text: "{id:42}" },
        oldc: { o: 0.5, sub: "—" },
        newc: { cls: "is-good", sub: "[42,\"unknown\"]", delay: 800 },
        strict: { o: 0, text: "strict keys" },
        emit: { p: 1 },
        toNew: { ...draw, cls: "v-eq" },
        pNew: send("toNew", "{id:42}", "is-active"),
      },
    },
    {
      title: { vi: "Đổi tên sẽ vỡ hợp đồng", en: "A rename breaks the contract" }, kind: "answer",
      body: { vi: "Thay <code>id</code> bằng <code>orderId</code> làm Client cũ thất bại.", en: "Replacing <code>id</code> with <code>orderId</code> breaks the old client." },
      lines: [12], watch: { state: "Rename id" }, verdict: "ac", fit: "all",
      scene: {
        api: { cls: "is-warn", text: "v2 rename" },
        body: { cls: "is-bad", text: "{orderId:42}", fx: "squash" },
        oldc: { cls: "is-bad", sub: "assert ✗", delay: 860, fx: { type: "shake", delay: 860 } },
        newc: { o: 0.5, sub: "—" },
        strict: { o: 0, text: "strict keys" },
        emit: { ...draw, delay: 0, cls: "v-gt" },
        toOld: { ...draw, cls: "v-gt" },
        pOld: send("toOld", "orderId", "is-bad"),
      },
    },
    {
      title: { vi: "Kiểm tra hai chiều", en: "Test in both directions" }, kind: "recap",
      body: { vi: "Chạy demo rồi thử Client từ chối field lạ. Tính tương thích phụ thuộc hợp đồng thực tế.", en: "Run the demo, then try a client that rejects unknown fields. Compatibility depends on the actual contract." },
      lines: [9, 10, 11, 12], watch: { state: "Contract" }, verdict: "ac", fit: "all",
      scene: {
        api: { text: "v2" },
        body: { text: "{id:42,status:\"pending\"}" },
        oldc: { cls: "is-good", sub: "id → 42", delay: 780 },
        newc: { cls: "is-good", sub: "[42,\"pending\"]", delay: 780 },
        strict: { cls: "is-warn", text: "reject +status", from: { o: 0 }, o: 1, delay: 900, fx: { type: "shake", delay: 900 } },
        emit: { p: 1 },
        toOld: { ...draw, delay: 0, cls: "v-eq" },
        toNew: { ...draw, delay: 0, cls: "v-eq" },
        toStrict: { ...draw, delay: 640, cls: "v-gt" },
        pOld: { ...send("toOld", "+status", "is-good"), delay: 280 },
        pNew: { ...send("toNew", "+status", "is-good"), delay: 280 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("oldc", { shape: shapes.browser({ title: "OLD CLIENT", label: "row.id", sub: "id → 42" }), x: -4.6, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ title: "API", label: "v1", w: 160 }), x: 0, y: 0, shadow: true });
  scene.add("newc", { shape: shapes.browser({ title: "NEW CLIENT", label: "id, status", sub: "—" }), x: 4.6, y: 0, shadow: true });
  scene.add("body", { shape: shapes.doc({ title: "RESPONSE", label: "{id:42}", w: 226 }), x: 0, y: 6, shadow: true });
  scene.add("strict", { shape: shapes.shield({ title: "CLIENT", label: "strict keys", w: 186 }), x: -4.6, y: 6, o: 0, shadow: true });
  scene.add("pOld", { shape: shapes.packet({ text: "{id:42}" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pNew", { shape: shapes.packet({ text: "{id:42}" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("emit", { from: "api", to: "body", anchor: "center", arrow: true, bend: 0 });
  scene.link("toOld", { from: "api", to: "oldc", anchor: "center", arrow: true, bend: 0 });
  scene.link("toNew", { from: "api", to: "newc", anchor: "center", arrow: true, bend: 0 });
  scene.link("toStrict", { from: "body", to: "strict", anchor: "center", arrow: true, bend: 0 });
}
