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
  steps: [
    {
      title: { vi: "Đo chất lượng đầu vào", en: "Measure input quality" }, kind: "problem",
      body: { vi: "CSV mẫu có sáu dòng. ID 2 lặp, số lượng của ID 3 thiếu, và số lượng của ID 2 đang là chuỗi.", en: "The CSV fixture has six rows. ID 2 is duplicated, ID 3 lacks a quantity, and ID 2 has a quantity stored as a string." },
      lines: [2, 3, 4, 5], watch: { focus: "6 rows" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "2", cls: "is-active" },
        n1: { text: "\"3\"", cls: "is-active" },
        n2: { text: "NA", cls: "is-active" },
        n3: { text: "5", cls: "is-active" },
        n4: { text: "8", cls: "is-active" },
        n5: { text: "6", cls: "is-active" },
      },
    },
    {
      title: { vi: "Giữ một dòng cho mỗi ID", en: "Keep one row per ID" }, kind: "concept",
      body: { vi: "Hai dòng ID 2 giống nhau nên giữ một dòng. Nếu các bản trùng khác nội dung, cần quy tắc chọn theo nguồn hoặc thời điểm.", en: "The ID 2 rows are identical, so keep one. Conflicting duplicates require a policy based on source or timestamp." },
      lines: [6], watch: { focus: "5 rows" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "2", cls: "" },
        n1: { text: "\"3\"", cls: "is-active" },
        n2: { text: "NA", cls: "" },
        n3: { text: "5", cls: "" },
        n4: { text: "8", cls: "" },
        n5: { text: "5", cls: "is-active" },
      },
    },
    {
      title: { vi: "Ép kiểu có kiểm tra", en: "Convert types explicitly" }, kind: "step",
      body: { vi: "pandas chuyển \"3\" thành số. errors=\"raise\" cho biết cột có dữ liệu không thể parse.", en: "pandas converts \"3\" to a number. errors=\"raise\" surfaces values that cannot be parsed." },
      lines: [7], watch: { focus: "numeric qty" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "2", cls: "" },
        n1: { text: "3", cls: "is-active" },
        n2: { text: "NA", cls: "is-active" },
        n3: { text: "5", cls: "" },
        n4: { text: "8", cls: "" },
        n5: { text: "5", cls: "" },
      },
    },
    {
      title: { vi: "Điền ô thiếu theo quy tắc", en: "Fill the missing value by policy" }, kind: "answer",
      body: { vi: "Bốn giá trị 2, 3, 5, 8 có trung vị 4. Demo điền 4 vào ID 3, còn số dòng là 5 và ô thiếu là 0.", en: "The four values 2, 3, 5, and 8 have median 4. Fill ID 3 with 4, leaving five rows and no missing quantities." },
      lines: [8, 9, 10, 11], watch: { focus: "median 4" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "2", cls: "" },
        n1: { text: "3", cls: "" },
        n2: { text: "4", cls: "is-good" },
        n3: { text: "5", cls: "is-active" },
        n4: { text: "8", cls: "" },
        n5: { text: "5", cls: "" },
      },
    },
    {
      title: { vi: "Giữ phép đo có thể lặp lại", en: "Make the cleanup reproducible" }, kind: "recap",
      body: { vi: "Chạy script rồi đổi \"3\" thành \"unknown\" để quan sát lỗi kiểu. Với ML Pipeline, chỉ học trung vị từ Train và dùng lại giá trị đó ở Validation/Test.", en: "Run it and change \"3\" to \"unknown\" to see the type error. In an ML pipeline, fit the median on training data and reuse it on validation and test." },
      lines: [7, 8], watch: { focus: "Train stats" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "2", cls: "" },
        n1: { text: "3", cls: "" },
        n2: { text: "4", cls: "" },
        n3: { text: "5", cls: "" },
        n4: { text: "8", cls: "is-active" },
        n5: { text: "5", cls: "" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "2", sub: "qty 1", w: 92, h: 40 }), x: -1.63, y: 0.0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "\"3\"", sub: "qty 2", w: 92, h: 40 }), x: 0.0, y: 0.0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "NA", sub: "qty 3", w: 92, h: 40 }), x: 1.63, y: 0.0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "5", sub: "qty 4", w: 92, h: 40 }), x: -1.63, y: 3.13, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "8", sub: "qty 5", w: 92, h: 40 }), x: 0.0, y: 3.13, shadow: true });
  scene.add("n5", { shape: shapes.block({ label: "6", sub: "rows", w: 92, h: 40 }), x: 1.63, y: 3.13, shadow: true });
}
