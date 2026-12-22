import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "testing", slug: "integration-tests",
  title: { vi: "Integration Test qua HTTP", en: "Integration tests over HTTP" },
  added: "2026-11-29",
  summary: { vi: "Integration Test chạy HTTP server ở cổng tạm, để Request đi qua Route và lớp lưu dữ liệu mẫu.", en: "The integration test starts a real HTTP server on an ephemeral port so requests cross routing and the fixture storage boundary." },
  level: "basic", minutes: 8, time: "Node.js", memory: "Node Test / HTTP",
  goal: { vi: "Đối chiếu <code>422 qty=0</code>.", en: "Verify <code>422 qty=0</code>." },
  codeLang: "TypeScript",
  code: [
    "import {createServer} from \"node:http\";",
    "import {once} from \"node:events\";",
    "import test from \"node:test\";",
    "import assert from \"node:assert/strict\";",
    "",
    "test(\"order round trip and invalid input\", async t =&gt; {",
    "  const db = new Map&lt;string, {id: number; qty: number}&gt;();",
    "  const server = createServer(async (req, res) =&gt; {",
    "    if (req.method === \"POST\") {",
    "      const chunks: Buffer[] = [];",
    "      for await (const chunk of req) chunks.push(chunk);",
    "      const {qty} = JSON.parse(Buffer.concat(chunks).toString(\"utf8\"));",
    "      if (typeof qty !== \"number\" || !Number.isInteger(qty) || qty &lt; 1) { res.writeHead(422).end(); return; }",
    "      db.set(\"/orders/42\", {id:42, qty});",
    "      res.writeHead(201, {Location:\"/orders/42\"}).end();",
    "    } else {",
    "      const order = db.get(req.url ?? \"\");",
    "      res.writeHead(order ? 200 : 404).end(JSON.stringify(order));",
    "    }",
    "  }).listen(0, \"127.0.0.1\");",
    "  t.after(() =&gt; server.close());",
    "  await once(server, \"listening\");",
    "    const address = server.address();",
    "  assert(address &amp;&amp; typeof address !== \"string\");",
    "  const base = \"http://127.0.0.1:\" + address.port;",
    "  const post = (qty: number) =&gt; fetch(base + \"/orders\", {method:\"POST\", body: JSON.stringify({qty})});",
    "  const created = await post(2);",
    "  assert.equal(created.status, 201);",
    "  const found = await fetch(base + created.headers.get(\"location\"));",
    "  assert.deepEqual(await found.json(), {id:42, qty:2});",
    "  assert.equal((await post(0)).status, 422);",
    "  assert.equal(db.size, 1);",
    "});",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Node.js", name: "Test runner", lv: "★☆☆", url: "https://nodejs.org/api/test.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang chạy", en: "running" } },
    { cls: "wa", label: { vi: "từ chối", en: "rejected" } },
    { cls: "ac", label: { vi: "assert đạt", en: "assert passes" } },
  ],
  entrance: ["test", "server", "db"],
  steps: [
    {
      title: { vi: "Mở entry point thật", en: "Open a real entry point" }, kind: "problem",
      body: { vi: "Integration Test chạy HTTP server ở cổng tạm, để Request đi qua Route và lớp lưu dữ liệu mẫu.", en: "The integration test starts a real HTTP server on an ephemeral port so requests cross routing and the fixture storage boundary." },
      lines: [6, 7, 20, 22], watch: { state: "Test server" }, verdict: "run", fit: "all",
      scene: {
        test: { o: 0.58 },
        server: { cls: "is-active", fx: { type: "hop", amp: 0.2, delay: 280 } },
        db: { text: "empty", sub: "size: 0", o: 0.58 },
        check: { text: "assert", o: 0 },
        note: { text: "listen(0) → port", cls: "is-active", o: 1, from: { o: 0 }, delay: 640 },
      },
    },
    {
      title: { vi: "Kiểm tra phản hồi tạo", en: "Check the creation response" }, kind: "concept",
      body: { vi: "POST có số lượng hợp lệ nhận 201. Test giữ header Location để đọc lại tài nguyên.", en: "A POST with a valid quantity returns 201. The test keeps Location to read the resource back." },
      lines: [27, 28, 29], watch: { state: "POST qty 2" }, verdict: "run", fit: "all",
      scene: {
        test: { cls: "is-active" },
        server: { cls: "is-active" },
        db: { cls: "is-active", text: "qty: 2", sub: "size: 1", delay: 480 },
        req: { p: 1, from: { p: 0 }, dur: 300 },
        post: { follow: "req", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, text: "POST 2", cls: "is-active" },
        write: { p: 1, from: { p: 0 }, delay: 260, dur: 300 },
        arg: { follow: "write", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 320, text: "qty:2", cls: "is-active" },
        res: { p: 1, from: { p: 0 }, delay: 520, dur: 320, cls: "v-eq" },
        reply: { follow: "res", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 540, dur: 320, text: "201", cls: "is-good" },
        check: { text: "Location: /orders/42", cls: "is-good", o: 1, from: { o: 0 }, delay: 900 },
        note: { text: "listen(0) → port", o: 0 },
      },
    },
    {
      title: { vi: "Đọc đúng dữ liệu đã lưu", en: "Read the persisted result" }, kind: "step",
      body: { vi: "GET trả lại ID 42 và số lượng 2. Assertion đối chiếu JSON, nên chỉ trả status đúng chưa đủ để pass.", en: "GET returns ID 42 and quantity 2. The assertion checks JSON, so a correct status alone cannot pass." },
      lines: [30, 31], watch: { state: "GET 42" }, verdict: "run", fit: "all",
      scene: {
        test: { cls: "is-active" },
        server: { cls: "is-active" },
        db: { cls: "is-active", text: "qty: 2", sub: "size: 1" },
        req: { p: 1, from: { p: 0 }, dur: 300 },
        post: { follow: "req", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, text: "GET", cls: "is-active" },
        write: { p: 1, from: { p: 0 }, delay: 220, dur: 260 },
        arg: { follow: "write", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, delay: 220, dur: 260, text: "get", cls: "is-active" },
        read: { p: 1, from: { p: 0 }, delay: 440, dur: 280, cls: "v-eq" },
        row: { follow: "read", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, delay: 440, dur: 280, text: "qty:2", cls: "is-good" },
        res: { p: 1, from: { p: 0 }, delay: 680, dur: 300, cls: "v-eq" },
        reply: { follow: "res", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 700, dur: 300, text: "qty:2", cls: "is-good" },
        check: { text: "deepEqual JSON ✓", cls: "is-good", o: 1, from: { o: 0 }, delay: 960 },
        note: { text: "listen(0) → port", o: 0 },
      },
    },
    {
      title: { vi: "Xác nhận không ghi thêm", en: "Check that no write follows" }, kind: "answer",
      body: { vi: "Request sai nhận 422. Repository vẫn có đúng một đơn sau cả hai lượt POST.", en: "The invalid request receives 422. The repository still has exactly one order after both POSTs." },
      lines: [13, 32, 33], watch: { state: "422 qty=0" }, verdict: "ac", fit: "all",
      scene: {
        test: { cls: "is-active" },
        server: { cls: "is-warn", fx: { type: "shake", delay: 300 } },
        db: { text: "qty: 2", sub: "size: 1", o: 0.72 },
        req: { p: 1, from: { p: 0 }, dur: 300 },
        post: { follow: "req", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, text: "POST 0", cls: "is-warn" },
        res: { p: 1, from: { p: 0 }, delay: 400, dur: 320, cls: "v-gt" },
        reply: { follow: "res", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 420, dur: 320, text: "422", cls: "is-bad" },
        check: { text: "assert 422 ✓", cls: "is-good", o: 1, from: { o: 0 }, delay: 900 },
        note: { text: "qty < 1 → no write", cls: "is-warn", o: 1, from: { o: 0 }, delay: 640 },
      },
    },
    {
      title: { vi: "Chạy test từ đầu", en: "Run the whole test" }, kind: "recap",
      body: { vi: "Chạy <code>node --test integration.mjs</code>. Thử bỏ validation và quan sát assertion nào báo Regression.", en: "Run <code>node --test integration.mjs</code>. Try removing validation and see which assertion detects the regression." },
      lines: [6, 21, 33], watch: { state: "HTTP boundary" }, verdict: "ac", fit: "all",
      scene: {
        test: { cls: "is-good" },
        server: { cls: "is-good" },
        db: { cls: "is-good", text: "qty: 2", sub: "size: 1" },
        req: { p: 1, from: { p: 0 }, dur: 340 },
        write: { p: 1, from: { p: 0 }, delay: 200, dur: 340 },
        read: { p: 1, from: { p: 0 }, delay: 360, dur: 340, cls: "v-eq" },
        res: { p: 1, from: { p: 0 }, delay: 520, dur: 340, cls: "v-eq" },
        check: { text: "all asserts ✓", cls: "is-good", o: 1, delay: 640 },
        note: { text: "no check: 201 ≠ 422", cls: "is-warn", o: 1, from: { o: 0 }, delay: 900 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("test", { shape: shapes.entity({ icon: "terminal", title: "TEST", label: "node:test", w: 150 }), x: -4.6, y: 0, shadow: true });
  scene.add("server", { shape: shapes.server({ title: "HTTP SERVER", label: "127.0.0.1:0", w: 168 }), x: 0, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "Map db", label: "empty", sub: "size: 0" }), x: 4.6, y: 0, shadow: true });
  scene.add("check", { shape: shapes.pill({ text: "assert" }), x: -4.6, y: 2.2, o: 0 });
  scene.add("note", { shape: shapes.pill({ text: "listen(0) → port" }), x: 0, y: 2.2, o: 0 });
  scene.add("post", { shape: shapes.packet({ text: "POST 2" }), x: -4.6, y: 0, o: 0, at: 0.5 });
  scene.add("arg", { shape: shapes.packet({ text: "qty:2" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("row", { shape: shapes.packet({ text: "qty:2" }), x: 4.6, y: 0, o: 0, at: 0.5 });
  scene.add("reply", { shape: shapes.packet({ text: "201" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("req", { from: "test", to: "server", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("res", { from: "server", to: "test", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("write", { from: "server", to: "db", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("read", { from: "db", to: "server", anchor: "center", arrow: true, bend: 0.14 });
}
