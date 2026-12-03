import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Chọn mẫu số đo", en: "Choose the denominator" }, kind: "problem",
      body: { vi: "Cửa sổ có 10.000 request hợp lệ được đưa vào SLI. Bảy request được tính là lỗi.", en: "The window contains 10,000 eligible requests. Seven classify as failures." },
      lines: [1], watch: { state: "10k requests" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Tính tỷ lệ thành công", en: "Compute the success ratio" }, kind: "concept",
      body: { vi: "Còn 9.993 lượt tốt, tức 99,93%. Đây là SLI đã quan sát.", en: "There are 9,993 good events, or 99.93%. This is the observed SLI." },
      lines: [2], watch: { state: "99.93% SLI" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đổi SLO thành số lỗi", en: "Convert the SLO to a budget" }, kind: "step",
      body: { vi: "Mục tiêu 99,9% cho phép 0,1% lượt lỗi. Với mẫu số này, ngân sách là 10.", en: "A 99.9% target allows 0.1% failures. With this denominator, the budget is ten." },
      lines: [3], watch: { state: "99.9% SLO" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tính ngân sách còn lại", en: "Calculate the remaining budget" }, kind: "answer",
      body: { vi: "Đã dùng 7 trong 10, còn 3. Giá trị âm sẽ cho thấy đã vượt ngân sách.", en: "Seven of ten are spent, leaving three. A negative number would indicate overspending." },
      lines: [3], watch: { state: "3 remaining" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "So một cửa sổ khác", en: "Compare another window" }, kind: "recap",
      body: { vi: "Đổi tổng lượt và số lỗi rồi tính lại. Giữ phạm vi endpoint và cách phân loại lỗi ổn định khi so.", en: "Change the request and failure counts and recalculate. Keep endpoint scope and classification stable when comparing." },
      lines: [4], watch: { state: "Window" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "10k requests", w: 136, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "99.93% SLI", w: 116, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "99.9% SLO", w: 106, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "3 remaining", w: 126, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Window", w: 76, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
