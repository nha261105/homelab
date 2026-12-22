import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "testing", slug: "service-boundary",
  title: { vi: "Tách HTTP Handler khỏi nghiệp vụ", en: "Separating HTTP from business logic" },
  added: "2026-11-29",
  summary: { vi: "Một Handler đọc JSON từ request và gọi nghiệp vụ. Cùng quy tắc tính tiền phải dùng được từ script.", en: "A handler reads request JSON and calls domain logic. The same pricing rule should be callable from a script." },
  level: "basic", minutes: 8, time: "Node.js", memory: "Repository",
  goal: { vi: "Đối chiếu <code>201 / 1000</code>.", en: "Verify <code>201 / 1000</code>." },
  codeLang: "TypeScript",
  code: [
    "type Order = {qty: number; total: number};",
    "const orders: Order[] = [];",
    "const repo = { orders, save(order: Order) { orders.push(order); return order; } };",
    "function createOrder(qty: number, repository: {save(order: Order): Order}) {",
    "  const total = qty * 500;",
    "  return repository.save({ qty, total });",
    "}",
    "async function post(request: Request) {",
    "  const { qty }: {qty: number} = await request.json();",
    "  return Response.json(createOrder(qty, repo), {status: 201});",
    "}",
    "const request = new Request(\"http://localhost/orders\", {",
    "  method: \"POST\", body: '{\"qty\":2}'",
    "});",
    "const response = await post(request);",
    "console.log(response.status, (await response.json()).total);",
    "console.log(createOrder(2, repo).total);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Node.js", name: "Test runner", lv: "★☆☆", url: "https://nodejs.org/api/test.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang gọi", en: "calling" } },
    { cls: "ac", label: { vi: "cùng kết quả", en: "same result" } },
    { cls: "dim", label: { vi: "không dùng", en: "bypassed" } },
  ],
  entrance: ["client", "handler", "script", "service", "repo"],
  steps: [
    {
      title: { vi: "Nhận dữ liệu HTTP", en: "Receive HTTP input" }, kind: "problem",
      body: { vi: "Một Handler đọc JSON từ request và gọi nghiệp vụ. Cùng quy tắc tính tiền phải dùng được từ script.", en: "A handler reads request JSON and calls domain logic. The same pricing rule should be callable from a script." },
      lines: [8, 12, 13], watch: { state: "POST body" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        handler: { o: 0.58 },
        script: { o: 0.58 },
        service: { sub: "", o: 0.58 },
        repo: { text: "orders: 0", o: 0.58 },
        arg: { text: "qty: 2", o: 0 },
        c2h: { p: 1, from: { p: 0 }, delay: 280, dur: 360 },
        req: { follow: "c2h", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 300, dur: 420, text: "POST", cls: "is-active" },
      },
    },
    {
      title: { vi: "Chuyển JSON thành tham số", en: "Convert JSON into arguments" }, kind: "concept",
      body: { vi: "Handler nhận <code>Request</code> và đọc <code>qty</code>. Việc tạo Response 201 cũng ở lớp HTTP.", en: "The handler accepts a <code>Request</code> and extracts <code>qty</code>. It also builds the HTTP 201 response." },
      lines: [8, 9, 10], watch: { state: "Handler" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        handler: { cls: "is-active" },
        script: { o: 0.58 },
        service: { sub: "", o: 0.58 },
        repo: { text: "orders: 0", o: 0.58 },
        c2h: { p: 1, from: { p: 0 }, dur: 340 },
        req: { follow: "c2h", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 420, text: "JSON", cls: "is-active" },
        arg: { text: "qty: 2", cls: "is-active", o: 1, from: { o: 0 }, delay: 640 },
      },
    },
    {
      title: { vi: "Tính tổng trong service", en: "Price inside the service" }, kind: "step",
      body: { vi: "Service nhận số lượng 2 và tính tổng 1.000 cent. Nó làm việc với Repository qua <code>save</code>.", en: "The service receives quantity 2 and computes 1,000 cents. It works with the repository through <code>save</code>." },
      lines: [4, 5, 6], watch: { state: "Service" }, verdict: "run", fit: "all",
      scene: {
        client: { o: 0.58 },
        handler: { cls: "is-active" },
        script: { o: 0.58 },
        service: { cls: "is-active", sub: "2 × 500 = 1000", delay: 320 },
        repo: { cls: "is-active", text: "orders: 1", delay: 640 },
        arg: { text: "qty: 2", o: 0 },
        h2s: { p: 1, from: { p: 0 }, dur: 340 },
        down: { follow: "h2s", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 420, text: "2", cls: "is-active" },
        s2r: { p: 1, from: { p: 0 }, delay: 400, dur: 340 },
        save: { follow: "s2r", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 420, dur: 420, text: "save", cls: "is-active" },
      },
    },
    {
      title: { vi: "Đối chiếu hai ngõ vào", en: "Compare both callers" }, kind: "answer",
      body: { vi: "Gọi Handler qua Request mẫu và gọi Service trực tiếp. Cả hai đường trả cùng tổng 1.000.", en: "Call the handler with a fixture request and call the service directly. Both produce the same total of 1,000." },
      lines: [15, 16, 17], watch: { state: "201 / 1000" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-good" },
        handler: { cls: "is-good" },
        script: { cls: "is-good" },
        service: { cls: "is-good", sub: "one pricing rule" },
        repo: { cls: "is-active", text: "orders: 2" },
        c2h: { p: 1 },
        h2s: { p: 1 },
        k2s: { p: 1, from: { p: 0 }, dur: 340 },
        direct: { follow: "k2s", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, text: "2", cls: "is-active" },
        s2r: { p: 1 },
        s2h: { p: 1, from: { p: 0 }, delay: 280, dur: 340, cls: "v-eq" },
        s2k: { p: 1, from: { p: 0 }, delay: 400, dur: 340, cls: "v-eq" },
        back: { follow: "s2k", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 420, dur: 400, text: "1000", cls: "is-good" },
        h2c: { p: 1, from: { p: 0 }, delay: 640, dur: 340, cls: "v-eq" },
        res: { follow: "h2c", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 660, dur: 400, text: "201", cls: "is-good" },
        arg: { text: "total: 1000", cls: "is-good", o: 1, from: { o: 0 }, delay: 900 },
      },
    },
    {
      title: { vi: "Thay lớp lưu trữ", en: "Swap the storage boundary" }, kind: "recap",
      body: { vi: "Thay Repository bằng object ghi lời gọi <code>save</code> và kiểm tra dữ liệu Service gửi. Điều này giúp kiểm thử nghiệp vụ riêng khỏi HTTP.", en: "Replace the repository with an object that records <code>save</code> and inspect what the service sends. This lets you test the domain rule independently of HTTP." },
      lines: [1, 2, 3, 6], watch: { state: "Repository" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-out", o: 0.5 },
        handler: { cls: "is-out", o: 0.5 },
        script: { cls: "is-active" },
        service: { cls: "is-active", sub: "no HTTP needed" },
        repo: { text: "orders: 2", o: 0 },
        fake: { cls: "is-good", o: 1, from: { o: 0 }, dur: 360 },
        arg: { text: "qty: 2", o: 0 },
        k2s: { p: 1, from: { p: 0 }, delay: 200, dur: 340 },
        direct: { follow: "k2s", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, delay: 200, dur: 340, text: "2", cls: "is-active" },
        s2f: { p: 1, from: { p: 0 }, delay: 520, dur: 340, cls: "v-eq" },
        save: { follow: "s2f", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 560, dur: 420, text: "1000", cls: "is-good" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ title: "REQUEST", label: '{"qty":2}' }), x: -4.6, y: 0, shadow: true });
  scene.add("handler", { shape: shapes.entity({ icon: "plug", title: "HANDLER", label: "post()", w: 150 }), x: 0, y: 0, shadow: true });
  scene.add("script", { shape: shapes.entity({ icon: "terminal", title: "CALLER", label: "script", w: 150 }), x: -4.6, y: 6.5, shadow: true });
  scene.add("service", { shape: shapes.entity({ icon: "cpu", title: "SERVICE", label: "createOrder", sub: "", w: 168 }), x: 0, y: 6.5, shadow: true });
  scene.add("repo", { shape: shapes.db({ title: "REPOSITORY", label: "orders: 0" }), x: 4.6, y: 6.5, shadow: true });
  scene.add("fake", { shape: shapes.entity({ icon: "eye", title: "FAKE REPO", label: "records save", w: 162 }), x: 4.6, y: 6.5, o: 0, shadow: true });
  scene.add("arg", { shape: shapes.pill({ text: "qty: 2" }), x: 2.6, y: -0.8, o: 0 });
  scene.add("req", { shape: shapes.packet({ text: "POST" }), x: -4.6, y: 0, o: 0, at: 0.5 });
  scene.add("down", { shape: shapes.packet({ text: "2" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("direct", { shape: shapes.packet({ text: "2" }), x: -4.6, y: 6.5, o: 0, at: 0.5 });
  scene.add("save", { shape: shapes.packet({ text: "save" }), x: 0, y: 6.5, o: 0, at: 0.5 });
  scene.add("back", { shape: shapes.packet({ text: "1000" }), x: 0, y: 6.5, o: 0, at: 0.5 });
  scene.add("res", { shape: shapes.packet({ text: "201" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("c2h", { from: "client", to: "handler", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("h2c", { from: "handler", to: "client", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("h2s", { from: "handler", to: "service", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("s2h", { from: "service", to: "handler", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("k2s", { from: "script", to: "service", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("s2k", { from: "service", to: "script", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("s2r", { from: "service", to: "repo", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("s2f", { from: "service", to: "fake", anchor: "center", arrow: true, bend: 0.14 });
}
