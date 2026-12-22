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
  entrance: ["page", "api"],
  legend: [
    { cls: "acc", label: { vi: "đang gửi", en: "in flight" } },
    { cls: "ac", label: { vi: "Origin được phép", en: "origin allowed" } },
    { cls: "tle", label: { vi: "bị chặn", en: "blocked" } },
  ],
  steps: [
    {
      title: { vi: "Xác định hai Origin", en: "Identify the two origins" }, kind: "problem",
      body: { vi: "Browser phân biệt Origin bằng scheme, host và port. FE dùng 8080 còn API dùng 8081.", en: "The browser identifies an origin by scheme, host, and port. The frontend uses 8080 and the API 8081." },
      lines: [2, 18], watch: { state: ":8080 → :8081" }, verdict: "run", fit: "all",
      scene: {
        page: { cls: "is-active", text: "fetch()" },
        api: { cls: "is-active", sub: "allow :8080" },
        hdr: { o: 0, text: "—", sub: "—" },
        out: { o: 0, text: "OPTIONS" },
        back: { o: 0, text: "204" },
      },
    },
    {
      title: { vi: "Browser hỏi trước", en: "The browser checks first" }, kind: "concept",
      body: { vi: "POST cross-origin với Content-Type JSON cần preflight. Browser gửi OPTIONS kèm Origin, method và tên header muốn dùng.", en: "A cross-origin JSON POST needs a preflight. The browser sends OPTIONS with the origin, method, and requested header names." },
      lines: [9, 10, 11], watch: { state: "OPTIONS" }, verdict: "run", fit: "all",
      scene: {
        page: { cls: "is-active", text: "preflight" },
        api: { sub: "allow :8080" },
        hdr: { cls: "is-active", text: "Origin: :8080", sub: "ask: POST · Content-Type", from: { o: 0 }, delay: 300 },
        req: { p: 1, from: { p: 0 }, dur: 340 },
        out: { follow: "req", text: "OPTIONS", cls: "is-active", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 200, dur: 420 },
        back: { o: 0, text: "204" },
      },
    },
    {
      title: { vi: "Đọc policy ở Response", en: "Read the response policy" }, kind: "step",
      body: { vi: "API trả 204 và cho phép Origin cụ thể, POST và Content-Type. <code>Vary: Origin</code> giữ cache phân biệt theo Origin.", en: "The API returns 204 and allows the exact origin, POST, and Content-Type. <code>Vary: Origin</code> makes caches distinguish origins." },
      lines: [4, 8, 10, 11, 12], watch: { state: "204 + CORS" }, verdict: "run", fit: "all",
      scene: {
        page: { cls: "is-active", text: "preflight ok" },
        api: { cls: "is-good", sub: "allow :8080" },
        hdr: { cls: "is-good", text: "Allow-Origin: :8080", sub: "POST · Content-Type · Vary: Origin", delay: 640, fx: "pulse" },
        req: { p: 1, from: { p: 0 }, dur: 340 },
        res: { p: 1, from: { p: 0 }, delay: 300, dur: 340, cls: "v-eq" },
        out: { follow: "req", text: "OPTIONS", from: { at: 0.14, o: 1 }, at: 0.95, o: 0, dur: 300 },
        back: { follow: "res", text: "204", cls: "is-good", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 380, dur: 420 },
      },
    },
    {
      title: { vi: "Gửi request thật", en: "Send the actual request" }, kind: "answer",
      body: { vi: "Khi preflight hợp lệ, Browser mới gửi POST. Response thật cũng cần header Access-Control-Allow-Origin để JavaScript đọc được.", en: "After a valid preflight, the browser sends POST. The actual response also needs Access-Control-Allow-Origin for JavaScript to read it." },
      lines: [8, 14, 16], watch: { state: "POST 201" }, verdict: "ac", fit: "all",
      scene: {
        page: { cls: "is-good", text: "reads 201", delay: 700 },
        api: { cls: "is-good", sub: "allow :8080" },
        hdr: { cls: "is-good", text: "Allow-Origin: :8080", sub: "on the 201 response too" },
        req: { p: 1, from: { p: 0 }, dur: 340 },
        res: { p: 1, from: { p: 0 }, delay: 300, dur: 340, cls: "v-eq" },
        out: { follow: "req", text: "POST", from: { at: 0.14, o: 1 }, at: 0.95, o: 0, dur: 300 },
        back: { follow: "res", text: "201", cls: "is-good", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 380, dur: 420 },
      },
    },
    {
      title: { vi: "Thử từ hai cổng", en: "Test from two ports" }, kind: "recap",
      body: { vi: "Mở trang local ở 8080 rồi gọi <code>fetch(\"http://127.0.0.1:8081\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:\"{}\"})</code> trong Console. Đổi Origin được phép để đối chiếu trong Network tab.", en: "Open a local page on 8080 and run <code>fetch(\"http://127.0.0.1:8081\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:\"{}\"})</code> in Console. Change the allowlisted origin and compare the Network tab." },
      lines: [2, 5, 6], watch: { state: "DevTools" }, verdict: "ac", fit: "all",
      scene: {
        page: { cls: "is-bad", text: "blocked", delay: 700, fx: "shake" },
        api: { cls: "is-warn", sub: "allow :3000" },
        hdr: { cls: "is-bad", text: "no Allow-Origin", sub: ":8080 ≠ :3000", delay: 640 },
        req: { p: 1, from: { p: 0 }, dur: 340 },
        res: { p: 1, from: { p: 0 }, delay: 300, dur: 340, cls: "v-gt" },
        out: { follow: "req", text: "OPTIONS", from: { at: 0.14, o: 1 }, at: 0.95, o: 0, dur: 300 },
        back: { follow: "res", text: "403", cls: "is-bad", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 380, dur: 420 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("page", { shape: shapes.browser({ title: "PAGE :8080", label: "fetch()", w: 160 }), x: -3, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ title: "API :8081", label: "CORS check", sub: "allow :8080", w: 166 }), x: 3, y: 0, shadow: true });
  scene.add("hdr", { shape: shapes.doc({ title: "HEADERS", label: "—", sub: "—", w: 204 }), x: 0, y: 5.2, o: 0, shadow: true });
  scene.link("req", { from: "page", to: "api", anchor: "center", arrow: true, bend: 0.35 });
  scene.link("res", { from: "api", to: "page", anchor: "center", arrow: true, bend: 0.35 });
  scene.add("out", { shape: shapes.packet({ text: "OPTIONS" }), x: -3, y: 0, o: 0 });
  scene.add("back", { shape: shapes.packet({ text: "204" }), x: 3, y: 0, o: 0 });
}
