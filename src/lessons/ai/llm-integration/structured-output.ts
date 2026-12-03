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
  steps: [
    {
      title: { vi: "Đọc JSON và kiểm tra hợp đồng", en: "Parse JSON and verify the contract" }, kind: "problem",
      body: { vi: "Ba phản hồi đều parse được. App còn cần kiểm tra trường, kiểu và taxonomy bằng Schema.", en: "All three responses parse. The app must still check fields, types, and category names against a schema." },
      lines: [1, 2, 9], watch: { focus: "Three outputs" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chấp nhận object đúng", en: "Accept the valid object" }, kind: "concept",
      body: { vi: "order_id là số nguyên, category thuộc enum. Lượt đầu hợp lệ.", en: "order_id is an integer and category is in the enum. The first response is valid." },
      lines: [4, 5, 6, 10], watch: { focus: "Valid 42" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra required", en: "Enforce required fields" }, kind: "step",
      body: { vi: "Lượt hai thiếu category, nên validator báo required.", en: "The second response lacks category, so validation reports required." },
      lines: [4, 11, 13], watch: { focus: "Missing field" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Từ chối ID dạng chuỗi", en: "Reject an ID encoded as text" }, kind: "answer",
      body: { vi: "\"42\" nhìn giống mã đơn nhưng type trong JSON là string, nên validator báo type.", en: "\"42\" looks like the order ID but its JSON type is string, so validation reports type." },
      lines: [5, 11, 13, 14], watch: { focus: "Wrong type" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Chọn đường xử lý khi sai", en: "Choose how to handle invalid output" }, kind: "recap",
      body: { vi: "Thêm JSON bị cắt và thử xử lý JSONDecodeError riêng. Nếu Validation fail, app không gửi object sang nghiệp vụ.", en: "Add truncated JSON and handle JSONDecodeError separately. Do not send an invalid object downstream." },
      lines: [12, 13, 14], watch: { focus: "App boundary" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e12: { p: 1 },
        e13: { p: 1 },
        e34: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Three outputs", w: 131, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Valid 42", w: 86, h: 40 }), x: 0, y: 2.35, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Missing field", w: 131, h: 40 }), x: -1.65, y: 4.9, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Wrong type", w: 104, h: 40 }), x: 1.65, y: 4.9, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "App boundary", w: 122, h: 40 }), x: 0, y: 7.35, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
