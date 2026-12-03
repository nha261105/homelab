import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Tách hai luồng nghiệp vụ", en: "Define two business paths" }, kind: "problem",
      body: { vi: "Khi có hàng thì tạo đơn 201. Khi hết hàng thì trả 409 để Client báo đúng tình trạng.", en: "Create the order with 201 if stock is available. Return 409 when out of stock so the client can explain it." },
      lines: [1], watch: { state: "Create order" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Viết tiêu chí đúng", en: "Specify correctness" }, kind: "concept",
      body: { vi: "409 trong ca hết hàng là phản hồi nghiệp vụ đúng. 503 là lỗi dịch vụ.", en: "A 409 on an out-of-stock request is correct business behavior. A 503 is a service failure." },
      lines: [3], watch: { state: "201 or 409" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chốt ngưỡng latency", en: "Set a latency threshold" }, kind: "step",
      body: { vi: "Định nghĩa Good Event là phản hồi đúng trong 200 ms. Chọn cửa sổ đo và mẫu số đủ điều kiện.", en: "Define a good event as a correct response within 200 ms. Specify the measurement window and eligible denominator." },
      lines: [5], watch: { state: "200 ms" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tính SLI trên dữ liệu mẫu", en: "Calculate the fixture SLI" }, kind: "answer",
      body: { vi: "Hai lượt đầu đạt, lượt 503 không đạt. SLI trên ba lượt là 2/3.", en: "The first two requests pass and the 503 fails. The SLI for the fixture is 2/3." },
      lines: [7], watch: { state: "Good 2/3" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Phân biệt mục tiêu và số đo", en: "Separate target from measurement" }, kind: "recap",
      body: { vi: "Đặt ví dụ SLO 99,9% Good Event trong 30 ngày. Thêm một 201 chậm và quan sát SLI đổi.", en: "Set an example target of 99.9% good events over 30 days. Add a slow 201 and see how the SLI changes." },
      lines: [8], watch: { state: "SLO target" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Create order", w: 136, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "201 or 409", w: 116, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "200 ms", w: 76, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Good 2/3", w: 96, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "SLO target", w: 116, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
