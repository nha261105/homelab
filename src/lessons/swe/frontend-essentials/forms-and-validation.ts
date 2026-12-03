import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "frontend-essentials", slug: "forms-and-validation",
  title: { vi: "Form, Validation và Accessibility", en: "Forms, validation, and accessibility" },
  added: "2026-11-29",
  summary: { vi: "Label gắn với ô Quantity qua for và id. Người dùng có thể đi đến field và gửi bằng bàn phím.", en: "The label is attached to Quantity through for and id. Users can reach the field and submit using the keyboard." },
  level: "basic", minutes: 8, time: "Browser", memory: "Form",
  goal: { vi: "Đối chiếu <code>422 Stock</code>.", en: "Verify <code>422 Stock</code>." },
  codeLang: "TypeScript",
  code: [
    "document.body.insertAdjacentHTML(\"beforeend\", `&lt;form id=\"order\"&gt;",
    "  &lt;label for=\"qty\"&gt;Quantity&lt;/label&gt;",
    "  &lt;input id=\"qty\" name=\"qty\" type=\"number\" min=\"1\" step=\"1\" required&gt;",
    "  &lt;button&gt;Create order&lt;/button&gt;",
    "  &lt;p id=\"feedback\" role=\"status\"&gt;&lt;/p&gt;",
    "&lt;/form&gt;`);",
    "",
    "const form = document.querySelector&lt;HTMLFormElement&gt;(\"#order\");",
    "const feedback = document.querySelector&lt;HTMLElement&gt;(\"#feedback\");",
    "const button = form?.querySelector(\"button\");",
    "if (!form || !feedback || !button) throw new Error(\"Missing form elements\");",
    "form.addEventListener(\"submit\", async event =&gt; {",
    "  event.preventDefault();",
    "  if (button.disabled) return;",
    "  button.disabled = true;",
    "  try {",
    "    const qty = Number(new FormData(form).get(\"qty\"));",
    "    await new Promise(resolve =&gt; setTimeout(resolve, 300));",
    "    const status = qty &gt; 2 ? 422 : 201;",
    "    feedback.textContent = status === 422 ? \"Quantity: only 2 left\" : \"Order created\";",
    "  } finally {",
    "    button.disabled = false;",
    "  }",
    "});",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "MDN", name: "Client-side form validation", lv: "★☆☆", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Đặt Label cho field", en: "Label the field" }, kind: "problem",
      body: { vi: "Label gắn với ô Quantity qua <code>for</code> và <code>id</code>. Người dùng có thể đi đến field và gửi bằng bàn phím.", en: "The label is attached to Quantity through <code>for</code> and <code>id</code>. Users can reach the field and submit using the keyboard." },
      lines: [2, 3], watch: { state: "Form" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Kiểm tra ngay tại Browser", en: "Validate in the browser" }, kind: "concept",
      body: { vi: "Với <code>min=\"1\"</code>, Browser chặn 0 trước khi sự kiện submit chạy. Validation phía server vẫn cần để bảo vệ dữ liệu.", en: "With <code>min=\"1\"</code>, the browser rejects 0 before the submit event. Server-side validation still protects stored data." },
      lines: [3, 11], watch: { state: "qty = 0" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tạm khóa nút gửi", en: "Disable duplicate submits" }, kind: "step",
      body: { vi: "Trong lúc chờ Response, tạm khóa nút. Khối <code>finally</code> bật lại dù lời gọi thành công hay có lỗi.", en: "Disable the button while waiting for a response. The <code>finally</code> block re-enables it after either success or failure." },
      lines: [14, 15, 21, 22], watch: { state: "Submitting" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Hiện lỗi theo field", en: "Show a field-specific error" }, kind: "answer",
      body: { vi: "Fixture giả lập tồn kho 2. Nhập 3 vượt qua validation HTML, rồi nhận thông báo liên quan đến Quantity ở vùng status.", en: "The fixture simulates stock of 2. Enter 3 to pass HTML validation and receive a Quantity error in the status region." },
      lines: [17, 18, 19, 20], watch: { state: "422 Stock" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Gửi bằng bàn phím", en: "Submit with the keyboard" }, kind: "recap",
      body: { vi: "Biên dịch <code>demo.ts</code> thành <code>demo.js</code> rồi nạp file JS bằng thẻ <code>&lt;script type=\"module\" src=\"./demo.js\"&gt;&lt;/script&gt;</code> trong trang HTML. Thử 0, 3 rồi 2 bằng bàn phím và kiểm tra nút gửi cùng vùng status.", en: "Compile <code>demo.ts</code> to <code>demo.js</code> and load it in an HTML page using <code>&lt;script type=\"module\" src=\"./demo.js\"&gt;&lt;/script&gt;</code>. Try 0, 3, then 2 using the keyboard and check the submit button and status region." },
      lines: [19, 20, 22], watch: { state: "qty = 2" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Form", w: 64, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "qty = 0", w: 86, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Submitting", w: 116, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "422 Stock", w: 106, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "qty = 2", w: 86, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
