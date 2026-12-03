import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "software-security", slug: "data-minimization",
  title: { vi: "Data Minimization trong Log", en: "Data minimization in logs" },
  added: "2026-11-29",
  summary: { vi: "Điều tra đơn cần request ID và status. Dữ liệu mẫu còn có email và token.", en: "Investigating the order needs request ID and status. The fixture also contains email and token." },
  level: "medium", minutes: 8, time: "Security", memory: "Log Allowlist",
  goal: { vi: "Đối chiếu <code>No token/email</code>.", en: "Verify <code>No token/email</code>." },
  codeLang: "TypeScript",
  code: [
    "import assert from \"node:assert/strict\";",
    "const event = {requestId:\"r42\",status:201,email:\"alice@example.test\",token:\"demo-token\"};",
    "function serialize({requestId, status}: {requestId: string; status: number}) {",
    "  return JSON.stringify({requestId,status});",
    "}",
    "const log = serialize(event);",
    "assert.deepEqual(Object.keys(JSON.parse(log)),[\"requestId\",\"status\"]);",
    "assert(!log.includes(event.email) &amp;&amp; !log.includes(event.token));",
    "console.log(log);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "OWASP", name: "Logging Cheat Sheet", lv: "★☆☆", url: "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Xác định tín hiệu cần giữ", en: "Identify required signals" }, kind: "problem",
      body: { vi: "Điều tra đơn cần request ID và status. Dữ liệu mẫu còn có email và token.", en: "Investigating the order needs request ID and status. The fixture also contains email and token." },
      lines: [1], watch: { state: "Request event" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chọn field được phép log", en: "Allowlist logged fields" }, kind: "concept",
      body: { vi: "Logger tạo object mới chỉ với hai field. Field mới trong Input tự động bị loại khỏi Log.", en: "The logger constructs an object with only two fields. New input fields are excluded by default." },
      lines: [3], watch: { state: "Allowlist" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Giữ Log tra cứu được", en: "Keep logs searchable" }, kind: "step",
      body: { vi: "Log vẫn có request ID r42 và 201, nên điều tra viên lọc được dòng tương ứng.", en: "The log retains request ID r42 and status 201, so an operator can find it." },
      lines: [5], watch: { state: "JSON log" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Viết assertion về dữ liệu", en: "Assert the data boundary" }, kind: "answer",
      body: { vi: "Test kiểm tra đúng danh sách key, rồi xác nhận hai giá trị nhạy cảm không xuất hiện.", en: "The test checks the exact keys and confirms both sensitive values are absent." },
      lines: [8], watch: { state: "No token/email" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thêm một trường giả mới", en: "Introduce another fixture field" }, kind: "recap",
      body: { vi: "Thêm field địa chỉ vào Input và chạy lại. Hãy đặt kiểm tra tương tự cho Error Log và Trace attributes.", en: "Add an address field to the input and rerun. Apply the same check to error logs and trace attributes." },
      lines: [9], watch: { state: "Regression" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Request event", w: 146, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Allowlist", w: 106, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "JSON log", w: 96, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "No token/email", w: 156, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Regression", w: 116, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
