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
  steps: [
    {
      title: { vi: "Bắt đầu từ UI", en: "Start from the UI" }, kind: "problem",
      body: { vi: "Trang cần biểu diễn việc đang tải, có dữ liệu, danh sách rỗng và lỗi. Ví dụ TypeScript có Response giả để thử bốn ca ngay trong Browser.", en: "The page must represent loading, data, an empty list, and failure. The TypeScript fixture supplies fake responses to try all four in the browser." },
      lines: [1, 2, 5], watch: { state: "Load orders" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Hiển thị trạng thái chờ", en: "Show the pending state" }, kind: "concept",
      body: { vi: "Đổi nội dung của vùng <code>aria-live</code> ngay khi bắt đầu tải, trước khi đợi Response.", en: "Update the <code>aria-live</code> region as soon as loading starts, before awaiting the response." },
      lines: [13, 14, 15, 16], watch: { state: "Loading…" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Phân biệt có và rỗng", en: "Separate data and empty" }, kind: "step",
      body: { vi: "Sau 200, đọc JSON. Mảng rỗng hiển thị thông báo riêng, còn mảng có dữ liệu hiển thị Order 42.", en: "After 200, read JSON. An empty array shows its own message, while a populated array displays Order 42." },
      lines: [20, 21], watch: { state: "200 + []" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Phân biệt hai loại lỗi", en: "Handle both failure paths" }, kind: "answer",
      body: { vi: "Fetch thật trả Response cho HTTP 500, còn lỗi kết nối có thể reject Promise. Kiểm tra <code>res.ok</code> và dùng <code>catch</code> cho cả hai đường.", en: "Real fetch returns a response for HTTP 500, while a network failure can reject the promise. Check <code>res.ok</code> and use <code>catch</code> to cover both paths." },
      lines: [9, 10, 19, 22, 23], watch: { state: "500 / Network" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thử từng nhánh", en: "Exercise each UI branch" }, kind: "recap",
      body: { vi: "Biên dịch <code>demo.ts</code> thành <code>demo.js</code> rồi nạp file JS bằng thẻ <code>&lt;script type=\"module\" src=\"./demo.js\"&gt;&lt;/script&gt;</code> trong trang HTML. Chọn từng scenario và kiểm tra trạng thái trước và sau 300 ms.", en: "Compile <code>demo.ts</code> to <code>demo.js</code> and load it in an HTML page using <code>&lt;script type=\"module\" src=\"./demo.js\"&gt;&lt;/script&gt;</code>. Try each scenario and check the state before and after 300 ms." },
      lines: [17, 18, 24], watch: { state: "Live region" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge13: { p: 1 },
        edge34: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Load orders", w: 126, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Loading…", w: 96, h: 38 }), x: 0, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "200 + []", w: 96, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "500 / Network", w: 146, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Live region", w: 126, h: 38 }), x: 0, y: 7.5, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
