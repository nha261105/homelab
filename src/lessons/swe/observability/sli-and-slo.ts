import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, cls = "is-active", delay = 280) => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });

export const lesson: Lesson = {
  track: "swe", topic: "observability", slug: "sli-and-slo",
  title: { vi: "SLI, SLO và Error Budget", en: "SLIs, SLOs, and error budgets" },
  added: "2026-11-29",
  summary: { vi: "Cửa sổ có 10.000 request hợp lệ được đưa vào SLI. Bảy request được tính là lỗi.", en: "The window contains 10,000 eligible requests. Seven classify as failures." },
  level: "hard", minutes: 8, time: "Observability", memory: "Error Budget",
  goal: { vi: "Đối chiếu <code>3 remaining</code>.", en: "Verify <code>3 remaining</code>." },
  codeLang: "TypeScript",
  code: [
    "const total=10000, bad=7;",
    "const allowedFailures=Math.floor(total/1000); // 99.9% target",
    "console.log(((total-bad)/total*100).toFixed(2)+\"%\");",
    "console.log(\"allowed\",allowedFailures,\"remaining\",allowedFailures-bad);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google SRE", name: "Implementing SLOs", lv: "★☆☆", url: "https://sre.google/workbook/implementing-slos/" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang tính", en: "computing" } },
    { cls: "wa", label: { vi: "lỗi / đã tiêu", en: "failures / spent" } },
    { cls: "ac", label: { vi: "còn ngân sách", en: "budget left" } },
    { cls: "dim", label: { vi: "bước sau", en: "later step" } },
  ],
  entrance: ["client", "api", "sli", "slo", "budget", "next"],
  steps: [
    {
      title: { vi: "Chọn mẫu số đo", en: "Choose the denominator" }, kind: "problem",
      body: { vi: "Cửa sổ có 10.000 request hợp lệ được đưa vào SLI. Bảy request được tính là lỗi.", en: "The window contains 10,000 eligible requests. Seven classify as failures." },
      lines: [1], watch: { state: "10k requests" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" }, api: { cls: "is-active" }, counts: { text: "10000 eligible" }, sli: { text: "?" },
        slo: { o: 0.55 }, budget: { text: "?", o: 0.55 }, spent: { text: "spent ?", w: 0, o: 0.55 }, next: { o: 0.55 },
        c2a: draw(), reqs: send("c2a"),
      },
    },
    {
      title: { vi: "Tính tỷ lệ thành công", en: "Compute the success ratio" }, kind: "concept",
      body: { vi: "Còn 9.993 lượt tốt, tức 99,93%. Đây là SLI đã quan sát.", en: "There are 9,993 good events, or 99.93%. This is the observed SLI." },
      lines: [2], watch: { state: "99.93% SLI" }, verdict: "run", fit: "all",
      scene: {
        counts: { text: "9993 good · 7 bad", cls: "v-eq", delay: 500 }, sli: { text: "99.93%", cls: "is-active", delay: 640, fx: "pulse" },
        slo: { o: 0.55 }, budget: { text: "?", o: 0.55 }, spent: { text: "spent ?", w: 0, o: 0.55 }, next: { o: 0.55 },
        c2a: { p: 1 }, a2s: draw(), bad: send("a2s", "is-warn"),
      },
    },
    {
      title: { vi: "Đổi SLO thành số lỗi", en: "Convert the SLO to a budget" }, kind: "step",
      body: { vi: "Mục tiêu 99,9% cho phép 0,1% lượt lỗi. Với mẫu số này, ngân sách là 10.", en: "A 99.9% target allows 0.1% failures. With this denominator, the budget is ten." },
      lines: [3], watch: { state: "99.9% SLO" }, verdict: "run", fit: "all",
      scene: {
        counts: { text: "9993 good · 7 bad" }, sli: { text: "99.93%" },
        slo: { cls: "is-active" }, budget: { text: "10 failures", cls: "is-active", delay: 640 }, spent: { text: "spent ?", w: 0 }, next: { o: 0.55 },
        c2a: { p: 1 }, a2s: { p: 1 }, o2b: draw(), ten: send("o2b"),
      },
    },
    {
      title: { vi: "Tính ngân sách còn lại", en: "Calculate the remaining budget" }, kind: "answer",
      body: { vi: "Đã dùng 7 trong 10, còn 3. Giá trị âm sẽ cho thấy đã vượt ngân sách.", en: "Seven of ten are spent, leaving three. A negative number would indicate overspending." },
      lines: [3], watch: { state: "3 remaining" }, verdict: "ac", fit: "all",
      scene: {
        counts: { text: "9993 good · 7 bad" }, sli: { text: "99.93%" },
        slo: {}, budget: { text: "3 left", cls: "is-good", delay: 900, fx: "hop" }, spent: { text: "7 / 10 spent", w: 112, cls: "is-warn", delay: 640 }, next: { o: 0.55 },
        c2a: { p: 1 }, a2s: { p: 1 }, o2b: { p: 1 }, s2b: draw("v-lt"), seven: send("s2b", "is-warn"),
      },
    },
    {
      title: { vi: "So một cửa sổ khác", en: "Compare another window" }, kind: "recap",
      body: { vi: "Đổi tổng lượt và số lỗi rồi tính lại. Giữ phạm vi endpoint và cách phân loại lỗi ổn định khi so.", en: "Change the request and failure counts and recalculate. Keep endpoint scope and classification stable when comparing." },
      lines: [4], watch: { state: "Window" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active" }, counts: { text: "9993 good · 7 bad" }, sli: { text: "99.93%" },
        slo: {}, budget: { text: "3 left", cls: "is-good" }, spent: { text: "7 / 10 spent", w: 112, cls: "is-warn" }, next: { cls: "is-active", delay: 640 },
        c2a: { p: 1 }, a2s: { p: 1 }, o2b: { p: 1 }, s2b: { p: 1 }, c2n: draw("v-eq"), counts2: send("c2n"),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "10000 req" }), x: -4.8, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ title: "API", label: "endpoint", w: 150 }), x: 0, y: 0, shadow: true });
  scene.add("sli", { shape: shapes.entity({ icon: "gauge", title: "SLI", label: "?", w: 150 }), x: 4.8, y: 0, shadow: true });
  scene.add("counts", { shape: shapes.pill({ text: "10000 eligible" }), x: 4.8, y: -3.2 });
  scene.add("slo", { shape: shapes.doc({ title: "SLO", label: "99.9%" }), x: 4.8, y: 6.5, shadow: true });
  scene.add("budget", { shape: shapes.entity({ icon: "coin", title: "ERROR BUDGET", label: "?", w: 172 }), x: 0, y: 6.5, shadow: true });
  scene.add("spent", { shape: shapes.bar({ maxW: 160, label: "spent ?" }), x: 0, y: 7.9, w: 0 });
  scene.add("next", { shape: shapes.doc({ title: "NEXT WINDOW", label: "same rules" }), x: -4.8, y: 6.5, shadow: true });
  for (const [id, text] of [["reqs", "10000"], ["bad", "7 bad"], ["ten", "10"], ["seven", "7"], ["counts2", "counts"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
  scene.link("c2a", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0 });
  scene.link("a2s", { from: "api", to: "sli", anchor: "center", arrow: true, bend: 0 });
  scene.link("o2b", { from: "slo", to: "budget", anchor: "center", arrow: true, bend: 0 });
  scene.link("s2b", { from: "sli", to: "budget", anchor: "center", arrow: true, bend: 0 });
  scene.link("c2n", { from: "client", to: "next", anchor: "center", arrow: true, bend: 0 });
}
