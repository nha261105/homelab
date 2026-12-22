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
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "tle", label: { vi: "nhạy cảm", en: "sensitive" } },
    { cls: "ac", label: { vi: "đã kiểm", en: "verified" } },
    { cls: "dim", label: { vi: "bị loại", en: "left out" } },
  ],
  entrance: ["event", "logger", "log", "email", "token", "reqid", "status"],
  steps: [
    {
      title: { vi: "Xác định tín hiệu cần giữ", en: "Identify required signals" }, kind: "problem",
      body: { vi: "Điều tra đơn cần request ID và status. Dữ liệu mẫu còn có email và token.", en: "Investigating the order needs request ID and status. The fixture also contains email and token." },
      lines: [1], watch: { state: "Request event" }, verdict: "run", fit: "all",
      scene: {
        event: { cls: "is-active" },
        logger: { o: 0.5 },
        log: { text: "empty", o: 0.5 },
        reqid: { cls: "is-active", delay: 280, fx: "hop" },
        status: { cls: "is-active", delay: 360, fx: "hop" },
        email: { cls: "is-warn", delay: 640, fx: "shake" },
        token: { cls: "is-warn", delay: 720, fx: "shake" },
      },
    },
    {
      title: { vi: "Chọn field được phép log", en: "Allowlist logged fields" }, kind: "concept",
      body: { vi: "Logger tạo object mới chỉ với hai field. Field mới trong Input tự động bị loại khỏi Log.", en: "The logger constructs an object with only two fields. New input fields are excluded by default." },
      lines: [3], watch: { state: "Allowlist" }, verdict: "run", fit: "all",
      scene: {
        logger: { cls: "is-active" },
        log: { text: "empty", o: 0.5 },
        reqid: { cls: "is-active" },
        status: { cls: "is-active" },
        email: { cls: "is-out", delay: 640, o: 0.55 },
        token: { cls: "is-out", delay: 640, o: 0.55 },
        in: { p: 1, from: { p: 0 }, dur: 380 },
        pkIn: { follow: "in", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 420 },
      },
    },
    {
      title: { vi: "Giữ Log tra cứu được", en: "Keep logs searchable" }, kind: "step",
      body: { vi: "Log vẫn có request ID r42 và 201, nên điều tra viên lọc được dòng tương ứng.", en: "The log retains request ID r42 and status 201, so an operator can find it." },
      lines: [5], watch: { state: "JSON log" }, verdict: "run", fit: "all",
      scene: {
        log: { cls: "is-active", text: "{r42, 201}", delay: 520 },
        reqid: { x: 3.8, cls: "is-active", arc: 0.3, dur: 600 },
        status: { x: 5.4, cls: "is-active", arc: 0.3, delay: 60, dur: 600 },
        email: { cls: "is-out", o: 0.55 },
        token: { cls: "is-out", o: 0.55 },
        in: { p: 1 },
        out: { p: 1, from: { p: 0 }, delay: 120, dur: 380 },
        pkOut: { follow: "out", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, delay: 200, dur: 300 },
        find: { p: 1, from: { p: 0 }, delay: 560, dur: 340 },
        ops: { cls: "is-active", o: 1, delay: 640 },
        pkFind: { follow: "find", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 700, dur: 380 },
      },
    },
    {
      title: { vi: "Viết assertion về dữ liệu", en: "Assert the data boundary" }, kind: "answer",
      body: { vi: "Test kiểm tra đúng danh sách key, rồi xác nhận hai giá trị nhạy cảm không xuất hiện.", en: "The test checks the exact keys and confirms both sensitive values are absent." },
      lines: [8], watch: { state: "No token/email" }, verdict: "ac", fit: "all",
      scene: {
        log: { cls: "is-good", text: "{r42, 201}", delay: 800 },
        reqid: { x: 3.8, cls: "is-good", delay: 800 },
        status: { x: 5.4, cls: "is-good", delay: 800 },
        email: { cls: "is-out", o: 0.55 },
        token: { cls: "is-out", o: 0.55 },
        in: { p: 1 },
        out: { p: 1 },
        check: { p: 1, from: { p: 0 }, dur: 380, cls: "v-eq" },
        pkCheck: { follow: "check", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 420 },
        test: { cls: "is-good", o: 1, delay: 700, fx: { type: "hop", amp: 0.25 } },
      },
    },
    {
      title: { vi: "Thêm một trường giả mới", en: "Introduce another fixture field" }, kind: "recap",
      body: { vi: "Thêm field địa chỉ vào Input và chạy lại. Hãy đặt kiểm tra tương tự cho Error Log và Trace attributes.", en: "Add an address field to the input and rerun. Apply the same check to error logs and trace attributes." },
      lines: [9], watch: { state: "Regression" }, verdict: "ac", fit: "all",
      scene: {
        log: { cls: "is-good", text: "{r42, 201}" },
        reqid: { x: 3.8, cls: "is-good" },
        status: { x: 5.4, cls: "is-good" },
        email: { cls: "is-out", o: 0.55 },
        token: { cls: "is-out", o: 0.55 },
        address: { cls: "is-out", o: 0.7, from: { z: 1.2, o: 0 }, delay: 120, dur: 420, ease: "drop", land: true },
        in: { p: 1 },
        out: { p: 1 },
        check: { p: 1, cls: "v-eq" },
        test: { cls: "is-good", o: 1, delay: 560, fx: { type: "hop", amp: 0.25 } },
        errlog: { cls: "is-active", o: 1, from: { o: 0, s: 0.7 }, delay: 700, dur: 360 },
        trace: { cls: "is-active", o: 1, from: { o: 0, s: 0.7 }, delay: 840, dur: 360 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("event", { shape: shapes.doc({ title: "INPUT", label: "event" }), x: -4.6, y: 0, shadow: true });
  scene.add("logger", { shape: shapes.entity({ icon: "filter", title: "ALLOWLIST", label: "serialize()", w: 168 }), x: 0, y: 0, shadow: true });
  scene.add("log", { shape: shapes.doc({ title: "LOG", label: "empty" }), x: 4.6, y: 0, shadow: true });
  scene.add("test", { shape: shapes.entity({ icon: "check", title: "TEST", label: "assert" }), x: 0, y: -5, o: 0, shadow: true });
  scene.add("ops", { shape: shapes.browser({ title: "OPERATOR", label: "find r42" }), x: 4.6, y: -5, o: 0, shadow: true });
  scene.add("email", { shape: shapes.tile({ icon: "mail", label: "email", sub: "alice@…" }), x: -5.4, y: 4, shadow: true });
  scene.add("token", { shape: shapes.tile({ icon: "key", label: "token", sub: "demo-…" }), x: -3.8, y: 4, shadow: true });
  scene.add("reqid", { shape: shapes.tile({ icon: "hash", label: "requestId", sub: "r42" }), x: -2.2, y: 4, shadow: true });
  scene.add("status", { shape: shapes.tile({ icon: "check", label: "status", sub: "201" }), x: -0.6, y: 4, shadow: true });
  scene.add("address", { shape: shapes.tile({ icon: "globe", label: "address", sub: "new" }), x: -2.2, y: 4, o: 0, shadow: true });
  scene.add("errlog", { shape: shapes.tile({ icon: "alert", label: "error log" }), x: -4.8, y: -5, o: 0, shadow: true });
  scene.add("trace", { shape: shapes.tile({ icon: "flow", label: "trace" }), x: -3, y: -5, o: 0, shadow: true });
  scene.link("in", { from: "event", to: "logger", anchor: "center", arrow: true, bend: 0 });
  scene.link("out", { from: "logger", to: "log", anchor: "center", arrow: true, bend: 0 });
  scene.link("find", { from: "log", to: "ops", anchor: "center", arrow: true, bend: 0 });
  scene.link("check", { from: "log", to: "test", anchor: "center", arrow: true, bend: 0 });
  scene.add("pkIn", { shape: shapes.packet({ text: "4 fields" }), o: 0, follow: "in", at: 0.55 });
  scene.add("pkOut", { shape: shapes.packet({ text: "r42·201" }), o: 0, follow: "out", at: 0.55 });
  scene.add("pkFind", { shape: shapes.packet({ text: "r42" }), o: 0, follow: "find", at: 0.55 });
  scene.add("pkCheck", { shape: shapes.packet({ text: "2 keys" }), o: 0, follow: "check", at: 0.55 });
}
