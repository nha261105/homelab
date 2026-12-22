import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "data-fundamentals", slug: "data-quality",
  title: { vi: "Missing Value, Duplicate và sai kiểu", en: "Missing values, duplicates, and incorrect types" },
  added: "2026-11-29",
  summary: { vi: "CSV mẫu có sáu dòng. ID 2 lặp, số lượng của ID 3 thiếu, và số lượng của ID 2 đang là chuỗi.", en: "The CSV fixture has six rows. ID 2 is duplicated, ID 3 lacks a quantity, and ID 2 has a quantity stored as a string." },
  level: "basic", minutes: 8, time: "Python", memory: "pandas",
  goal: { vi: "Theo dõi median 4.", en: "Follow median 4." },
  codeLang: "Python",
  code: [
    "import pandas as pd",
    "df = pd.DataFrame([",
    "    (1, 2), (2, \"3\"), (2, \"3\"), (3, None), (4, 5), (5, 8)",
    "], columns=[\"id\", \"qty\"])",
    "print(len(df), df[\"qty\"].isna().sum())",
    "clean = df.drop_duplicates(subset=\"id\").copy()",
    "clean[\"qty\"] = pd.to_numeric(clean[\"qty\"], errors=\"raise\")",
    "median = clean[\"qty\"].median()",
    "clean[\"qty\"] = clean[\"qty\"].fillna(median).astype(int)",
    "print(len(clean), clean[\"qty\"].isna().sum(), median, sep=\" \")",
    "assert clean[\"qty\"].tolist() == [2, 3, 4, 5, 8]",
  ],
  watch: [{ key: "focus", label: { vi: "Dữ liệu", en: "Data" } }],
  practice: [
    { src: "pandas", name: "Working with missing data", lv: "★☆☆", url: "https://pandas.pydata.org/docs/user_guide/missing_data.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xử lý", en: "processing" } },
    { cls: "tle", label: { vi: "trùng / sai kiểu", en: "duplicate / wrong type" } },
    { cls: "wa", label: { vi: "thiếu", en: "missing" } },
    { cls: "ac", label: { vi: "đã điền", en: "filled" } },
    { cls: "dim", label: { vi: "đã bỏ", en: "dropped" } },
  ],
  entrance: ["csv", "pd", "med", "count", "c0", "c1", "c2", "c3", "c4", "c5"],
  steps: [
    {
      title: { vi: "Đo chất lượng đầu vào", en: "Measure input quality" }, kind: "problem",
      body: { vi: "CSV mẫu có sáu dòng. ID 2 lặp, số lượng của ID 3 thiếu, và số lượng của ID 2 đang là chuỗi.", en: "The CSV fixture has six rows. ID 2 is duplicated, ID 3 lacks a quantity, and ID 2 has a quantity stored as a string." },
      lines: [2, 3, 4, 5], watch: { focus: "6 rows" }, verdict: "run", fit: "all",
      scene: {
        pd: { text: "read", cls: "is-active" },
        count: { text: "6 rows · 1 NA" },
        c1: { text: "\"3\"", cls: "is-warn" },
        c2: { cls: "is-warn", delay: 280, fx: "shake" },
        c3: { text: "NA", cls: "is-bad", delay: 420, fx: "shake" },
        med: { text: "—" },
        load: { p: 1, from: { p: 0 }, dur: 380 },
        rows: { follow: "load", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, delay: 120 },
      },
    },
    {
      title: { vi: "Giữ một dòng cho mỗi ID", en: "Keep one row per ID" }, kind: "concept",
      body: { vi: "Hai dòng ID 2 giống nhau nên giữ một dòng. Nếu các bản trùng khác nội dung, cần quy tắc chọn theo nguồn hoặc thời điểm.", en: "The ID 2 rows are identical, so keep one. Conflicting duplicates require a policy based on source or timestamp." },
      lines: [6], watch: { focus: "5 rows" }, verdict: "run", fit: "all",
      scene: {
        pd: { text: "drop_duplicates", cls: "is-active" },
        count: { text: "5 rows · 1 NA", delay: 640 },
        c1: { text: "\"3\"", cls: "is-warn" },
        c2: { cls: "is-out", z: -0.25, o: 0.55, delay: 640 },
        c3: { text: "NA", cls: "is-bad" },
        med: { text: "—" },
        dedup: { p: 1, from: { p: 0 }, delay: 120, dur: 400, cls: "v-lt" },
        drop: { follow: "dedup", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-warn", delay: 280, dur: 420 },
      },
    },
    {
      title: { vi: "Ép kiểu có kiểm tra", en: "Convert types explicitly" }, kind: "step",
      body: { vi: "pandas chuyển \"3\" thành số. errors=\"raise\" cho biết cột có dữ liệu không thể parse.", en: "pandas converts \"3\" to a number. errors=\"raise\" surfaces values that cannot be parsed." },
      lines: [7], watch: { focus: "numeric qty" }, verdict: "run", fit: "all",
      scene: {
        pd: { text: "to_numeric", cls: "is-active" },
        count: { text: "5 rows · 1 NA" },
        c1: { text: "3", cls: "is-active", delay: 640, fx: "hop" },
        c2: { cls: "is-out", z: -0.25, o: 0.55 },
        c3: { text: "NA", cls: "is-bad" },
        med: { text: "—" },
        cast: { p: 1, from: { p: 0 }, delay: 120, dur: 400 },
        int: { follow: "cast", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", delay: 280, dur: 420 },
      },
    },
    {
      title: { vi: "Điền ô thiếu theo quy tắc", en: "Fill the missing value by policy" }, kind: "answer",
      body: { vi: "Bốn giá trị 2, 3, 5, 8 có trung vị 4. Demo điền 4 vào ID 3, còn số dòng là 5 và ô thiếu là 0.", en: "The four values 2, 3, 5, and 8 have median 4. Fill ID 3 with 4, leaving five rows and no missing quantities." },
      lines: [8, 9, 10, 11], watch: { focus: "median 4" }, verdict: "ac", fit: "all",
      scene: {
        pd: { text: "fillna", cls: "is-active" },
        count: { text: "5 rows · 0 NA", delay: 900 },
        c1: { text: "3" },
        c2: { cls: "is-out", z: -0.25, o: 0.55 },
        c3: { text: "4", cls: "is-good", delay: 700, fx: "hop" },
        med: { text: "4", cls: "is-good", delay: 200 },
        ask: { p: 1, from: { p: 0 }, dur: 340 },
        fill: { p: 1, from: { p: 0 }, delay: 280, dur: 400, cls: "v-eq" },
        val4: { follow: "fill", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good", delay: 380, dur: 420 },
      },
    },
    {
      title: { vi: "Giữ phép đo có thể lặp lại", en: "Make the cleanup reproducible" }, kind: "recap",
      body: { vi: "Chạy script rồi đổi \"3\" thành \"unknown\" để quan sát lỗi kiểu. Với ML Pipeline, chỉ học trung vị từ Train và dùng lại giá trị đó ở Validation/Test.", en: "Run it and change \"3\" to \"unknown\" to see the type error. In an ML pipeline, fit the median on training data and reuse it on validation and test." },
      lines: [7, 8], watch: { focus: "Train stats" }, verdict: "ac", fit: "all",
      scene: {
        pd: { text: "fillna" },
        count: { text: "5 rows · 0 NA" },
        c1: { text: "3" },
        c2: { cls: "is-out", z: -0.25, o: 0.55 },
        c3: { text: "4" },
        med: { text: "4", cls: "is-active" },
        hold: { o: 1, from: { o: 0 }, delay: 100, dur: 360 },
        reuse: { p: 1, from: { p: 0 }, delay: 320, dur: 400, cls: "v-eq" },
        same4: { follow: "reuse", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", delay: 480, dur: 420 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("csv", { shape: shapes.doc({ title: "CSV", label: "6 rows" }), x: -4.4, y: 0, shadow: true });
  scene.add("pd", { shape: shapes.entity({ icon: "table", title: "PANDAS", label: "read", w: 200 }), x: 0, y: 0, shadow: true });
  scene.add("med", { shape: shapes.entity({ icon: "metric", title: "MEDIAN", label: "—", w: 160 }), x: 4.4, y: 0, shadow: true });
  scene.add("count", { shape: shapes.pill({ text: "6 rows · 1 NA" }), x: 0, y: -3.2 });
  const cells: [label: string, sub: string][] = [["2", "id 1"], ["\"3\"", "id 2"], ["\"3\"", "id 2"], ["NA", "id 3"], ["5", "id 4"], ["8", "id 5"]];
  cells.forEach(([label, sub], i) => scene.add(`c${i}`, { shape: shapes.block({ label, sub }), x: -3 + i * 1.2, y: 6, shadow: true }));
  scene.add("hold", { shape: shapes.tile({ icon: "table", label: "val/test" }), x: 4.4, y: 6, o: 0, shadow: true });
  scene.link("load", { from: "csv", to: "pd", anchor: "center", arrow: true, bend: 0 });
  scene.link("dedup", { from: "pd", to: "c2", anchor: "center", arrow: true, bend: 0 });
  scene.link("cast", { from: "pd", to: "c1", anchor: "center", arrow: true, bend: 0 });
  scene.link("ask", { from: "pd", to: "med", anchor: "center", arrow: true, bend: 0 });
  scene.link("fill", { from: "med", to: "c3", anchor: "center", arrow: true, bend: 0 });
  scene.link("reuse", { from: "med", to: "hold", anchor: "center", arrow: true, bend: 0 });
  for (const [id, text] of [["rows", "rows"], ["drop", "drop"], ["int", "int"], ["val4", "4"], ["same4", "4"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
}
