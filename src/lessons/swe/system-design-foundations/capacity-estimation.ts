import type { Lesson } from "../../../lib/types";

const held = (follow: string, delay = 0, extra = {}) => ({ follow, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, delay, ...extra });

export const lesson: Lesson = {
  track: "swe", topic: "system-design-foundations", slug: "capacity-estimation",
  title: { vi: "Capacity Estimation từ lưu lượng", en: "Capacity estimation from traffic" },
  added: "2026-11-29",
  summary: { vi: "Một ngày có 86.400 giây. 864.000 request/ngày là 10 request/giây trung bình.", en: "A day has 86,400 seconds. 864,000 requests per day averages 10 requests per second." },
  level: "medium", minutes: 8, time: "System Design", memory: "Capacity Worksheet",
  goal: { vi: "Đối chiếu <code>5.184 GB</code>.", en: "Verify <code>5.184 GB</code>." },
  codeLang: "TypeScript",
  code: [
    "const perDay = 864000;",
    "const average = perDay / 86400;",
    "const peak = average * 5;",
    "const payloadBytes = 2000;",
    "const writes = perDay * 0.1;",
    "console.log(average, peak);",
    "console.log(peak * payloadBytes, writes * 30 * payloadBytes);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google SRE", name: "Non-Abstract Large System Design", lv: "★☆☆", url: "https://sre.google/workbook/non-abstract-design/" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang ước lượng", en: "estimating" } },
    { cls: "ac", label: { vi: "kết quả", en: "result" } },
    { cls: "tle", label: { vi: "chưa tính", en: "not counted" } },
  ],
  entrance: ["client", "api", "db", "load", "calc"],
  steps: [
    {
      title: { vi: "Bắt đầu từ lưu lượng ngày", en: "Start from daily traffic" }, kind: "problem",
      body: { vi: "Một ngày có 86.400 giây. 864.000 request/ngày là 10 request/giây trung bình.", en: "A day has 86,400 seconds. 864,000 requests per day averages 10 requests per second." },
      lines: [1], watch: { state: "864k/day" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active", text: "864k/day" },
        api: { cls: "is-active", text: "10 RPS avg" },
        db: { cls: "", text: "requests", sub: "" },
        load: { cls: "is-active", text: "10 RPS", sub: "average", w: 36, delay: 280 },
        calc: { text: "864000 / 86400 = 10", delay: 640 },
        request: { p: 1 }, write: { p: 1 },
        reqPkt: held("request", 0, { text: "10/s" }),
        writePkt: { text: "86.4k", o: 0 },
      },
    },
    {
      title: { vi: "Ước lượng giờ cao điểm", en: "Estimate peak demand" }, kind: "concept",
      body: { vi: "Giả sử peak gấp năm trung bình, ta có 50 request/giây.", en: "At five times the average, peak demand is 50 requests per second." },
      lines: [3], watch: { state: "10 RPS" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active", text: "864k/day" },
        api: { cls: "is-active", text: "50 RPS peak" },
        db: { cls: "", text: "requests", sub: "" },
        load: { cls: "is-active", text: "50 RPS", sub: "peak = avg × 5", w: 180, delay: 280 },
        calc: { text: "10 × 5 = 50", delay: 640 },
        request: { p: 1 }, write: { p: 1 },
        reqPkt: held("request", 0, { text: "50/s" }),
        writePkt: { text: "86.4k", o: 0 },
      },
    },
    {
      title: { vi: "Đổi tải ra băng thông", en: "Convert load into bandwidth" }, kind: "step",
      body: { vi: "Payload 2.000 byte ở 50 RPS tạo 100.000 byte/giây payload.", en: "A 2,000-byte payload at 50 RPS yields 100,000 payload bytes per second." },
      lines: [4], watch: { state: "50 RPS" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active", text: "50 RPS" },
        api: { cls: "is-active", text: "2 KB each" },
        db: { cls: "", text: "requests", sub: "" },
        load: { cls: "is-active", text: "100 KB/s", sub: "peak payload", w: 180, delay: 280 },
        calc: { text: "50 × 2000 = 100000 B/s", delay: 640 },
        request: { p: 1 }, write: { p: 1 },
        reqPkt: held("request", 0, { text: "2 KB" }),
        writePkt: { text: "86.4k", o: 0 },
      },
    },
    {
      title: { vi: "Ước lượng lưu trữ", en: "Estimate storage" }, kind: "answer",
      body: { vi: "Ghi 10% request và giữ 30 ngày cho 5.184.000.000 byte dữ liệu thô, tức 5,184 GB thập phân.", en: "Writing 10% of requests and retaining 30 days yields 5,184,000,000 bytes, or 5.184 decimal GB." },
      lines: [6], watch: { state: "5.184 GB" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active", text: "864k/day" },
        api: { cls: "is-active", text: "10% writes" },
        db: { cls: "is-good", text: "5.184 GB", sub: "30 days raw" },
        load: { cls: "is-good", text: "5.184 GB", sub: "raw storage", w: 180, delay: 280 },
        calc: { text: "86400 × 30 × 2000 B", delay: 640 },
        request: { p: 1 }, write: { p: 1 },
        reqPkt: { text: "2 KB", o: 0 },
        writePkt: held("write", 0, { text: "86.4k" }),
      },
    },
    {
      title: { vi: "Thử sức chịu giả định", en: "Test the assumptions" }, kind: "recap",
      body: { vi: "Đổi peak hoặc retention và tính lại. Dự trù riêng cho index, replica và overhead giao thức.", en: "Change peak or retention and recalculate. Budget separately for indexes, replication, and protocol overhead." },
      lines: [7], watch: { state: "Assumptions" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active", text: "864k/day" },
        api: { cls: "is-active", text: "peak ×5 ?" },
        db: { cls: "is-warn", text: "+ index", sub: "+ replicas" },
        load: { cls: "is-warn", text: "raw only", sub: "no overhead", w: 180, delay: 280 },
        calc: { text: "peak? retention?", delay: 640 },
        request: { p: 1 }, write: { p: 1 },
        reqPkt: { text: "2 KB", o: 0 },
        writePkt: { text: "86.4k", o: 0 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ w: 148, label: "864k/day" }), x: -4.7, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ w: 170, label: "10 RPS avg" }), x: 0, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ label: "requests", sub: "" }), x: 4.7, y: 0, shadow: true });
  scene.add("load", { shape: shapes.bar({ maxW: 180, label: "10 RPS", sub: "average" }), x: 0, y: 3.8, w: 36 });
  scene.add("calc", { shape: shapes.pill({ text: "864000 / 86400 = 10" }), x: 0, y: 6.4 });
  scene.add("reqPkt", { shape: shapes.packet({ text: "10/s" }), x: -4.7, y: 0, o: 0, at: 0.5 });
  scene.add("writePkt", { shape: shapes.packet({ text: "86.4k" }), x: 4.7, y: 0, o: 0, at: 0.5 });
  scene.link("request", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("write", { from: "api", to: "db", anchor: "center", arrow: true, bend: 0.14 });
}
