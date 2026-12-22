import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "request-path",
  slug: "one-request",
  title: { vi: "Theo chân một request", en: "Follow one request" },
  added: "2026-11-28",
  summary: {
    vi: "Theo dõi một request đọc đơn hàng từ Browser qua DNS, Proxy, App và Database rồi quay về.",
    en: "Follow an order lookup from the browser through DNS, proxy, app, and database, then back.",
  },
  level: "basic", minutes: 7, time: "HTTP", memory: "DevTools / curl",
  goal: { vi: "Theo dõi phản hồi của <b>GET /orders/42</b>.", en: "Trace the response to <b>GET /orders/42</b>." },
  codeLang: "Shell",
  code: [
    "# Terminal A: create a local HTTP fixture",
    "demo=$(mktemp -d)",
    "mkdir \"$demo/orders\"",
    "printf '{\"id\":42,\"status\":\"pending\"}\\n' &gt; \"$demo/orders/42\"",
    "python3 -m http.server 8080 --bind 127.0.0.1 --directory \"$demo\"",
    "",
    "# Terminal B: capture request and response",
    "curl --verbose http://127.0.0.1:8080/orders/42",
  ],
  watch: [
    { key: "ip", label: { vi: "IP của Proxy", en: "Proxy IP" } },
    { key: "id", label: { vi: "Mã đơn", en: "Order ID" } },
    { key: "status", label: { vi: "HTTP Status", en: "HTTP status" } },
  ],
  practice: [
    { src: "curl", name: "curl - How To Use", lv: "★☆☆", url: "https://curl.se/docs/manpage.html" },
    { src: "Chrome", name: "Inspect network activity", lv: "★☆☆", url: "https://developer.chrome.com/docs/devtools/network/" },
    { src: "MDN", name: "Overview of HTTP", lv: "★★☆", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xử lý", en: "active" } },
    { cls: "ac", label: { vi: "phản hồi", en: "response" } },
  ],
  entrance: ["browser", "dns", "proxy", "app", "db"],
  steps: [
    {
      title: { vi: "Browser cần đơn 42", en: "The browser needs order 42" }, kind: "problem",
      body: {
        vi: "Theo dõi một lần mở <code>GET /orders/42</code> khi Browser chưa có kết nối tới site. Scene vẽ đường đi qua DNS, Proxy, App và DB. Đoạn lệnh tạo một HTTP server local để quan sát hai đầu của request.",
        en: "Follow a fresh <code>GET /orders/42</code> with no existing browser connection. The scene shows the path through DNS, proxy, app, and DB. The commands create a local HTTP server to inspect the two ends of the request.",
      },
      lines: [1, 2, 3, 4, 5], watch: { id: 42 }, verdict: "run", fit: "all",
      scene: {
        browser: { cls: "is-active" },
      },
    },
    {
      title: { vi: "DNS trả IP", en: "DNS returns an IP" }, kind: "step",
      body: {
        vi: "Với URL dùng tên miền, Browser cần tìm IP của Proxy. Sơ đồ dùng địa chỉ tài liệu <code>192.0.2.10</code>. Bài thực hành dùng IP loopback, nên bước tra DNS được bỏ qua.",
        en: "With a hostname URL, the browser needs the proxy IP. The diagram uses the documentation address <code>192.0.2.10</code>. The lab uses a loopback IP, so it skips the DNS lookup.",
      },
      lines: [8], watch: { ip: "192.0.2.10", id: 42 }, verdict: "run", fit: "all",
      scene: {
        dns: { cls: "is-active" },
        lookup: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        resolved: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "v-eq" },
        dnsQuery: { follow: "lookup", at: 0.95, from: { at: 0.14, o: 1 }, dur: 420, o: 0, cls: "is-active" },
        dnsAnswer: { follow: "resolved", at: 0.56, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "Proxy chuyển request", en: "The proxy forwards the request" }, kind: "step",
      body: {
        vi: "Ở hệ thống triển khai, Browser mở HTTPS tới Proxy. Proxy nhận request và chuyển path đến App. Trong bài local, tìm dòng <code>&gt; GET /orders/42</code> trong output <code>curl</code>.",
        en: "In the deployed system, the browser opens HTTPS to the proxy. The proxy receives the request and forwards the path to the app. In the local lab, look for <code>&gt; GET /orders/42</code> in the <code>curl</code> output.",
      },
      lines: [7, 8], watch: { ip: "192.0.2.10", id: 42 }, verdict: "run", fit: "all",
      scene: {
        proxy: { cls: "is-active" },
        toProxy: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        forward: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "" },
        request: { follow: "toProxy", at: 0.54, from: { at: 0.14, o: 0 }, dur: 420, o: 1, cls: "is-active" },
        forwarded: { follow: "forward", at: 0.54, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-active" },
      },
    },
    {
      title: { vi: "App đọc Database", en: "The app reads the database" }, kind: "step",
      body: {
        vi: "App lấy mã đơn từ route và hỏi Database. File JSON ở bài local đóng vai dữ liệu trả về. Browser chỉ thấy dữ liệu qua phản hồi HTTP.",
        en: "The app extracts the order ID from the route and queries the database. The local JSON file stands in for the result. The browser sees that data through the HTTP response.",
      },
      lines: [3, 4], watch: { id: 42 }, verdict: "run", fit: "all",
      scene: {
        app: { cls: "is-active" },
        sql: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        row: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "v-eq" },
        db: { cls: "is-good" },
        dbQuery: { follow: "sql", at: 0.95, from: { at: 0.14, o: 1 }, dur: 420, o: 0, cls: "is-active" },
        record: { follow: "row", at: 0.54, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "Browser nhận 200", en: "The browser receives 200" }, kind: "answer",
      body: {
        vi: "Proxy chuyển phản hồi 200 từ App về Browser. Trong bài local, tìm dòng bắt đầu bằng <code>&lt; HTTP/</code> và kiểm tra body có <code>id</code> bằng 42.",
        en: "The proxy relays the app's 200 response to the browser. In the local lab, find the line beginning <code>&lt; HTTP/</code> and confirm the body has an <code>id</code> of 42.",
      },
      lines: [8], watch: { id: 42, status: 200 }, verdict: "ac", fit: "all",
      scene: {
        reply: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        deliver: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "v-eq" },
        response: { follow: "reply", at: 0.54, from: { at: 0.14, o: 0 }, dur: 420, o: 1, cls: "is-good" },
        status: { follow: "deliver", at: 0.54, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "Theo dấu trong DevTools", en: "Trace it in DevTools" }, kind: "recap",
      body: {
        vi: "Mở URL local trong Browser, xem Method, Status và Timing trong Network tab. Nếu cần biết Proxy hoặc App chờ Database bao lâu, tìm số đo hoặc Trace phía server.",
        en: "Open the local URL in a browser and inspect Method, Status, and Timing in the Network tab. To find how long the proxy or app waited on the database, consult server metrics or traces.",
      },
      lines: [8], watch: { ip: "192.0.2.10", id: 42, status: 200 }, verdict: "ac", fit: "all",
      scene: {
        lookup: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        resolved: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        toProxy: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        forward: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        sql: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        row: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        reply: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        deliver: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        response: { follow: "reply", at: 0.54, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good" },
        status: { follow: "deliver", at: 0.54, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("browser", { shape: shapes.browser({ label: "GET /orders/42" }), x: -5, y: 0.2, shadow: true });
  scene.add("dns", { shape: shapes.entity({ icon: "dns", title: "DNS", label: "recursive", sub: "resolver" }), x: -5, y: 6.7, shadow: true });
  scene.add("proxy", { shape: shapes.entity({ icon: "gateway", title: "PROXY", label: "HTTPS :443" }), x: 0, y: 0.2, shadow: true });
  scene.add("app", { shape: shapes.server({ label: "orders", sub: "route handler" }), x: 0, y: 6.7, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "DATABASE", label: "orders/42", sub: "JSON fixture" }), x: 5, y: 6.7, shadow: true });
  scene.add("dnsQuery", { shape: shapes.packet({ text: "A?", icon: "dns" }), x: -5, y: 0.2, o: 0, at: 0.5 });
  scene.add("dnsAnswer", { shape: shapes.packet({ text: "IP", icon: "globe" }), x: -5, y: 6.7, o: 0, at: 0.5 });
  scene.add("request", { shape: shapes.packet({ text: "GET", icon: "doc" }), x: -5, y: 0.2, o: 0, at: 0.5 });
  scene.add("forwarded", { shape: shapes.packet({ text: "GET", icon: "doc" }), x: 0, y: 0.2, o: 0, at: 0.5 });
  scene.add("dbQuery", { shape: shapes.packet({ text: "read", icon: "doc" }), x: 0, y: 6.7, o: 0, at: 0.5 });
  scene.add("record", { shape: shapes.packet({ text: "42", icon: "doc" }), x: 5, y: 6.7, o: 0, at: 0.5 });
  scene.add("response", { shape: shapes.packet({ text: "200", icon: "doc" }), x: 0, y: 6.7, o: 0, at: 0.5 });
  scene.add("status", { shape: shapes.packet({ text: "200", icon: "check" }), x: 0, y: 0.2, o: 0, at: 0.5 });
  scene.link("lookup", { from: "browser", to: "dns", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("resolved", { from: "dns", to: "browser", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("toProxy", { from: "browser", to: "proxy", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("forward", { from: "proxy", to: "app", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("sql", { from: "app", to: "db", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("row", { from: "db", to: "app", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("reply", { from: "app", to: "proxy", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("deliver", { from: "proxy", to: "browser", anchor: "center", arrow: true, bend: -0.16 });
}
