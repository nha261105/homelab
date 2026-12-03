import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Sắp xếp theo ID", en: "Order by ID" }, kind: "problem",
      body: { vi: "API sắp ID duy nhất giảm dần và trả tối đa hai đơn mỗi trang.", en: "The API orders unique IDs descending and returns at most two orders per page." },
      lines: [1, 3], watch: { state: "10 9 8 7" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Lấy trang đầu", en: "Fetch the first page" }, kind: "concept",
      body: { vi: "Trang đầu trả 10 và 9. Client giữ 9 làm Cursor cho lần đọc sau.", en: "The first page yields 10 and 9. The client keeps 9 as the cursor for the next read." },
      lines: [5, 6, 7], watch: { state: "10, 9" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Có đơn mới chen vào", en: "A new order arrives" }, kind: "step",
      body: { vi: "Đơn 11 được thêm vào đầu danh sách giữa hai lượt. Mốc ID 9 vẫn có nghĩa.", en: "Order 11 appears at the front between requests. The boundary at ID 9 remains meaningful." },
      lines: [8], watch: { state: "New ID 11" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc sau mốc 9", en: "Read past the boundary" }, kind: "answer",
      body: { vi: "Điều kiện <code>id &lt; 9</code> bỏ qua 11, 10 và 9. Trang sau trả 8 và 7.", en: "The <code>id &lt; 9</code> predicate skips 11, 10, and 9. The next page yields 8 and 7." },
      lines: [3, 9], watch: { state: "8, 7" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đối chiếu Offset", en: "Compare with offset" }, kind: "recap",
      body: { vi: "Offset 2 trả 9 và 8 sau lần chèn. Chạy thử và đổi kích thước trang để kiểm tra điều kiện Cursor.", en: "Offset 2 returns 9 and 8 after the insert. Run it and change the page size to check the cursor predicate." },
      lines: [10], watch: { state: "Offset 2" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "10 9 8 7", w: 96, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "10, 9", w: 66, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "New ID 11", w: 106, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "8, 7", w: 64, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Offset 2", w: 96, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
