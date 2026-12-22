import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "llm-integration", slug: "structured-output",
  title: { vi: "Structured Output và Schema Validation", en: "Structured output and schema validation" },
  added: "2026-11-29",
  summary: { vi: "Ba phản hồi đều parse được. App còn cần kiểm tra trường, kiểu và taxonomy bằng Schema.", en: "All three responses parse. The app must still check fields, types, and category names against a schema." },
  level: "medium", minutes: 8, time: "Python", memory: "JSON Schema",
  goal: { vi: "Theo dõi Wrong type.", en: "Follow Wrong type." },
  codeLang: "Python",
  code: [
    "import json",
    "from jsonschema import Draft202012Validator",
    "schema = {",
    "    \"type\":\"object\", \"required\":[\"order_id\",\"category\"],",
    "    \"properties\":{\"order_id\":{\"type\":\"integer\"},",
    "                  \"category\":{\"enum\":[\"billing\",\"delivery\",\"returns\"]}},",
    "    \"additionalProperties\":False,",
    "}",
    "validator = Draft202012Validator(schema)",
    "for raw in ['{\"order_id\":42,\"category\":\"returns\"}',",
    "            '{\"order_id\":42}', '{\"order_id\":\"42\",\"category\":\"returns\"}']:",
    "    record = json.loads(raw)",
    "    errors = list(validator.iter_errors(record))",
    "    print(errors[0].validator if errors else \"valid\")",
  ],
  watch: [{ key: "focus", label: { vi: "Phản hồi", en: "Response" } }],
  practice: [
    { src: "JSON Schema", name: "Object", lv: "★☆☆", url: "https://json-schema.org/understanding-json-schema/reference/object" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "hợp lệ", en: "valid" } },
    { cls: "wa", label: { vi: "bị từ chối", en: "rejected" } },
  ],
  entrance: ["raw", "schema", "check", "app", "errors"],
  steps: [
    {
      title: { vi: "Đọc JSON và kiểm tra hợp đồng", en: "Parse JSON and verify the contract" }, kind: "problem",
      body: { vi: "Ba phản hồi đều parse được. App còn cần kiểm tra trường, kiểu và taxonomy bằng Schema.", en: "All three responses parse. The app must still check fields, types, and category names against a schema." },
      lines: [1, 2, 9], watch: { focus: "Three outputs" }, verdict: "run", fit: "all",
      scene: {
        raw: { text: "all parse", sub: "3 replies", cls: "is-active" },
        schema: { cls: "is-active", delay: 640 },
        check: { text: "contract?", cls: "is-active", delay: 320 },
        app: { text: "—", sub: "waiting" },
        errors: { text: "—" },
        s2c: { p: 1, from: { p: 0 }, delay: 640, dur: 300 },
        r2c: { p: 1, from: { p: 0 }, dur: 300 },
        pRaw: { follow: "r2c", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "JSON", delay: 280, dur: 300 },
      },
    },
    {
      title: { vi: "Chấp nhận object đúng", en: "Accept the valid object" }, kind: "concept",
      body: { vi: "order_id là số nguyên, category thuộc enum. Lượt đầu hợp lệ.", en: "order_id is an integer and category is in the enum. The first response is valid." },
      lines: [4, 5, 6, 10], watch: { focus: "Valid 42" }, verdict: "run", fit: "all",
      scene: {
        raw: { text: '42, "returns"', sub: "reply 1", cls: "is-active" },
        check: { text: "valid", cls: "is-good", delay: 420 },
        app: { text: "order 42", sub: "returns", cls: "is-good", delay: 960 },
        errors: { text: "—" },
        s2c: { p: 1 },
        r2c: { p: 1, from: { p: 0 }, dur: 300 },
        c2a: { p: 1, from: { p: 0 }, delay: 640, dur: 300, cls: "v-eq" },
        pRaw: { follow: "r2c", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, text: "#1", dur: 420 },
        pOk: { follow: "c2a", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 680, dur: 300 },
      },
    },
    {
      title: { vi: "Kiểm tra required", en: "Enforce required fields" }, kind: "step",
      body: { vi: "Lượt hai thiếu category, nên validator báo required.", en: "The second response lacks category, so validation reports required." },
      lines: [4, 11, 13], watch: { focus: "Missing field" }, verdict: "run", fit: "all",
      scene: {
        raw: { text: "42, —", sub: "reply 2: no category", cls: "is-warn" },
        check: { text: "required", cls: "is-bad", delay: 420 },
        app: { text: "order 42", sub: "returns" },
        errors: { text: "required", cls: "is-bad", delay: 900, fx: { type: "shake", delay: 900 } },
        s2c: { p: 1 },
        r2c: { p: 1, from: { p: 0 }, dur: 300 },
        c2e: { p: 1, from: { p: 0 }, delay: 640, dur: 300, cls: "v-lt" },
        pRaw: { follow: "r2c", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, text: "#2", dur: 420 },
        pBad: { follow: "c2e", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "#2", cls: "is-bad", delay: 680, dur: 300 },
      },
    },
    {
      title: { vi: "Từ chối ID dạng chuỗi", en: "Reject an ID encoded as text" }, kind: "answer",
      body: { vi: "\"42\" nhìn giống mã đơn nhưng type trong JSON là string, nên validator báo type.", en: "\"42\" looks like the order ID but its JSON type is string, so validation reports type." },
      lines: [5, 11, 13, 14], watch: { focus: "Wrong type" }, verdict: "ac", fit: "all",
      scene: {
        raw: { text: '"42", "returns"', sub: "reply 3: id is text", cls: "is-warn" },
        check: { text: "type", cls: "is-bad", delay: 420 },
        app: { text: "order 42", sub: "returns" },
        errors: { text: "type", cls: "is-bad", delay: 900, fx: { type: "shake", delay: 900 } },
        s2c: { p: 1 },
        r2c: { p: 1, from: { p: 0 }, dur: 300 },
        c2e: { p: 1, from: { p: 0 }, delay: 640, dur: 300, cls: "v-lt" },
        pRaw: { follow: "r2c", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, text: "#3", dur: 420 },
        pBad: { follow: "c2e", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "#3", cls: "is-bad", delay: 680, dur: 300 },
      },
    },
    {
      title: { vi: "Chọn đường xử lý khi sai", en: "Choose how to handle invalid output" }, kind: "recap",
      body: { vi: "Thêm JSON bị cắt và thử xử lý JSONDecodeError riêng. Nếu Validation fail, app không gửi object sang nghiệp vụ.", en: "Add truncated JSON and handle JSONDecodeError separately. Do not send an invalid object downstream." },
      lines: [12, 13, 14], watch: { focus: "App boundary" }, verdict: "ac", fit: "all",
      scene: {
        raw: { text: '{"order_id":', sub: "truncated JSON", cls: "is-warn" },
        schema: { o: 0.6 },
        check: { text: "DecodeError", cls: "is-bad", delay: 420 },
        app: { text: "order 42", sub: "nothing new", cls: "is-active", delay: 900 },
        errors: { text: "DecodeError", cls: "is-bad", delay: 900 },
        s2c: { p: 1, o: 0.5 },
        r2c: { p: 1, from: { p: 0 }, dur: 300 },
        c2e: { p: 1, from: { p: 0 }, delay: 640, dur: 300, cls: "v-lt" },
        pRaw: { follow: "r2c", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, text: "cut", dur: 420 },
        pBad: { follow: "c2e", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "cut", cls: "is-bad", delay: 680, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("raw", { shape: shapes.doc({ title: "MODEL REPLY", label: "all parse", sub: "3 replies", w: 170 }), x: -4.8, y: 0, shadow: true });
  scene.add("check", { shape: shapes.shield({ title: "VALIDATOR", label: "contract?", w: 170 }), x: 0, y: 0, shadow: true });
  scene.add("app", { shape: shapes.server({ title: "APP", label: "—", sub: "waiting", w: 150 }), x: 4.8, y: 0, shadow: true });
  scene.add("schema", { shape: shapes.doc({ title: "SCHEMA", label: "int + enum", sub: "2 required fields", w: 150 }), x: 0, y: 6, shadow: true });
  scene.add("errors", { shape: shapes.doc({ title: "REJECTED", label: "—", w: 150 }), x: 4.8, y: 6, shadow: true });
  scene.add("pRaw", { shape: shapes.packet({ text: "JSON" }), o: 0, at: 0.5 });
  scene.add("pOk", { shape: shapes.packet({ text: "42" }), o: 0, at: 0.5 });
  scene.add("pBad", { shape: shapes.packet({ text: "#2" }), o: 0, at: 0.5 });
  scene.link("r2c", { from: "raw", to: "check", anchor: "center", arrow: true, bend: 0 });
  scene.link("s2c", { from: "schema", to: "check", anchor: "center", arrow: true, bend: 0 });
  scene.link("c2a", { from: "check", to: "app", anchor: "center", arrow: true, bend: 0 });
  scene.link("c2e", { from: "check", to: "errors", anchor: "center", arrow: true, bend: 0 });
}
