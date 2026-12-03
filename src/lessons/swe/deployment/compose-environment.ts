import type { Lesson } from "../../../lib/types";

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
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chờ Database sẵn sàng", en: "Wait for database readiness" }, kind: "concept",
      body: { vi: "Health Check kiểm tra PostgreSQL qua TCP. Điều kiện service_healthy trì hoãn App tới khi DB nhận kết nối.", en: "The health check probes PostgreSQL over TCP. The service_healthy dependency waits until the database accepts connections." },
      lines: [6, 7, 8, 9, 10, 15, 16, 17], watch: { state: "DB health" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kết nối theo tên service", en: "Connect by service name" }, kind: "step",
      body: { vi: "App gọi <code>psql -h db</code> qua mạng Compose và in 42. Không cần mở Port DB ra host.", en: "The app calls <code>psql -h db</code> on the Compose network and prints 42. The database port need not be published." },
      lines: [14, 19, 20], watch: { state: "Service db" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tách dữ liệu khỏi container", en: "Keep data outside the container" }, kind: "answer",
      body: { vi: "Volume orders-data giữ dữ liệu tách khỏi lifecycle của container PostgreSQL 18.", en: "The orders-data volume persists independently of the PostgreSQL 18 container lifecycle." },
      lines: [11, 12, 21, 22], watch: { state: "Named volume" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xác minh dữ liệu sau tạo lại", en: "Verify data after recreation" }, kind: "recap",
      body: { vi: "Dùng <code>docker compose exec db psql -U postgres</code> để tạo bảng mẫu. Chạy <code>docker compose up -d --force-recreate db</code> rồi kiểm tra lại bảng.", en: "Use <code>docker compose exec db psql -U postgres</code> to create a fixture table. Run <code>docker compose up -d --force-recreate db</code> and check it again." },
      lines: [11, 12, 20], watch: { state: "Recreate" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Compose up", w: 116, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "DB health", w: 106, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Service db", w: 116, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Named volume", w: 136, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Recreate", w: 96, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
