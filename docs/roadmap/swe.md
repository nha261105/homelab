# Lộ trình SWE — Software Engineering

Lộ trình tập trung vào **Backend và System Design**. Dịch vụ đặt hàng là ví dụ xuyên suốt, từ HTTP API, PostgreSQL và xử lý đồng thời đến thiết kế hệ thống, đo tải và phục hồi sự cố. **Frontend Essentials** gồm ba bài để xây màn hình và form kết nối với API.

| Cấp | Mục tiêu | Chương | Số bài |
|---|---|---|---|
| **1. Nền tảng** | Hiểu đường đi request, xây và kiểm thử HTTP API, kết nối giao diện cơ bản | 01–06 | 18 |
| **2. Trung cấp** | Lưu dữ liệu đúng, bảo vệ API, học System Design Foundations và quản lý tải | 07–15 | 29 |
| **3. Nâng cao** | Triển khai, quan sát và vận hành hệ thống phân tán khi có lỗi | 16–21 | 21 |
|   | **Tổng** | **21 chương** | **68** |

## Cơ sở xây dựng

- [IEEE Computer Society SWEBOK v4.0a][swebok] và [ACM/IEEE-CS/AAAI CS2023][cs2023] định hướng các phần Software Design, Testing, Operating Systems, Networking, Security và Operations.
- [Software Engineer II, Early Career tại Google][google-careers] mô tả trách nhiệm từ design, development và testing đến deployment và maintenance. [Software Engineering at Google][google-swe] bổ sung góc nhìn về Testing và duy trì codebase.
- [Google SRE Workbook][google-system-design] là nguồn cho System Design dựa trên yêu cầu, tải và giới hạn đo được. Frontend Essentials dùng tài liệu [Fetch API][fetch], [Form Validation][form-validation] và [CORS][cors] của MDN, cùng hướng dẫn kiểm tra request trong [WebKit Web Inspector][webkit-network].

## Cách dùng

- **Trạng thái** — ✅ xong · 🚧 đang làm · ⬜ chưa làm.
- **Tiêu đề chương** có dạng ``### NN. Tên tiếng Việt · English name · key `key` · Đợt N``. Giữ định dạng tiêu đề và bảng như roadmap CP.
- **Đường dẫn bài** — `src/lessons/swe/{key chương}/{slug}.ts` → `/vi/swe/{key chương}/{slug}`. Giữ nguyên key và slug đã có trong catalog.
- **Sơ đồ** ghi ví dụ cụ thể để dựng animation. **Luyện tập** ghi bài thực hành có kết quả cần đối chiếu. Link đi kèm dẫn tới hướng dẫn hoặc tài liệu dùng cho bài thực hành.
- Bài SWE dùng chung layout và điều khiển scene với CP. Nội dung đi theo cách hệ thống hoạt động và cách kiểm tra bằng công cụ thực tế.
- Đợt 1–3 xây và hoàn thiện dịch vụ đặt hàng. Đợt 4–6 thiết kế hệ thống theo yêu cầu, bổ sung các thành phần backend và kiểm tra cách hệ thống hoạt động khi tải tăng hoặc có lỗi.
- Bản VI viết lời giải thích bằng tiếng Việt và giữ thuật ngữ chuyên môn bằng tiếng Anh, ví dụ Operating Systems, Cache, Queue, API Contract và System Design. Giải thích thuật ngữ bằng tiếng Việt ở lần xuất hiện đầu tiên trong bài.

## Checklist cho mỗi bài

1. Chốt một ý tưởng, một ví dụ cụ thể và 5–9 bước. Mỗi bước có một thay đổi nhìn thấy được.
2. Viết VI/EN theo quy ước thuật ngữ. Dùng scene để giải thích luồng dữ liệu, trạng thái và tín hiệu cần quan sát. Chọn code, lệnh hoặc cấu hình phù hợp với hệ thống đang học rồi chạy ví dụ để đối chiếu kết quả. Mở từng link luyện tập để kiểm tra tiêu đề, ghi rõ link nào chưa xác minh được.
3. Chạy `npm run build`. Trên `npm run dev`, bấm qua từng bước, nhảy tới lui, thử EN, giao diện tối và khung khoảng 400 px.
4. Đánh dấu ✅ khi hoàn thành. Chỉ commit hoặc push khi được yêu cầu.

## Thứ tự làm (theo đợt)

| Đợt | Nội dung | Chương |
|---|---|---|
| 1 | Backend Runtime, Networking và Request Path | 01–03 |
| 2 | HTTP API, Frontend Essentials và Testing | 04–06 |
| 3 | SQL, Transaction, API Maintenance và Security | 07–11 |
| 4 | System Design Foundations, Cache, Rate Limiting và Queue | 12–15 |
| 5 | Observability, Reliability và Deployment | 16–18 |
| 6 | Distributed Systems và đồ án System Design | 19–21 |

---

# Cấp 1 — Nền tảng

### 01. Operating Systems cho Backend · Operating Systems for Backend Development · key `operating-systems` · Đợt 1

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `process-and-thread` | Process, Thread và Memory | Processes, threads, and memory | Hai thread chia sẻ vùng nhớ trong một process. Khi khởi động process thứ hai, mỗi process có address space riêng. | Chạy Node.js Worker Threads trên một SharedArrayBuffer rồi truyền giá trị sang Child Process. So kết quả giữa hai ranh giới bộ nhớ theo [Operating Systems: Three Easy Pieces][ostep]. | ✅ |
| 2 | `file-descriptor-and-io` | Blocking I/O và Event Loop | Blocking I/O and the event loop | Hai callback đã sẵn sàng nhưng callback thứ hai phải chờ khi callback đầu chạy tác vụ đồng bộ lâu. So với luồng dùng async I/O. | Chạy cùng một script Node.js ở chế độ sync và async, đối chiếu thứ tự callback I/O và Timer. | ✅ |
| 3 | `race-and-mutex` | Race Condition và Mutex | Race conditions and mutexes | Hai tác vụ đọc cùng một counter rồi ghi đè kết quả. Mutex giữ cặp đọc–ghi trong cùng critical section. | Dùng TypeScript và Node.js Worker Threads tái hiện Lost Update rồi đối chiếu Counter khi bảo vệ cả lượt tăng bằng Mutex theo [OSTEP][ostep]. | ✅ |

### 02. Computer Networking · Computer Networking · key `networking` · Đợt 1

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `ip-ports-sockets` | IP, Port và Socket | IP addresses, ports, and sockets | Hai server cùng IP nghe ở port 8080 và 8081. Client kết nối lần lượt tới từng socket. | Khởi động hai server local, đối chiếu địa chỉ và port bằng công cụ liệt kê socket của hệ điều hành. | ✅ |
| 2 | `tcp-and-udp` | TCP và UDP | TCP and UDP | TCP chuyển một byte stream qua kết nối. UDP giữ ranh giới từng datagram và ứng dụng tự xử lý mất gói nếu cần. | Dùng TypeScript với socket TCP và UDP trên loopback để đối chiếu cách Stream và Datagram giao dữ liệu theo [RFC 9293][tcp]. | ✅ |
| 3 | `tls-handshake` | TLS Handshake và Certificate | TLS handshakes and certificates | Client bắt tay với server local, kiểm tra certificate rồi gửi HTTP bên trong kết nối mã hóa. | Chạy OpenSSL server local với certificate thử nghiệm, đối chiếu kết nối thành công và hostname sai theo [TLS 1.3][tls]. | ✅ |

### 03. Đường đi của một request · The life of a request · key `request-path` · Đợt 1

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `one-request` | Theo chân một request | Follow one request | Trình duyệt tra DNS, mở kết nối rồi gửi `GET /orders/42` qua proxy đến app và DB. Phản hồi 200 đi ngược về. | Làm bài [Inspect network activity][devtools], xác định method, status và timing của một request. | ✅ |
| 2 | `dns-cache` | DNS Cache và TTL | DNS caching and TTL | Resolver nhận bản ghi có TTL 60 giây. Lần tra kế tiếp dùng lại bản ghi trong cache. Khi TTL hết, resolver tra lại. | Dùng `dig` kiểm tra TTL của một bản ghi A qua hai lượt, đánh dấu vai trò từng máy chủ theo [What is DNS?][dns]. | ✅ |
| 3 | `reverse-proxy` | Reverse Proxy và Load Balancing | Reverse proxies and load balancing | Bốn request đi qua proxy. Hai app instance nhận lượt xen kẽ theo round robin. | Dựng hai app local trả mã instance khác nhau và kiểm tra phân phối bằng [Using nginx as HTTP load balancer][nginx]. | ✅ |

### 04. HTTP API Design · HTTP API Design · key `http-api` · Đợt 2

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `methods-and-status` | HTTP Method và Status Code | Methods and status codes | Tạo đơn nhận 201, đọc đơn nhận 200, đọc mã đơn không tồn tại nhận 404. | Gọi ba endpoint local bằng `curl -i`, đối chiếu status, body và header `Location` theo [HTTP response status codes][http-status]. | ✅ |
| 2 | `validation-errors` | Input Validation và Error Response | Input validation and errors | JSON hỏng dừng ở bộ phân tích. JSON hợp lệ với `qty = 0` dừng ở bước kiểm tra dữ liệu. `qty = 2` tới hàm tạo đơn. | Mô tả hai phản hồi lỗi trong [OpenAPI Specification][openapi], rồi kiểm tra request sai không tạo đơn hàng. | ✅ |
| 3 | `cursor-pagination` | Cursor Pagination | Cursor pagination | Trang đầu trả ID 10, 9. Có đơn 11 mới chen vào. Trang tiếp theo dùng cursor 9 và trả 8, 7. | Viết endpoint lọc `id < cursor`, chèn đơn giữa hai lần gọi rồi kiểm tra trang sau trả đúng ID 8, 7 và không lặp ID. | ✅ |

### 05. Frontend Essentials · Frontend Essentials · key `frontend-essentials` · Đợt 2

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `ui-request-state` | UI State khi gọi API | UI state for API requests | Màn hình danh sách đơn chuyển qua loading rồi hiển thị dữ liệu, empty state hoặc error state theo phản hồi. | Dùng [Using the Fetch API][fetch] dựng màn hình đơn hàng và kiểm tra phản hồi thành công, danh sách rỗng, HTTP 500 và lỗi kết nối. | ✅ |
| 2 | `forms-and-validation` | Form, Validation và Accessibility | Forms, validation, and accessibility | Form tạo đơn chặn số lượng bằng 0 tại trình duyệt, hiển thị lỗi field từ API và khóa nút gửi khi request đang xử lý. | Dựng form có label, dùng bàn phím để gửi và kiểm tra thông báo lỗi ở cả client và server theo [Client-side form validation][form-validation]. | ✅ |
| 3 | `browser-origins-and-cors` | Browser Origin và CORS | Browser origins and CORS | Frontend và API chạy khác port. Browser gửi preflight cho POST JSON, sau đó gửi request thật khi policy cho phép. | Quan sát preflight trên hai server local bằng [Web Inspector Network Tab][webkit-network] hoặc DevTools tương đương, rồi kiểm tra phản hồi sau khi cấu hình origin cụ thể theo [Cross-Origin Resource Sharing][cors]. | ✅ |

### 06. Software Design và Testing · Software Design and Testing · key `testing` · Đợt 2

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `service-boundary` | Tách HTTP Handler khỏi nghiệp vụ | Separating HTTP from business logic | Handler đổi JSON thành dữ liệu đầu vào. Service tính tổng. Repository lưu đơn. Handler trả 201. | Gọi cùng hàm nghiệp vụ qua HTTP và từ một script với repository trong bộ nhớ, đối chiếu tổng tiền. | ✅ |
| 2 | `unit-tests` | Unit Test cho quy tắc nghiệp vụ | Unit-testing business rules | Ba giỏ hàng đưa hàm tính tiền qua các nhánh dưới ngưỡng, đúng ngưỡng và trên ngưỡng miễn phí giao hàng. | Viết ba ca kiểm thử bằng [Node.js Test runner][node-test], đổi điều kiện so sánh và quan sát ca nào thất bại. | ✅ |
| 3 | `integration-tests` | Integration Test qua HTTP | Integration tests over HTTP | Test gọi `POST /orders`, lấy ID phản hồi rồi gọi GET để đối chiếu dữ liệu lưu. | Khởi động app trên cổng tạm, chạy một ca tạo và đọc lại, một ca đầu vào sai. Kiểm tra trạng thái repository sau mỗi ca. | ✅ |

# Cấp 2 — Trung cấp

### 07. Relational Databases và SQL · Relational Databases and SQL · key `postgresql` · Đợt 3

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `schema-and-constraints` | Schema và Constraint | Tables and constraints | `orders` nối với `order_items` bằng khóa ngoại. DB từ chối dòng không có đơn cha hoặc có số lượng bằng 0. | Tạo hai bảng và kiểm tra từng điều kiện bị từ chối theo [PostgreSQL Constraints][pg-constraints]. | ✅ |
| 2 | `joins-and-aggregation` | JOIN và Aggregation | Joins and aggregation | Hai đơn có lần lượt 2 và 1 dòng hàng. JOIN tạo 3 dòng, GROUP BY thu về 2 dòng tổng tiền. | Dùng [PostgreSQL Tutorial][pg-tutorial] viết JOIN và GROUP BY, bổ sung một đơn rỗng rồi kiểm tra kết quả với LEFT JOIN. | ✅ |
| 3 | `index-and-explain` | Index và Query Plan | Indexes and query plans | Cùng một truy vấn theo khách hàng được đo trước và sau khi thêm index. Sơ đồ đặt hai kế hoạch thực tế cạnh nhau. | Nạp dữ liệu giả, so số dòng và buffer giữa hai lần `EXPLAIN (ANALYZE, BUFFERS)` theo [Using EXPLAIN][pg-explain]. | ✅ |
| 4 | `connection-pooling` | Connection Pooling và Pool Saturation | Connection pooling and pool saturation | Pool có 2 kết nối DB. Hai request giữ kết nối, request thứ ba đứng chờ cho tới khi một kết nối được trả về. | Dùng PostgreSQL và PgBouncer local, chạy 3 truy vấn đồng thời với pool 2 kết nối, kiểm tra `cl_waiting` và đo thời gian chờ theo [PgBouncer SHOW POOLS][pgbouncer]. | ✅ |

### 08. Transaction và Concurrency Control · Transactions and Concurrency Control · key `transactions` · Đợt 3

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `commit-and-rollback` | Commit và Rollback | Commit and rollback | Ghi đơn thành công nhưng ghi dòng hàng lỗi. Rollback đưa cả hai bảng về trạng thái ban đầu. | Chạy một transaction thành công và một transaction cố ý vi phạm constraint, rồi truy vấn lại cả hai bảng. | ✅ |
| 2 | `snapshot-isolation` | Isolation Level: mỗi lần đọc thấy gì? | What does each read see? | Phiên A đọc tồn kho 5. Phiên B cập nhật thành 4 và commit. Lần đọc lại ở A phụ thuộc isolation level. | Dùng hai phiên `psql` đối chiếu Read Committed và Repeatable Read theo [Transaction Isolation][pg-isolation]. | ✅ |
| 3 | `reserve-stock` | Concurrent Update khi hai đơn tranh món cuối | Reserving the last item | Hai request cùng mua món có tồn kho 1. UPDATE có điều kiện cho một request giữ hàng, request còn lại cập nhật 0 dòng. | Chạy hai giao dịch đồng thời trên DB local, xác nhận chỉ một đơn giữ hàng và tồn kho cuối bằng 0. Đối chiếu [Explicit Locking][pg-locking]. | ✅ |

### 09. Software Maintenance · Software Maintenance · key `software-maintenance` · Đợt 3

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `safe-refactor` | Refactoring có Regression Test | Refactoring with regression tests | Hai handler tính phí bằng cùng một quy tắc. Test giữ nguyên đầu ra khi gom logic vào một hàm. | Ghi test cho ba ca biên, refactor logic trùng và chạy lại cùng bộ test theo phần Testing của [Software Engineering at Google][google-swe]. | ✅ |
| 2 | `backward-compatible-api` | Backward Compatibility của API | Backward-compatible APIs | Client cũ và client mới đọc cùng phản hồi. Một field bổ sung đi qua cả hai, đổi tên field cũ làm hỏng contract test. | Chạy test hợp đồng của hai client trước và sau khi thêm field tùy chọn, rồi đổi tên một field để đối chiếu. | ✅ |
| 3 | `expand-contract-migration` | Expand–Contract Migration | Expand–contract migrations | Schema thêm cột, app ghi hai nơi, backfill, chuyển luồng đọc rồi bỏ cột cũ sau khi phiên bản cũ đã rời hệ thống. | Chạy hai phiên bản app local qua các pha, đối chiếu số dòng backfill và kết quả đọc theo [PostgreSQL Modifying Tables][pg-alter]. | ✅ |

### 10. Authentication và Authorization · Authentication and Authorization · key `access-control` · Đợt 3

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `session-cookie` | Session Cookie | Session cookies | Đăng nhập tạo session trên server và gửi cookie chứa ID. Request sau dùng ID để tìm session còn hạn. | Quan sát `Set-Cookie` và `Cookie` của app local theo [Using HTTP cookies][cookies], kiểm tra `Secure`, `HttpOnly` và `SameSite` theo cấu hình. | ✅ |
| 2 | `resource-authorization` | Authorization cho từng đơn | Per-resource authorization | Cùng một đơn đi qua kiểm tra quyền với ba người dùng: chủ đơn, tài khoản khác và nhân viên hỗ trợ. | Viết test cho ma trận quyền đã định, gồm cả các ca mặc định từ chối theo [OWASP Authorization Cheat Sheet][authorization]. | ✅ |
| 3 | `expire-and-revoke` | Session Expiration và Revocation | Session expiration and revocation | Hai phiên còn hạn. Logout thu hồi một phiên ngay, phiên kia tự hết hạn khi đồng hồ tới mốc. | Dùng đồng hồ giả kiểm tra request trước và sau logout, trước và sau TTL, theo [OWASP Session Management Cheat Sheet][sessions]. | ✅ |

### 11. Software Security và Privacy · Software Security and Privacy · key `software-security` · Đợt 3

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `trust-boundaries` | Threat Modeling với Trust Boundaries | Threat modeling with trust boundaries | Luồng tạo đơn đi qua browser, app và DB. Sơ đồ đánh dấu ranh giới, dữ liệu cần bảo vệ và kiểm tra quyền ở server. | Vẽ data flow cho API local và ghi ba security requirement có acceptance test. | ✅ |
| 2 | `secrets-and-least-privilege` | Secrets và Least Privilege | Secrets and least privilege | App chỉ nhận quyền đọc và ghi bảng cần thiết. Khi đổi credential, app chuyển sang credential mới trước khi thu hồi cái cũ. | Dùng credential giả trong môi trường local, xác nhận app đọc bảng cần dùng và bị từ chối ở bảng ngoài phạm vi theo [OWASP Secrets Management][secrets]. | ✅ |
| 3 | `data-minimization` | Data Minimization trong Log | Data minimization in logs | Hai phiên bản log của request đặt hàng đặt cạnh nhau. Bản sau giữ request ID và status, bỏ token và email. | Viết test xác nhận log vẫn tra cứu được bằng request ID và không chứa field nhạy cảm theo [OWASP Logging][logging]. | ✅ |

### 12. System Design Foundations · System Design Foundations · key `system-design-foundations` · Đợt 4

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `requirements-and-slo` | Requirements và SLO cho System Design | Requirements and SLOs for system design | Chuyển “đặt hàng nhanh và ổn định” thành luồng thành công, trường hợp hết hàng, mục tiêu p95 và mức độ sẵn sàng. | Viết acceptance criteria cho hai luồng và xác định cách đo một SLO theo [Implementing SLOs][slo]. | ✅ |
| 2 | `capacity-estimation` | Capacity Estimation từ lưu lượng | Capacity estimation from traffic | 864.000 request/ngày tương ứng 10 request/giây trung bình. Giờ cao điểm gấp 5 lần nâng tải lên 50 request/giây. | Ước lượng peak RPS, băng thông và dung lượng lưu với giả định kích thước payload, tỷ lệ ghi và thời gian lưu. Đối chiếu cách phân tích trong [Non-Abstract Large System Design][google-system-design]. | ✅ |
| 3 | `architecture-and-tradeoffs` | Architecture và Trade-off | Architecture and trade-offs | Cùng một yêu cầu tạo đơn được vẽ ở hai mô hình. Bản đầu đặt API và worker cùng tiến trình, bản sau tách worker để scale độc lập. | Vẽ hai phương án, ghi trade-off về độ phức tạp vận hành, khả năng scale và ảnh hưởng khi worker dừng. | ✅ |
| 4 | `scaling-and-failure-domains` | Horizontal Scaling và Failure Domains | Horizontal scaling and failure domains | Load Balancer chia tải cho 4 instance của một Stateless Service qua 2 zone. Một zone mất, Health Check loại 2 instance và tải dồn sang zone còn lại. | Mô phỏng hai zone, đo tỷ lệ lỗi và p95 trước và sau khi mất một zone, rồi tính tải mà các instance còn lại phải gánh theo [Managing Load][managing-load]. | ✅ |

### 13. Cache · Caching · key `caching` · Đợt 4

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `cache-aside` | Cache-aside | Cache-aside | Lượt đầu đọc giá sản phẩm bị miss, đọc DB rồi điền cache. Lượt sau đọc thẳng từ cache. | Xây cache đơn giản theo [Cache-Aside Pattern][cache-aside], đếm lượt đọc DB qua ba request cùng khóa. | ✅ |
| 2 | `ttl-and-invalidation` | TTL và Cache Invalidation khi ghi | TTL and invalidation on writes | Giá đổi từ 100 thành 120 khi TTL còn 40 giây. So sánh chờ hết TTL với xóa cache sau khi commit. | Dùng đồng hồ giả, kiểm tra giá trả về ngay sau khi đổi giá và sau thời điểm hết hạn của cả hai cách. | ✅ |
| 3 | `cache-stampede` | Cache Stampede khi nhiều request cùng miss | Cache stampedes | Tám request đến ngay sau khi một khóa hết hạn. Gom các lượt đọc cùng khóa để dùng chung một lần tải. | Bắn tám request song song vào app local rồi so số truy vấn DB trước và sau khi gộp lượt tải. | ✅ |

### 14. Rate Limiting · Rate Limiting · key `rate-limit` · Đợt 4

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `token-bucket` | Token bucket | Token bucket | Bucket tối đa 3 token, nạp 1 token/giây. Bốn request đến cùng lúc dùng hết 3 token, request cuối nhận 429. | Mô phỏng bằng đồng hồ giả theo [Build 5 Rate Limiters with Redis][redis-limit], kiểm tra request lúc 0 và 1 giây. | ✅ |
| 2 | `sliding-window-limit` | Rate Limiting bằng Sliding Window | Sliding window rate limits | Với ngưỡng 3 request/10 giây, cụm request ở giây 9 và 10 cho thấy khác biệt giữa cửa sổ cố định và cửa sổ trượt. | Phát lại cùng timestamp cho hai bộ giới hạn, ghi thứ tự request được chấp nhận theo [Build 5 Rate Limiters with Redis][redis-limit]. | ✅ |
| 3 | `limit-identity` | Chọn Rate Limit Key | Choosing a rate-limit key | Hai tài khoản chung IP dùng chung một bucket theo IP. Khóa theo tài khoản cấp mỗi người một bucket riêng. | Dùng hai tài khoản mô phỏng chung IP, so sánh số phản hồi 429 của từng tài khoản với hai cách chọn khóa. | ✅ |

### 15. Message Queue · Message Queues · key `queues` · Đợt 4

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `work-queue` | Work Queue cho tác vụ nền | Work queues | API nhận yêu cầu xuất báo cáo, trả 202 kèm ID. Worker nhận job và cập nhật kết quả sau. | Chạy [RabbitMQ Work Queues (JavaScript)][rabbit-work], thêm hai worker rồi ghi thứ tự nhận và hoàn thành job. | ✅ |
| 2 | `ack-and-redelivery` | ACK và Message Redelivery | Acknowledgements and redelivery | Worker lưu kết quả rồi dừng trước ACK. Broker giao lại cùng job ID, worker sau dùng khóa duy nhất để bỏ qua lần ghi trùng. | Dừng worker local trước ACK theo [RabbitMQ Work Queues (JavaScript)][rabbit-work], xác nhận job được giao lại và chỉ có một kết quả. | ✅ |
| 3 | `retry-and-dead-letter` | Retry và Dead-Letter Queue | Retries and dead-letter queues | Job lỗi tạm thời đi qua hai lần chờ. Hết số lần thử, message đi qua dead-letter exchange tới hàng đợi lỗi. | Chạy một job tự phục hồi và một job luôn lỗi, kiểm tra hàng đợi đích của từng job với [Dead Letter Exchanges][rabbit-dlx]. | ✅ |

# Cấp 3 — Nâng cao

### 16. Observability · Observability · key `observability` · Đợt 5

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `structured-logs` | Structured Logging | Structured logging | Hai request chạy xen kẽ. Lọc log JSON theo request ID để khôi phục thứ tự xử lý của một request. | Gửi hai request đồng thời và dùng `jq` lọc theo request ID, kiểm tra mỗi dòng có tên sự kiện và thời điểm. | ✅ |
| 2 | `trace-and-spans` | Trace và Span | Traces and spans | Request 240 ms có span DB chiếm 180 ms. Sơ đồ cho thấy khoảng chờ nằm trong span nào. | Gắn span HTTP và DB cho app local, tạo một truy vấn chậm có chủ đích rồi xác định phần chậm theo [OpenTelemetry Signals][otel]. | ✅ |
| 3 | `sli-and-slo` | SLI, SLO và Error Budget | SLIs, SLOs, and error budgets | 10.000 request, SLO thành công 99,9%, có 7 request lỗi nên còn ngân sách 3 lỗi trong cửa sổ đo. | Tính lại SLI và ngân sách lỗi từ hai tập log mẫu, ghi rõ mẫu số và cửa sổ đo theo [Implementing SLOs][slo]. | ✅ |
| 4 | `metrics-and-alerting` | Metrics và SLO Alerting | Metrics and SLO alerting | Dashboard đặt request rate, error rate, p95 và số request chờ DB cạnh nhau. Alert dựa trên tốc độ tiêu hao Error Budget. | Tạo một đợt lỗi ngắn và một đợt lỗi kéo dài trong môi trường local. Ghi các metric và đối chiếu khi nào alert bật theo [Alerting on SLOs][slo-alerting]. | ✅ |

### 17. Reliability, Overload Control và Recovery · Reliability, Overload Control and Recovery · key `resilience` · Đợt 5

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `timeout-budget` | Chia Timeout Budget | Timeout budgets | Request có 500 ms. App xử lý 80 ms trước khi gọi dịch vụ kho. Deadline còn 420 ms, kể cả thời gian chuẩn bị phản hồi. | Thêm timeout vào hai dịch vụ local, ép dịch vụ kho xử lý chậm rồi đo tổng thời gian theo [Timeouts, retries, and backoff with jitter][aws-retries]. | ✅ |
| 2 | `backoff-and-jitter` | Retry, Backoff và Jitter | Retries, backoff, and jitter | Năm client gặp lỗi cùng lúc. Backoff cố định làm chúng thử lại đồng loạt, jitter rải lượt thử lại theo thời gian. | Mô phỏng với seed cố định, so số lượt thử lại dồn vào mỗi khoảng thời gian theo [Timeouts, retries, and backoff with jitter][aws-retries]. | ✅ |
| 3 | `bounded-concurrency` | Bounded Concurrency khi quá tải | Bounded concurrency | Hai worker xử lý song song, hàng chờ giữ tối đa ba job. Job thứ sáu đến cùng lúc bị từ chối sớm. | Gửi sáu job đồng thời khi worker chưa hoàn thành job nào, kiểm tra số job đang chạy, chờ và bị từ chối. | ✅ |
| 4 | `backup-and-restore` | Backup, Restore và Disaster Recovery | Backup, restore, and disaster recovery | Backup lúc 12:00, dữ liệu nguồn không còn dùng được lúc 12:03. Restore từ backup vào DB khác, rồi đối chiếu mốc dữ liệu và thời gian kiểm tra dịch vụ. | Backup và restore dữ liệu mẫu vào DB local riêng. Ghi mức mất dữ liệu và thời gian khôi phục thực đo, rồi so với RPO/RTO đã đặt theo [PostgreSQL Backup and Restore][pg-backup] và [AWS Disaster Recovery][disaster-recovery]. | ✅ |

### 18. CI/CD và Deployment · CI/CD and Deployment · key `deployment` · Đợt 5

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `compose-environment` | Chạy App và Database bằng Docker Compose | App and database with Docker Compose | App đợi DB sẵn sàng. Khởi tạo lại container DB thì dữ liệu vẫn nằm trong volume. | Làm [Docker Compose Quickstart][compose], áp dụng vào app và DB local rồi kiểm tra dữ liệu sau khi tạo lại container. | ✅ |
| 2 | `ci-pipeline` | CI Pipeline cho mỗi thay đổi | CI for each change | Pipeline cài dependencies, chạy test rồi build. Test thất bại chặn bước build. | Tạo workflow theo [Quickstart for GitHub Actions][actions], kiểm tra kết quả với một thay đổi hợp lệ và một test cố ý thất bại. | ✅ |
| 3 | `rolling-release` | Rolling Update và Rollback | Rolling updates and rollback | Ba replica chạy v1. Pod v2 không pull được image thử nghiệm nên rollout chưa hoàn tất. Rollback đưa deployment về v1. | Dùng cụm local làm ví dụ [Kubernetes Deployments][k8s-deploy], quan sát rollout status và đối chiếu image sau rollback. | ✅ |

### 19. Distributed Data · Distributed Data · key `distributed-data` · Đợt 6

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `replica-lag` | Replica Lag sau khi ghi | Replica lag | Primary ghi trạng thái `paid`. Replica trả `pending` cho tới khi nhận và áp dụng bản ghi mới. | Mô phỏng độ trễ áp dụng 2 giây, so sánh đọc sau ghi trên primary và replica theo [Log-Shipping Standby Servers][pg-standby]. | ✅ |
| 2 | `shard-key` | Chọn Shard Key | Choosing a shard key | Hai cách chia 24 đơn vào 3 shard. Một khách nhiều đơn tạo shard nóng khi chia theo khách hàng. | Dùng dữ liệu giả đếm số đơn theo shard với hai cách chia, rồi đếm số shard phải hỏi để lấy lịch sử của một khách. | ✅ |
| 3 | `reshard-slots` | Resharding theo Hash Slot | Resharding with hash slots | Ba node chia slot. Thêm node thứ tư rồi chuyển một dải slot cùng các key thuộc dải đó. | Mô phỏng gán slot theo [Scale with Redis Cluster][redis-cluster], ghi những key phải di chuyển và những key giữ nguyên vị trí. | ✅ |
| 4 | `storage-and-consistency` | Storage Selection và Consistency | Storage selection and consistency | Relational DB giữ đơn cần Transaction, Key-Value Store phục vụ tra cứu theo khóa, Object Storage giữ file báo cáo. Luồng đọc đơn ngay sau khi ghi cần Read-your-writes, còn bộ đếm báo cáo có thể cập nhật trễ. | Lập bảng access pattern và yêu cầu Consistency cho ba luồng. Mô phỏng replica chậm và xác định luồng nào cần đọc primary theo [AWS Storage Guidance][storage-guide] và [Read Consistency][read-consistency]. | ✅ |

### 20. Distributed Workflows · Distributed Workflows · key `distributed-workflows` · Đợt 6

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `idempotency-key` | Idempotency Key cho thao tác tạo đơn | Idempotency keys for order creation | Lần gửi đầu commit nhưng phản hồi bị mất. Client gửi lại cùng khóa và nhận ID đơn cũ. | Gửi hai request đồng thời dùng cùng khóa và payload, kiểm tra cả hai trả về cùng ID và DB chỉ có một đơn. | ✅ |
| 2 | `transactional-outbox` | Transactional Outbox cho đơn và sự kiện | Transactional outbox | Ghi đơn và dòng outbox trong cùng transaction. Publisher gửi sự kiện sau commit và có thể gửi lại nếu dừng giữa chừng. | Dừng publisher vào hai thời điểm theo [Transactional outbox pattern][aws-outbox], xác nhận sự kiện vẫn được gửi và consumer xử lý trùng đúng. | ✅ |
| 3 | `saga-compensation` | Saga và Compensation khi thanh toán lỗi | Compensating failed workflow steps | Đã giữ hàng, thanh toán thất bại. Saga nhả hàng rồi cập nhật đơn sang trạng thái hủy. | Mô phỏng lỗi thanh toán theo [Saga Design Pattern][azure-saga], chạy lại bước bù trừ và kiểm tra tồn kho chỉ được hoàn một lần. | ✅ |

### 21. System Design cho dịch vụ đặt hàng · System Design for an Order Service · key `system-design` · Đợt 6

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `order-service-design` | System Design từ yêu cầu đến kiến trúc | From requirements to system design | So hai phương án gửi thông báo đồng bộ và qua Queue dưới cùng yêu cầu latency và reliability. Đánh dấu luồng ghi, luồng đọc và phần việc nền. | Vẽ hai sơ đồ, ước lượng tải giờ cao điểm và viết một Architecture Decision Record (ADR) nêu phương án đã chọn, trade-off và điều kiện xem xét lại. | ✅ |
| 2 | `load-and-bottleneck` | Load Testing và tìm Bottleneck | Load testing and bottlenecks | Tăng từ 20 lên 100 request/giây. Đặt p95, tỷ lệ lỗi và thời gian chờ kết nối DB trên cùng dòng thời gian. | Chạy hai mức tải bằng [Running k6][k6], lưu số đo và giải thích nút thắt dựa trên trace hoặc metric thu được. | ✅ |
| 3 | `incident-recovery` | Incident Response và phục hồi | Incident response and recovery | Worker dừng, số job chờ tăng. Worker trở lại và xử lý tồn đọng. Theo dõi thời gian phục hồi và kết quả bị giao trùng. | Tắt worker local trong 30 giây, đo độ dài hàng chờ và thời gian xử lý hết, xác nhận không mất đơn hay ghi trùng kết quả. | ✅ |

---

## Ghi chú

- Catalog dựng cây SWE từ tài liệu này. Bài có file `.ts` sẽ xuất hiện ở đường dẫn tương ứng.
- Bài thực hành chạy trên app và dữ liệu mẫu local. Tài liệu đi kèm hỗ trợ cách làm, còn yêu cầu và kết quả cần kiểm tra nằm trong cột Luyện tập.

[devtools]: https://developer.chrome.com/docs/devtools/network/
[dns]: https://www.cloudflare.com/learning/dns/what-is-dns/
[nginx]: https://nginx.org/en/docs/http/load_balancing.html
[http-status]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
[openapi]: https://spec.openapis.org/oas/v3.1.0.html
[node-test]: https://nodejs.org/api/test.html
[pg-constraints]: https://www.postgresql.org/docs/current/ddl-constraints.html
[pg-tutorial]: https://www.postgresql.org/docs/current/tutorial.html
[pg-explain]: https://www.postgresql.org/docs/current/using-explain.html
[pg-isolation]: https://www.postgresql.org/docs/current/transaction-iso.html
[pg-locking]: https://www.postgresql.org/docs/current/explicit-locking.html
[cache-aside]: https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside
[redis-limit]: https://redis.io/tutorials/howtos/ratelimiting/
[rabbit-work]: https://www.rabbitmq.com/tutorials/tutorial-two-javascript
[rabbit-dlx]: https://www.rabbitmq.com/docs/dlx
[cookies]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies
[authorization]: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
[sessions]: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
[otel]: https://opentelemetry.io/docs/concepts/signals/
[slo]: https://sre.google/workbook/implementing-slos/
[aws-retries]: https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter
[compose]: https://docs.docker.com/compose/gettingstarted/
[actions]: https://docs.github.com/en/actions/get-started/quickstart
[k8s-deploy]: https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
[pg-standby]: https://www.postgresql.org/docs/current/warm-standby.html
[redis-cluster]: https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/
[aws-outbox]: https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html
[azure-saga]: https://learn.microsoft.com/en-us/azure/architecture/patterns/saga
[k6]: https://grafana.com/docs/k6/latest/get-started/running-k6/
[swebok]: https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf
[cs2023]: https://csed.acm.org/knowledge-areas/
[google-careers]: https://www.google.com/about/careers/applications/jobs/results/109116638069957318-software-engineer-ii-early-career
[google-swe]: https://abseil.io/resources/swe-book
[webkit-network]: https://webkit.org/web-inspector/network-tab/
[ostep]: https://pages.cs.wisc.edu/~remzi/OSTEP/
[tcp]: https://www.rfc-editor.org/rfc/rfc9293.html
[tls]: https://datatracker.ietf.org/doc/html/rfc8446
[pg-alter]: https://www.postgresql.org/docs/current/ddl-alter.html
[secrets]: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
[logging]: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
[fetch]: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
[form-validation]: https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation
[cors]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
[google-system-design]: https://sre.google/workbook/non-abstract-design/
[pgbouncer]: https://www.pgbouncer.org/usage.html
[managing-load]: https://sre.google/workbook/managing-load/
[slo-alerting]: https://sre.google/workbook/alerting-on-slos/
[pg-backup]: https://www.postgresql.org/docs/current/backup.html
[disaster-recovery]: https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13.html
[storage-guide]: https://docs.aws.amazon.com/wellarchitected/latest/framework/perf03-bp01.html
[read-consistency]: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html
