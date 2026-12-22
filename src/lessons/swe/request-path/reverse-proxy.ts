import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "request-path",
  slug: "reverse-proxy",
  title: { vi: "Reverse Proxy và Load Balancing", en: "Reverse proxies and load balancing" },
  added: "2026-11-28",
  summary: {
    vi: "Theo dõi Reverse Proxy chọn hai App Instance lần lượt bằng Round Robin.",
    en: "Follow a reverse proxy as it alternates between two app instances with round robin.",
  },
  level: "basic", minutes: 7, time: "nginx", memory: "Round Robin",
  goal: { vi: "Phân phối <b>4 request</b> cho hai App Instance.", en: "Distribute <b>4 requests</b> between two app instances." },
  codeLang: "nginx",
  code: [
    "worker_processes 1;",
    "error_log stderr;",
    "pid nginx.pid;",
    "events {}",
    "http {",
    "    access_log off;",
    "    upstream orders {",
    "        server 127.0.0.1:8080;",
    "        server 127.0.0.1:8081;",
    "    }",
    "    server { listen 127.0.0.1:8080; return 200 \"A\\n\"; }",
    "    server { listen 127.0.0.1:8081; return 200 \"B\\n\"; }",
    "    server {",
    "        listen 127.0.0.1:8082;",
    "        location / { proxy_pass http://orders; }",
    "    }",
    "    client_body_temp_path client_body;",
    "    proxy_temp_path proxy_temp;",
    "    fastcgi_temp_path fastcgi_temp;",
    "    uwsgi_temp_path uwsgi_temp;",
    "    scgi_temp_path scgi_temp;",
    "}",
  ],
  watch: [
    { key: "request", label: { vi: "Request", en: "Request" } },
    { key: "target", label: { vi: "Instance đích", en: "Target instance" } },
    { key: "a", label: { vi: "Tổng lượt A", en: "A requests" } },
    { key: "b", label: { vi: "Tổng lượt B", en: "B requests" } },
  ],
  practice: [
    { src: "nginx", name: "Using nginx as HTTP load balancer", lv: "★☆☆", url: "https://nginx.org/en/docs/http/load_balancing.html" },
    { src: "nginx", name: "Module ngx_http_proxy_module", lv: "★★☆", url: "https://nginx.org/en/docs/http/ngx_http_proxy_module.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "request hiện tại", en: "current request" } },
    { cls: "ac", label: { vi: "đã nhận lượt", en: "served" } },
  ],
  entrance: ["client", "proxy", "a", "b"],
  steps: [
    {
      title: { vi: "Một điểm vào", en: "One public entry point" }, kind: "problem",
      body: {
        vi: "Lưu code thành <code>nginx.conf</code> trong thư mục lab có quyền ghi. Chạy <code>nginx -p &quot;$PWD/&quot; -c &quot;$PWD/nginx.conf&quot; -g 'daemon off;'</code>. Hai HTTP Listener trả ID A hoặc B và các đường dẫn file tạm dùng thư mục lab.",
        en: "Save the code as <code>nginx.conf</code> in a writable lab directory. Run <code>nginx -p &quot;$PWD/&quot; -c &quot;$PWD/nginx.conf&quot; -g 'daemon off;'</code>. Two HTTP listeners return ID A or B, and the temporary paths stay in the lab directory.",
      },
      lines: [7, 8, 9, 11, 12, 14, 15], watch: { a: 0, b: 0 }, verdict: "run", fit: "all",
      scene: {
        incoming: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        proxy: { cls: "is-active" },
        request: { follow: "incoming", at: 0.55, from: { at: 0.14, o: 0 }, dur: 420, o: 1, cls: "is-active" },
      },
    },
    {
      title: { vi: "Request 1 đi tới A", en: "Request 1 goes to A" }, kind: "step",
      body: {
        vi: "Trong terminal khác, chạy <code>curl -fsS http://127.0.0.1:8082/</code>. Với cấu hình vừa khởi động và chưa có request nào khác, upstream đầu tiên là A.",
        en: "In another terminal, run <code>curl -fsS http://127.0.0.1:8082/</code>. With a fresh configuration and no other requests, the first upstream is A.",
      },
      lines: [1, 7, 8, 11, 15], watch: { request: 1, target: "A", a: 1, b: 0 }, verdict: "run", fit: "all",
      scene: {
        incoming: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        toA: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "v-eq" },
        a: { cls: "is-active" },
        request: { follow: "toA", at: 0.55, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-active" },
      },
    },
    {
      title: { vi: "Request 2 đi tới B", en: "Request 2 goes to B" }, kind: "step",
      body: {
        vi: "Lặp lại cùng lệnh <code>curl</code>. Round Robin chuyển lượt cho B, listener ở Port 8081.",
        en: "Repeat the same <code>curl</code> command. Round robin gives the next turn to B, the listener on port 8081.",
      },
      lines: [7, 9, 12, 15], watch: { request: 2, target: "B", a: 1, b: 1 }, verdict: "run", fit: "all",
      scene: {
        incoming: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        toB: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "v-eq" },
        b: { cls: "is-active" },
        request: { follow: "toB", at: 0.55, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-active" },
      },
    },
    {
      title: { vi: "Request 3 quay lại A", en: "Request 3 returns to A" }, kind: "step",
      body: {
        vi: "Lần gọi thứ ba quay lại A. Client vẫn dùng Port 8082, còn Proxy quyết định listener đích.",
        en: "The third call returns to A. The client keeps using port 8082, while the proxy chooses the destination listener.",
      },
      lines: [8, 11, 14, 15], watch: { request: 3, target: "A", a: 2, b: 1 }, verdict: "run", fit: "all",
      scene: {
        incoming: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        toA: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "v-eq" },
        a: { cls: "is-active" },
        request: { follow: "toA", at: 0.55, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-active" },
      },
    },
    {
      title: { vi: "Request 4 cân bằng lượt", en: "Request 4 evens the counts" }, kind: "answer",
      body: {
        vi: "Lần gọi thứ tư về B. So bốn body theo thứ tự để đối chiếu <code>A, B, A, B</code>.",
        en: "The fourth call returns B. Compare the four response bodies in order to check for <code>A, B, A, B</code>.",
      },
      lines: [8, 9, 11, 12, 15], watch: { request: 4, target: "B", a: 2, b: 2 }, verdict: "ac", fit: "all",
      scene: {
        incoming: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        toB: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "v-eq" },
        b: { cls: "is-good", fx: { type: "hop", amp: 0.22, delay: 350 } },
        totals: { o: 1, cls: "is-good" },
        request: { follow: "toB", at: 0.55, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-active" },
      },
    },
    {
      title: { vi: "Đếm lượt và tải", en: "Compare counts and load" }, kind: "recap",
      body: {
        vi: "Round Robin chia lượt đều khi hai Instance cùng trọng số và đều sẵn sàng. Để đánh giá tải thực, đo thêm thời gian xử lý hoặc số request đang chạy ở mỗi Instance.",
        en: "Round robin shares requests evenly while both instances are available and equally weighted. To assess actual load, also measure processing time or in-flight requests at each instance.",
      },
      lines: [7, 8, 9, 15], watch: { a: 2, b: 2 }, verdict: "ac", fit: "all",
      scene: {
        incoming: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        toA: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        toB: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        totals: { o: 1 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "curl :8082", sub: "client" }), x: -3.6, y: 0.4, shadow: true });
  scene.add("proxy", { shape: shapes.entity({ icon: "balancer", title: "PROXY", label: "orders", sub: "round robin" }), x: 0, y: 5.9, shadow: true });
  scene.add("a", { shape: shapes.server({ label: "A :8080", sub: "instance" }), x: -3.6, y: 5.9, shadow: true });
  scene.add("b", { shape: shapes.server({ label: "B :8081", sub: "instance" }), x: 3.6, y: 5.9, shadow: true });
  scene.add("totals", { shape: shapes.pill({ text: "A: 2 / B: 2" }), x: 3.6, y: 0.4, o: 0 });
  scene.add("request", { shape: shapes.packet({ text: "GET", icon: "doc" }), x: -3.6, y: 0.4, o: 0, at: 0.5 });
  scene.link("incoming", { from: "client", to: "proxy", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("toA", { from: "proxy", to: "a", anchor: "center", arrow: true, bend: -0.18 });
  scene.link("toB", { from: "proxy", to: "b", anchor: "center", arrow: true, bend: 0.18 });
}
