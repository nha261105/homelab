import type { Lesson } from "../../../lib/types";

// calendar cells j5 … j15: the four history days carry values, the seven future days are dimmed until the horizon is set
const days = (jan7: string, on: Record<number, string> = {}, horizon = false) =>
  Object.fromEntries(Array.from({ length: 11 }, (_, i) => {
    const d = i + 5;
    return [`j${d}`, {
      text: d === 7 ? jan7 : d < 9 ? ["8", "0", "", "4"][i] : "?",
      cls: on[d] ?? (horizon && d > 8 ? "is-active" : ""),
      o: d > 8 && !horizon ? 0.5 : 1,
    }];
  }));
const send = { o: 1, at: 0.6, from: { at: 0.12, o: 0 }, delay: 320, dur: 500 };
const draw = { p: 1, from: { p: 0 }, delay: 120 };
const loaded = { l5: { p: 1 }, l6: { p: 1 }, l8: { p: 1 } };
const split = {
  past: { o: 1 }, next: { o: 1 }, pastTag: { o: 1 }, nextTag: { o: 1 }, h1: { p: 1 }, h7: { p: 1 },
};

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
  entrance: ["log", "j5", "j6", "j7", "j8", "j9", "j10", "j11", "j12", "j13", "j14", "j15", "fc"],
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "horizon đã chốt", en: "fixed horizon" } },
    { cls: "wa", label: { vi: "thiếu / tới muộn", en: "missing / late" } },
  ],
  steps: [
    {
      title: { vi: "Dựng lịch ngày đều", en: "Build a regular calendar" }, kind: "problem",
      body: { vi: "Dữ liệu có ngày 5, 6 và 8 tháng 1. Day index đầy đủ bổ sung ngày 7 thay vì bỏ qua.", en: "The records cover January 5, 6, and 8. A full daily index includes January 7." },
      lines: [1], watch: { focus: "8, 0, ?, 4" }, verdict: "run", fit: "all",
      scene: {
        ...days("?", { 5: "is-active", 6: "is-active", 7: "is-warn", 8: "is-active" }),
        log: { text: "3 records" }, fc: { text: "? → ?" },
        l5: draw, l6: draw, l8: draw, p5: send, p6: send, p8: send,
      },
    },
    {
      title: { vi: "Giữ số đơn bằng 0", en: "Preserve observed zeros" }, kind: "concept",
      body: { vi: "Ngày 6 có bản ghi xác nhận 0 đơn. Đây là quan sát có thật trong fixture.", en: "January 6 has a record confirming zero orders. That is an observed value in the fixture." },
      lines: [3], watch: { focus: "Zero on Jan 6" }, verdict: "run", fit: "all",
      scene: {
        ...days("?", { 6: "is-active" }),
        log: { text: "Jan 6 → 0", cls: "is-active" }, fc: { text: "? → ?" },
        ...loaded, p6: send,
      },
    },
    {
      title: { vi: "Phân biệt ngày thiếu", en: "Distinguish missing days" }, kind: "step",
      body: { vi: "Ngày 7 không có bản ghi nên reindex để NaN. Điền 0 chỉ có cơ sở nếu hệ thống ghi nhận đơn đầy đủ.", en: "January 7 has no record, so reindex leaves NaN. Fill zero only if the order collection is known to be complete." },
      lines: [5], watch: { focus: "Jan 7 missing" }, verdict: "run", fit: "all",
      scene: {
        ...days("NaN", { 7: "is-warn" }),
        log: { text: "no Jan 7 row", cls: "is-warn" }, fc: { text: "? → ?" },
        ...loaded,
      },
    },
    {
      title: { vi: "Chốt Horizon bảy ngày", en: "Define a seven-day horizon" }, kind: "answer",
      body: { vi: "Ngày cuối lịch sử là 8. Các đích dự báo bắt đầu ngày 9 và kết thúc ngày 15.", en: "The last historical day is January 8. Forecast targets span January 9 through 15." },
      lines: [7], watch: { focus: "Jan 9–15" }, verdict: "ac", fit: "all",
      scene: {
        ...days("NaN", { 7: "is-warn", 8: "is-active" }, true),
        log: { text: "3 records" }, fc: { text: "Jan 9–15", cls: "is-good" },
        ...loaded, ...split,
        past: { o: 1, from: { o: 0 } }, next: { o: 1, from: { o: 0 } },
        h1: draw, h7: draw,
      },
    },
    {
      title: { vi: "Kiểm tra mốc dữ liệu đến", en: "Audit data available at cutoff" }, kind: "recap",
      body: { vi: "Thử thêm bản ghi tới muộn của ngày 7. Khi Backtesting, giữ dữ liệu đúng phiên bản đã biết tại mốc dự báo.", en: "Add a late-arriving record for January 7. In backtesting, use the version of the data available at the forecast origin." },
      lines: [9], watch: { focus: "As-of data" }, verdict: "ac", fit: "all",
      scene: {
        ...days("NaN", { 7: "is-warn", 8: "is-active" }, true),
        log: { text: "3 records" }, fc: { text: "Jan 9–15" },
        ...loaded, ...split,
        late: { o: 1, from: { o: 0 }, cls: "is-warn" },
        l7: { ...draw, delay: 320, cls: "v-lt" },
        p7: { o: 1, at: 0.5, from: { at: 0.12, o: 0 }, delay: 560, dur: 500, cls: "is-warn" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("past", { shape: shapes.frame({ h: 94, top: -62 }), x: -3.5, y: 0, w: 244, o: 0, layer: "back" });
  scene.add("next", { shape: shapes.frame({ h: 94, top: -62 }), x: 2, y: 0, w: 430, o: 0, layer: "back" });
  for (let d = 5; d <= 15; d++)
    scene.add(`j${d}`, { shape: shapes.block({ label: "?", sub: `Jan ${d}`, w: 50, h: 44 }), x: d - 10, y: 0, shadow: true });
  scene.add("pastTag", { shape: shapes.pill({ text: "history" }), x: -3.5, y: 2.3, o: 0 });
  scene.add("nextTag", { shape: shapes.pill({ text: "horizon H1–H7" }), x: 2, y: 2.3, o: 0 });
  scene.add("log", { shape: shapes.db({ title: "ORDERS", label: "3 records" }), x: -3.5, y: -6.5, shadow: true });
  scene.add("late", { shape: shapes.doc({ title: "LATE · JAN 7", label: "after cutoff" }), x: -0.8, y: -6.5, o: 0 });
  scene.add("fc", { shape: shapes.entity({ icon: "calendar", title: "HORIZON · 7 DAYS", label: "? → ?", w: 180 }), x: 2.4, y: -6.5, shadow: true });
  for (const [id, from, to, pk, text] of [
    ["l5", "log", "j5", "p5", "8"], ["l6", "log", "j6", "p6", "0"], ["l8", "log", "j8", "p8", "4"], ["l7", "late", "j7", "p7", "late"],
  ]) {
    scene.link(id, { from, to, anchor: "center", arrow: true, bend: 0 });
    scene.add(pk, { shape: shapes.packet({ text }), follow: id, at: 0.6, o: 0 });
  }
  scene.link("h1", { from: "fc", to: "j9", anchor: "center", arrow: true, bend: 0 });
  scene.link("h7", { from: "fc", to: "j15", anchor: "center", arrow: true, bend: 0 });
}
