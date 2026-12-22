import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "frontend-essentials", slug: "ui-request-state",
  title: { vi: "UI State khi gọi API", en: "UI state for API requests" },
  added: "2026-11-29",
  summary: { vi: "Trang cần biểu diễn việc đang tải, có dữ liệu, danh sách rỗng và lỗi. Ví dụ TypeScript có Response giả để thử bốn ca ngay trong Browser.", en: "The page must represent loading, data, an empty list, and failure. The TypeScript fixture supplies fake responses to try all four in the browser." },
  level: "basic", minutes: 8, time: "Browser", memory: "Fetch API",
  goal: { vi: "Đối chiếu <code>500 / Network</code>.", en: "Verify <code>500 / Network</code>." },
  codeLang: "TypeScript",
  code: [
    "document.body.insertAdjacentHTML(\"beforeend\", `&lt;button id=\"load\"&gt;Load orders&lt;/button&gt;",
    "&lt;select id=\"scenario\" aria-label=\"Scenario\"&gt;",
    "  &lt;option&gt;data&lt;/option&gt;&lt;option&gt;empty&lt;/option&gt;&lt;option&gt;500&lt;/option&gt;&lt;option&gt;network&lt;/option&gt;",
    "&lt;/select&gt;",
    "&lt;output id=\"status\" aria-live=\"polite\"&gt;&lt;/output&gt;`);",
    "",
    "const demo = async (value: string) =&gt; {",
    "  await new Promise(resolve =&gt; setTimeout(resolve, 300));",
    "  if (value === \"network\") throw new TypeError(\"Network error\");",
    "  if (value === \"500\") return new Response(null, {status: 500});",
    "  return Response.json(value === \"empty\" ? [] : [{id: 42}]);",
    "};",
    "document.querySelector(\"#load\")?.addEventListener(\"click\", async () =&gt; {",
    "  const output = document.querySelector(\"#status\");",
    "  if (!output) return;",
    "  output.textContent = \"Loading…\";",
    "  try {",
    "    const res = await demo(document.querySelector&lt;HTMLSelectElement&gt;(\"#scenario\")?.value ?? \"data\");",
    "    if (!res.ok) throw new Error(\"HTTP \" + res.status);",
    "    const rows: {id: number}[] = await res.json();",
    "    output.textContent = rows.length ? \"Order \" + rows[0].id : \"No orders\";",
    "  } catch (error) {",
    "    output.textContent = error instanceof Error ? error.message : \"Request failed\";",
    "  }",
    "});",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "MDN", name: "Using the Fetch API", lv: "★☆☆", url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["ui", "demo", "tLoad", "tData", "tEmpty", "tErr"],
  legend: [
    { cls: "acc", label: { vi: "đang tải", en: "loading" } },
    { cls: "ac", label: { vi: "có kết quả", en: "resolved" } },
    { cls: "tle", label: { vi: "lỗi", en: "failure" } },
  ],
  steps: [
    {
      title: { vi: "Bắt đầu từ UI", en: "Start from the UI" }, kind: "problem",
      body: { vi: "Trang cần biểu diễn việc đang tải, có dữ liệu, danh sách rỗng và lỗi. Ví dụ TypeScript có Response giả để thử bốn ca ngay trong Browser.", en: "The page must represent loading, data, an empty list, and failure. The TypeScript fixture supplies fake responses to try all four in the browser." },
      lines: [1, 2, 5], watch: { state: "Load orders" }, verdict: "run", fit: "all",
      scene: {
        ui: { cls: "is-active", text: "[Load orders]", sub: "status: (empty)" },
        demo: { sub: "data · [] · 500 · net" },
        tLoad: { o: 0.5 }, tData: { o: 0.5 },
        tEmpty: { o: 0.5 }, tErr: { o: 0.5 },
        out: { o: 0, text: "demo()" },
        back: { o: 0, text: "200 []" },
        fail: { o: 0, text: "reject" },
      },
    },
    {
      title: { vi: "Hiển thị trạng thái chờ", en: "Show the pending state" }, kind: "concept",
      body: { vi: "Đổi nội dung của vùng <code>aria-live</code> ngay khi bắt đầu tải, trước khi đợi Response.", en: "Update the <code>aria-live</code> region as soon as loading starts, before awaiting the response." },
      lines: [13, 14, 15, 16], watch: { state: "Loading…" }, verdict: "run", fit: "all",
      scene: {
        ui: { cls: "is-active", text: "Loading…", sub: "set before await" },
        demo: { cls: "is-active", sub: "wait 300 ms" },
        tLoad: { cls: "is-active", delay: 200, fx: "hop" }, tData: { o: 0.5 },
        tEmpty: { o: 0.5 }, tErr: { o: 0.5 },
        req: { p: 1, from: { p: 0 }, dur: 340 },
        out: { follow: "req", text: "demo()", cls: "is-active", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 280, dur: 420 },
        back: { o: 0, text: "200 []" },
        fail: { o: 0, text: "reject" },
      },
    },
    {
      title: { vi: "Phân biệt có và rỗng", en: "Separate data and empty" }, kind: "step",
      body: { vi: "Sau 200, đọc JSON. Mảng rỗng hiển thị thông báo riêng, còn mảng có dữ liệu hiển thị Order 42.", en: "After 200, read JSON. An empty array shows its own message, while a populated array displays Order 42." },
      lines: [20, 21], watch: { state: "200 + []" }, verdict: "run", fit: "all",
      scene: {
        ui: { cls: "is-good", text: "No orders", sub: "[{id:42}] → Order 42", delay: 700 },
        demo: { sub: "res.json()" },
        tLoad: { o: 0.5 }, tData: { cls: "is-good", delay: 900 },
        tEmpty: { cls: "is-active", delay: 760, fx: "hop" }, tErr: { o: 0.5 },
        res: { p: 1, from: { p: 0 }, dur: 340, cls: "v-eq" },
        out: { o: 0, text: "demo()" },
        back: { follow: "res", text: "200 []", cls: "is-good", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 200, dur: 420 },
        fail: { o: 0, text: "reject" },
      },
    },
    {
      title: { vi: "Phân biệt hai loại lỗi", en: "Handle both failure paths" }, kind: "answer",
      body: { vi: "Fetch thật trả Response cho HTTP 500, còn lỗi kết nối có thể reject Promise. Kiểm tra <code>res.ok</code> và dùng <code>catch</code> cho cả hai đường.", en: "Real fetch returns a response for HTTP 500, while a network failure can reject the promise. Check <code>res.ok</code> and use <code>catch</code> to cover both paths." },
      lines: [9, 10, 19, 22, 23], watch: { state: "500 / Network" }, verdict: "ac", fit: "all",
      scene: {
        ui: { cls: "is-bad", text: "HTTP 500", sub: "or: Network error", delay: 700 },
        demo: { cls: "is-bad", sub: "500 | network" },
        tLoad: { o: 0.5 }, tData: { o: 0.5 },
        tEmpty: { o: 0.5 }, tErr: { cls: "is-bad", delay: 900, fx: "shake" },
        res: { p: 1, from: { p: 0 }, dur: 340, cls: "v-gt" },
        rej: { p: 1, from: { p: 0 }, delay: 180, dur: 340, cls: "v-gt" },
        out: { o: 0, text: "demo()" },
        back: { follow: "res", text: "500", cls: "is-bad", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 200, dur: 420 },
        fail: { follow: "rej", text: "reject", cls: "is-bad", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 380, dur: 420 },
      },
    },
    {
      title: { vi: "Thử từng nhánh", en: "Exercise each UI branch" }, kind: "recap",
      body: { vi: "Biên dịch <code>demo.ts</code> thành <code>demo.js</code> rồi nạp file JS bằng thẻ <code>&lt;script type=\"module\" src=\"./demo.js\"&gt;&lt;/script&gt;</code> trong trang HTML. Chọn từng scenario và kiểm tra trạng thái trước và sau 300 ms.", en: "Compile <code>demo.ts</code> to <code>demo.js</code> and load it in an HTML page using <code>&lt;script type=\"module\" src=\"./demo.js\"&gt;&lt;/script&gt;</code>. Try each scenario and check the state before and after 300 ms." },
      lines: [17, 18, 24], watch: { state: "Live region" }, verdict: "ac", fit: "all",
      scene: {
        ui: { cls: "is-good", text: "Order 42", sub: "aria-live=polite", delay: 700 },
        demo: { sub: "data · [] · 500 · net" },
        tLoad: { cls: "is-active" }, tData: { cls: "is-good", delay: 640, fx: "hop" },
        tEmpty: { cls: "is-good", delay: 760 }, tErr: { cls: "is-bad", delay: 880 },
        req: { p: 1, from: { p: 0 }, dur: 340 },
        res: { p: 1, from: { p: 0 }, delay: 300, dur: 340, cls: "v-eq" },
        out: { follow: "req", text: "demo()", from: { at: 0.14, o: 1 }, at: 0.95, o: 0, dur: 300 },
        back: { follow: "res", text: "200 [42]", cls: "is-good", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 380, dur: 420 },
        fail: { o: 0, text: "reject" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("ui", { shape: shapes.browser({ title: "BROWSER", label: "[Load orders]", sub: "status: (empty)", w: 172 }), x: -3, y: 0, shadow: true });
  scene.add("demo", { shape: shapes.server({ title: "FETCH FIXTURE", label: "demo(value)", sub: "data · [] · 500 · net", w: 168 }), x: 3, y: 0, shadow: true });
  scene.add("tLoad", { shape: shapes.tile({ icon: "retry", label: "loading" }), x: -2.4, y: 5.2, shadow: true });
  scene.add("tData", { shape: shapes.tile({ icon: "table", label: "data" }), x: -0.8, y: 5.2, shadow: true });
  scene.add("tEmpty", { shape: shapes.tile({ icon: "folder", label: "empty" }), x: 0.8, y: 5.2, shadow: true });
  scene.add("tErr", { shape: shapes.tile({ icon: "alert", label: "error" }), x: 2.4, y: 5.2, shadow: true });
  scene.link("req", { from: "ui", to: "demo", anchor: "center", arrow: true, bend: 0.35 });
  scene.link("res", { from: "demo", to: "ui", anchor: "center", arrow: true, bend: 0.6 });
  scene.link("rej", { from: "demo", to: "ui", anchor: "center", arrow: true, bend: -0.6 });
  scene.add("out", { shape: shapes.packet({ text: "demo()" }), x: -3, y: 0, o: 0 });
  scene.add("back", { shape: shapes.packet({ text: "200 []" }), x: 3, y: 0, o: 0 });
  scene.add("fail", { shape: shapes.packet({ text: "reject" }), x: 3, y: 0, o: 0 });
}
