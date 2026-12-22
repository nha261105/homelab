import type { Lesson } from "../../../lib/types";

// every step restates the texts it can change
const view = (client: string, app: string, row: string, exp: string, jar: string, flags: string, rule: string) => ({
  browser: { text: client }, app: { text: app }, db: { text: row, sub: exp }, jar: { text: jar, sub: flags }, rule: { text: rule, o: 1 },
});
const draw = (delay = 0, cls = "") => ({ p: 1, from: { p: 0 }, delay, dur: 300, cls });
const send = (follow: string, delay = 0, cls = "is-active") => ({ follow, at: 0.55, from: { at: 0.14, o: 0 }, delay, dur: 320, o: 1, cls });
const pass = (follow: string, delay = 0) => ({ follow, at: 0.95, from: { at: 0.14, o: 1 }, delay, o: 0, dur: 300, cls: "is-active" });
const ROW = "7f3a → alice";
const SID = "sid=7f3a";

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
  legend: [
    { cls: "acc", label: { vi: "đang xử lý", en: "active" } },
    { cls: "ac", label: { vi: "đã lưu / tra ra", en: "stored / resolved" } },
  ],
  entrance: ["browser", "app", "db", "jar"],
  steps: [
    {
      title: { vi: "Tạo session phía server", en: "Create a server-side session" }, kind: "problem",
      body: { vi: "Sau khi xác thực, server tạo ID ngẫu nhiên và lưu user Alice cùng hạn dùng. Đoạn code bắt đầu sau bước đăng nhập.", en: "After authentication, the server creates a random ID and stores Alice with an expiry. The fixture begins after login." },
      lines: [1, 2, 3, 4], watch: { state: "Login" }, verdict: "run", fit: "all",
      scene: {
        ...view("logged in", "new sid", ROW, "expires: 60", "(empty)", "no cookie", "sid = randomBytes(32)"),
        app: { cls: "is-active", text: "new sid" },
        db: { cls: "is-good", text: ROW, sub: "expires: 60", delay: 500 },
        a2db: draw(200, "v-eq"),
        pSave: send("a2db", 280),
      },
    },
    {
      title: { vi: "Gửi ID và thuộc tính", en: "Return the ID and attributes" }, kind: "concept",
      body: { vi: "Set-Cookie chứa ID, Path, Secure, HttpOnly và SameSite. Secure giới hạn gửi qua kết nối bảo mật, HttpOnly chặn JavaScript đọc cookie.", en: "Set-Cookie carries the ID, Path, Secure, HttpOnly, and SameSite. Secure restricts transmission to secure contexts, and HttpOnly blocks JavaScript access." },
      lines: [5, 6], watch: { state: "Set-Cookie" }, verdict: "run", fit: "all",
      scene: {
        ...view("waiting", "204", ROW, "expires: 60", "(empty)", "no cookie", "Path=/ · Secure · HttpOnly · SameSite=Lax"),
        app: { cls: "is-active", text: "204" },
        a2b: draw(),
        pSet: send("a2b", 200),
        rule: { text: "Path=/ · Secure · HttpOnly · SameSite=Lax", o: 1, from: { o: 0 }, delay: 520 },
      },
    },
    {
      title: { vi: "Trình duyệt giữ Cookie", en: "The browser retains the cookie" }, kind: "step",
      body: { vi: "SameSite=Lax giới hạn một số gửi cross-site. Browser quyết định khi nào gửi <code>Cookie: sid=...</code> theo scope và policy.", en: "SameSite=Lax limits some cross-site sends. The browser decides when to include <code>Cookie: sid=...</code> using scope and policy." },
      lines: [6, 8], watch: { state: "Browser" }, verdict: "run", fit: "all",
      scene: {
        ...view("keeps sid", "204", ROW, "expires: 60", SID, "HttpOnly", "send later: scope + SameSite=Lax"),
        browser: { cls: "is-active", text: "keeps sid" },
        keep: draw(0, "v-eq"),
        pKeep: send("keep", 200),
        jar: { cls: "is-good", text: SID, sub: "HttpOnly", delay: 500, fx: { type: "squash", amp: 0.18 } },
      },
    },
    {
      title: { vi: "Tra phiên trong request sau", en: "Resolve the next request" }, kind: "answer",
      body: { vi: "Server dùng ID để tra user. Demo truyền Cookie trực tiếp và in kết quả cho Alice. Handler thật còn cần kiểm tra expiry mỗi lần.", en: "The server uses the ID to resolve the user. The fixture supplies the Cookie directly and prints Alice. A real handler must also check expiry on every request." },
      lines: [8, 9, 10], watch: { state: "Session Alice" }, verdict: "ac", fit: "all",
      scene: {
        ...view("next request", "user: alice", ROW, "expires: 60", SID, "HttpOnly", "real handler: also check expires"),
        browser: { cls: "is-active", text: "next request" },
        app: { cls: "is-good", text: "user: alice", delay: 900, fx: { type: "hop", amp: 0.24 } },
        db: { cls: "is-good", text: ROW, sub: "expires: 60", delay: 600 },
        jar: { cls: "is-active", text: SID, sub: "HttpOnly" },
        b2a: draw(),
        pCookie: pass("b2a"),
        a2db: draw(300),
        pGet: pass("a2db", 320),
        db2a: draw(600, "v-eq"),
        pUser: send("db2a", 640, "is-good"),
      },
    },
    {
      title: { vi: "Kiểm tra bằng Network tab", en: "Inspect browser behavior" }, kind: "recap",
      body: { vi: "Chạy demo với Node.js, rồi đọc Set-Cookie và Cookie trong một app HTTPS thử nghiệm để quan sát thuộc tính và request sau.", en: "Run the fixture in Node.js, then inspect Set-Cookie and Cookie in a test HTTPS app to observe attributes and the subsequent request." },
      lines: [6, 11], watch: { state: "HTTPS" }, verdict: "ac", fit: "all",
      scene: {
        ...view("DevTools", "user: alice", ROW, "expires: 60", SID, "HttpOnly", "HTTPS · Network tab"),
        browser: { cls: "is-active", text: "DevTools" },
        jar: { cls: "is-good", text: SID, sub: "HttpOnly" },
        a2b: draw(0, "v-eq"),
        pSet: { ...send("a2b", 200), at: 0.3 },
        b2a: draw(450),
        pCookie: { ...send("b2a", 640), at: 0.3 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("browser", { shape: shapes.browser({ label: "logged in" }), x: -3.4, y: 0, shadow: true });
  scene.add("app", { shape: shapes.server({ title: "SERVER", label: "new sid", w: 180 }), x: 3.4, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "SESSIONS", label: "7f3a → alice", sub: "expires: 60" }), x: 3.4, y: 7, shadow: true });
  scene.add("jar", { shape: shapes.doc({ title: "COOKIE JAR", label: "(empty)", sub: "no cookie" }), x: -3.4, y: 7, shadow: true });
  scene.add("rule", { shape: shapes.pill({ text: "sid = randomBytes(32)" }), x: 0, y: 1.8 });
  scene.link("b2a", { from: "browser", to: "app", anchor: "center", arrow: true, bend: 0.35 });
  scene.link("a2b", { from: "app", to: "browser", anchor: "center", arrow: true, bend: 0.35 });
  scene.link("a2db", { from: "app", to: "db", anchor: "center", arrow: true, bend: 0.35 });
  scene.link("db2a", { from: "db", to: "app", anchor: "center", arrow: true, bend: 0.35 });
  scene.link("keep", { from: "browser", to: "jar", anchor: "center", arrow: true, bend: 0 });
  const packets = [["pSave", "SET", "db"], ["pSet", "Set-Cookie", "key"], ["pKeep", "sid", "key"], ["pCookie", "Cookie", "key"], ["pGet", "GET", "search"], ["pUser", "alice", "user"]];
  packets.forEach(([id, text, icon]) => scene.add(id, { shape: shapes.packet({ text, icon }), o: 0, at: 0.5 }));
}
