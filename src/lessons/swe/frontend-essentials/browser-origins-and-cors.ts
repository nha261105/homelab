import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "frontend-essentials", slug: "browser-origins-and-cors",
  title: { vi: "Browser Origin và CORS", en: "Browser origins and CORS" },
  added: "2026-11-29",
  summary: { vi: "Browser phân biệt Origin bằng scheme, host và port. FE dùng 8080 còn API dùng 8081.", en: "The browser identifies an origin by scheme, host, and port. The frontend uses 8080 and the API 8081." },
  level: "basic", minutes: 8, time: "Browser", memory: "Preflight",
  goal: { vi: "Đối chiếu <code>POST 201</code>.", en: "Verify <code>POST 201</code>." },
  codeLang: "TypeScript",
  code: [
    "import http, {type RequestListener} from \"node:http\";",
    "const origin = \"http://127.0.0.1:8080\";",
    "const handleRequest: RequestListener = (req, res) =&gt; {",
    "  res.setHeader(\"Vary\", \"Origin\");",
    "  if (req.headers.origin !== origin) {",
    "    res.writeHead(403).end(); return;",
    "  }",
    "  res.setHeader(\"Access-Control-Allow-Origin\", origin);",
    "  if (req.method === \"OPTIONS\") {",
    "    res.setHeader(\"Access-Control-Allow-Methods\", \"POST\");",
    "    res.setHeader(\"Access-Control-Allow-Headers\", \"Content-Type\");",
    "    res.writeHead(204).end(); return;",
    "  }",
    "  if (req.method !== \"POST\") { res.writeHead(405).end(); return; }",
    "  req.resume();",
    "  res.writeHead(201).end();",
    "};",
    "http.createServer(handleRequest).listen(8081, \"127.0.0.1\");",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "WebKit", name: "Network Tab", lv: "★☆☆", url: "https://webkit.org/web-inspector/network-tab/" },
    { src: "MDN", name: "Cross-Origin Resource Sharing (CORS)", lv: "★☆☆", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Xác định hai Origin", en: "Identify the two origins" }, kind: "problem",
      body: { vi: "Browser phân biệt Origin bằng scheme, host và port. FE dùng 8080 còn API dùng 8081.", en: "The browser identifies an origin by scheme, host, and port. The frontend uses 8080 and the API 8081." },
      lines: [2, 18], watch: { state: ":8080 → :8081" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Browser hỏi trước", en: "The browser checks first" }, kind: "concept",
      body: { vi: "POST cross-origin với Content-Type JSON cần preflight. Browser gửi OPTIONS kèm Origin, method và tên header muốn dùng.", en: "A cross-origin JSON POST needs a preflight. The browser sends OPTIONS with the origin, method, and requested header names." },
      lines: [9, 10, 11], watch: { state: "OPTIONS" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc policy ở Response", en: "Read the response policy" }, kind: "step",
      body: { vi: "API trả 204 và cho phép Origin cụ thể, POST và Content-Type. <code>Vary: Origin</code> giữ cache phân biệt theo Origin.", en: "The API returns 204 and allows the exact origin, POST, and Content-Type. <code>Vary: Origin</code> makes caches distinguish origins." },
      lines: [4, 8, 10, 11, 12], watch: { state: "204 + CORS" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Gửi request thật", en: "Send the actual request" }, kind: "answer",
      body: { vi: "Khi preflight hợp lệ, Browser mới gửi POST. Response thật cũng cần header Access-Control-Allow-Origin để JavaScript đọc được.", en: "After a valid preflight, the browser sends POST. The actual response also needs Access-Control-Allow-Origin for JavaScript to read it." },
      lines: [8, 14, 16], watch: { state: "POST 201" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thử từ hai cổng", en: "Test from two ports" }, kind: "recap",
      body: { vi: "Mở trang local ở 8080 rồi gọi <code>fetch(\"http://127.0.0.1:8081\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:\"{}\"})</code> trong Console. Đổi Origin được phép để đối chiếu trong Network tab.", en: "Open a local page on 8080 and run <code>fetch(\"http://127.0.0.1:8081\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:\"{}\"})</code> in Console. Change the allowlisted origin and compare the Network tab." },
      lines: [2, 5, 6], watch: { state: "DevTools" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: ":8080 → :8081", w: 146, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "OPTIONS", w: 86, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "204 + CORS", w: 116, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "POST 201", w: 96, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "DevTools", w: 96, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
