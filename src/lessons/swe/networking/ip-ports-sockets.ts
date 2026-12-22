import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "networking",
  slug: "ip-ports-sockets",
  title: { vi: "IP, Port và Socket", en: "IP addresses, ports, and sockets" },
  added: "2026-11-28",
  summary: {
    vi: "Kết nối tới hai service cùng IP và xem Port đưa mỗi kết nối tới đúng listener.",
    en: "Connect to two services on one IP and see how the port selects the listener.",
  },
  level: "basic", minutes: 7, time: "Linux", memory: "Loopback",
  goal: { vi: "Phân biệt hai TCP listener trên <b>127.0.0.1</b>.", en: "Distinguish two TCP listeners on <b>127.0.0.1</b>." },
  codeLang: "Shell",
  code: [
    "# Terminal A",
    "python3 -m http.server 8080 --bind 127.0.0.1",
    "# Terminal B",
    "python3 -m http.server 8081 --bind 127.0.0.1",
    "",
    "# Terminal C",
    "ss -ltn '( sport = :8080 or sport = :8081 )'",
    "curl -fsS -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:8080/",
    "curl -fsS -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:8081/",
  ],
  watch: [
    { key: "ip", label: { vi: "IP đích", en: "Destination IP" } },
    { key: "port", label: { vi: "Port đích", en: "Destination port" } },
    { key: "ok", label: { vi: "HTTP Status", en: "HTTP status" } },
  ],
  practice: [
    { src: "Python", name: "http.server — HTTP servers", lv: "★☆☆", url: "https://docs.python.org/3/library/http.server.html" },
    { src: "Linux", name: "socket(2)", lv: "★☆☆", url: "https://man7.org/linux/man-pages/man2/socket.2.html" },
    { src: "Linux", name: "ss(8)", lv: "★★☆", url: "https://man7.org/linux/man-pages/man8/ss.8.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Hai service cùng IP", en: "Two services, one IP" }, kind: "problem",
      body: {
        vi: "Mở hai terminal và chạy hai HTTP server trên cùng IP <code>127.0.0.1</code>, lần lượt ở Port 8080 và 8081. Cả hai lệnh cần tiếp tục chạy trong lúc kiểm tra.",
        en: "Open two terminals and run HTTP servers on the same IP, <code>127.0.0.1</code>, at ports 8080 and 8081. Leave both commands running during the check.",
      },
      lines: [1, 2, 3, 4], watch: { ip: "127.0.0.1" }, verdict: "run", fit: "all",
      scene: {
        listener8080: { cls: "is-active" },
        listener8081: { cls: "is-active" },
      },
    },
    {
      title: { vi: "Xem TCP Listener", en: "Inspect the TCP listeners" }, kind: "step",
      body: {
        vi: "Trong terminal thứ ba, <code>ss -ltn</code> liệt kê hai TCP Socket ở trạng thái <code>LISTEN</code>. So hai địa chỉ ở cột Local Address:Port.",
        en: "In a third terminal, <code>ss -ltn</code> lists two TCP sockets in <code>LISTEN</code> state. Compare the endpoints in the Local Address:Port column.",
      },
      lines: [6, 7], watch: { ip: "127.0.0.1" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        listener8080: { cls: "is-active" },
        listener8081: { cls: "is-active" },
      },
    },
    {
      title: { vi: "Port 8080 nhận kết nối", en: "Port 8080 accepts a connection" }, kind: "step",
      body: {
        vi: "<code>curl</code> kết nối tới <code>127.0.0.1:8080</code>. Nếu server đang chạy, nó trả 200 và Terminal A ghi log của request.",
        en: "<code>curl</code> connects to <code>127.0.0.1:8080</code>. With the server running, it returns 200 and terminal A logs the request.",
      },
      lines: [8], watch: { ip: "127.0.0.1", port: 8080, ok: 200 }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        listener8080: { cls: "is-good" },
        request8080: { follow: "to8080", at: 0.95, from: { at: 0.12, o: 1 }, dur: 380, o: 0 },
        status8080: { follow: "back8080", at: 0.55, from: { at: 0.12, o: 0 }, delay: 420, dur: 380, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "Port 8081 nhận kết nối", en: "Port 8081 accepts a connection" }, kind: "answer",
      body: {
        vi: "Đổi Port đích thành 8081. Lần này 200 đến từ server khác và log xuất hiện ở Terminal B.",
        en: "Change the destination port to 8081. This time 200 comes from the other server, and its log appears in terminal B.",
      },
      lines: [9], watch: { ip: "127.0.0.1", port: 8081, ok: 200 }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active" },
        listener8081: { cls: "is-good", fx: { type: "hop", amp: 0.22, delay: 350 } },
        request8081: { follow: "to8081", at: 0.95, from: { at: 0.12, o: 1 }, dur: 380, o: 0 },
        status8081: { follow: "back8081", at: 0.55, from: { at: 0.12, o: 0 }, delay: 420, dur: 380, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "Đọc đủ Endpoint", en: "Read the whole endpoint" }, kind: "recap",
      body: {
        vi: "Dừng server ở 8081 và thử lại hai lệnh <code>curl</code>. Endpoint 8080 vẫn hoạt động, còn kết nối 8081 bị từ chối nếu không có listener nào nhận Port đó.",
        en: "Stop the server on 8081 and repeat both <code>curl</code> commands. Port 8080 still works, while the connection to 8081 is refused if nothing else is listening there.",
      },
      lines: [7, 8, 9], watch: { ip: "127.0.0.1" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active" },
        listener8080: { cls: "is-good" },
        listener8081: { cls: "is-bad", o: 0.7 },
        request8080: { follow: "to8080", at: 0.95, from: { at: 0.12, o: 1 }, dur: 380, o: 0 },
        status8080: { follow: "back8080", at: 0.55, from: { at: 0.12, o: 0 }, delay: 420, dur: 380, o: 1, cls: "is-good" },
        request8081: { follow: "to8081", at: 0.95, from: { at: 0.12, o: 1 }, delay: 420, dur: 380, o: 0 },
        refused8081: { follow: "back8081", at: 0.55, from: { at: 0.12, o: 0 }, delay: 840, dur: 380, o: 1, cls: "is-bad" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "curl", sub: "Terminal C" }), x: -2.8, y: 0, shadow: true });
  scene.add("listener8080", { shape: shapes.server({ label: "127.0.0.1:8080", sub: "LISTEN · Terminal A", w: 184 }), x: 2.8, y: 0, shadow: true });
  scene.add("listener8081", { shape: shapes.server({ label: "127.0.0.1:8081", sub: "LISTEN · Terminal B", w: 184 }), x: 2.8, y: 5.5, shadow: true });
  scene.add("request8080", { shape: shapes.packet({ text: "8080" }), x: -2.8, y: 0, o: 0 });
  scene.add("status8080", { shape: shapes.packet({ text: "200", icon: "check" }), x: 2.8, y: 0, o: 0 });
  scene.add("request8081", { shape: shapes.packet({ text: "8081" }), x: -2.8, y: 0, o: 0 });
  scene.add("status8081", { shape: shapes.packet({ text: "200", icon: "check" }), x: 2.8, y: 5.5, o: 0 });
  scene.add("refused8081", { shape: shapes.packet({ text: "RST", icon: "x" }), x: 2.8, y: 5.5, o: 0 });
  scene.link("to8080", { from: "client", to: "listener8080", anchor: "center", arrow: true, bend: 0.16, p: 1 });
  scene.link("back8080", { from: "listener8080", to: "client", anchor: "center", arrow: true, bend: 0.16, p: 1 });
  scene.link("to8081", { from: "client", to: "listener8081", anchor: "center", arrow: true, bend: 0.16, p: 1 });
  scene.link("back8081", { from: "listener8081", to: "client", anchor: "center", arrow: true, bend: 0.16, p: 1 });
}
