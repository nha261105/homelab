import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "http-api", slug: "validation-errors",
  title: { vi: "Input Validation và Error Response", en: "Input validation and errors" },
  added: "2026-11-29",
  summary: { vi: "POST nhận dữ liệu chưa đáng tin. Tách bước đọc cú pháp JSON khỏi bước kiểm tra quy tắc của đơn.", en: "POST receives untrusted input. Separate JSON syntax parsing from checking order rules." },
  level: "basic", minutes: 8, time: "HTTP", memory: "Validation",
  goal: { vi: "Đối chiếu <code>201 qty=2</code>.", en: "Verify <code>201 qty=2</code>." },
  codeLang: "TypeScript",
  code: [
    "const orders: {qty: number}[] = [];",
    "function create(raw: string) {",
    "  let input: {qty?: unknown} | null;",
    "  try { input = JSON.parse(raw); }",
    "  catch { return [400, \"invalid_json\"]; }",
    "  if (typeof input?.qty !== \"number\" || !Number.isInteger(input.qty) || input.qty &lt; 1)",
    "    return [422, \"invalid_qty\"];",
    "  orders.push({ qty: input.qty });",
    "  return [201, \"created\"];",
    "}",
    "for (const raw of ['{', '{\"qty\":0}', '{\"qty\":2}'])",
    "  console.log(...create(raw), orders.length);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "OpenAPI", name: "OpenAPI Specification", lv: "★☆☆", url: "https://spec.openapis.org/oas/v3.1.0.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Chia hai lớp kiểm tra", en: "Split validation into two layers" }, kind: "problem",
      body: { vi: "POST nhận dữ liệu chưa đáng tin. Tách bước đọc cú pháp JSON khỏi bước kiểm tra quy tắc của đơn.", en: "POST receives untrusted input. Separate JSON syntax parsing from checking order rules." },
      lines: [1, 2], watch: { state: "Request body" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Dừng ở Parser", en: "Stop at the parser" }, kind: "concept",
      body: { vi: "Body chỉ có dấu mở ngoặc. Parser trả 400 trước khi service đọc được trường <code>qty</code>.", en: "A body containing only the opening brace fails to parse. Return 400 before the service can inspect <code>qty</code>." },
      lines: [4, 5], watch: { state: "400 JSON" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra quy tắc", en: "Check the business rule" }, kind: "step",
      body: { vi: "JSON có cú pháp hợp lệ nhưng <code>qty</code> phải là số nguyên dương. Trả 422 và mã lỗi theo field.", en: "The JSON parses, but <code>qty</code> must be a positive integer. Return 422 with a field-level error code." },
      lines: [6, 7], watch: { state: "422 qty=0" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Ghi dữ liệu hợp lệ", en: "Write the valid order" }, kind: "answer",
      body: { vi: "Chỉ request có <code>qty = 2</code> tới bước lưu. Counter số đơn tăng từ 0 lên 1.", en: "Only the request with <code>qty = 2</code> reaches storage. The order count changes from 0 to 1." },
      lines: [8, 9], watch: { state: "201 qty=2" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đo tác dụng phụ", en: "Check for side effects" }, kind: "recap",
      body: { vi: "Chạy demo và kiểm tra số đơn sau mỗi phản hồi. Mô tả 400 và 422 trong OpenAPI để Client có thể phân biệt hai ca.", en: "Run the demo and check the order count after each reply. Describe 400 and 422 in OpenAPI so clients can distinguish them." },
      lines: [11, 12], watch: { state: "0 / 0 / 1" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Request body", w: 136, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "400 JSON", w: 96, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "422 qty=0", w: 106, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "201 qty=2", w: 106, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "0 / 0 / 1", w: 106, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
