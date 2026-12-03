import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "system-design-foundations", slug: "scaling-and-failure-domains",
  title: { vi: "Horizontal Scaling và Failure Domains", en: "Horizontal scaling and failure domains" },
  added: "2026-11-29",
  summary: { vi: "Bốn instance stateless chia đều qua hai zone, mỗi instance xử lý tối đa 40 RPS trong ví dụ.", en: "Four stateless instances are split across two zones. Each handles up to 40 RPS in the model." },
  level: "medium", minutes: 8, time: "System Design", memory: "Capacity Simulation",
  goal: { vi: "Đối chiếu <code>80 OK / 40 drop</code>.", en: "Verify <code>80 OK / 40 drop</code>." },
  codeLang: "TypeScript",
  code: [
    "const demand = 120, instanceCapacity = 40;",
    "function zoneFailure(healthy: number) {",
    "  const accepted = Math.min(demand,healthy*instanceCapacity);",
    "  return [demand/healthy, accepted, demand-accepted];",
    "}",
    "console.log(...zoneFailure(4));",
    "console.log(...zoneFailure(2));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google SRE", name: "Managing Load", lv: "★☆☆", url: "https://sre.google/workbook/managing-load/" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Phân bố instance qua zone", en: "Spread instances across zones" }, kind: "problem",
      body: { vi: "Bốn instance stateless chia đều qua hai zone, mỗi instance xử lý tối đa 40 RPS trong ví dụ.", en: "Four stateless instances are split across two zones. Each handles up to 40 RPS in the model." },
      lines: [1], watch: { state: "2 zones" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Kiểm tra khi đủ instance", en: "Check normal capacity" }, kind: "concept",
      body: { vi: "Khi cả bốn chạy, 120 RPS chia thành 30 mỗi instance. Dưới mức 40 nên chấp nhận cả 120.", en: "With all four healthy, 120 RPS yields 30 per instance. This is below 40, so all 120 are accepted." },
      lines: [3], watch: { state: "120 RPS" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Loại target không khỏe", en: "Remove unhealthy targets" }, kind: "step",
      body: { vi: "Health Check loại hai instance của zone A. Load Balancer gửi các lượt mới tới zone còn lại.", en: "Health checks remove the two instances in zone A. The load balancer sends new traffic to the surviving zone." },
      lines: [4], watch: { state: "Zone A down" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tính tải sau lỗi", en: "Calculate post-failure load" }, kind: "answer",
      body: { vi: "60 RPS dồn tới mỗi instance, vượt trần 40. Mô hình chấp nhận 80, từ chối 40.", en: "Each surviving instance receives 60 RPS, above its 40 limit. The model accepts 80 and rejects 40." },
      lines: [6], watch: { state: "80 OK / 40 drop" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra khi mất một zone", en: "Size for one lost zone" }, kind: "recap",
      body: { vi: "Đổi sức chứa rồi chạy lại. Khi đo thật, thu thêm p95 và lỗi trong lúc phát hiện target hỏng.", en: "Change capacity and rerun. In a live test, also measure p95 and errors during health-check detection." },
      lines: [7], watch: { state: "N-1 capacity" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1 },
        edge24: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "2 zones", w: 86, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "120 RPS", w: 86, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Zone A down", w: 126, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "80 OK / 40 drop", w: 166, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "N-1 capacity", w: 136, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
