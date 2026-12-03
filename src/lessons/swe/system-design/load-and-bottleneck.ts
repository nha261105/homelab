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
  steps: [
    {
      title: { vi: "Đo mốc tải thấp", en: "Measure the baseline" }, kind: "problem",
      body: { vi: "Chạy k6 RATE=20 vào HTTP API local. Ghi p95, http_req_failed và dropped_iterations cùng thời gian test.", en: "Run k6 at RATE=20 against a local HTTP API. Record p95, http_req_failed, and dropped_iterations over the run." },
      lines: [4, 6, 7, 8], watch: { state: "20 RPS" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Tăng tốc độ gửi", en: "Raise the arrival rate" }, kind: "concept",
      body: { vi: "Chạy RATE=100 với cùng endpoint và dữ liệu. Executor tạo tải theo tần suất vào thay vì số Client cố định.", en: "Repeat at RATE=100 with the same endpoint and data. The executor targets an arrival rate instead of a fixed client count." },
      lines: [4, 7], watch: { state: "100 RPS" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đo hàng đợi tại DB Pool", en: "Measure database pool wait" }, kind: "step",
      body: { vi: "App test có thể trả <code>Server-Timing: dbpool;dur=...</code>. k6 ghi mẫu nào có trường đó, theo mili giây.", en: "The lab app may return <code>Server-Timing: dbpool;dur=...</code>. k6 records that field in milliseconds when present." },
      lines: [3, 12, 13], watch: { state: "DB pool wait" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Phân biệt triệu chứng và chỗ nghẽn", en: "Separate the symptom from the bottleneck" }, kind: "answer",
      body: { vi: "Nếu p95 và pool wait cùng tăng, đối chiếu thêm trace hoặc SQL timing. Kiểm tra dropped_iterations để biết load generator có theo kịp không.", en: "If p95 and pool wait both rise, check traces or SQL timing. Inspect dropped_iterations to see whether the generator kept up." },
      lines: [8, 12, 13], watch: { state: "Compare p95" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Ghi kết quả đo được", en: "Record observed capacity" }, kind: "recap",
      body: { vi: "Với k6 0.57 trở lên, chạy <code>k6 run -e RATE=20 test.ts</code> rồi RATE=100. Ghi số đo thực tế với giới hạn pool và môi trường test.", en: "With k6 0.57 or later, run <code>k6 run -e RATE=20 test.ts</code> and then RATE=100. Record actual measurements together with pool limits and environment." },
      lines: [4, 11], watch: { state: "Capacity note" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "20 RPS", w: 76, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "100 RPS", w: 86, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "DB pool wait", w: 136, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Compare p95", w: 126, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Capacity note", w: 146, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
