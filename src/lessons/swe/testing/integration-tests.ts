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
  steps: [
    {
      title: { vi: "Mở entry point thật", en: "Open a real entry point" }, kind: "problem",
      body: { vi: "Integration Test chạy HTTP server ở cổng tạm, để Request đi qua Route và lớp lưu dữ liệu mẫu.", en: "The integration test starts a real HTTP server on an ephemeral port so requests cross routing and the fixture storage boundary." },
      lines: [6, 7, 20, 22], watch: { state: "Test server" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Kiểm tra phản hồi tạo", en: "Check the creation response" }, kind: "concept",
      body: { vi: "POST có số lượng hợp lệ nhận 201. Test giữ header Location để đọc lại tài nguyên.", en: "A POST with a valid quantity returns 201. The test keeps Location to read the resource back." },
      lines: [27, 28, 29], watch: { state: "POST qty 2" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc đúng dữ liệu đã lưu", en: "Read the persisted result" }, kind: "step",
      body: { vi: "GET trả lại ID 42 và số lượng 2. Assertion đối chiếu JSON, nên chỉ trả status đúng chưa đủ để pass.", en: "GET returns ID 42 and quantity 2. The assertion checks JSON, so a correct status alone cannot pass." },
      lines: [30, 31], watch: { state: "GET 42" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xác nhận không ghi thêm", en: "Check that no write follows" }, kind: "answer",
      body: { vi: "Request sai nhận 422. Repository vẫn có đúng một đơn sau cả hai lượt POST.", en: "The invalid request receives 422. The repository still has exactly one order after both POSTs." },
      lines: [13, 32, 33], watch: { state: "422 qty=0" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chạy test từ đầu", en: "Run the whole test" }, kind: "recap",
      body: { vi: "Chạy <code>node --test integration.mjs</code>. Thử bỏ validation và quan sát assertion nào báo Regression.", en: "Run <code>node --test integration.mjs</code>. Try removing validation and see which assertion detects the regression." },
      lines: [6, 21, 33], watch: { state: "HTTP boundary" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Test server", w: 126, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "POST qty 2", w: 116, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "GET 42", w: 76, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "422 qty=0", w: 106, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "HTTP boundary", w: 146, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
