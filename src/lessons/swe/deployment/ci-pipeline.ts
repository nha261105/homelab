import type { Lesson } from "../../../lib/types";

const draw = (delay = 0, cls = "") => ({ p: 1, from: { p: 0 }, delay, dur: 420, cls });
const go = (follow: string, cls: string, delay = 0) => ({ follow, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay, dur: 420, cls });

export const lesson: Lesson = {
  track: "swe", topic: "deployment", slug: "ci-pipeline",
  title: { vi: "CI Pipeline cho mỗi thay đổi", en: "CI for each change" },
  added: "2026-11-29",
  summary: { vi: "Workflow chạy khi push hoặc mở/cập nhật Pull Request trong repository lab.", en: "The workflow runs for pushes and pull requests in a lab repository." },
  level: "hard", minutes: 8, time: "Deployment", memory: "GitHub Actions",
  goal: { vi: "Đối chiếu <code>Build gated</code>.", en: "Verify <code>Build gated</code>." },
  codeLang: "YAML",
  code: [
    "name: Verify",
    "on: [push, pull_request]",
    "jobs:",
    "  verify:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - uses: actions/checkout@v4",
    "      - uses: actions/setup-node@v4",
    "        with:",
    "          node-version: \"24\"",
    "      - run: npm ci",
    "      - run: npm test",
    "      - run: npm run build",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "GitHub", name: "Quickstart for GitHub Actions", lv: "★☆☆", url: "https://docs.github.com/en/actions/get-started/quickstart" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Chạy khi có thay đổi", en: "Trigger on changes" }, kind: "problem",
      body: { vi: "Workflow chạy khi push hoặc mở/cập nhật Pull Request trong repository lab.", en: "The workflow runs for pushes and pull requests in a lab repository." },
      lines: [1, 2], watch: { state: "Change" }, verdict: "run", fit: "all",
      scene: {
        repo: { cls: "is-active" },
        runner: { cls: "is-active", text: "ubuntu-latest", delay: 420 },
        log: { text: "queued" },
        ci: { sub: "", o: 0.58 }, test: { sub: "", o: 0.58 }, build: { sub: "", o: 0.58 },
        logB: { o: 0, text: "" },
        trigger: draw(),
        pEvent: go("trigger", "is-active", 200),
      },
    },
    {
      title: { vi: "Cài bản theo lockfile", en: "Install from the lockfile" }, kind: "concept",
      body: { vi: "Checkout mã, chọn Node 24 rồi chạy npm ci, yêu cầu lockfile khớp package.json.", en: "Check out the source, select Node 24, and run npm ci, which requires the lockfile to match package.json." },
      lines: [7, 8, 9, 10, 11], watch: { state: "Checkout + CI" }, verdict: "run", fit: "all",
      scene: {
        runner: { cls: "is-active", text: "Node 24" },
        log: { text: "npm ci" },
        ci: { cls: "is-active", sub: "lockfile", delay: 640 }, test: { sub: "", o: 0.58 }, build: { sub: "", o: 0.58 },
        logB: { o: 0, text: "" },
        trigger: { p: 1 },
        pCode: go("trigger", "is-active"),
        toCi: draw(420),
      },
    },
    {
      title: { vi: "Kiểm thử trước khi build", en: "Test before building" }, kind: "step",
      body: { vi: "npm test phải trả exit code 0. Runner đưa trạng thái đó vào kết quả step.", en: "npm test must exit zero. The runner records that exit status in the step result." },
      lines: [12], watch: { state: "Tests" }, verdict: "run", fit: "all",
      scene: {
        runner: { cls: "is-active", text: "Node 24" },
        log: { cls: "is-good", text: "test: 0", delay: 640 },
        ci: { cls: "is-good", sub: "done" }, test: { cls: "is-good", sub: "exit 0", delay: 280 }, build: { sub: "", o: 0.58 },
        logB: { o: 0, text: "" },
        trigger: { p: 1 }, toCi: { p: 1 },
        ciTest: draw(0, "v-eq"),
        report: draw(280, "v-eq"),
        pExit: { ...go("report", "is-good", 420), text: "0" },
      },
    },
    {
      title: { vi: "Dừng Build khi Test fail", en: "Gate build on test success" }, kind: "answer",
      body: { vi: "Bước Build mặc định chỉ chạy nếu bước trước thành công. Quan sát trạng thái skipped khi test cố ý fail.", en: "By default the build runs only if earlier steps succeed. Look for a skipped build when a test intentionally fails." },
      lines: [12, 13], watch: { state: "Build gated" }, verdict: "ac", fit: "all",
      scene: {
        runner: { cls: "is-active", text: "Node 24" },
        log: { cls: "is-bad", text: "failed", delay: 640 },
        ci: { cls: "is-good", sub: "done" },
        test: { cls: "is-bad", sub: "exit 1", fx: "shake" },
        build: { cls: "is-out", sub: "skipped", delay: 640 },
        logB: { o: 0, text: "" },
        trigger: { p: 1 }, toCi: { p: 1 }, ciTest: { p: 1, cls: "v-eq" },
        gate: draw(280, "v-lt"),
        report: draw(280, "v-lt"),
        pExit: { ...go("report", "is-bad", 420), text: "1" },
      },
    },
    {
      title: { vi: "So hai lần chạy", en: "Compare two workflow runs" }, kind: "recap",
      body: { vi: "Lưu YAML vào .github/workflows trên repo lab có npm test và npm run build. So log của một thay đổi tốt và một test hỏng.", en: "Save the YAML under .github/workflows in a lab repo with npm test and npm run build. Compare logs for a good change and a failing test." },
      lines: [6, 12, 13], watch: { state: "Run history" }, verdict: "ac", fit: "all",
      scene: {
        runner: { text: "Node 24" },
        log: { cls: "is-good", text: "build ✓" },
        logB: { cls: "is-bad", text: "skipped", o: 1, from: { o: 0 }, delay: 420 },
        ci: { sub: "", o: 0.58 }, test: { sub: "", o: 0.58 }, build: { sub: "", o: 0.58 },
        trigger: { p: 1 },
        report: draw(0, "v-eq"),
        reportB: draw(420, "v-lt"),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("repo", { shape: shapes.entity({ icon: "git", title: "REPO", label: "push / PR", w: 150 }), x: -4.8, y: 0, shadow: true });
  scene.add("runner", { shape: shapes.entity({ icon: "server", title: "RUNNER", label: "ubuntu-latest", w: 184 }), x: 0, y: 0, shadow: true });
  scene.add("log", { shape: shapes.doc({ title: "RUN #1", label: "queued", w: 150 }), x: 4.8, y: 0, shadow: true });
  scene.add("logB", { shape: shapes.doc({ title: "RUN #2", label: "", w: 150 }), x: 4.8, y: 5.6, o: 0, shadow: true });
  scene.add("ci", { shape: shapes.tile({ icon: "layers", label: "npm ci", sub: "" }), x: -2, y: 5.6, shadow: true });
  scene.add("test", { shape: shapes.tile({ icon: "check", label: "npm test", sub: "" }), x: 0, y: 5.6, shadow: true });
  scene.add("build", { shape: shapes.tile({ icon: "container", label: "build", sub: "" }), x: 2, y: 5.6, shadow: true });
  scene.link("trigger", { from: "repo", to: "runner", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("toCi", { from: "runner", to: "ci", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("ciTest", { from: "ci", to: "test", anchor: "center", arrow: true, bend: 0 });
  scene.link("gate", { from: "test", to: "build", anchor: "center", arrow: true, bend: 0 });
  scene.link("report", { from: "runner", to: "log", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("reportB", { from: "runner", to: "logB", anchor: "center", arrow: true, bend: -0.08 });
  scene.add("pEvent", { shape: shapes.packet({ text: "push", icon: "git" }), o: 0, at: 0.5 });
  scene.add("pCode", { shape: shapes.packet({ text: "code", icon: "code" }), o: 0, at: 0.5 });
  scene.add("pExit", { shape: shapes.packet({ text: "0", icon: "terminal" }), o: 0, at: 0.5 });
}
