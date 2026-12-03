import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "access-control", slug: "session-cookie",
  title: { vi: "Session Cookie", en: "Session cookies" },
  added: "2026-11-29",
  summary: { vi: "Sau khi xác thực, server tạo ID ngẫu nhiên và lưu user Alice cùng hạn dùng. Đoạn code bắt đầu sau bước đăng nhập.", en: "After authentication, the server creates a random ID and stores Alice with an expiry. The fixture begins after login." },
  level: "medium", minutes: 8, time: "HTTP", memory: "HTTP Headers",
  goal: { vi: "Đối chiếu <code>Session Alice</code>.", en: "Verify <code>Session Alice</code>." },
  codeLang: "TypeScript",
  code: [
    "import {randomBytes} from \"node:crypto\";",
    "const sessions = new Map&lt;string, {user: string; expires: number}&gt;();",
    "const token = randomBytes(32).toString(\"hex\");",
    "sessions.set(token,{user:\"alice\",expires:60});",
    "const login = new Response(null,{status:204,headers:{",
    "  \"Set-Cookie\":\"sid=\"+token+\"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=60\"",
    "}});",
    "const request = new Request(\"https://orders.test/\",{headers:{Cookie:\"sid=\"+token}});",
    "const sid = request.headers.get(\"cookie\")?.slice(4); // single-cookie fixture",
    "const session = sid ? sessions.get(sid) : undefined;",
    "console.log(login.headers.get(\"set-cookie\")?.includes(\"HttpOnly\"), session?.user);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "MDN", name: "Using HTTP cookies", lv: "★☆☆", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tạo session phía server", en: "Create a server-side session" }, kind: "problem",
      body: { vi: "Sau khi xác thực, server tạo ID ngẫu nhiên và lưu user Alice cùng hạn dùng. Đoạn code bắt đầu sau bước đăng nhập.", en: "After authentication, the server creates a random ID and stores Alice with an expiry. The fixture begins after login." },
      lines: [1, 2, 3, 4], watch: { state: "Login" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Gửi ID và thuộc tính", en: "Return the ID and attributes" }, kind: "concept",
      body: { vi: "Set-Cookie chứa ID, Path, Secure, HttpOnly và SameSite. Secure giới hạn gửi qua kết nối bảo mật, HttpOnly chặn JavaScript đọc cookie.", en: "Set-Cookie carries the ID, Path, Secure, HttpOnly, and SameSite. Secure restricts transmission to secure contexts, and HttpOnly blocks JavaScript access." },
      lines: [5, 6], watch: { state: "Set-Cookie" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Trình duyệt giữ Cookie", en: "The browser retains the cookie" }, kind: "step",
      body: { vi: "SameSite=Lax giới hạn một số gửi cross-site. Browser quyết định khi nào gửi <code>Cookie: sid=...</code> theo scope và policy.", en: "SameSite=Lax limits some cross-site sends. The browser decides when to include <code>Cookie: sid=...</code> using scope and policy." },
      lines: [6, 8], watch: { state: "Browser" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tra phiên trong request sau", en: "Resolve the next request" }, kind: "answer",
      body: { vi: "Server dùng ID để tra user. Demo truyền Cookie trực tiếp và in kết quả cho Alice. Handler thật còn cần kiểm tra expiry mỗi lần.", en: "The server uses the ID to resolve the user. The fixture supplies the Cookie directly and prints Alice. A real handler must also check expiry on every request." },
      lines: [8, 9, 10], watch: { state: "Session Alice" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra bằng Network tab", en: "Inspect browser behavior" }, kind: "recap",
      body: { vi: "Chạy demo với Node.js, rồi đọc Set-Cookie và Cookie trong một app HTTPS thử nghiệm để quan sát thuộc tính và request sau.", en: "Run the fixture in Node.js, then inspect Set-Cookie and Cookie in a test HTTPS app to observe attributes and the subsequent request." },
      lines: [6, 11], watch: { state: "HTTPS" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Login", w: 66, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Set-Cookie", w: 116, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Browser", w: 86, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Session Alice", w: 146, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "HTTPS", w: 66, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
