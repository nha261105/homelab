import type { Lesson } from "../../../lib/types";

const cursorScene = (client: string, api: string, orders: string, req: string, query: string, rows: string, reply: string) => ({
  client: { text: client },
  api: { text: "pagination", sub: api },
  orders: { text: orders, sub: "IDs DESC" },
  reqPkt: { text: req, o: 0 },
  queryPkt: { text: query, o: 0 },
  rowsPkt: { text: rows, o: 0 },
  replyPkt: { text: reply, o: 0 },
  reqLink: { p: 0 }, queryLink: { p: 0 }, rowsLink: { p: 0 }, responseLink: { p: 0 },
});

export const lesson: Lesson = {
  track: "swe", topic: "http-api", slug: "cursor-pagination",
  title: { vi: "Cursor Pagination", en: "Cursor pagination" },
  added: "2026-11-29",
  summary: { vi: "API sắp ID duy nhất giảm dần và trả tối đa hai đơn mỗi trang.", en: "The API orders unique IDs descending and returns at most two orders per page." },
  level: "basic", minutes: 8, time: "HTTP", memory: "Cursor",
  goal: { vi: "Đối chiếu <code>8, 7</code>.", en: "Verify <code>8, 7</code>." },
  codeLang: "TypeScript",
  code: [
    "const ids = [10, 9, 8, 7, 6];",
    "function page(before = Infinity) {",
    "  return ids.filter(id =&gt; id &lt; before).slice(0, 2);",
    "}",
    "const first = page();",
    "console.log(first.join(\",\"));",
    "const cursor = first.at(-1);",
    "ids.unshift(11);",
    "console.log(page(cursor).join(\",\"));",
    "console.log(ids.slice(2, 4).join(\",\"));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "OpenAPI", name: "OpenAPI Specification", lv: "★☆☆", url: "https://spec.openapis.org/oas/v3.1.0.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang truy vấn", en: "querying" } },
    { cls: "ac", label: { vi: "trang đã trả", en: "page returned" } },
  ],
  entrance: ["client", "api", "orders"],
  steps: [
    {
      title: { vi: "Sắp xếp theo ID", en: "Order by ID" }, kind: "problem",
      body: { vi: "API sắp ID duy nhất giảm dần và trả tối đa hai đơn mỗi trang.", en: "The API orders unique IDs descending and returns at most two orders per page." },
      lines: [1, 3], watch: { state: "10 9 8 7" }, verdict: "run", fit: "all",
      scene: {
        ...cursorScene("cursor —", "limit=2", "10…6", "GET", "SELECT", "10,9", "10,9"),
        api: { text: "pagination", sub: "limit=2", cls: "is-active" },
        reqLink: { p: 1, from: { p: 0 }, dur: 280 },
        queryLink: { p: 1, from: { p: 0 }, delay: 180, dur: 280 },
        rowsLink: { p: 1, from: { p: 0 }, delay: 520, dur: 280, cls: "v-eq" },
        responseLink: { p: 1, from: { p: 0 }, delay: 820, dur: 280, cls: "v-eq" },
        reqPkt: { text: "GET", follow: "reqLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 320 },
        queryPkt: { text: "SELECT", follow: "queryLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 320, delay: 180 },
        rowsPkt: { text: "10,9", follow: "rowsLink", at: 0.56, from: { at: 0.12, o: 0 }, o: 1, dur: 280, delay: 520, cls: "is-good" },
        replyPkt: { text: "10,9", follow: "responseLink", at: 0.56, from: { at: 0.12, o: 0 }, o: 1, dur: 280, delay: 820, cls: "is-good" },
      },
    },
    {
      title: { vi: "Lấy trang đầu", en: "Fetch the first page" }, kind: "concept",
      body: { vi: "Trang đầu trả 10 và 9. Client giữ 9 làm Cursor cho lần đọc sau.", en: "The first page yields 10 and 9. The client keeps 9 as the cursor for the next read." },
      lines: [5, 6, 7], watch: { state: "10, 9" }, verdict: "run", fit: "all",
      scene: {
        ...cursorScene("cursor=9", "page size 2", "10…6", "GET", "SELECT", "10,9", "10,9"),
        client: { text: "cursor=9", cls: "is-good" },
        api: { text: "pagination", sub: "page size 2", cls: "is-good" },
        orders: { text: "10…6", sub: "IDs DESC", cls: "is-active" },
        reqLink: { p: 1 }, queryLink: { p: 1 }, rowsLink: { p: 1, cls: "v-eq" },
        responseLink: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        replyPkt: { text: "10,9", follow: "responseLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 360, cls: "is-good" },
      },
    },
    {
      title: { vi: "Có đơn mới chen vào", en: "A new order arrives" }, kind: "step",
      body: { vi: "Đơn 11 được thêm vào đầu danh sách giữa hai lượt. Mốc ID 9 vẫn có nghĩa.", en: "Order 11 appears at the front between requests. The boundary at ID 9 remains meaningful." },
      lines: [8], watch: { state: "New ID 11" }, verdict: "run", fit: "all",
      scene: {
        ...cursorScene("cursor=9", "insert 11", "11…6", "POST", "INSERT", "row 11", "stored"),
        client: { text: "cursor=9", cls: "is-active" },
        api: { text: "pagination", sub: "insert 11", cls: "is-active" },
        orders: { text: "11…6", sub: "newest ID: 11", cls: "is-good", delay: 420, fx: { type: "hop", amp: 0.2, delay: 420 } },
        reqLink: { p: 1, from: { p: 0 }, dur: 280 },
        queryLink: { p: 1, from: { p: 0 }, delay: 260, dur: 280 },
        reqPkt: { text: "POST", follow: "reqLink", at: 0.56, from: { at: 0.12, o: 0 }, o: 1, dur: 320 },
        queryPkt: { text: "INSERT", follow: "queryLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 360, delay: 260, cls: "is-good" },
      },
    },
    {
      title: { vi: "Đọc sau mốc 9", en: "Read past the boundary" }, kind: "answer",
      body: { vi: "Điều kiện <code>id &lt; 9</code> bỏ qua 11, 10 và 9. Trang sau trả 8 và 7.", en: "The <code>id &lt; 9</code> predicate skips 11, 10, and 9. The next page yields 8 and 7." },
      lines: [3, 9], watch: { state: "8, 7" }, verdict: "ac", fit: "all",
      scene: {
        ...cursorScene("cursor=9", "before=9 · limit=2", "11…6", "GET", "FILTER", "8,7", "8,7"),
        client: { text: "cursor=9", cls: "is-active" },
        api: { text: "pagination", sub: "before=9 · limit=2", cls: "is-active" },
        orders: { text: "11…6", sub: "IDs DESC" },
        reqLink: { p: 1, from: { p: 0 }, dur: 260 },
        queryLink: { p: 1, from: { p: 0 }, delay: 180, dur: 260 },
        rowsLink: { p: 1, from: { p: 0 }, delay: 500, dur: 260, cls: "v-eq" },
        responseLink: { p: 1, from: { p: 0 }, delay: 820, dur: 260, cls: "v-eq" },
        reqPkt: { text: "GET", follow: "reqLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 300 },
        queryPkt: { text: "FILTER", follow: "queryLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 300, delay: 180 },
        rowsPkt: { text: "8,7", follow: "rowsLink", at: 0.56, from: { at: 0.12, o: 0 }, o: 1, dur: 300, delay: 500, cls: "is-good" },
        replyPkt: { text: "8,7", follow: "responseLink", at: 0.56, from: { at: 0.12, o: 0 }, o: 1, dur: 300, delay: 820, cls: "is-good" },
      },
    },
    {
      title: { vi: "Đối chiếu Offset", en: "Compare with offset" }, kind: "recap",
      body: { vi: "Offset 2 trả 9 và 8 sau lần chèn. Chạy thử và đổi kích thước trang để kiểm tra điều kiện Cursor.", en: "Offset 2 returns 9 and 8 after the insert. Run it and change the page size to check the cursor predicate." },
      lines: [10], watch: { state: "Offset 2" }, verdict: "ac", fit: "all",
      scene: {
        ...cursorScene("cursor=9", "offset=2 · limit=2", "11…6", "GET", "OFFSET", "9,8", "9,8"),
        client: { text: "cursor=9", cls: "is-warn" },
        api: { text: "pagination", sub: "offset=2 · limit=2", cls: "is-active" },
        orders: { text: "11…6", sub: "IDs DESC" },
        reqLink: { p: 1, from: { p: 0 }, dur: 260 },
        queryLink: { p: 1, from: { p: 0 }, delay: 180, dur: 260 },
        rowsLink: { p: 1, from: { p: 0 }, delay: 500, dur: 260, cls: "v-lt" },
        responseLink: { p: 1, from: { p: 0 }, delay: 820, dur: 260, cls: "v-lt" },
        reqPkt: { text: "GET", follow: "reqLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 300 },
        queryPkt: { text: "OFFSET", follow: "queryLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 300, delay: 180 },
        rowsPkt: { text: "9,8", follow: "rowsLink", at: 0.56, from: { at: 0.12, o: 0 }, o: 1, dur: 300, delay: 500, cls: "is-warn" },
        replyPkt: { text: "9,8", follow: "responseLink", at: 0.56, from: { at: 0.12, o: 0 }, o: 1, dur: 300, delay: 820, cls: "is-warn" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "cursor —" }), x: -4.44, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ label: "pagination", sub: "orders API", w: 148 }), x: 0, y: 0, shadow: true });
  scene.add("orders", { shape: shapes.db({ title: "ORDERS", label: "10…6", sub: "IDs DESC", w: 148 }), x: 4.44, y: 0, shadow: true });
  scene.add("reqPkt", { shape: shapes.packet({ text: "GET", icon: "doc" }), x: -4.44, y: 0, o: 0, at: 0.5 });
  scene.add("queryPkt", { shape: shapes.packet({ text: "SELECT", icon: "table" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("rowsPkt", { shape: shapes.packet({ text: "10,9", icon: "table" }), x: 4.44, y: 0, o: 0, at: 0.5 });
  scene.add("replyPkt", { shape: shapes.packet({ text: "10,9", icon: "doc" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("reqLink", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0.18 });
  scene.link("responseLink", { from: "api", to: "client", anchor: "center", arrow: true, bend: -0.18 });
  scene.link("queryLink", { from: "api", to: "orders", anchor: "center", arrow: true, bend: 0.18 });
  scene.link("rowsLink", { from: "orders", to: "api", anchor: "center", arrow: true, bend: -0.18 });
}
