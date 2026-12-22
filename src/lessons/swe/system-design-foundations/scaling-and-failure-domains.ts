import type { Lesson } from "../../../lib/types";

const sent = (follow: string, delay = 0, extra = {}) => ({ follow, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, delay, ...extra });
const held = (follow: string, delay = 0, extra = {}) => ({ follow, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, delay, ...extra });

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
  legend: [
    { cls: "acc", label: { vi: "đang nhận tải", en: "taking traffic" } },
    { cls: "tle", label: { vi: "quá / sát giới hạn", en: "over / at limit" } },
    { cls: "wa", label: { vi: "hỏng / bị từ chối", en: "down / rejected" } },
  ],
  entrance: ["client", "lb", "a1", "a2", "b1", "b2", "tagA", "tagB"],
  steps: [
    {
      title: { vi: "Phân bố instance qua zone", en: "Spread instances across zones" }, kind: "problem",
      body: { vi: "Bốn instance stateless chia đều qua hai zone, mỗi instance xử lý tối đa 40 RPS trong ví dụ.", en: "Four stateless instances are split across two zones. Each handles up to 40 RPS in the model." },
      lines: [1], watch: { state: "2 zones" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active", text: "120 RPS" },
        lb: { cls: "is-active", text: "spread load" },
        a1: { cls: "", sub: "≤40 RPS" }, a2: { cls: "", sub: "≤40 RPS" },
        b1: { cls: "", sub: "≤40 RPS" }, b2: { cls: "", sub: "≤40 RPS" },
        zoneA: { cls: "" }, tagA: { cls: "", text: "zone A" },
        request: { p: 1 }, lbA1: { p: 1 }, lbA2: { p: 1 }, lbB1: { p: 1 }, lbB2: { p: 1 },
        requestPkt: held("request"),
        pA1: { text: "30", o: 0 },
        pA2: { text: "30", o: 0 },
        pB1: { text: "30", o: 0 },
        pB2: { text: "30", o: 0 },
        probePkt: { o: 0 },
        dropPkt: { o: 0 },
      },
    },
    {
      title: { vi: "Kiểm tra khi đủ instance", en: "Check normal capacity" }, kind: "concept",
      body: { vi: "Khi cả bốn chạy, 120 RPS chia thành 30 mỗi instance. Dưới mức 40 nên chấp nhận cả 120.", en: "With all four healthy, 120 RPS yields 30 per instance. This is below 40, so all 120 are accepted." },
      lines: [3], watch: { state: "120 RPS" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active", text: "120 RPS" },
        lb: { cls: "is-active", text: "round-robin" },
        a1: { cls: "is-active", sub: "30 / 40" }, a2: { cls: "is-active", sub: "30 / 40" },
        b1: { cls: "is-active", sub: "30 / 40" }, b2: { cls: "is-active", sub: "30 / 40" },
        zoneA: { cls: "" }, tagA: { cls: "", text: "zone A" },
        request: { p: 1 }, lbA1: { p: 1 }, lbA2: { p: 1 }, lbB1: { p: 1 }, lbB2: { p: 1 },
        requestPkt: sent("request"),
        pA1: { ...held("lbA1", 380, { text: "30" }), at: 0.6 },
        pA2: { ...held("lbA2", 380, { text: "30" }), at: 0.5 },
        pB1: { ...held("lbB1", 380, { text: "30", cls: "" }), at: 0.5 },
        pB2: { ...held("lbB2", 380, { text: "30", cls: "" }), at: 0.6 },
        probePkt: { o: 0 },
        dropPkt: { o: 0 },
      },
    },
    {
      title: { vi: "Loại target không khỏe", en: "Remove unhealthy targets" }, kind: "step",
      body: { vi: "Health Check loại hai instance của zone A. Load Balancer gửi các lượt mới tới zone còn lại.", en: "Health checks remove the two instances in zone A. The load balancer sends new traffic to the surviving zone." },
      lines: [4], watch: { state: "Zone A down" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active", text: "120 RPS" },
        lb: { cls: "is-active", text: "zone B only" },
        a1: { cls: "is-bad", sub: "down" }, a2: { cls: "is-bad", sub: "down" },
        b1: { cls: "is-warn", sub: "60 / 40" }, b2: { cls: "is-warn", sub: "60 / 40" },
        zoneA: { cls: "is-bad" }, tagA: { cls: "is-bad", text: "zone A ✗" },
        request: { p: 1 }, lbB1: { p: 1 }, lbB2: { p: 1 },
        probe1: { p: 1, from: { p: 0 }, cls: "v-lt" }, probe2: { p: 1, from: { p: 0 }, cls: "v-lt" },
        requestPkt: { o: 0 },
        pA1: { text: "30", o: 0 },
        pA2: { text: "30", o: 0 },
        pB1: { ...held("lbB1", 600, { text: "60", cls: "is-warn" }), at: 0.5 },
        pB2: { ...held("lbB2", 600, { text: "60", cls: "is-warn" }), at: 0.6 },
        probePkt: held("probe1", 0, { cls: "is-bad" }),
        dropPkt: { o: 0 },
      },
    },
    {
      title: { vi: "Tính tải sau lỗi", en: "Calculate post-failure load" }, kind: "answer",
      body: { vi: "60 RPS dồn tới mỗi instance, vượt trần 40. Mô hình chấp nhận 80, từ chối 40.", en: "Each surviving instance receives 60 RPS, above its 40 limit. The model accepts 80 and rejects 40." },
      lines: [6], watch: { state: "80 OK / 40 drop" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active", text: "80 OK / 40 drop" },
        lb: { cls: "is-active", text: "80 accepted" },
        a1: { cls: "is-bad", sub: "down" }, a2: { cls: "is-bad", sub: "down" },
        b1: { cls: "is-warn", sub: "60 / 40" }, b2: { cls: "is-warn", sub: "60 / 40" },
        zoneA: { cls: "is-bad" }, tagA: { cls: "is-bad", text: "zone A ✗" },
        request: { p: 1 }, lbB1: { p: 1 }, lbB2: { p: 1 },
        reject: { p: 1, from: { p: 0 }, delay: 320, cls: "v-gt" },
        requestPkt: { o: 0 },
        pA1: { text: "30", o: 0 },
        pA2: { text: "30", o: 0 },
        pB1: { ...held("lbB1", 0, { text: "60", cls: "is-warn" }), at: 0.5 },
        pB2: { ...held("lbB2", 0, { text: "60", cls: "is-warn" }), at: 0.6 },
        dropPkt: held("reject", 640, { cls: "is-bad" }),
        probePkt: { o: 0 },
      },
    },
    {
      title: { vi: "Kiểm tra khi mất một zone", en: "Size for one lost zone" }, kind: "recap",
      body: { vi: "Đổi sức chứa rồi chạy lại. Khi đo thật, thu thêm p95 và lỗi trong lúc phát hiện target hỏng.", en: "Change capacity and rerun. In a live test, also measure p95 and errors during health-check detection." },
      lines: [7], watch: { state: "N-1 capacity" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active", text: "p95 + errors" },
        lb: { cls: "is-active", text: "N-1 = 80" },
        a1: { cls: "is-bad", sub: "down" }, a2: { cls: "is-bad", sub: "down" },
        b1: { cls: "is-warn", sub: "40 max" }, b2: { cls: "is-warn", sub: "40 max" },
        zoneA: { cls: "is-bad" }, tagA: { cls: "is-bad", text: "zone A ✗" },
        request: { p: 1 }, lbB1: { p: 1 }, lbB2: { p: 1 },
        requestPkt: { o: 0 },
        pA1: { text: "30", o: 0 },
        pA2: { text: "30", o: 0 },
        pB1: { ...held("lbB1", 0, { text: "40", cls: "is-warn" }), at: 0.5 },
        pB2: { ...held("lbB2", 0, { text: "40", cls: "is-warn" }), at: 0.6 },
        probePkt: { o: 0 },
        dropPkt: { o: 0 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("zoneA", { shape: shapes.frame({ h: 120, top: -74 }), x: -2.8, y: 6, w: 190, layer: "back" });
  scene.add("zoneB", { shape: shapes.frame({ h: 120, top: -74 }), x: 2.8, y: 6, w: 190, layer: "back" });
  scene.add("client", { shape: shapes.browser({ w: 170, label: "120 RPS" }), x: -5, y: 0, shadow: true });
  scene.add("lb", { shape: shapes.entity({ icon: "balancer", title: "LOAD BALANCER", label: "spread load", w: 180 }), x: 0, y: 0, shadow: true });
  const zones = [["a1", -3.6], ["a2", -2], ["b1", 2], ["b2", 3.6]] as const;
  for (const [id, x] of zones) scene.add(id, { shape: shapes.tile({ icon: "server", label: id, sub: "≤40 RPS" }), x, y: 6, shadow: true });
  scene.add("tagA", { shape: shapes.pill({ text: "zone A" }), x: -2.8, y: 9 });
  scene.add("tagB", { shape: shapes.pill({ text: "zone B" }), x: 2.8, y: 9 });
  scene.add("requestPkt", { shape: shapes.packet({ text: "120" }), x: -5, y: 0, o: 0, at: 0.5 });
  for (const [id, x] of zones) scene.add("p" + id.toUpperCase(), { shape: shapes.packet({ text: "30" }), x, y: 6, o: 0, at: 0.5 });
  scene.add("probePkt", { shape: shapes.packet({ text: "fail" }), x: -3.6, y: 6, o: 0, at: 0.5 });
  scene.add("dropPkt", { shape: shapes.packet({ text: "40 drop" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("request", { from: "client", to: "lb", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("reject", { from: "lb", to: "client", anchor: "center", arrow: true, bend: 0.3 });
  for (const [id] of zones) scene.link("lb" + id.toUpperCase(), { from: "lb", to: id, anchor: "center", arrow: true, bend: 0 });
  scene.link("probe1", { from: "a1", to: "lb", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("probe2", { from: "a2", to: "lb", anchor: "center", arrow: true, bend: 0.14 });
}
