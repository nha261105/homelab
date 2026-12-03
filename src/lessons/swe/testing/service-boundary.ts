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
  steps: [
    {
      title: { vi: "Nhận dữ liệu HTTP", en: "Receive HTTP input" }, kind: "problem",
      body: { vi: "Một Handler đọc JSON từ request và gọi nghiệp vụ. Cùng quy tắc tính tiền phải dùng được từ script.", en: "A handler reads request JSON and calls domain logic. The same pricing rule should be callable from a script." },
      lines: [8, 12, 13], watch: { state: "POST body" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chuyển JSON thành tham số", en: "Convert JSON into arguments" }, kind: "concept",
      body: { vi: "Handler nhận <code>Request</code> và đọc <code>qty</code>. Việc tạo Response 201 cũng ở lớp HTTP.", en: "The handler accepts a <code>Request</code> and extracts <code>qty</code>. It also builds the HTTP 201 response." },
      lines: [8, 9, 10], watch: { state: "Handler" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tính tổng trong service", en: "Price inside the service" }, kind: "step",
      body: { vi: "Service nhận số lượng 2 và tính tổng 1.000 cent. Nó làm việc với Repository qua <code>save</code>.", en: "The service receives quantity 2 and computes 1,000 cents. It works with the repository through <code>save</code>." },
      lines: [4, 5, 6], watch: { state: "Service" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đối chiếu hai ngõ vào", en: "Compare both callers" }, kind: "answer",
      body: { vi: "Gọi Handler qua Request mẫu và gọi Service trực tiếp. Cả hai đường trả cùng tổng 1.000.", en: "Call the handler with a fixture request and call the service directly. Both produce the same total of 1,000." },
      lines: [15, 16, 17], watch: { state: "201 / 1000" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thay lớp lưu trữ", en: "Swap the storage boundary" }, kind: "recap",
      body: { vi: "Thay Repository bằng object ghi lời gọi <code>save</code> và kiểm tra dữ liệu Service gửi. Điều này giúp kiểm thử nghiệp vụ riêng khỏi HTTP.", en: "Replace the repository with an object that records <code>save</code> and inspect what the service sends. This lets you test the domain rule independently of HTTP." },
      lines: [1, 2, 3, 6], watch: { state: "Repository" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "POST body", w: 106, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Handler", w: 86, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Service", w: 86, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "201 / 1000", w: 116, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Repository", w: 116, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
