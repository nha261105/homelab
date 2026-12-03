# Lộ trình AI — Applied AI for Software Engineers

Lộ trình dành cho SWE muốn tự xây và đánh giá tính năng AI. Ví dụ xuyên suốt là dịch vụ đặt hàng của HomeLab: phân loại ticket hỗ trợ, dự báo nhu cầu và hỏi đáp chính sách. Mỗi phần có một Baseline để đối chiếu kết quả trước khi đổi model hoặc tăng độ phức tạp.

| Cấp | Mục tiêu | Chương | Số bài |
|---|---|---|---|
| **1. Nền tảng** | Chuẩn bị dữ liệu, huấn luyện và đánh giá model ML nhỏ, dự báo Time Series | 01–04 | 14 |
| **2. Trung cấp** | Tích hợp LLM, xây Retrieval và RAG, xác định nguồn lỗi bằng Evaluation | 05–09 | 15 |
| **3. Nâng cao** | Kiểm tra tính năng AI trước khi release, theo dõi sau triển khai và thử Fine-tuning | 10–12 | 10 |
|   | **Tổng** | **12 chương** | **39** |

## Cách dùng

- **Trạng thái** — ✅ xong · 🚧 đang làm · ⬜ chưa làm.
- **Tiêu đề chương** có dạng ``### NN. Tên tiếng Việt · English name · key `key` · Đợt N``. Giữ định dạng tiêu đề và bảng như roadmap CP.
- **Đường dẫn bài** — `src/lessons/ai/{key chương}/{slug}.ts` → `/vi/ai/{key chương}/{slug}`. Giữ các cặp key/slug đã có trong catalog.
- **Sơ đồ** ghi dữ liệu mẫu và thay đổi người học cần quan sát. **Luyện tập** ghi việc cần thực hiện và kết quả cần đối chiếu.
- Bài dùng chung layout và điều khiển scene với CP và SWE. Nội dung dùng Python, pandas, scikit-learn hoặc công cụ phù hợp với mô hình. Bản VI giải thích bằng tiếng Việt và giữ thuật ngữ tiếng Anh như Data Leakage, Backtesting, Embeddings, RAG và Fine-tuning.
- Dùng dữ liệu giả lập hoặc công khai. Học Tokenization, Attention và cách dùng model ở mức cần để giải thích kết quả. Pretraining từ đầu và tối ưu GPU thuộc phần đọc thêm. Phần Fine-tuning dùng một lab LoRA với model nhỏ.

## Chạy các ví dụ Python

Tạo môi trường Python 3.12 trong thư mục lab, rồi chép code từ bài cần chạy vào file `.py`. Các thư viện này dùng cho lab Python riêng.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install numpy pandas scikit-learn jsonschema tokenizers
```

Với lab LoRA trên Linux, dùng cấu hình CPU đã kiểm chứng. Chạy bài train và bài Evaluation trong cùng thư mục để bài sau đọc được Adapter.

```sh
python -m pip install --index-url https://download.pytorch.org/whl/cpu 'torch==2.8.0+cpu'
python -m pip install 'peft==0.17.1' 'transformers==4.55.4'
```

## Checklist cho mỗi bài

1. Chốt một ý tưởng, một ví dụ có dữ liệu cụ thể và 5–9 bước. Mỗi bước cho thấy một thay đổi trong dữ liệu, dự đoán hoặc metric.
2. Viết VI/EN, dựng scene bằng shape sẵn có và chạy ví dụ để đối chiếu số liệu. Ghi rõ seed, cách chia dữ liệu và Baseline khi chúng ảnh hưởng tới kết quả. Mở từng link luyện tập để kiểm tra tiêu đề, ghi rõ link chưa xác minh được.
3. Chạy `npm run build`. Trên `npm run dev`, đi qua từng bước, nhảy tới lui, thử EN, giao diện tối và khung khoảng 400 px.
4. Đánh dấu ✅ khi hoàn thành. Chỉ commit hoặc push khi được yêu cầu.

## Thứ tự làm (theo đợt)

| Đợt | Nội dung | Chương |
|---|---|---|
| 1 | Data Fundamentals và ML Fundamentals | 01–02 |
| 2 | Time Series và Forecasting | 03–04 |
| 3 | LLM Fundamentals và LLM Integration | 05–06 |
| 4 | Embeddings, Retrieval, RAG và RAG Evaluation | 07–09 |
| 5 | AI Production và đồ án ứng dụng | 10–11 |
| 6 | Fine-tuning và đánh giá trước–sau | 12 |

---

# Cấp 1 — Nền tảng

### 01. Data Fundamentals · Data Fundamentals · key `data-fundamentals` · Đợt 1

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `features-and-labels` | Feature và Label trong bài toán dự đoán | Features and labels in prediction | Bảng ticket tách trường có lúc tiếp nhận khỏi nhãn nhóm hỗ trợ do nhân viên xác nhận sau đó | Tạo bảng 6 ticket giả, chọn một Label và liệt kê các Feature thật sự có tại thời điểm dự đoán theo [Google ML Crash Course][mlcc] | ✅ |
| 2 | `data-quality` | Missing Value, Duplicate và sai kiểu | Missing values, duplicates, and incorrect types | Sáu dòng CSV có một ID trùng, một giá trị thiếu và một số lưu dưới dạng chuỗi | Làm sạch bằng pandas, ghi số dòng và số giá trị thiếu trước–sau theo [Working with missing data][pandas-missing] | ✅ |
| 3 | `prediction-time-and-leakage` | Prediction Time và Data Leakage | Prediction time and data leakage | Timeline từ lúc nhận đơn tới lúc giao, cột ngày giao thực tế chỉ xuất hiện sau mốc cần dự đoán | Đánh dấu Feature dùng được ở mốc đặt hàng và mốc xuất kho, rồi giải thích vì sao kết quả đo với Feature tương lai có thể quá lạc quan theo [Common pitfalls][sklearn-pitfalls] | ✅ |

### 02. ML Fundamentals · Machine Learning Fundamentals · key `ml-fundamentals` · Đợt 1

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `train-validation-test` | Train, Validation và Test Split | Train, validation, and test splits | Hai ticket của cùng khách được giữ trong một nhóm khi chia dữ liệu. Transformer tiền xử lý chỉ fit trên Train | Dùng group split và một scikit-learn Pipeline. Xác nhận không có khách trùng giữa các tập và Test chỉ dùng sau khi chốt model. [Common pitfalls][sklearn-pitfalls] | ✅ |
| 2 | `regression-baseline` | Linear Regression và Baseline | Linear regression and a baseline | Ước lượng phút đóng gói theo số món. So dự đoán của hằng số trung vị và đường hồi quy trên cùng tập giữ lại | Fit DummyRegressor và LinearRegression, tính MAE theo phút và xem nhóm đơn nào còn sai nhiều. [Metrics and scoring][sklearn-metrics] | ✅ |
| 3 | `classification-probability` | Classification và xác suất dự đoán | Classification and predicted probabilities | Logistic Regression biến Feature của đơn thành xác suất giao trễ. Dự đoán đổi khi điểm đi qua Threshold | Chạy LogisticRegression trên dữ liệu giả và in probability cùng nhãn của ba đơn tiêu biểu. [Google ML Crash Course][mlcc] | ✅ |
| 4 | `threshold-and-metrics` | Threshold, Precision và Recall | Thresholds, precision, and recall | Hai ngưỡng 0,3 và 0,7 tạo hai Confusion Matrix với cùng tập nhãn | Thử hai Threshold trên Validation, so Precision và Recall rồi chọn ngưỡng theo chi phí bỏ sót và báo nhầm. [Metrics and scoring][sklearn-metrics] | ✅ |
| 5 | `error-analysis` | Error Analysis theo nhóm dữ liệu | Error analysis by data slice | Hai vùng giao hàng có số mẫu khác nhau. Chỉ số tổng hợp che khuất nhóm ít mẫu có Recall thấp | Lập bảng metric theo vùng, kèm số mẫu mỗi nhóm, rồi liệt kê các lỗi cần đọc lại trước khi đổi model. [Metrics and scoring][sklearn-metrics] | ✅ |

### 03. Time Series Foundations · Time Series Foundations · key `time-series` · Đợt 2

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `time-index-and-horizon` | Time Index và Forecast Horizon | Time index and forecast horizon | Trục số đơn theo ngày có một ngày thiếu dữ liệu và một ngày thật sự có 0 đơn. Mốc dự báo mở Horizon 7 ngày | Tạo chuỗi ngày đều, đánh dấu missing và zero riêng rồi xác định thông tin được biết tại ngày chốt. [Forecasting toolbox][forecast-toolbox] | ✅ |
| 2 | `naive-and-seasonal-naive` | Naive và Seasonal Naive Baseline | Naive and seasonal naive baselines | Dự báo thứ Hai bằng ngày gần nhất hoặc bằng đúng thứ Hai tuần trước | Tính hai Baseline trên dữ liệu có chu kỳ 7 ngày, so MAE và ghi rõ cách xử lý khi lịch sử chưa đủ. [Forecasting toolbox][forecast-toolbox] | ✅ |
| 3 | `lags-and-rolling-features` | Lag và Rolling Features | Lag and rolling features | Một cửa sổ 7 ngày trượt tới ngày cần dự báo. Giá trị của ngày đang dự báo bị loại khỏi trung bình | Tạo Lag 1, Lag 7 và Rolling Mean có dịch bằng pandas rồi kiểm tra một dòng bằng tay. [Common pitfalls][sklearn-pitfalls] | ✅ |

### 04. Forecasting và Backtesting · Forecasting and Backtesting · key `forecasting` · Đợt 2

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `walk-forward-backtesting` | Walk-forward Backtesting | Walk-forward backtesting | Ba mốc dự báo nối tiếp, mỗi lần chỉ train trên lịch sử trước mốc và đo trên Horizon sau mốc | Dùng TimeSeriesSplit trên dữ liệu cách đều, in ngày đầu và cuối từng fold, xác nhận Train luôn trước Validation. [TimeSeriesSplit][time-series-split] | ✅ |
| 2 | `forecast-model-comparison` | So model Lag Features với Seasonal Naive | Comparing a lag-feature model with seasonal naive | Hai đường dự báo chồng lên Actuals trong cùng các fold. Cột MAE tách theo từng Horizon | Train model cho Horizon đã chọn với Lag Features và so MAE với Seasonal Naive trên cùng các mốc dự báo. [Forecasting toolbox][forecast-toolbox] | ✅ |
| 3 | `prediction-intervals` | Prediction Interval và Coverage | Prediction intervals and coverage | Bốn điểm Actual được vẽ cạnh khoảng dự báo, ba điểm nằm bên trong | Tạo khoảng từ sai số trên tập Calibration riêng, đo Coverage và độ rộng trên dữ liệu giữ lại rồi ghi giả định của cách làm. [Forecasting toolbox][forecast-toolbox] | ✅ |

# Cấp 2 — Trung cấp

### 05. LLM Fundamentals và Attention · LLM Fundamentals and Attention · key `attention` · Đợt 3

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `tokens-and-context-window` | Tokenization và Context Window | Tokenization and context windows | Hai câu cùng số từ cho số Token khác nhau. System Prompt, lịch sử và Context cùng dùng ngân sách dành cho lượt gọi | Dùng Tokenizer của model thử nghiệm để đếm hai câu, sau đó dành chỗ cho output và quyết định phần Context nào giữ lại. [Hugging Face LLM Course][hf-llm] | ✅ |
| 2 | `self-attention` | Self-Attention từng bước | Self-attention step by step | Ba Token đi qua Q, K, V, ma trận điểm, Softmax theo hàng và Weighted Sum | Chạy NumPy với Q, K, V nhỏ, in shape ở từng bước và xác nhận tổng trọng số mỗi hàng gần bằng 1. [Attention Is All You Need][transformer] | ✅ |
| 3 | `next-token-and-decoding` | Next-Token Prediction và Decoding | Next-token prediction and decoding | Một phân phối ba Token đổi khi thay Temperature, rồi vòng lặp thêm Token được chọn vào Context | Dùng một vector Logits cố định để so Greedy và Sampling với seed, ghi điều kiện dừng. [Hugging Face LLM Course][hf-llm] | ✅ |

### 06. LLM Integration · LLM Integration · key `llm-integration` · Đợt 3

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `prompt-and-few-shot` | Prompt và Few-Shot Baseline | Prompts and a few-shot baseline | Cùng ticket qua Prompt mô tả nhãn và Prompt có hai ví dụ, rồi so kết quả trên bộ test riêng | Phân loại một bộ ticket giả lập với hai Prompt, giữ nguyên model và bộ Test rồi xem lỗi đổi ở nhãn nào. [Hugging Face LLM Course][hf-llm] | ✅ |
| 2 | `structured-output` | Structured Output và Schema Validation | Structured output and schema validation | Ba phản hồi trích xuất mã đơn đi qua Parser và JSON Schema. Một phản hồi thiếu trường, một phản hồi sai kiểu | Viết schema yêu cầu `order_id` và `category`, chạy ba fixture và kiểm tra lỗi validation. [JSON Schema object][json-schema] | ✅ |
| 3 | `timeouts-and-fallbacks` | Timeout, Retry và Fallback | Timeouts, retries, and fallbacks | Ba lượt gọi model: kết quả hợp lệ, quá deadline, và output sai schema. Hai lượt lỗi chuyển sang xử lý dự phòng | Dùng Mock Model để tái hiện 3 ca. Xác nhận retry có giới hạn và app chuyển ticket sang duyệt thủ công khi hết deadline. [AI Risk Management Framework][nist-ai] | ✅ |

### 07. Embeddings và Retrieval · Embeddings and Retrieval · key `embeddings` · Đợt 4

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `cosine` | Cosine Similarity | Cosine similarity | Query `[1,0]` so với `[0.8,0.6]` và `[0,1]`, cho điểm cosine 0,8 và 0 | Tính bằng NumPy với ba vector khác vector 0. Nhân một vector với hệ số dương rồi kiểm tra điểm cosine vẫn giữ. [scikit-learn cosine_similarity][cosine-similarity] | ✅ |
| 2 | `keyword-vector-hybrid` | Keyword, Vector và Hybrid Search | Keyword, vector, and hybrid search | Query mã SKU hưởng lợi từ Keyword Search. Query diễn đạt lại chính sách dùng Vector Search. Hybrid hợp nhất hai danh sách xếp hạng | Dùng cùng bộ tài liệu và query có nhãn liên quan để so Top-k của ba cách, sau đó đọc các kết quả bị bỏ sót. [RAG overview][rag-overview] | ✅ |
| 3 | `top-k-and-retrieval-recall` | Top-k và Retrieval Recall | Top-k and retrieval recall | Hai đoạn liên quan trong Gold Set, Top-3 tìm được một nên Recall@3 bằng 0,5 | Tính Recall@1 và Recall@3 trên vài câu hỏi. Báo riêng câu hỏi không có đoạn liên quan. [Sentence Transformers Evaluation][retrieval-evaluation] | ✅ |

### 08. RAG Pipeline · RAG Pipeline · key `rag` · Đợt 4

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `rag-pipeline` | Pipeline RAG từ câu hỏi đến nguồn | A RAG pipeline from question to source | Câu hỏi đổi trả đi qua Retriever, Context Assembly và Generator. Output chỉ ra ID đoạn chứa chính sách | Dựng pipeline nhỏ trên ba tài liệu giả, in ID đoạn ở từng khâu và tìm câu trả lời trong nguồn được dùng. [RAG overview][rag-overview] | ✅ |
| 2 | `chunking-and-indexing` | Chunking, Metadata và Indexing | Chunking, metadata, and indexing | Một điều khoản bị cắt giữa hai Chunk. Cách chia theo heading giữ câu quy định cùng tiêu đề và phiên bản | Tạo hai kiểu Chunk trên cùng tài liệu, lưu `source_id` và `version` rồi thử tìm điều khoản bằng cùng query. [RAG overview][rag-overview] | ✅ |
| 3 | `grounded-answers-and-abstention` | Citation, Grounding và Abstention | Citations, grounding, and abstention | Một câu có đoạn hỗ trợ và một câu không có. Hệ thống trả câu có nguồn hoặc nêu rằng tài liệu chưa đủ | Tạo hai case đối chiếu. Kiểm tra Citation mở đúng đoạn, cảnh báo hoặc chuyển duyệt khi nguồn chưa hỗ trợ câu trả lời. [RAG overview][rag-overview] | ✅ |

### 09. RAG Evaluation · RAG Evaluation · key `rag-evaluation` · Đợt 4

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `rag-eval-dataset` | Eval Dataset và Gold Evidence | Evaluation datasets and gold evidence | Bộ câu hỏi có Answerable, Unanswerable và hai cách diễn đạt cùng một ý. Câu có đáp án trỏ tới bằng chứng | Tạo 12 câu từ kho chính sách giả, gán ID đoạn liên quan và giữ một phần câu hỏi cho lần đánh giá cuối. [RAG overview][rag-overview] | ✅ |
| 2 | `retrieval-vs-generation-errors` | Tách lỗi Retrieval và Generation | Separating retrieval and generation failures | Hai câu sai. Một câu thiếu đúng đoạn ở Top-k, câu kia nhận đúng đoạn nhưng trích sai thời hạn | Gán nhãn lỗi cho từng câu. Chạy lại với Gold Evidence để kiểm tra model trả lời thế nào khi đã có nguồn đúng. [RAG overview][rag-overview] | ✅ |
| 3 | `rag-eval-regression` | RAG Regression Test | RAG regression testing | Đổi một tham số Retrieval, rồi so Recall@k, tỷ lệ câu bám nguồn và số ca Abstention sai theo nhóm câu hỏi | Chạy hai cấu hình trên cùng Eval Dataset, đọc lại các câu bị Regression và chọn cấu hình theo tiêu chí đã chốt. [Google Rules of ML][rules-ml] | ✅ |

# Cấp 3 — Nâng cao

### 10. AI Production · AI Production · key `ai-production` · Đợt 5

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `latency-cost-and-traces` | Latency, Token Cost và Trace | Latency, token cost, and traces | Trace chia thời gian thành Retrieval, Generation và tổng. Bảng ghi Input/Output Token riêng để tính cost | Dùng tập trace mẫu của nhiều request để tính p95 và chi phí theo bảng giá giả định, rồi xác định khâu chiếm phần lớn thời gian. [Google Rules of ML][rules-ml] | ✅ |
| 2 | `versioning-and-release-gates` | Model Version và Release Gate | Model versions and release gates | Hai release dùng cùng model nhưng khác Prompt và Index. Gate giữ bản cũ khi Grounding giảm | Ghi phiên bản Model, Prompt, Index và Dataset. Chạy cùng Eval Suite trước khi đổi cấu hình và thử rollback. [Google Rules of ML][rules-ml] | ✅ |
| 3 | `drift-and-human-review` | Data Drift và Human Review | Data drift and human review | Phân bố ticket đổi sau khi có nhóm yêu cầu mới. Mẫu không tự tin được chuyển tới nhân viên | Dùng hai lô fixture, so tỷ lệ nhãn và tỷ lệ chuyển duyệt. Viết điều kiện lấy mẫu gán nhãn lại để đo chất lượng. [AI Risk Management Framework][nist-ai] | ✅ |
| 4 | `privacy-and-retrieval-permissions` | Privacy và quyền truy cập trong Retrieval | Privacy and access control in retrieval | Hai tài khoản có quyền khác nhau. Matcher chỉ đưa đoạn tài liệu được phép vào Context của từng tài khoản | Viết test với một tài liệu chung và một tài liệu nội bộ, kiểm tra nội dung và Citation không vượt quyền. Dùng dữ liệu giả trong Log. [RAG overview][rag-overview] · [AI Risk Management Framework][nist-ai] | ✅ |

### 11. Đồ án AI cho dịch vụ đặt hàng · Order Service AI Capstone · key `ai-capstone` · Đợt 5

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `order-demand-forecast` | Đồ án Forecast số đơn | Order demand forecasting project | Lịch sử số đơn đi qua Baseline, model Lag Features, Backtesting và bảng lỗi theo Horizon | Chọn cách dự báo 7 ngày, báo MAE theo Horizon và Coverage của khoảng dự báo. Ghi khi nào Seasonal Naive đáng giữ. [Forecasting toolbox][forecast-toolbox] | ✅ |
| 2 | `returns-policy-assistant` | Trợ lý RAG chính sách đổi trả | RAG assistant for returns policy | Query đi qua kho tài liệu theo phiên bản, Retriever, Citation và Gate từ bộ câu hỏi đánh giá | Xây bản hỏi đáp trên chính sách giả, đo Recall@k, đọc lại lỗi Grounding và kiểm tra ca không có đáp án. [RAG overview][rag-overview] | ✅ |
| 3 | `capstone-release-review` | Release Review cho tính năng AI | Release review for an AI feature | Cùng build chạy qua Quality Gate, Latency Budget và luồng fallback trước khi release | Chọn một trong hai đồ án, ghi kết quả, giới hạn đã biết, ngưỡng rollout và tiêu chí quay về Baseline. [Google Rules of ML][rules-ml] | ✅ |

### 12. Fine-tuning với LoRA · Fine-tuning with LoRA · key `fine-tuning` · Đợt 6

| # | slug | Tên bài (VI) | Name (EN) | Sơ đồ | Luyện tập | |
|---|---|---|---|---|---|---|
| 1 | `when-to-fine-tune` | Chọn bài toán cần Fine-tuning | Choosing a fine-tuning task | Một ticket cần nhãn theo taxonomy riêng, một câu hỏi cần chính sách mới. Bảng quyết định ghi mục tiêu, dữ liệu và Baseline | So quy tắc đơn giản và Few-Shot Prompt trên bài phân loại ticket. Ghi lỗi đủ thường xuyên để thử Fine-tuning và dùng kho chính sách cho câu hỏi cần nguồn mới. [Hugging Face PEFT][peft] | ✅ |
| 2 | `lora-small-lab` | Thử LoRA trên model nhỏ | A small LoRA lab | Base Model giữ nguyên trọng số, LoRA Adapter học từ ticket giả lập. Train và Test tách theo nhóm ticket | Dùng PEFT train một Adapter nhỏ. In số tham số trainable, lưu Adapter và ghi model version, seed, cấu hình. [PEFT Quicktour][peft-quicktour] | ✅ |
| 3 | `fine-tuning-eval` | Đánh giá trước và sau Fine-tuning | Evaluation before and after fine-tuning | Cùng Base Model chạy với Adapter bật và tắt trên một Test Set. Bảng so Macro-F1, lỗi theo nhãn và timing | Nạp Adapter từ bài trước và chạy đúng ba vector giữ riêng. Đọc ca đổi nhãn, rồi ghi cách giữ cùng Prompt và Decoding khi áp dụng phép so với LLM sinh văn bản. [Metrics and scoring][sklearn-metrics] · [PEFT Quicktour][peft-quicktour] | ✅ |

---

## Ghi chú

- Các bài AI hiện có trong catalog giữ nguyên đường dẫn `embeddings/cosine`, `attention/self-attention` và `rag/rag-pipeline`.
- Catalog dựng cây AI từ tài liệu này. Bài có file `.ts` sẽ xuất hiện ở đường dẫn tương ứng.
- Các bài LLM dùng Fixture để kiểm thử dữ liệu, Context và Evaluation có thể chạy offline. Lab LoRA dùng PyTorch CPU và PEFT với Base Model nhỏ tạo ngay trong code.

[mlcc]: https://developers.google.com/machine-learning/crash-course
[pandas-missing]: https://pandas.pydata.org/docs/user_guide/missing_data.html
[sklearn-pitfalls]: https://scikit-learn.org/stable/common_pitfalls.html
[sklearn-metrics]: https://scikit-learn.org/stable/modules/model_evaluation.html
[forecast-toolbox]: https://otexts.com/fpp3/toolbox.html
[time-series-split]: https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html
[hf-llm]: https://huggingface.co/learn/llm-course/chapter1/1
[transformer]: https://arxiv.org/abs/1706.03762
[json-schema]: https://json-schema.org/understanding-json-schema/reference/object
[nist-ai]: https://www.nist.gov/itl/ai-risk-management-framework
[rag-overview]: https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview
[rules-ml]: https://developers.google.com/machine-learning/guides/rules-of-ml
[peft]: https://huggingface.co/docs/peft/en/index
[peft-quicktour]: https://huggingface.co/docs/peft/en/quicktour
[cosine-similarity]: https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html
[retrieval-evaluation]: https://sbert.net/docs/package_reference/sentence_transformer/evaluation.html
