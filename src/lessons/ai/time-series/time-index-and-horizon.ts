import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "time-series", slug: "time-index-and-horizon",
  title: { vi: "Time Index và Forecast Horizon", en: "Time index and forecast horizon" },
  added: "2026-11-29",
  summary: { vi: "Dữ liệu có ngày 5, 6 và 8 tháng 1. Day index đầy đủ bổ sung ngày 7 thay vì bỏ qua.", en: "The records cover January 5, 6, and 8. A full daily index includes January 7." },
  level: "basic", minutes: 8, time: "Python", memory: "pandas Calendar",
  goal: { vi: "Theo dõi Jan 9–15.", en: "Follow Jan 9–15." },
  codeLang: "Python",
  code: [
    "import pandas as pd",
    "counts = pd.Series([8,0,4], index=pd.to_datetime([\"2026-01-05\",\"2026-01-06\",\"2026-01-08\"]))",
    "index = pd.date_range(\"2026-01-05\",\"2026-01-08\", freq=\"D\")",
    "history = counts.reindex(index)",
    "last_day = history.index[-1]",
    "future = pd.date_range(last_day + pd.Timedelta(days=1), periods=7)",
    "assert history.loc[\"2026-01-06\"] == 0 and pd.isna(history.loc[\"2026-01-07\"])",
    "print(history.tolist())",
    "print(future[0].date(), future[-1].date())",
  ],
  watch: [{ key: "focus", label: { vi: "Mốc thời gian", en: "Time point" } }],
  practice: [
    { src: "Hyndman & Athanasopoulos", name: "The forecaster’s toolbox", lv: "★☆☆", url: "https://otexts.com/fpp3/toolbox.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Dựng lịch ngày đều", en: "Build a regular calendar" }, kind: "problem",
      body: { vi: "Dữ liệu có ngày 5, 6 và 8 tháng 1. Day index đầy đủ bổ sung ngày 7 thay vì bỏ qua.", en: "The records cover January 5, 6, and 8. A full daily index includes January 7." },
      lines: [1], watch: { focus: "8, 0, ?, 4" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "8", cls: "is-active" },
        n1: { text: "0", cls: "is-active" },
        n2: { text: "?", cls: "is-active" },
        n3: { text: "4", cls: "is-active" },
        n4: { text: "—", cls: "is-active" },
        n5: { text: "—", cls: "is-active" },
      },
    },
    {
      title: { vi: "Giữ số đơn bằng 0", en: "Preserve observed zeros" }, kind: "concept",
      body: { vi: "Ngày 6 có bản ghi xác nhận 0 đơn. Đây là quan sát có thật trong fixture.", en: "January 6 has a record confirming zero orders. That is an observed value in the fixture." },
      lines: [3], watch: { focus: "Zero on Jan 6" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "8", cls: "" },
        n1: { text: "0", cls: "is-active" },
        n2: { text: "?", cls: "" },
        n3: { text: "4", cls: "" },
        n4: { text: "—", cls: "" },
        n5: { text: "—", cls: "" },
      },
    },
    {
      title: { vi: "Phân biệt ngày thiếu", en: "Distinguish missing days" }, kind: "step",
      body: { vi: "Ngày 7 không có bản ghi nên reindex để NaN. Điền 0 chỉ có cơ sở nếu hệ thống ghi nhận đơn đầy đủ.", en: "January 7 has no record, so reindex leaves NaN. Fill zero only if the order collection is known to be complete." },
      lines: [5], watch: { focus: "Jan 7 missing" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "8", cls: "" },
        n1: { text: "0", cls: "" },
        n2: { text: "NaN", cls: "is-active" },
        n3: { text: "4", cls: "" },
        n4: { text: "—", cls: "" },
        n5: { text: "—", cls: "" },
      },
    },
    {
      title: { vi: "Chốt Horizon bảy ngày", en: "Define a seven-day horizon" }, kind: "answer",
      body: { vi: "Ngày cuối lịch sử là 8. Các đích dự báo bắt đầu ngày 9 và kết thúc ngày 15.", en: "The last historical day is January 8. Forecast targets span January 9 through 15." },
      lines: [7], watch: { focus: "Jan 9–15" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "8", cls: "" },
        n1: { text: "0", cls: "" },
        n2: { text: "NaN", cls: "" },
        n3: { text: "4", cls: "is-active" },
        n4: { text: "Jan 9", cls: "is-good" },
        n5: { text: "Jan 15", cls: "is-good" },
      },
    },
    {
      title: { vi: "Kiểm tra mốc dữ liệu đến", en: "Audit data available at cutoff" }, kind: "recap",
      body: { vi: "Thử thêm bản ghi tới muộn của ngày 7. Khi Backtesting, giữ dữ liệu đúng phiên bản đã biết tại mốc dự báo.", en: "Add a late-arriving record for January 7. In backtesting, use the version of the data available at the forecast origin." },
      lines: [9], watch: { focus: "As-of data" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "8", cls: "" },
        n1: { text: "0", cls: "" },
        n2: { text: "NaN", cls: "" },
        n3: { text: "4", cls: "" },
        n4: { text: "Jan 9", cls: "is-active" },
        n5: { text: "Jan 15", cls: "" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "8", sub: "Jan 5", w: 92, h: 40 }), x: -1.63, y: 0.0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "0", sub: "Jan 6", w: 92, h: 40 }), x: 0.0, y: 0.0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "?", sub: "Jan 7", w: 92, h: 40 }), x: 1.63, y: 0.0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "4", sub: "Jan 8", w: 92, h: 40 }), x: -1.63, y: 3.13, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "—", sub: "H1", w: 92, h: 40 }), x: 0.0, y: 3.13, shadow: true });
  scene.add("n5", { shape: shapes.block({ label: "—", sub: "H7", w: 92, h: 40 }), x: 1.63, y: 3.13, shadow: true });
}
