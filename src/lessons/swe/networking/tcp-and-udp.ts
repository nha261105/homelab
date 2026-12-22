import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "networking",
  slug: "tcp-and-udp",
  title: { vi: "TCP và UDP", en: "TCP and UDP" },
  added: "2026-11-28",
  summary: {
    vi: "Gửi cùng hai message và xem Stream và Datagram giữ ranh giới khác nhau thế nào.",
    en: "Send the same two messages and see how streams and datagrams handle their boundaries.",
  },
  level: "basic", minutes: 7, time: "Sockets", memory: "Stream / Datagram",
  goal: { vi: "So sánh kết quả khi đọc <b>3 byte</b> từ Stream và Datagram.", en: "Compare the result of reading <b>3 bytes</b> from a stream and a datagram." },
  codeLang: "TypeScript",
  code: [
    "import { createServer, createConnection } from \"node:net\";",
    "import { createSocket } from \"node:dgram\";",
    "import { once } from \"node:events\";",
    "",
    "const host = \"127.0.0.1\";",
    "const tcp = createServer(socket =&gt; {",
    "  socket.write(\"AB\");",
    "  socket.end(\"CD\");",
    "}).listen(0, host);",
    "await once(tcp, \"listening\");",
    "const address = tcp.address();",
    "if (!address || typeof address === \"string\") throw new Error(\"Expected a TCP port\");",
    "const chunks: Buffer[] = [];",
    "for await (const chunk of createConnection(address.port, host)) chunks.push(chunk);",
    "const bytes = Buffer.concat(chunks);",
    "console.log(\"TCP:\", bytes.subarray(0, 3).toString(), bytes.subarray(3).toString());",
    "tcp.close();",
    "",
    "const receiver = createSocket(\"udp4\").bind(0, host);",
    "const sender = createSocket(\"udp4\");",
    "await once(receiver, \"listening\");",
    "const messages: string[] = [];",
    "for (const payload of [\"AB\", \"CD\"]) {",
    "  const packet = once(receiver, \"message\");",
    "  sender.send(payload, receiver.address().port, host);",
    "  const [message] = await packet as [Buffer];",
    "  messages.push(message.toString());",
    "}",
    "console.log(\"UDP:\", ...messages);",
    "sender.close();",
    "receiver.close();",
  ],
  watch: [
    { key: "sent", label: { vi: "Dữ liệu gửi", en: "Sent data" } },
    { key: "read", label: { vi: "Lượt đọc", en: "Read" } },
    { key: "data", label: { vi: "Dữ liệu nhận", en: "Received data" } },
  ],
  practice: [
    { src: "Node.js", name: "Net", lv: "★☆☆", url: "https://nodejs.org/api/net.html" },
    { src: "Node.js", name: "UDP/datagram sockets", lv: "★☆☆", url: "https://nodejs.org/api/dgram.html" },
    { src: "IETF", name: "RFC 9293 – Transmission Control Protocol (TCP)", lv: "★☆☆", url: "https://www.rfc-editor.org/rfc/rfc9293.html" },
    { src: "IETF", name: "RFC 768 – User Datagram Protocol", lv: "★★☆", url: "https://www.rfc-editor.org/rfc/rfc768.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Hai lần gửi", en: "Two sends" }, kind: "problem",
      body: {
        vi: "Lưu ví dụ thành <code>tcp-udp.mts</code> và chạy <code>node tcp-udp.mts</code> với Node.js 24. Cả TCP và UDP đều gửi <code>AB</code> rồi <code>CD</code> qua loopback.",
        en: "Save the example as <code>tcp-udp.mts</code> and run <code>node tcp-udp.mts</code> with Node.js 24. Both TCP and UDP send <code>AB</code> and then <code>CD</code> over loopback.",
      },
      lines: [6, 7, 8, 23, 25], watch: { sent: "AB, CD" }, verdict: "run", fit: "all",
      scene: {
        tcpClient: { cls: "is-active" },
        udpClient: { cls: "is-active" },
        tcpSocket: { cls: "is-active" },
        udpSocket: { cls: "is-active" },
        tcpRead: { text: "read", sub: "idle", o: 0 },
        udpRead: { text: "message", sub: "idle", o: 0 },
        tcpAB: { follow: "tcpSend", at: 0.55, from: { at: 0.12, o: 1 }, dur: 360, o: 0 },
        tcpCD: { follow: "tcpSend", at: 0.55, from: { at: 0.12, o: 0 }, delay: 380, dur: 360, o: 1 },
        udpAB: { follow: "udpSend", at: 0.55, from: { at: 0.12, o: 1 }, dur: 360, o: 0 },
        udpCD: { follow: "udpSend", at: 0.55, from: { at: 0.12, o: 0 }, delay: 380, dur: 360, o: 1 },
      },
    },
    {
      title: { vi: "Stream nối các Byte", en: "A stream joins the bytes" }, kind: "step",
      body: {
        vi: "TCP giao cho ứng dụng một dãy byte có thứ tự. Các chunk nhận được có thể cắt ở vị trí khác với hai lần gửi <code>AB</code> và <code>CD</code>.",
        en: "TCP delivers an ordered byte stream to the application. The received chunks can split at different positions from the two sends of <code>AB</code> and <code>CD</code>.",
      },
      lines: [7, 8, 14, 15], watch: { sent: "AB, CD" }, verdict: "run", fit: "all",
      scene: {
        tcpClient: { cls: "is-active" },
        tcpSocket: { cls: "is-active" },
        tcpRead: { text: "ABCD", sub: "stream chunks", o: 1, cls: "is-active" },
        udpRead: { text: "message", sub: "idle", o: 0 },
        tcpDeliver: { p: 1, from: { p: 0 }, dur: 280 },
        tcpBytes: { follow: "tcpDeliver", at: 0.55, from: { at: 0.12, o: 0 }, dur: 380, o: 1 },
      },
    },
    {
      title: { vi: "Đọc ABC rồi D", en: "Read ABC, then D" }, kind: "step",
      body: {
        vi: "Ví dụ ghép các chunk thành một buffer. Khi ứng dụng lấy 3 byte đầu, nó được <code>ABC</code>. Phần còn lại là <code>D</code>.",
        en: "The example joins the chunks into a buffer. When the application takes the first 3 bytes, it gets <code>ABC</code>. The remaining byte is <code>D</code>.",
      },
      lines: [14, 15, 16], watch: { read: "1, 2", data: "ABC, D" }, verdict: "run", fit: "all",
      scene: {
        tcpClient: { cls: "is-active" },
        tcpSocket: { cls: "is-active" },
        tcpRead: { text: "ABC + D", sub: "read(3)", o: 1, cls: "is-good" },
        udpRead: { text: "message", sub: "idle", o: 0 },
        tcpDeliver: { p: 1, dur: 280 },
      },
    },
    {
      title: { vi: "Datagram giữ ranh giới", en: "Datagrams keep boundaries" }, kind: "answer",
      body: {
        vi: "Với UDP, mỗi sự kiện <code>message</code> giao một Datagram. Hai lần gửi tạo hai sự kiện riêng, nên ứng dụng nhận <code>AB</code> rồi <code>CD</code>.",
        en: "With UDP, each <code>message</code> event delivers one datagram. The two sends produce separate events, so the application receives <code>AB</code> and then <code>CD</code>.",
      },
      lines: [23, 24, 25, 26, 27, 29], watch: { read: "1, 2", data: "AB, CD" }, verdict: "ac", fit: "all",
      scene: {
        tcpClient: { cls: "is-active" },
        tcpSocket: { cls: "is-good" },
        tcpRead: { text: "ABC + D", sub: "read(3)", o: 1, cls: "is-good" },
        udpClient: { cls: "is-active" },
        udpSocket: { cls: "is-active" },
        udpRead: { text: "AB + CD", sub: "2 message events", o: 1, cls: "is-good" },
        tcpDeliver: { p: 1, dur: 280 },
        udpDeliver: { p: 1, from: { p: 0 }, dur: 280 },
        udpABout: { follow: "udpDeliver", at: 0.55, from: { at: 0.12, o: 1 }, dur: 360, o: 0 },
        udpCDout: { follow: "udpDeliver", at: 0.55, from: { at: 0.12, o: 0 }, delay: 380, dur: 360, o: 1 },
      },
    },
    {
      title: { vi: "Đặt ranh giới ở đâu?", en: "Where are the boundaries?" }, kind: "recap",
      body: {
        vi: "Nếu giao thức chạy trên TCP cần tách nhiều message, ứng dụng phải định nghĩa Framing, chẳng hạn độ dài đứng trước payload. UDP giữ ranh giới Datagram, còn việc mất gói hoặc đảo thứ tự là điều ứng dụng cần tính tới khi chạy qua mạng.",
        en: "When a protocol on TCP needs separate messages, the application defines framing, for example a length before each payload. UDP preserves datagram boundaries, while applications still need to account for loss or reordering over a network.",
      },
      lines: [15, 16, 26, 29], watch: { sent: "AB, CD" }, verdict: "ac", fit: "all",
      scene: {
        tcpSocket: { cls: "is-active" },
        tcpRead: { text: "ABC + D", sub: "app framing", o: 1, cls: "is-good" },
        udpSocket: { cls: "is-active" },
        udpRead: { text: "AB + CD", sub: "2 datagrams", o: 1, cls: "is-good" },
        tcpDeliver: { p: 1, dur: 280 },
        udpDeliver: { p: 1, dur: 280 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("tcpClient", { shape: shapes.entity({ icon: "terminal", title: "CLIENT", label: "TCP socket", sub: "write AB, CD", w: 140 }), x: -4.5, y: 0, shadow: true });
  scene.add("tcpSocket", { shape: shapes.entity({ icon: "plug", title: "TCP SOCKET", label: "ABCD", sub: "ordered stream", w: 144 }), x: 0, y: 0, shadow: true });
  scene.add("tcpRead", { shape: shapes.entity({ icon: "cpu", title: "TCP APP", label: "read", sub: "idle", w: 144 }), x: 4.5, y: 0, o: 0, shadow: true });
  scene.add("udpClient", { shape: shapes.entity({ icon: "terminal", title: "CLIENT", label: "UDP socket", sub: "send AB, CD", w: 140 }), x: -4.5, y: 5.5, shadow: true });
  scene.add("udpSocket", { shape: shapes.queue({ w: 140, title: "UDP SOCKET", label: "AB | CD", sub: "datagrams", slots: 2 }), x: 0, y: 5.5, shadow: true });
  scene.add("udpRead", { shape: shapes.entity({ icon: "cpu", title: "UDP APP", label: "message", sub: "idle", w: 144 }), x: 4.5, y: 5.5, o: 0, shadow: true });
  scene.add("tcpAB", { shape: shapes.packet({ text: "AB" }), x: -4.5, y: 0, o: 0 });
  scene.add("tcpCD", { shape: shapes.packet({ text: "CD" }), x: -4.5, y: 0, o: 0 });
  scene.add("tcpBytes", { shape: shapes.packet({ text: "ABCD" }), x: 0, y: 0, o: 0 });
  scene.add("udpAB", { shape: shapes.packet({ text: "AB" }), x: -4.5, y: 5.5, o: 0 });
  scene.add("udpCD", { shape: shapes.packet({ text: "CD" }), x: -4.5, y: 5.5, o: 0 });
  scene.add("udpABout", { shape: shapes.packet({ text: "AB" }), x: 0, y: 5.5, o: 0 });
  scene.add("udpCDout", { shape: shapes.packet({ text: "CD" }), x: 0, y: 5.5, o: 0 });
  scene.link("tcpSend", { from: "tcpClient", to: "tcpSocket", anchor: "center", arrow: true, bend: 0.12, p: 1 });
  scene.link("tcpDeliver", { from: "tcpSocket", to: "tcpRead", anchor: "center", arrow: true, bend: 0 });
  scene.link("udpSend", { from: "udpClient", to: "udpSocket", anchor: "center", arrow: true, bend: 0.12, p: 1 });
  scene.link("udpDeliver", { from: "udpSocket", to: "udpRead", anchor: "center", arrow: true, bend: 0 });
}
