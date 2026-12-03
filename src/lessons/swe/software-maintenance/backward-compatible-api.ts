import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Chốt hợp đồng cũ", en: "Capture the old contract" }, kind: "problem",
      body: { vi: "Client cũ yêu cầu field số <code>id</code>. Hành vi này phải được giữ khi rollout server.", en: "The old client expects numeric <code>id</code>. Preserve it through the server rollout." },
      lines: [2, 3, 7], watch: { state: "v1 id" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Thêm field tùy chọn", en: "Add an optional field" }, kind: "concept",
      body: { vi: "Bản mới thêm <code>status</code> và giữ <code>id</code>. Client cũ bỏ qua field chưa dùng.", en: "The new version adds <code>status</code> and retains <code>id</code>. The old client ignores the unused field." },
      lines: [8, 9], watch: { state: "Add status" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc dữ liệu phiên bản cũ", en: "Read the old response" }, kind: "step",
      body: { vi: "Client mới dùng fallback khi server cũ chưa trả <code>status</code>.", en: "The new client uses a fallback when the old server omits <code>status</code>." },
      lines: [6, 10, 11], watch: { state: "Old response" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đổi tên sẽ vỡ hợp đồng", en: "A rename breaks the contract" }, kind: "answer",
      body: { vi: "Thay <code>id</code> bằng <code>orderId</code> làm Client cũ thất bại.", en: "Replacing <code>id</code> with <code>orderId</code> breaks the old client." },
      lines: [12], watch: { state: "Rename id" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra hai chiều", en: "Test in both directions" }, kind: "recap",
      body: { vi: "Chạy demo rồi thử Client từ chối field lạ. Tính tương thích phụ thuộc hợp đồng thực tế.", en: "Run the demo, then try a client that rejects unknown fields. Compatibility depends on the actual contract." },
      lines: [9, 10, 11, 12], watch: { state: "Contract" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1 },
        edge24: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "v1 id", w: 66, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Add status", w: 116, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Old response", w: 136, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Rename id", w: 106, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Contract", w: 96, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
