import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "networking",
  slug: "tls-handshake",
  title: { vi: "TLS Handshake và Certificate", en: "TLS handshakes and certificates" },
  added: "2026-11-28",
  summary: {
    vi: "Theo một kết nối TLS 1.3 từ ClientHello tới khi Client nhận được HTTP qua kênh bảo mật.",
    en: "Follow one TLS 1.3 connection from ClientHello to receiving HTTP over the secure channel.",
  },
  level: "basic", minutes: 7, time: "OpenSSL", memory: "TLS 1.3",
  goal: { vi: "Kiểm tra danh tính của <b>localhost</b> trước khi đọc phản hồi HTTPS.", en: "Verify <b>localhost</b> before reading the HTTPS response." },
  codeLang: "Shell",
  code: [
    "# Terminal A",
    "openssl req -x509 -newkey rsa:2048 -noenc -days 1 \\",
    "  -subj '/CN=localhost' -addext 'subjectAltName=DNS:localhost' \\",
    "  -keyout localhost.key -out localhost.pem",
    "openssl s_server -accept 127.0.0.1:8443 -tls1_3 \\",
    "  -cert localhost.pem -key localhost.key -www",
    "",
    "# Terminal B",
    "printf 'GET / HTTP/1.0\\r\\n\\r\\n' | openssl s_client \\",
    "  -connect 127.0.0.1:8443 -tls1_3 -servername localhost \\",
    "  -CAfile localhost.pem -verify_hostname localhost \\",
    "  -verify_return_error -brief -quiet",
  ],
  watch: [
    { key: "tls", label: { vi: "TLS phiên bản", en: "TLS version" } },
    { key: "host", label: { vi: "Tên kiểm tra", en: "Verified hostname" } },
    { key: "status", label: { vi: "HTTP Status", en: "HTTP status" } },
  ],
  practice: [
    { src: "OpenSSL", name: "openssl-s_server", lv: "★☆☆", url: "https://docs.openssl.org/3.5/man1/openssl-s_server/" },
    { src: "IETF", name: "RFC 8446 – The Transport Layer Security (TLS) Protocol Version 1.3", lv: "★★☆", url: "https://datatracker.ietf.org/doc/html/rfc8446" },
    { src: "OpenSSL", name: "openssl-s_client", lv: "★★☆", url: "https://docs.openssl.org/3.5/man1/openssl-s_client/" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Kết nối tới localhost", en: "Connect to localhost" }, kind: "problem",
      body: {
        vi: "Trong thư mục thử nghiệm, tạo Certificate tự ký cho <code>localhost</code> rồi chạy <code>s_server</code>. Giữ Terminal A mở và dùng Terminal B trong cùng thư mục để kết nối.",
        en: "In a test directory, create a self-signed certificate for <code>localhost</code> and run <code>s_server</code>. Leave terminal A open and connect from terminal B in the same directory.",
      },
      lines: [2, 3, 4, 5, 6], watch: { host: "localhost" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "localhost", cls: "is-active" },
        server: { cls: "is-active" },
        certFile: { cls: "is-active" },
        caFile: { cls: "is-active" },
        loadCert: { p: 1, dur: 280 },
        trustRoot: { p: 1, dur: 280 },
      },
    },
    {
      title: { vi: "Client mở Handshake", en: "The client starts the handshake" }, kind: "step",
      body: {
        vi: "<code>s_client</code> dùng TLS 1.3 và gửi ClientHello. Tùy chọn <code>-servername</code> đặt tên mà Client báo cho Server qua SNI.",
        en: "<code>s_client</code> uses TLS 1.3 and sends ClientHello. The <code>-servername</code> option sets the name the client presents to the server through SNI.",
      },
      lines: [9, 10], watch: { tls: "1.3" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "localhost", cls: "is-active" },
        server: { cls: "is-active" },
        certFile: { cls: "is-active" },
        caFile: { cls: "is-active" },
        loadCert: { p: 1, dur: 280 },
        trustRoot: { p: 1, dur: 280 },
        helloLink: { p: 1, from: { p: 0 }, dur: 280 },
        helloPacket: { follow: "helloLink", at: 0.55, from: { at: 0.12, o: 0 }, dur: 380, o: 1, cls: "is-active" },
      },
    },
    {
      title: { vi: "Server chứng minh danh tính", en: "The server proves its identity" }, kind: "step",
      body: {
        vi: "Server gửi Certificate và chữ ký chứng minh giữ private key tương ứng. Client tin Certificate thử nghiệm qua <code>-CAfile</code> và đối chiếu hostname qua <code>-verify_hostname</code>.",
        en: "The server sends its certificate and a signature proving it holds the corresponding private key. The client trusts the test certificate through <code>-CAfile</code> and checks its name with <code>-verify_hostname</code>.",
      },
      lines: [3, 6, 11, 12], watch: { tls: "1.3", host: "localhost" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "localhost", cls: "is-good" },
        server: { cls: "is-active" },
        certFile: { cls: "is-active" },
        caFile: { cls: "is-active" },
        loadCert: { p: 1, dur: 280 },
        trustRoot: { p: 1, dur: 280 },
        certificateLink: { p: 1, from: { p: 0 }, dur: 280 },
        certPacket: { follow: "certificateLink", at: 0.55, from: { at: 0.12, o: 1 }, dur: 360, o: 0, cls: "is-active" },
        sigPacket: { follow: "certificateLink", at: 0.55, from: { at: 0.12, o: 0 }, delay: 380, dur: 360, o: 1, cls: "is-active" },
      },
    },
    {
      title: { vi: "HTTP đi trong TLS", en: "HTTP travels inside TLS" }, kind: "answer",
      body: {
        vi: "Khi Handshake hoàn tất, OpenSSL gửi request HTTP trong kết nối TLS. Dòng phản hồi của <code>s_server -www</code> bắt đầu bằng <code>HTTP/1.0 200</code>.",
        en: "After the handshake finishes, OpenSSL sends HTTP inside the TLS connection. The <code>s_server -www</code> response starts with <code>HTTP/1.0 200</code>.",
      },
      lines: [5, 6, 9, 12], watch: { tls: "1.3", host: "localhost", status: 200 }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "localhost", cls: "is-good" },
        server: { cls: "is-good" },
        certFile: { cls: "is-good" },
        caFile: { cls: "is-good" },
        loadCert: { p: 1, dur: 280 },
        trustRoot: { p: 1, dur: 280 },
        httpRequest: { p: 1, from: { p: 0 }, dur: 280 },
        httpResponse: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        requestPacket: { follow: "httpRequest", at: 0.95, from: { at: 0.12, o: 1 }, dur: 380, o: 0, cls: "is-good" },
        responsePacket: { follow: "httpResponse", at: 0.55, from: { at: 0.12, o: 0 }, delay: 420, dur: 380, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "Thử hostname sai", en: "Try a mismatched hostname" }, kind: "recap",
      body: {
        vi: "Đổi riêng <code>-verify_hostname</code> thành <code>other.test</code> và chạy lại. Client báo lỗi hostname và dừng Handshake nhờ <code>-verify_return_error</code>.",
        en: "Change only <code>-verify_hostname</code> to <code>other.test</code> and run again. The client reports a hostname error and stops the handshake because of <code>-verify_return_error</code>.",
      },
      lines: [10, 11, 12], watch: { host: "other.test" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "other.test", cls: "is-bad" },
        server: { cls: "is-active" },
        certFile: { cls: "is-active" },
        caFile: { cls: "is-active" },
        loadCert: { p: 1, dur: 280 },
        trustRoot: { p: 1, dur: 280 },
        certificateLink: { p: 1, from: { p: 0 }, dur: 280 },
        certPacket: { follow: "certificateLink", at: 0.55, from: { at: 0.12, o: 1 }, dur: 360, o: 0 },
        sigPacket: { follow: "certificateLink", at: 0.55, from: { at: 0.12, o: 0 }, delay: 380, dur: 360, o: 1 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "localhost" }), x: -2.6, y: 0, shadow: true });
  scene.add("server", { shape: shapes.server({ label: "s_server :8443", w: 184 }), x: 2.6, y: 0, shadow: true });
  scene.add("caFile", { shape: shapes.doc({ title: "CAFILE", label: "localhost.pem", sub: "trusted test cert" }), x: -2.6, y: 5.5, shadow: true });
  scene.add("certFile", { shape: shapes.doc({ title: "CERTIFICATE", label: "localhost.pem", sub: "SAN: localhost" }), x: 2.6, y: 5.5, shadow: true });
  scene.add("helloPacket", { shape: shapes.packet({ text: "HELLO" }), x: -2.6, y: 0, o: 0 });
  scene.add("certPacket", { shape: shapes.packet({ text: "CERT", icon: "lock" }), x: 2.6, y: 0, o: 0 });
  scene.add("sigPacket", { shape: shapes.packet({ text: "SIG", icon: "key" }), x: 2.6, y: 0, o: 0 });
  scene.add("requestPacket", { shape: shapes.packet({ text: "HTTP", icon: "lock" }), x: -2.6, y: 0, o: 0 });
  scene.add("responsePacket", { shape: shapes.packet({ text: "200", icon: "lock" }), x: 2.6, y: 0, o: 0 });
  scene.link("helloLink", { from: "client", to: "server", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("certificateLink", { from: "server", to: "client", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("httpRequest", { from: "client", to: "server", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("httpResponse", { from: "server", to: "client", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("loadCert", { from: "certFile", to: "server", anchor: "center", arrow: true, bend: 0 });
  scene.link("trustRoot", { from: "caFile", to: "client", anchor: "center", arrow: true, bend: 0 });
}
