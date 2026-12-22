import type { Lesson } from "../../../lib/types";

const draw = (delay = 0, cls = "") => ({ p: 1, from: { p: 0 }, delay, dur: 420, cls });
const go = (follow: string, cls: string, delay = 0) => ({ follow, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay, dur: 420, cls });
const send = (follow: string, cls = "is-active") => ({ follow, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, cls });

export const lesson: Lesson = {
  track: "swe", topic: "deployment", slug: "compose-environment",
  title: { vi: "Chạy App và Database bằng Docker Compose", en: "App and database with Docker Compose" },
  added: "2026-11-29",
  summary: { vi: "Compose dựng DB và một Job dùng psql đại diện cho App. Mật khẩu là giá trị chỉ dùng trong lab.", en: "Compose starts the database and a psql job standing in for the app. The password is for the local lab." },
  level: "hard", minutes: 8, time: "Deployment", memory: "Docker Compose",
  goal: { vi: "Đối chiếu <code>Named volume</code>.", en: "Verify <code>Named volume</code>." },
  codeLang: "YAML",
  code: [
    "services:",
    "  db:",
    "    image: postgres:18",
    "    environment:",
    "      POSTGRES_PASSWORD: lab-only",
    "    healthcheck:",
    "      test: [\"CMD-SHELL\", \"pg_isready -h 127.0.0.1 -U postgres\"]",
    "      interval: 2s",
    "      timeout: 2s",
    "      retries: 10",
    "    volumes:",
    "      - orders-data:/var/lib/postgresql",
    "  app:",
    "    image: postgres:18",
    "    depends_on:",
    "      db:",
    "        condition: service_healthy",
    "    environment:",
    "      PGPASSWORD: lab-only",
    "    command: [\"psql\", \"-h\", \"db\", \"-U\", \"postgres\", \"-c\", \"SELECT 42\"]",
    "volumes:",
    "  orders-data: {}",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Docker", name: "Docker Compose Quickstart", lv: "★☆☆", url: "https://docs.docker.com/compose/gettingstarted/" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Mở hai service local", en: "Start two local services" }, kind: "problem",
      body: { vi: "Compose dựng DB và một Job dùng psql đại diện cho App. Mật khẩu là giá trị chỉ dùng trong lab.", en: "Compose starts the database and a psql job standing in for the app. The password is for the local lab." },
      lines: [1, 2, 13], watch: { state: "Compose up" }, verdict: "run", fit: "all",
      scene: {
        compose: { cls: "is-active", text: "up" },
        app: { text: "psql job", sub: "created", delay: 420 },
        db: { cls: "is-active", sub: "starting", delay: 420 },
        vol: { sub: "", o: 0.58 },
        toApp: draw(), toDb: draw(),
        pUpApp: go("toApp", "is-active", 200),
        pUpDb: go("toDb", "is-active", 200),
      },
    },
    {
      title: { vi: "Chờ Database sẵn sàng", en: "Wait for database readiness" }, kind: "concept",
      body: { vi: "Health Check kiểm tra PostgreSQL qua TCP. Điều kiện service_healthy trì hoãn App tới khi DB nhận kết nối.", en: "The health check probes PostgreSQL over TCP. The service_healthy dependency waits until the database accepts connections." },
      lines: [6, 7, 8, 9, 10, 15, 16, 17], watch: { state: "DB health" }, verdict: "run", fit: "all",
      scene: {
        compose: { cls: "is-active", text: "up" },
        app: { cls: "is-warn", text: "psql job", sub: "waiting", delay: 280 },
        db: { cls: "is-good", sub: "healthy", delay: 700 },
        vol: { sub: "", o: 0.58 },
        toApp: { p: 1 }, toDb: { p: 1 },
        health: draw(300, "v-eq"),
        pProbe: send("toDb"),
        pHealthy: go("health", "is-good", 420),
      },
    },
    {
      title: { vi: "Kết nối theo tên service", en: "Connect by service name" }, kind: "step",
      body: { vi: "App gọi <code>psql -h db</code> qua mạng Compose và in 42. Không cần mở Port DB ra host.", en: "The app calls <code>psql -h db</code> on the Compose network and prints 42. The database port need not be published." },
      lines: [14, 19, 20], watch: { state: "Service db" }, verdict: "run", fit: "all",
      scene: {
        compose: { text: "up", o: 0.58 },
        app: { cls: "is-good", text: "psql -h db", sub: "prints 42", delay: 760 },
        db: { cls: "is-active", sub: "healthy" },
        vol: { sub: "", o: 0.58 },
        query: draw(),
        result: draw(280, "v-eq"),
        pSelect: send("query"),
        p42: go("result", "is-good", 420),
      },
    },
    {
      title: { vi: "Tách dữ liệu khỏi container", en: "Keep data outside the container" }, kind: "answer",
      body: { vi: "Volume orders-data giữ dữ liệu tách khỏi lifecycle của container PostgreSQL 18.", en: "The orders-data volume persists independently of the PostgreSQL 18 container lifecycle." },
      lines: [11, 12, 21, 22], watch: { state: "Named volume" }, verdict: "ac", fit: "all",
      scene: {
        compose: { text: "up", o: 0.58 },
        app: { text: "psql -h db", sub: "done", o: 0.58 },
        db: { cls: "is-active", sub: "healthy" },
        vol: { cls: "is-good", sub: "persists", delay: 640 },
        mount: draw(0, "v-eq"),
        pData: go("mount", "is-good", 200),
      },
    },
    {
      title: { vi: "Xác minh dữ liệu sau tạo lại", en: "Verify data after recreation" }, kind: "recap",
      body: { vi: "Dùng <code>docker compose exec db psql -U postgres</code> để tạo bảng mẫu. Chạy <code>docker compose up -d --force-recreate db</code> rồi kiểm tra lại bảng.", en: "Use <code>docker compose exec db psql -U postgres</code> to create a fixture table. Run <code>docker compose up -d --force-recreate db</code> and check it again." },
      lines: [11, 12, 20], watch: { state: "Recreate" }, verdict: "ac", fit: "all",
      scene: {
        compose: { cls: "is-active", text: "recreate db" },
        app: { text: "psql -h db", sub: "done", o: 0.58 },
        db: { cls: "is-good", sub: "new container", from: { o: 0, z: 1 }, delay: 300, dur: 380, ease: "drop", land: true },
        vol: { cls: "is-good", sub: "table kept" },
        toDb: draw(),
        pRecreate: send("toDb"),
        reload: draw(640, "v-eq"),
        pTable: go("reload", "is-good", 700),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("compose", { shape: shapes.entity({ icon: "terminal", title: "COMPOSE", label: "up", w: 168 }), x: 0, y: 0, shadow: true });
  scene.add("app", { shape: shapes.entity({ icon: "container", title: "APP", label: "psql job", sub: "created", w: 156 }), x: -4.8, y: 7, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "DB", label: "postgres:18", sub: "starting" }), x: 0, y: 7, shadow: true });
  scene.add("vol", { shape: shapes.entity({ icon: "folder", title: "VOLUME", label: "orders-data", sub: "", w: 166 }), x: 4.8, y: 7, shadow: true });
  scene.link("toApp", { from: "compose", to: "app", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("toDb", { from: "compose", to: "db", anchor: "center", arrow: true, bend: 0.4 });
  scene.link("health", { from: "db", to: "compose", anchor: "center", arrow: true, bend: 0.4 });
  scene.link("query", { from: "app", to: "db", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("result", { from: "db", to: "app", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("mount", { from: "db", to: "vol", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("reload", { from: "vol", to: "db", anchor: "center", arrow: true, bend: 0.16 });
  scene.add("pUpApp", { shape: shapes.packet({ text: "up", icon: "container" }), o: 0, at: 0.5 });
  scene.add("pUpDb", { shape: shapes.packet({ text: "up", icon: "container" }), o: 0, at: 0.5 });
  scene.add("pProbe", { shape: shapes.packet({ text: "pg_isready" }), o: 0, at: 0.5 });
  scene.add("pHealthy", { shape: shapes.packet({ text: "ok", icon: "check" }), o: 0, at: 0.5 });
  scene.add("pSelect", { shape: shapes.packet({ text: "SELECT" }), o: 0, at: 0.5 });
  scene.add("p42", { shape: shapes.packet({ text: "42" }), o: 0, at: 0.5 });
  scene.add("pData", { shape: shapes.packet({ text: "data", icon: "table" }), o: 0, at: 0.5 });
  scene.add("pRecreate", { shape: shapes.packet({ text: "recreate", icon: "retry" }), o: 0, at: 0.5 });
  scene.add("pTable", { shape: shapes.packet({ text: "table", icon: "table" }), o: 0, at: 0.5 });
}
