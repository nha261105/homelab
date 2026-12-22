import type { Lesson } from "../../../lib/types";

const sent = (follow: string, delay = 0, extra = {}) => ({ follow, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, delay, ...extra });
const held = (follow: string, delay = 0, extra = {}) => ({ follow, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, delay, ...extra });

export const lesson: Lesson = {
  track: "swe", topic: "system-design-foundations", slug: "requirements-and-slo",
  title: { vi: "Requirements và SLO cho System Design", en: "Requirements and SLOs for system design" },
  added: "2026-11-29",
  summary: { vi: "Khi có hàng thì tạo đơn 201. Khi hết hàng thì trả 409 để Client báo đúng tình trạng.", en: "Create the order with 201 if stock is available. Return 409 when out of stock so the client can explain it." },
  level: "medium", minutes: 8, time: "System Design", memory: "Acceptance Criteria",
  goal: { vi: "Đối chiếu <code>Good 2/3</code>.", en: "Verify <code>Good 2/3</code>." },
  codeLang: "TypeScript",
  code: [
    "const requests = [",
    "  {stock:1,status:201,ms:120},",
    "  {stock:0,status:409,ms:180},",
    "  {stock:1,status:503,ms:220}",
    "];",
    "const met = (r: (typeof requests)[number]) =&gt; r.status === (r.stock ? 201 : 409);",
    "const good = requests.filter(r =&gt; met(r) &amp;&amp; r.ms &lt;= 200).length;",
    "console.log(good + \"/\" + requests.length);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google SRE", name: "Implementing SLOs", lv: "★☆☆", url: "https://sre.google/workbook/implementing-slos/" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xử lý", en: "in progress" } },
    { cls: "ac", label: { vi: "đạt tiêu chí", en: "good event" } },
    { cls: "tle", label: { vi: "chậm / dưới mục tiêu", en: "slow / below target" } },
    { cls: "wa", label: { vi: "lỗi dịch vụ", en: "service failure" } },
    { cls: "dim", label: { vi: "chưa đo", en: "not measured yet" } },
  ],
  entrance: ["client", "api", "db", "sli"],
  steps: [
    {
      title: { vi: "Tách hai luồng nghiệp vụ", en: "Define two business paths" }, kind: "problem",
      body: { vi: "Khi có hàng thì tạo đơn 201. Khi hết hàng thì trả 409 để Client báo đúng tình trạng.", en: "Create the order with 201 if stock is available. Return 409 when out of stock so the client can explain it." },
      lines: [1], watch: { state: "Create order" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        api: { cls: "is-active", text: "1→201 0→409" },
        db: { text: "stock = 1" },
        sli: { cls: "is-out", text: "Good Event", sub: "not defined yet" },
        t1: { text: "", sub: "", o: 0 },
        t2: { text: "", sub: "", o: 0 },
        t3: { text: "", sub: "", o: 0 },
        t4: { text: "", sub: "", o: 0 },
        request: { p: 1 }, stockRead: { p: 1, from: { p: 0 }, delay: 280 }, reply: { p: 1, from: { p: 0 }, delay: 560 },
        requestPkt: sent("request"),
        checkPkt: sent("stockRead", 300),
        replyPkt: held("reply", 640, { text: "201" }),
        metricPkt: { text: "120ms", o: 0 },
      },
    },
    {
      title: { vi: "Viết tiêu chí đúng", en: "Specify correctness" }, kind: "concept",
      body: { vi: "409 trong ca hết hàng là phản hồi nghiệp vụ đúng. 503 là lỗi dịch vụ.", en: "A 409 on an out-of-stock request is correct business behavior. A 503 is a service failure." },
      lines: [3], watch: { state: "201 or 409" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        api: { cls: "is-active", text: "409 ≠ 503" },
        db: { cls: "is-active", text: "stock = 0" },
        sli: { cls: "is-out", text: "Good Event", sub: "not defined yet" },
        t1: { text: "", sub: "", o: 0 },
        t2: { cls: "is-good", text: "409", sub: "correct", o: 1, from: { o: 0, s: 0.7 }, delay: 640, dur: 300 },
        t3: { cls: "is-bad", text: "503", sub: "failure", o: 1, from: { o: 0, s: 0.7 }, delay: 900, dur: 300 },
        t4: { text: "", sub: "", o: 0 },
        request: { p: 1 }, stockRead: { p: 1 }, reply: { p: 1, cls: "v-eq" },
        requestPkt: { o: 0 },
        checkPkt: { o: 0 },
        replyPkt: held("reply", 280, { text: "409", cls: "is-good" }),
        metricPkt: { text: "120ms", o: 0 },
      },
    },
    {
      title: { vi: "Chốt ngưỡng latency", en: "Set a latency threshold" }, kind: "step",
      body: { vi: "Định nghĩa Good Event là phản hồi đúng trong 200 ms. Chọn cửa sổ đo và mẫu số đủ điều kiện.", en: "Define a good event as a correct response within 200 ms. Specify the measurement window and eligible denominator." },
      lines: [5], watch: { state: "200 ms" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        api: { cls: "is-active", text: "201 · 120ms" },
        db: { text: "stock = 1" },
        sli: { cls: "is-active", text: "≤ 200 ms", sub: "correct + fast", delay: 640 },
        t1: { cls: "is-good", text: "201", sub: "120ms", o: 1, from: { o: 0, s: 0.7 }, delay: 900, dur: 300 },
        t2: { text: "", sub: "", o: 0 },
        t3: { text: "", sub: "", o: 0 },
        t4: { text: "", sub: "", o: 0 },
        request: { p: 1 }, stockRead: { p: 1 }, reply: { p: 1 },
        telemetry: { p: 1, from: { p: 0 }, delay: 280 },
        requestPkt: { o: 0 },
        checkPkt: { o: 0 },
        replyPkt: { text: "201", o: 0 },
        metricPkt: held("telemetry", 340, { text: "120ms", cls: "is-good" }),
      },
    },
    {
      title: { vi: "Tính SLI trên dữ liệu mẫu", en: "Calculate the fixture SLI" }, kind: "answer",
      body: { vi: "Hai lượt đầu đạt, lượt 503 không đạt. SLI trên ba lượt là 2/3.", en: "The first two requests pass and the 503 fails. The SLI for the fixture is 2/3." },
      lines: [7], watch: { state: "Good 2/3" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active" },
        api: { text: "3 requests" },
        db: { text: "stock 1 / 0" },
        sli: { cls: "is-warn", text: "Good 2/3", sub: "sample SLI", delay: 900, fx: "shake" },
        t1: { cls: "is-good", text: "201", sub: "120ms", o: 1, from: { o: 0, s: 0.7 }, delay: 0, dur: 300 },
        t2: { cls: "is-good", text: "409", sub: "180ms", o: 1, from: { o: 0, s: 0.7 }, delay: 220, dur: 300 },
        t3: { cls: "is-bad", text: "503", sub: "220ms", o: 1, from: { o: 0, s: 0.7 }, delay: 440, dur: 300 },
        t4: { text: "", sub: "", o: 0 },
        request: { p: 1 }, stockRead: { p: 1 }, reply: { p: 1 },
        telemetry: { p: 1, cls: "v-gt" },
        requestPkt: { o: 0 },
        checkPkt: { o: 0 },
        replyPkt: { text: "201", o: 0 },
        metricPkt: held("telemetry", 440, { text: "503", cls: "is-bad" }),
      },
    },
    {
      title: { vi: "Phân biệt mục tiêu và số đo", en: "Separate target from measurement" }, kind: "recap",
      body: { vi: "Đặt ví dụ SLO 99,9% Good Event trong 30 ngày. Thêm một 201 chậm và quan sát SLI đổi.", en: "Set an example target of 99.9% good events over 30 days. Add a slow 201 and see how the SLI changes." },
      lines: [8], watch: { state: "SLO target" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active" },
        api: { cls: "is-warn", text: "201 · 220ms" },
        db: { text: "stock = 1" },
        sli: { cls: "is-warn", text: "Good 2/4", sub: "SLO 99.9% / 30d", delay: 900, fx: "shake" },
        t1: { cls: "is-good", text: "201", sub: "120ms", o: 1, from: { o: 0, s: 0.7 }, delay: 0, dur: 300 },
        t2: { cls: "is-good", text: "409", sub: "180ms", o: 1, from: { o: 0, s: 0.7 }, delay: 0, dur: 300 },
        t3: { cls: "is-bad", text: "503", sub: "220ms", o: 1, from: { o: 0, s: 0.7 }, delay: 0, dur: 300 },
        t4: { cls: "is-warn", text: "201", sub: "220ms", o: 1, from: { o: 0, s: 0.7 }, delay: 640, dur: 300 },
        request: { p: 1 }, stockRead: { p: 1 }, reply: { p: 1, cls: "v-gt" },
        telemetry: { p: 1, cls: "v-gt" },
        requestPkt: sent("request"),
        checkPkt: { o: 0 },
        replyPkt: { text: "201", o: 0 },
        metricPkt: held("telemetry", 380, { text: "220ms", cls: "is-warn" }),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ w: 148, label: "checkout" }), x: -4.7, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ w: 170, label: "1→201 0→409" }), x: 0, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "ORDERS", label: "stock = 1" }), x: 4.7, y: 0, shadow: true });
  scene.add("sli", { shape: shapes.entity({ icon: "gauge", title: "SLI", label: "Good Event", sub: "not defined yet", w: 220 }), x: -3.2, y: 6.6, shadow: true });
  scene.add("t1", { shape: shapes.tile({ icon: "check", label: "201", sub: "120ms" }), x: 0.4, y: 6.6, o: 0, shadow: true });
  scene.add("t2", { shape: shapes.tile({ icon: "check", label: "409", sub: "180ms" }), x: 2, y: 6.6, o: 0, shadow: true });
  scene.add("t3", { shape: shapes.tile({ icon: "x", label: "503", sub: "220ms" }), x: 3.6, y: 6.6, o: 0, shadow: true });
  scene.add("t4", { shape: shapes.tile({ icon: "clock", label: "201", sub: "220ms" }), x: 5.2, y: 6.6, o: 0, shadow: true });
  scene.add("requestPkt", { shape: shapes.packet({ text: "POST" }), x: -4.7, y: 0, o: 0, at: 0.5 });
  scene.add("checkPkt", { shape: shapes.packet({ text: "stock?" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("replyPkt", { shape: shapes.packet({ text: "201" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("metricPkt", { shape: shapes.packet({ text: "120ms" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("request", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("reply", { from: "api", to: "client", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("stockRead", { from: "api", to: "db", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("telemetry", { from: "api", to: "sli", anchor: "center", arrow: true, bend: 0.12 });
}
