import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "system-design", slug: "load-and-bottleneck",
  title: { vi: "Load Testing và tìm Bottleneck", en: "Load testing and bottlenecks" },
  added: "2026-11-29",
  summary: { vi: "Chạy k6 RATE=20 vào HTTP API local. Ghi p95, http_req_failed và dropped_iterations cùng thời gian test.", en: "Run k6 at RATE=20 against a local HTTP API. Record p95, http_req_failed, and dropped_iterations over the run." },
  level: "hard", minutes: 8, time: "System Design", memory: "k6",
  goal: { vi: "Đối chiếu <code>Compare p95</code>.", en: "Verify <code>Compare p95</code>." },
  codeLang: "TypeScript",
  code: [
    "import http from \"k6/http\";",
    "import {Trend} from \"k6/metrics\";",
    "const wait=new Trend(\"db_wait_ms\",true);",
    "const rate: number = Number(__ENV.RATE || 20);",
    "export const options={",
    "  scenarios:{orders:{executor:\"constant-arrival-rate\",rate,timeUnit:\"1s\",",
    "    duration:\"20s\",preAllocatedVUs:40,maxVUs:200}},",
    "  summaryTrendStats:[\"avg\",\"p(95)\",\"max\"]",
    "};",
    "export default function(){",
    "  const res=http.get((__ENV.BASE_URL || \"http://127.0.0.1:8080\")+\"/orders/42\");",
    "  const match=/dbpool;dur=([0-9.]+)/.exec(res.headers[\"Server-Timing\"] || \"\");",
    "  if(match) wait.add(Number(match[1]));",
    "}",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Grafana", name: "Running k6", lv: "★☆☆", url: "https://grafana.com/docs/k6/latest/get-started/running-k6/" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang đo", en: "measuring" } },
    { cls: "tle", label: { vi: "chờ lâu", en: "waiting" } },
    { cls: "ac", label: { vi: "đã ghi số đo", en: "recorded" } },
  ],
  entrance: ["k6", "api", "pool", "db", "report"],
  steps: [
    {
      title: { vi: "Đo mốc tải thấp", en: "Measure the baseline" }, kind: "problem",
      body: { vi: "Chạy k6 RATE=20 vào HTTP API local. Ghi p95, http_req_failed và dropped_iterations cùng thời gian test.", en: "Run k6 at RATE=20 against a local HTTP API. Record p95, http_req_failed, and dropped_iterations over the run." },
      lines: [4, 6, 7, 8], watch: { state: "20 RPS" }, verdict: "run", fit: "all",
      scene: {
        k6: { text: "20 RPS", cls: "is-active" },
        api: { cls: "is-active", delay: 280 },
        pool: { text: "connections" },
        db: { text: "orders" },
        report: { text: "p95 · failed · dropped", cls: "is-active", delay: 640 },
        req: { p: 1, from: { p: 0 }, dur: 280 },
        record: { p: 1, from: { p: 0 }, delay: 420, dur: 280 },
        reqPacket: { follow: "req", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, text: "20/s" },
      },
    },
    {
      title: { vi: "Tăng tốc độ gửi", en: "Raise the arrival rate" }, kind: "concept",
      body: { vi: "Chạy RATE=100 với cùng endpoint và dữ liệu. Executor tạo tải theo tần suất vào thay vì số Client cố định.", en: "Repeat at RATE=100 with the same endpoint and data. The executor targets an arrival rate instead of a fixed client count." },
      lines: [4, 7], watch: { state: "100 RPS" }, verdict: "run", fit: "all",
      scene: {
        k6: { text: "100 RPS", cls: "is-active", fx: { type: "pulse" } },
        api: { cls: "is-active", delay: 280, fx: "shake" },
        pool: { text: "more acquires", cls: "is-active", delay: 640 },
        db: { text: "orders" },
        report: { text: "new run: RATE=100" },
        req: { p: 1 },
        record: { p: 1 },
        acquire: { p: 1, from: { p: 0 }, delay: 320, dur: 300 },
        reqPacket: { follow: "req", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, text: "100/s" },
      },
    },
    {
      title: { vi: "Đo hàng đợi tại DB Pool", en: "Measure database pool wait" }, kind: "step",
      body: { vi: "App test có thể trả <code>Server-Timing: dbpool;dur=...</code>. k6 ghi mẫu nào có trường đó, theo mili giây.", en: "The lab app may return <code>Server-Timing: dbpool;dur=...</code>. k6 records that field in milliseconds when present." },
      lines: [3, 12, 13], watch: { state: "DB pool wait" }, verdict: "run", fit: "all",
      scene: {
        k6: { text: "100 RPS" },
        api: { cls: "is-active" },
        pool: { text: "conn wait", cls: "is-warn", delay: 280 },
        db: { text: "orders" },
        report: { text: "db_wait_ms += dur", cls: "is-active", delay: 900 },
        req: { p: 1 },
        record: { p: 1 },
        acquire: { p: 1 },
        query: { p: 1, from: { p: 0 }, delay: 160, dur: 280 },
        res: { p: 1, from: { p: 0 }, delay: 400, dur: 280, cls: "v-eq" },
        connPacket: { follow: "acquire", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        resPacket: { follow: "res", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 500, dur: 300, text: "dur" },
      },
    },
    {
      title: { vi: "Phân biệt triệu chứng và chỗ nghẽn", en: "Separate the symptom from the bottleneck" }, kind: "answer",
      body: { vi: "Nếu p95 và pool wait cùng tăng, đối chiếu thêm trace hoặc SQL timing. Kiểm tra dropped_iterations để biết load generator có theo kịp không.", en: "If p95 and pool wait both rise, check traces or SQL timing. Inspect dropped_iterations to see whether the generator kept up." },
      lines: [8, 12, 13], watch: { state: "Compare p95" }, verdict: "ac", fit: "all",
      scene: {
        k6: { text: "100 RPS", cls: "is-active" },
        api: { cls: "is-warn", delay: 280 },
        pool: { text: "if wait ↑", cls: "is-warn", fx: "shake" },
        db: { text: "SQL timing", cls: "is-active", delay: 640 },
        report: { text: "p95 ↑ · dropped ?", cls: "is-warn", delay: 420 },
        req: { p: 1 },
        record: { p: 1 },
        acquire: { p: 1, cls: "v-lt" },
        query: { p: 1 },
        res: { p: 1, cls: "v-lt" },
        resPacket: { follow: "res", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, text: "slow", cls: "is-warn" },
      },
    },
    {
      title: { vi: "Ghi kết quả đo được", en: "Record observed capacity" }, kind: "recap",
      body: { vi: "Với k6 0.57 trở lên, chạy <code>k6 run -e RATE=20 test.ts</code> rồi RATE=100. Ghi số đo thực tế với giới hạn pool và môi trường test.", en: "With k6 0.57 or later, run <code>k6 run -e RATE=20 test.ts</code> and then RATE=100. Record actual measurements together with pool limits and environment." },
      lines: [4, 11], watch: { state: "Capacity note" }, verdict: "ac", fit: "all",
      scene: {
        k6: { text: "20 → 100" },
        api: {},
        pool: { text: "limit + wait", cls: "is-active" },
        db: { text: "orders" },
        report: { text: "RATE=20 vs 100", cls: "is-good", delay: 420, fx: { type: "hop", amp: 0.2 } },
        req: { p: 1 },
        record: { p: 1, from: { p: 0 }, dur: 360, cls: "v-eq" },
        acquire: { p: 1 },
        query: { p: 1 },
        res: { p: 1 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("k6", { shape: shapes.entity({ icon: "gauge", title: "K6", label: "20 RPS" }), x: -4.8, y: 0, shadow: true });
  scene.add("api", { shape: shapes.entity({ icon: "api", title: "HTTP API", label: "/orders/42" }), x: 0, y: 0, shadow: true });
  scene.add("pool", { shape: shapes.queue({ title: "DB POOL", label: "connections", slots: 4 }), x: 4.8, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "DATABASE", label: "orders" }), x: 4.8, y: 6, shadow: true });
  scene.add("report", { shape: shapes.doc({ title: "K6 SUMMARY", label: "p95 · failed · dropped", w: 204 }), x: -4.8, y: 6, shadow: true });
  scene.add("reqPacket", { shape: shapes.packet({ text: "20/s" }), x: -4.8, y: 0, o: 0, at: 0.5 });
  scene.add("connPacket", { shape: shapes.packet({ text: "conn" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("resPacket", { shape: shapes.packet({ text: "dur" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("req", { from: "k6", to: "api", anchor: "center", arrow: true, bend: 0.24 });
  scene.link("res", { from: "api", to: "k6", anchor: "center", arrow: true, bend: 0.24 });
  scene.link("acquire", { from: "api", to: "pool", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("query", { from: "pool", to: "db", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("record", { from: "k6", to: "report", anchor: "center", arrow: true, bend: 0.1 });
}
