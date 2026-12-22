import type { Lesson } from "../../../lib/types";

const validationScene = (apiSub: string, parser: string, parserSub: string, guard: string, guardSub: string, orders: string, ordersSub: string, body: string, parsed: string, insert: string, response: string) => ({
  client: { text: "POST /orders" },
  api: { text: "orders API", sub: apiSub },
  parser: { text: parser, sub: parserSub },
  guard: { text: guard, sub: guardSub },
  orders: { text: orders, sub: ordersSub },
  bodyPkt: { text: body, o: 0 },
  parsePkt: { text: "JSON", o: 0 },
  valuePkt: { text: parsed, o: 0 },
  insertPkt: { text: insert, o: 0 },
  resPkt: { text: response, o: 0 },
  reqLink: { p: 0 }, resLink: { p: 0 }, parseLink: { p: 0 }, validateLink: { p: 0 }, insertLink: { p: 0 },
});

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
  legend: [
    { cls: "acc", label: { vi: "đang kiểm tra", en: "checking" } },
    { cls: "ac", label: { vi: "được chấp nhận", en: "accepted" } },
    { cls: "wa", label: { vi: "bị từ chối", en: "rejected" } },
  ],
  entrance: ["client", "api", "parser", "guard", "orders"],
  steps: [
    {
      title: { vi: "Chia hai lớp kiểm tra", en: "Split validation into two layers" }, kind: "problem",
      body: { vi: "POST nhận dữ liệu chưa đáng tin. Tách bước đọc cú pháp JSON khỏi bước kiểm tra quy tắc của đơn.", en: "POST receives untrusted input. Separate JSON syntax parsing from checking order rules." },
      lines: [1, 2], watch: { state: "Request body" }, verdict: "run", fit: "all",
      scene: {
        ...validationScene("JSON endpoint", "JSON.parse", "syntax", "qty >= 1", "rule check", "0", "orders: 0", "JSON", "qty", "INSERT", "201"),
        api: { text: "orders API", sub: "JSON endpoint", cls: "is-active" },
        reqLink: { p: 1, from: { p: 0 }, dur: 280 },
        bodyPkt: { text: "JSON", follow: "reqLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
      },
    },
    {
      title: { vi: "Dừng ở Parser", en: "Stop at the parser" }, kind: "concept",
      body: { vi: "Body chỉ có dấu mở ngoặc. Parser trả 400 trước khi service đọc được trường <code>qty</code>.", en: "A body containing only the opening brace fails to parse. Return 400 before the service can inspect <code>qty</code>." },
      lines: [4, 5], watch: { state: "400 JSON" }, verdict: "run", fit: "all",
      scene: {
        ...validationScene("parse error", "JSON.parse", "invalid JSON", "qty >= 1", "not reached", "0", "no write", "{", "JSON", "INSERT", "400"),
        client: { text: "POST /orders", cls: "is-active" },
        api: { text: "orders API", sub: "parse error", cls: "is-active" },
        parser: { text: "JSON.parse", sub: "invalid JSON", cls: "is-bad", delay: 500, fx: "shake" },
        guard: { text: "qty >= 1", sub: "not reached", cls: "is-out" },
        orders: { text: "0", sub: "no write", cls: "is-out" },
        reqLink: { p: 1, from: { p: 0 }, dur: 260 },
        parseLink: { p: 1, from: { p: 0 }, delay: 200, dur: 260 },
        resLink: { p: 1, from: { p: 0 }, delay: 540, dur: 260 },
        bodyPkt: { text: "{", follow: "reqLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 300 },
        parsePkt: { text: "JSON", follow: "parseLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 260, delay: 260, cls: "is-bad" },
        resPkt: { text: "400", follow: "resLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 260, delay: 540, cls: "is-bad" },
      },
    },
    {
      title: { vi: "Kiểm tra quy tắc", en: "Check the business rule" }, kind: "step",
      body: { vi: "JSON có cú pháp hợp lệ nhưng <code>qty</code> phải là số nguyên dương. Trả 422 và mã lỗi theo field.", en: "The JSON parses, but <code>qty</code> must be a positive integer. Return 422 with a field-level error code." },
      lines: [6, 7], watch: { state: "422 qty=0" }, verdict: "run", fit: "all",
      scene: {
        ...validationScene("rule error", "JSON.parse", "valid JSON", "qty >= 1", "qty=0 · reject", "0", "no write", "qty=0", "JSON", "INSERT", "422"),
        client: { text: "POST /orders", cls: "is-active" },
        api: { text: "orders API", sub: "rule error", cls: "is-active" },
        parser: { text: "JSON.parse", sub: "valid JSON", cls: "is-good", delay: 440 },
        guard: { text: "qty >= 1", sub: "qty=0 · reject", cls: "is-bad", delay: 660, fx: "shake" },
        orders: { text: "0", sub: "no write", cls: "is-out" },
        reqLink: { p: 1, from: { p: 0 }, dur: 220 },
        parseLink: { p: 1, from: { p: 0 }, delay: 220, dur: 220 },
        validateLink: { p: 1, from: { p: 0 }, delay: 440, dur: 220, cls: "v-lt" },
        resLink: { p: 1, from: { p: 0 }, delay: 680, dur: 220 },
        bodyPkt: { text: "qty=0", follow: "reqLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 220 },
        parsePkt: { text: "JSON", follow: "parseLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 220, delay: 220 },
        valuePkt: { text: "qty=0", follow: "validateLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 220, delay: 440, cls: "is-bad" },
        resPkt: { text: "422", follow: "resLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 220, delay: 680, cls: "is-bad" },
      },
    },
    {
      title: { vi: "Ghi dữ liệu hợp lệ", en: "Write the valid order" }, kind: "answer",
      body: { vi: "Chỉ request có <code>qty = 2</code> tới bước lưu. Counter số đơn tăng từ 0 lên 1.", en: "Only the request with <code>qty = 2</code> reaches storage. The order count changes from 0 to 1." },
      lines: [8, 9], watch: { state: "201 qty=2" }, verdict: "ac", fit: "all",
      scene: {
        ...validationScene("created", "JSON.parse", "valid JSON", "qty >= 1", "qty=2 · pass", "1", "orders: 1", "qty=2", "JSON", "INSERT", "201"),
        client: { text: "POST /orders", cls: "is-good", delay: 1000 },
        api: { text: "orders API", sub: "created", cls: "is-active" },
        parser: { text: "JSON.parse", sub: "valid JSON", cls: "is-good" },
        guard: { text: "qty >= 1", sub: "qty=2 · pass", cls: "is-good", delay: 660 },
        orders: { text: "1", sub: "orders: 1", cls: "is-good", delay: 880, fx: { type: "hop", amp: 0.2 } },
        reqLink: { p: 1, from: { p: 0 }, dur: 220 },
        parseLink: { p: 1, from: { p: 0 }, delay: 160, dur: 220 },
        validateLink: { p: 1, from: { p: 0 }, delay: 360, dur: 220, cls: "v-eq" },
        insertLink: { p: 1, from: { p: 0 }, delay: 540, dur: 220, cls: "v-eq" },
        resLink: { p: 1, from: { p: 0 }, delay: 760, dur: 220, cls: "v-eq" },
        bodyPkt: { text: "qty=2", follow: "reqLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 220 },
        parsePkt: { text: "JSON", follow: "parseLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 220, delay: 220 },
        valuePkt: { text: "qty=2", follow: "validateLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 220, delay: 440, cls: "is-good" },
        insertPkt: { text: "INSERT", follow: "insertLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 220, delay: 660, cls: "is-good" },
        resPkt: { text: "201", follow: "resLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 220, delay: 880, cls: "is-good" },
      },
    },
    {
      title: { vi: "Đo tác dụng phụ", en: "Check for side effects" }, kind: "recap",
      body: { vi: "Chạy demo và kiểm tra số đơn sau mỗi phản hồi. Mô tả 400 và 422 trong OpenAPI để Client có thể phân biệt hai ca.", en: "Run the demo and check the order count after each reply. Describe 400 and 422 in OpenAPI so clients can distinguish them." },
      lines: [11, 12], watch: { state: "0 / 0 / 1" }, verdict: "ac", fit: "all",
      scene: {
        ...validationScene("400 / 422 / 201", "JSON.parse", "syntax check", "qty >= 1", "0 / 0 / 1 writes", "1", "stored orders", "three bodies", "JSON", "INSERT", "400 / 422 / 201"),
        client: { text: "POST /orders", cls: "is-good" },
        api: { text: "orders API", sub: "400 / 422 / 201", cls: "is-active" },
        parser: { text: "JSON.parse", sub: "syntax check", cls: "is-good" },
        guard: { text: "qty >= 1", sub: "0 / 0 / 1 writes", cls: "is-good" },
        orders: { text: "1", sub: "stored orders", cls: "is-good" },
        reqLink: { p: 1 }, resLink: { p: 1, cls: "v-eq" }, parseLink: { p: 1 }, validateLink: { p: 1, cls: "v-eq" }, insertLink: { p: 1, cls: "v-eq" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "POST /orders" }), x: -4.44, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ label: "orders API", sub: "JSON endpoint", w: 148 }), x: 0, y: 0, shadow: true });
  scene.add("parser", { shape: shapes.entity({ icon: "code", title: "PARSER", label: "JSON.parse", sub: "syntax", w: 148 }), x: 4.44, y: 0, shadow: true });
  scene.add("guard", { shape: shapes.shield({ label: "qty >= 1", sub: "rule check", w: 148 }), x: -4.44, y: 6.7, shadow: true });
  scene.add("orders", { shape: shapes.db({ title: "ORDERS", label: "0", sub: "orders: 0", w: 148 }), x: 0, y: 6.7, shadow: true });
  scene.add("bodyPkt", { shape: shapes.packet({ text: "JSON", icon: "doc" }), x: -4.44, y: 0, o: 0, at: 0.5 });
  scene.add("parsePkt", { shape: shapes.packet({ text: "JSON", icon: "code" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("valuePkt", { shape: shapes.packet({ text: "qty", icon: "doc" }), x: 4.44, y: 0, o: 0, at: 0.5 });
  scene.add("insertPkt", { shape: shapes.packet({ text: "INSERT", icon: "table" }), x: -4.44, y: 6.7, o: 0, at: 0.5 });
  scene.add("resPkt", { shape: shapes.packet({ text: "201", icon: "status" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("reqLink", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0.18 });
  scene.link("resLink", { from: "api", to: "client", anchor: "center", arrow: true, bend: -0.18 });
  scene.link("parseLink", { from: "api", to: "parser", anchor: "center", arrow: true, bend: 0.18 });
  scene.link("validateLink", { from: "parser", to: "guard", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("insertLink", { from: "guard", to: "orders", anchor: "center", arrow: true, bend: 0.18 });
}
