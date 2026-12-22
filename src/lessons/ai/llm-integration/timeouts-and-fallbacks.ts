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
  legend: [
    { cls: "acc", label: { vi: "đang chạy", en: "running" } },
    { cls: "ac", label: { vi: "được nhận", en: "accepted" } },
    { cls: "tle", label: { vi: "lỗi tạm thời / chờ duyệt", en: "transient / needs review" } },
    { cls: "wa", label: { vi: "vượt hạn / sai schema", en: "over deadline / bad schema" } },
  ],
  entrance: ["model", "route", "app", "review", "try1", "limit"],
  steps: [
    {
      title: { vi: "Chốt Deadline cho toàn lượt", en: "Set one overall deadline" }, kind: "problem",
      body: { vi: "Mỗi ticket có ngân sách 120 ms. Fixture dùng thời gian giả để kiểm tra luồng Timeout.", en: "Each ticket has a 120 ms budget. The fixture uses simulated times to test the timeout path." },
      lines: [1, 2], watch: { focus: "120 ms budget" }, verdict: "run", fit: "all",
      scene: {
        model: { text: "idle", o: 0.6 },
        route: { text: "120 ms budget", cls: "is-active" },
        app: { text: "—", o: 0.6 },
        review: { text: "empty", o: 0.6 },
        try1: { w: 0, text: "0 / 120 ms" },
        try2: { o: 0, w: 0, text: "" },
        limit: { cls: "is-active", delay: 320, fx: { type: "hop", amp: 0.2, delay: 320 } },
      },
    },
    {
      title: { vi: "Dùng output qua Validation", en: "Accept validated output" }, kind: "concept",
      body: { vi: "Model trả đúng Schema ở 20 ms, nên chuyển tiếp cho app.", en: "The model returns valid output at 20 ms, so it can go to the app." },
      lines: [4, 6, 7], watch: { focus: "20 ms valid" }, verdict: "run", fit: "all",
      scene: {
        model: { text: "20 ms", cls: "is-active" },
        route: { text: "100 ms left", cls: "is-active" },
        app: { text: "accepted", cls: "is-good", delay: 1000 },
        review: { text: "empty", o: 0.6 },
        try1: { w: 60, from: { w: 0 }, text: "20 ms · valid", cls: "is-good", delay: 380, dur: 400 },
        try2: { o: 0, w: 0, text: "" },
        call: { p: 1, from: { p: 0 }, dur: 280 },
        reply: { p: 1, from: { p: 0 }, delay: 320, dur: 280 },
        accept: { p: 1, from: { p: 0 }, delay: 700, dur: 280, cls: "v-eq" },
        pCall: { follow: "call", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, text: "ticket", dur: 300 },
        pReply: { follow: "reply", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "valid", cls: "is-good", delay: 380, dur: 300 },
        pOut: { follow: "accept", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "ok", cls: "is-good", delay: 760, dur: 300 },
      },
    },
    {
      title: { vi: "Retry trong phần ngân sách còn", en: "Retry within remaining time" }, kind: "step",
      body: { vi: "Lỗi tạm thời mất 50 ms, lần lại cần 90 ms nhưng chỉ còn 70. Fixture chọn fallback khi vượt Deadline.", en: "A transient failure costs 50 ms. The retry needs 90 ms but only 70 remain, so the fixture takes the deadline fallback." },
      lines: [3, 4, 5, 10], watch: { focus: "50 + 90 ms" }, verdict: "run", fit: "all",
      scene: {
        model: { text: "50 ms", cls: "is-warn" },
        route: { text: "70 ms left", cls: "is-active" },
        app: { text: "—", o: 0.6 },
        review: { text: "manual:deadline", cls: "is-warn", delay: 1000 },
        try1: { w: 150, from: { w: 0 }, text: "50 ms · temporary", cls: "is-warn", delay: 380, dur: 300 },
        try2: { o: 1, w: 270, from: { o: 0, w: 0 }, text: "needs 90 > 70", cls: "is-bad", delay: 640, dur: 400 },
        limit: { cls: "is-bad", delay: 900, fx: { type: "shake", delay: 900 } },
        call: { p: 1, from: { p: 0 }, dur: 280 },
        reply: { p: 1, from: { p: 0 }, delay: 320, dur: 280 },
        manual: { p: 1, from: { p: 0 }, delay: 760, dur: 280, cls: "v-lt" },
        pCall: { follow: "call", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, text: "ticket", dur: 300 },
        pReply: { follow: "reply", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "temporary", cls: "is-warn", delay: 380, dur: 300 },
        pOut: { follow: "manual", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "fallback", cls: "is-warn", delay: 900, dur: 300 },
      },
    },
    {
      title: { vi: "Chuyển yêu cầu sang duyệt", en: "Route invalid results to review" }, kind: "answer",
      body: { vi: "Output sai Schema không đi vào nghiệp vụ. Cả Timeout và Schema Error có mã riêng để theo dõi.", en: "Invalid output cannot reach the business logic. Deadline and schema failures carry separate codes for monitoring." },
      lines: [7, 8], watch: { focus: "Schema invalid" }, verdict: "ac", fit: "all",
      scene: {
        model: { text: "10 ms", cls: "is-bad" },
        route: { text: "110 ms left", cls: "is-active" },
        app: { text: "blocked", cls: "is-out", o: 0.6 },
        review: { text: "manual:schema", cls: "is-warn", delay: 1000 },
        try1: { w: 30, from: { w: 0 }, text: "10 ms · schema", cls: "is-bad", delay: 380, dur: 300 },
        try2: { o: 0, w: 0, text: "" },
        call: { p: 1, from: { p: 0 }, dur: 280 },
        reply: { p: 1, from: { p: 0 }, delay: 320, dur: 280 },
        manual: { p: 1, from: { p: 0 }, delay: 700, dur: 280, cls: "v-lt" },
        pCall: { follow: "call", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, text: "ticket", dur: 300 },
        pReply: { follow: "reply", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "schema", cls: "is-bad", delay: 380, dur: 300 },
        pOut: { follow: "manual", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "schema", cls: "is-bad", delay: 760, dur: 300 },
      },
    },
    {
      title: { vi: "Giữ Retry hữu hạn", en: "Bound retries" }, kind: "recap",
      body: { vi: "Chạy các fixture rồi thử hai lỗi tạm thời liên tiếp. Khi tích hợp thật, truyền timeout còn lại cho lời gọi thứ hai.", en: "Run the fixtures, then try two consecutive transient failures. In a live integration, pass the remaining timeout to the second call." },
      lines: [3, 9], watch: { focus: "Max 2 tries" }, verdict: "ac", fit: "all",
      scene: {
        model: { text: "2 failures", cls: "is-warn" },
        route: { text: "max 2 tries", cls: "is-active" },
        app: { text: "—", o: 0.6 },
        review: { text: "manual:retry-limit", cls: "is-warn", delay: 1000 },
        try1: { w: 150, text: "try 1 · temporary", cls: "is-warn" },
        try2: { o: 1, w: 150, from: { w: 0 }, text: "try 2 · temporary", cls: "is-warn", delay: 380, dur: 300 },
        call: { p: 1, from: { p: 0 }, dur: 280 },
        reply: { p: 1, from: { p: 0 }, delay: 320, dur: 280 },
        manual: { p: 1, from: { p: 0 }, delay: 700, dur: 280, cls: "v-lt" },
        pCall: { follow: "call", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, text: "try 2", dur: 300 },
        pReply: { follow: "reply", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "temporary", cls: "is-warn", delay: 380, dur: 300 },
        pOut: { follow: "manual", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "stop", cls: "is-warn", delay: 760, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("model", { shape: shapes.model({ label: "idle", w: 160 }), x: -4.8, y: 0, shadow: true });
  scene.add("route", { shape: shapes.server({ title: "ROUTE()", label: "120 ms budget", w: 184 }), x: 0, y: 0, shadow: true });
  scene.add("app", { shape: shapes.server({ title: "APP", label: "—", w: 150 }), x: 4.8, y: 0, shadow: true });
  scene.add("review", { shape: shapes.queue({ title: "MANUAL REVIEW", label: "empty", w: 210, slots: 3 }), x: 4.8, y: 6.5, shadow: true });
  // 3 px = 1 ms: try1 spans the whole 120 ms budget, try2 starts where a 50 ms first try ends
  scene.add("limit", { shape: shapes.pill({ text: "deadline 120 ms" }), x: 0.9, y: 3.9 });
  scene.add("try1", { shape: shapes.bar({ maxW: 360, label: "0 / 120 ms" }), x: -2, y: 5.2, w: 0 });
  scene.add("try2", { shape: shapes.bar({ maxW: 270 }), x: -0.31, y: 6.9, w: 0, o: 0 });
  scene.add("pCall", { shape: shapes.packet({ text: "ticket" }), o: 0, at: 0.5 });
  scene.add("pReply", { shape: shapes.packet({ text: "valid" }), o: 0, at: 0.5 });
  scene.add("pOut", { shape: shapes.packet({ text: "ok" }), o: 0, at: 0.5 });
  scene.link("call", { from: "route", to: "model", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("reply", { from: "model", to: "route", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("accept", { from: "route", to: "app", anchor: "center", arrow: true, bend: 0 });
  scene.link("manual", { from: "route", to: "review", anchor: "center", arrow: true, bend: 0 });
}
