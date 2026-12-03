import type { Lesson } from "../../../lib/types";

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
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Cài bản theo lockfile", en: "Install from the lockfile" }, kind: "concept",
      body: { vi: "Checkout mã, chọn Node 24 rồi chạy npm ci, yêu cầu lockfile khớp package.json.", en: "Check out the source, select Node 24, and run npm ci, which requires the lockfile to match package.json." },
      lines: [7, 8, 9, 10, 11], watch: { state: "Checkout + CI" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm thử trước khi build", en: "Test before building" }, kind: "step",
      body: { vi: "npm test phải trả exit code 0. Runner đưa trạng thái đó vào kết quả step.", en: "npm test must exit zero. The runner records that exit status in the step result." },
      lines: [12], watch: { state: "Tests" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Dừng Build khi Test fail", en: "Gate build on test success" }, kind: "answer",
      body: { vi: "Bước Build mặc định chỉ chạy nếu bước trước thành công. Quan sát trạng thái skipped khi test cố ý fail.", en: "By default the build runs only if earlier steps succeed. Look for a skipped build when a test intentionally fails." },
      lines: [12, 13], watch: { state: "Build gated" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "So hai lần chạy", en: "Compare two workflow runs" }, kind: "recap",
      body: { vi: "Lưu YAML vào .github/workflows trên repo lab có npm test và npm run build. So log của một thay đổi tốt và một test hỏng.", en: "Save the YAML under .github/workflows in a lab repo with npm test and npm run build. Compare logs for a good change and a failing test." },
      lines: [6, 12, 13], watch: { state: "Run history" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Change", w: 76, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Checkout + CI", w: 146, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Tests", w: 66, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Build gated", w: 126, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Run history", w: 126, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
