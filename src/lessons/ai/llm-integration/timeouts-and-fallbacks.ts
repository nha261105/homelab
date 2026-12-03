import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "llm-integration", slug: "timeouts-and-fallbacks",
  title: { vi: "Timeout, Retry và Fallback", en: "Timeouts, retries, and fallbacks" },
  added: "2026-11-29",
  summary: { vi: "Mỗi ticket có ngân sách 120 ms. Fixture dùng thời gian giả để kiểm tra luồng Timeout.", en: "Each ticket has a 120 ms budget. The fixture uses simulated times to test the timeout path." },
  level: "medium", minutes: 8, time: "Python", memory: "Mock Model Deadline",
  goal: { vi: "Theo dõi Schema invalid.", en: "Follow Schema invalid." },
  codeLang: "Python",
  code: [
    "def route(attempts, deadline=120):",
    "    elapsed=0",
    "    for cost, status in attempts[:2]:",
    "        if elapsed + cost &gt; deadline:",
    "            return \"manual:deadline\"",
    "        elapsed += cost",
    "        if status == \"valid\": return \"accepted\"",
    "        if status != \"temporary\": return \"manual:schema\"",
    "    return \"manual:retry-limit\"",
    "for attempts in [[(20,\"valid\")],[(50,\"temporary\"),(90,\"valid\")],[(10,\"schema\")]]:",
    "    print(route(attempts))",
  ],
  watch: [{ key: "focus", label: { vi: "Phản hồi", en: "Response" } }],
  practice: [
    { src: "NIST", name: "AI Risk Management Framework", lv: "★☆☆", url: "https://www.nist.gov/itl/ai-risk-management-framework" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Chốt Deadline cho toàn lượt", en: "Set one overall deadline" }, kind: "problem",
      body: { vi: "Mỗi ticket có ngân sách 120 ms. Fixture dùng thời gian giả để kiểm tra luồng Timeout.", en: "Each ticket has a 120 ms budget. The fixture uses simulated times to test the timeout path." },
      lines: [1, 2], watch: { focus: "120 ms budget" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Dùng output qua Validation", en: "Accept validated output" }, kind: "concept",
      body: { vi: "Model trả đúng Schema ở 20 ms, nên chuyển tiếp cho app.", en: "The model returns valid output at 20 ms, so it can go to the app." },
      lines: [4, 6, 7], watch: { focus: "20 ms valid" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Retry trong phần ngân sách còn", en: "Retry within remaining time" }, kind: "step",
      body: { vi: "Lỗi tạm thời mất 50 ms, lần lại cần 90 ms nhưng chỉ còn 70. Fixture chọn fallback khi vượt Deadline.", en: "A transient failure costs 50 ms. The retry needs 90 ms but only 70 remain, so the fixture takes the deadline fallback." },
      lines: [3, 4, 5, 10], watch: { focus: "50 + 90 ms" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Chuyển yêu cầu sang duyệt", en: "Route invalid results to review" }, kind: "answer",
      body: { vi: "Output sai Schema không đi vào nghiệp vụ. Cả Timeout và Schema Error có mã riêng để theo dõi.", en: "Invalid output cannot reach the business logic. Deadline and schema failures carry separate codes for monitoring." },
      lines: [7, 8], watch: { focus: "Schema invalid" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Giữ Retry hữu hạn", en: "Bound retries" }, kind: "recap",
      body: { vi: "Chạy các fixture rồi thử hai lỗi tạm thời liên tiếp. Khi tích hợp thật, truyền timeout còn lại cho lời gọi thứ hai.", en: "Run the fixtures, then try two consecutive transient failures. In a live integration, pass the remaining timeout to the second call." },
      lines: [3, 9], watch: { focus: "Max 2 tries" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1 },
        e34: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "120 ms budget", w: 131, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "20 ms valid", w: 113, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "50 + 90 ms", w: 104, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Schema invalid", w: 140, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Max 2 tries", w: 113, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
