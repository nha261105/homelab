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
  entrance: ["form", "check", "submit", "stock", "status"],
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "wa", label: { vi: "nút bị khóa", en: "button disabled" } },
    { cls: "tle", label: { vi: "bị từ chối", en: "rejected" } },
    { cls: "ac", label: { vi: "được chấp nhận", en: "accepted" } },
  ],
  steps: [
    {
      title: { vi: "Đặt Label cho field", en: "Label the field" }, kind: "problem",
      body: { vi: "Label gắn với ô Quantity qua <code>for</code> và <code>id</code>. Người dùng có thể đi đến field và gửi bằng bàn phím.", en: "The label is attached to Quantity through <code>for</code> and <code>id</code>. Users can reach the field and submit using the keyboard." },
      lines: [2, 3], watch: { state: "Form" }, verdict: "run", fit: "all",
      scene: {
        form: { cls: "is-active", text: "Quantity: _", sub: "label for=qty → #qty" },
        check: { sub: "required · step=1" },
        submit: { text: "button: on" },
        stock: { text: "stock: 2" },
        status: { text: "—" },
        out: { o: 0, text: "qty=0" },
        back: { o: 0, text: "422" },
      },
    },
    {
      title: { vi: "Kiểm tra ngay tại Browser", en: "Validate in the browser" }, kind: "concept",
      body: { vi: "Với <code>min=\"1\"</code>, Browser chặn 0 trước khi sự kiện submit chạy. Validation phía server vẫn cần để bảo vệ dữ liệu.", en: "With <code>min=\"1\"</code>, the browser rejects 0 before the submit event. Server-side validation still protects stored data." },
      lines: [3, 11], watch: { state: "qty = 0" }, verdict: "run", fit: "all",
      scene: {
        form: { text: "Quantity: 0", sub: "keyboard: Enter" },
        check: { cls: "is-bad", sub: "0 < 1: blocked", delay: 520, fx: "shake" },
        submit: { cls: "is-out", text: "button: on" },
        stock: { cls: "is-out", text: "stock: 2" },
        status: { text: "—" },
        f2c: { p: 1, from: { p: 0 }, dur: 340, cls: "v-gt" },
        out: { follow: "f2c", text: "qty=0", cls: "is-bad", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 200, dur: 420 },
        back: { o: 0, text: "422" },
      },
    },
    {
      title: { vi: "Tạm khóa nút gửi", en: "Disable duplicate submits" }, kind: "step",
      body: { vi: "Trong lúc chờ Response, tạm khóa nút. Khối <code>finally</code> bật lại dù lời gọi thành công hay có lỗi.", en: "Disable the button while waiting for a response. The <code>finally</code> block re-enables it after either success or failure." },
      lines: [14, 15, 21, 22], watch: { state: "Submitting" }, verdict: "run", fit: "all",
      scene: {
        form: { text: "Quantity: 3", sub: "keyboard: Enter" },
        check: { cls: "is-good", sub: "3 ≥ 1: pass" },
        submit: { cls: "is-warn", text: "button: off", delay: 420, fx: "squash" },
        stock: { cls: "is-active", text: "stock: 2" },
        status: { text: "—" },
        f2c: { p: 1, from: { p: 0 }, dur: 340 },
        c2s: { p: 1, from: { p: 0 }, delay: 220, dur: 340 },
        s2x: { p: 1, from: { p: 0 }, delay: 520, dur: 340 },
        out: { follow: "s2x", text: "qty=3", cls: "is-active", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 640, dur: 420 },
        back: { o: 0, text: "422" },
      },
    },
    {
      title: { vi: "Hiện lỗi theo field", en: "Show a field-specific error" }, kind: "answer",
      body: { vi: "Fixture giả lập tồn kho 2. Nhập 3 vượt qua validation HTML, rồi nhận thông báo liên quan đến Quantity ở vùng status.", en: "The fixture simulates stock of 2. Enter 3 to pass HTML validation and receive a Quantity error in the status region." },
      lines: [17, 18, 19, 20], watch: { state: "422 Stock" }, verdict: "ac", fit: "all",
      scene: {
        form: { text: "Quantity: 3", sub: "keyboard: Enter" },
        check: { cls: "is-good", sub: "3 ≥ 1: pass" },
        submit: { text: "button: on", delay: 700 },
        stock: { cls: "is-bad", text: "3 > 2", fx: "shake" },
        status: { cls: "is-bad", text: "only 2 left", delay: 760 },
        x2s: { p: 1, from: { p: 0 }, dur: 340, cls: "v-gt" },
        s2m: { p: 1, from: { p: 0 }, delay: 500, dur: 340, cls: "v-gt" },
        out: { o: 0, text: "qty=3" },
        back: { follow: "x2s", text: "422", cls: "is-bad", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 120, dur: 420 },
      },
    },
    {
      title: { vi: "Gửi bằng bàn phím", en: "Submit with the keyboard" }, kind: "recap",
      body: { vi: "Biên dịch <code>demo.ts</code> thành <code>demo.js</code> rồi nạp file JS bằng thẻ <code>&lt;script type=\"module\" src=\"./demo.js\"&gt;&lt;/script&gt;</code> trong trang HTML. Thử 0, 3 rồi 2 bằng bàn phím và kiểm tra nút gửi cùng vùng status.", en: "Compile <code>demo.ts</code> to <code>demo.js</code> and load it in an HTML page using <code>&lt;script type=\"module\" src=\"./demo.js\"&gt;&lt;/script&gt;</code>. Try 0, 3, then 2 using the keyboard and check the submit button and status region." },
      lines: [19, 20, 22], watch: { state: "qty = 2" }, verdict: "ac", fit: "all",
      scene: {
        form: { cls: "is-active", text: "Quantity: 2", sub: "keyboard: Enter" },
        check: { cls: "is-good", sub: "2 ≥ 1: pass" },
        submit: { text: "button: on" },
        stock: { cls: "is-good", text: "2 ≤ 2", delay: 420 },
        status: { cls: "is-good", text: "Order created", delay: 900, fx: "hop" },
        f2c: { p: 1, from: { p: 0 }, dur: 340 },
        c2s: { p: 1, from: { p: 0 }, delay: 120, dur: 340 },
        s2x: { p: 1, from: { p: 0 }, delay: 240, dur: 340 },
        x2s: { p: 1, from: { p: 0 }, delay: 520, dur: 340, cls: "v-eq" },
        s2m: { p: 1, from: { p: 0 }, delay: 720, dur: 340, cls: "v-eq" },
        out: { follow: "s2x", text: "qty=2", from: { at: 0.14, o: 1 }, at: 0.95, o: 0, delay: 240, dur: 300 },
        back: { follow: "x2s", text: "201", cls: "is-good", from: { at: 0.15, o: 0 }, at: 0.55, o: 1, delay: 620, dur: 420 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("form", { shape: shapes.browser({ title: "FORM", label: "Quantity: _", sub: "label for=qty → #qty", w: 160 }), x: -4.6, y: 0, shadow: true });
  scene.add("check", { shape: shapes.shield({ title: "HTML CHECK", label: "min=1", sub: "required · step=1", w: 160 }), x: 0, y: 0, shadow: true });
  scene.add("submit", { shape: shapes.entity({ icon: "code", title: "SUBMIT", label: "button: on", w: 166 }), x: 4.6, y: 0, shadow: true });
  scene.add("stock", { shape: shapes.entity({ icon: "clock", title: "300ms FIXTURE", label: "stock: 2", w: 166 }), x: 4.6, y: 6.5, shadow: true });
  scene.add("status", { shape: shapes.doc({ title: "role=status", label: "—", w: 170 }), x: 0, y: 6.5, shadow: true });
  scene.link("f2c", { from: "form", to: "check", anchor: "center", arrow: true, bend: 0 });
  scene.link("c2s", { from: "check", to: "submit", anchor: "center", arrow: true, bend: 0 });
  scene.link("s2x", { from: "submit", to: "stock", anchor: "center", arrow: true, bend: 0.6 });
  scene.link("x2s", { from: "stock", to: "submit", anchor: "center", arrow: true, bend: 0.6 });
  scene.link("s2m", { from: "submit", to: "status", anchor: "center", arrow: true, bend: 0 });
  scene.add("out", { shape: shapes.packet({ text: "qty=0" }), x: -4.6, y: 0, o: 0 });
  scene.add("back", { shape: shapes.packet({ text: "422" }), x: 4.6, y: 6.5, o: 0 });
}
