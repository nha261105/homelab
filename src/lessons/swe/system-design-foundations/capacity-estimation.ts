import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Bắt đầu từ lưu lượng ngày", en: "Start from daily traffic" }, kind: "problem",
      body: { vi: "Một ngày có 86.400 giây. 864.000 request/ngày là 10 request/giây trung bình.", en: "A day has 86,400 seconds. 864,000 requests per day averages 10 requests per second." },
      lines: [1], watch: { state: "864k/day" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Ước lượng giờ cao điểm", en: "Estimate peak demand" }, kind: "concept",
      body: { vi: "Giả sử peak gấp năm trung bình, ta có 50 request/giây.", en: "At five times the average, peak demand is 50 requests per second." },
      lines: [3], watch: { state: "10 RPS" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đổi tải ra băng thông", en: "Convert load into bandwidth" }, kind: "step",
      body: { vi: "Payload 2.000 byte ở 50 RPS tạo 100.000 byte/giây payload.", en: "A 2,000-byte payload at 50 RPS yields 100,000 payload bytes per second." },
      lines: [4], watch: { state: "50 RPS" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Ước lượng lưu trữ", en: "Estimate storage" }, kind: "answer",
      body: { vi: "Ghi 10% request và giữ 30 ngày cho 5.184.000.000 byte dữ liệu thô, tức 5,184 GB thập phân.", en: "Writing 10% of requests and retaining 30 days yields 5,184,000,000 bytes, or 5.184 decimal GB." },
      lines: [6], watch: { state: "5.184 GB" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thử sức chịu giả định", en: "Test the assumptions" }, kind: "recap",
      body: { vi: "Đổi peak hoặc retention và tính lại. Dự trù riêng cho index, replica và overhead giao thức.", en: "Change peak or retention and recalculate. Budget separately for indexes, replication, and protocol overhead." },
      lines: [7], watch: { state: "Assumptions" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "864k/day", w: 94, h: 38 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "10 RPS", w: 76, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "50 RPS", w: 76, h: 38 }), x: 1.65, y: 0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "5.184 GB", w: 96, h: 38 }), x: 1.1, y: 3.15, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Assumptions", w: 126, h: 38 }), x: -1.1, y: 3.15, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
