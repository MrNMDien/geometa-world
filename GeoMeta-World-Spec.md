# GeoMeta World — Spec kỹ thuật cho Google Apps Script

> Web app học meta GeoGuessr: phân biệt **toàn bộ 114 quốc gia / vùng lãnh thổ trên thế giới** qua manh mối đường phố. Giao diện tiếng Việt.
> Phiên bản spec: 1.4 — 10/09/2026
> Nền tảng đích: Google Apps Script (HtmlService) + Google Sheets làm database

**Thay đổi so với bản 1.3**

- **Khôi phục geomastr.com làm nguồn hạng 1**, ngang Plonk It nhưng ở chiều ngược lại: Plonk It tra theo nước, geomastr tra theo manh mối. Module 3 lấy dữ liệu từ geomastr (mục 12.1)
- Chỉ geotips.net bị hạ hạng, và ghi rõ lý do cụ thể thay vì loại cả nhóm

**Thay đổi so với bản 1.2**

- **Bỏ giới hạn 30 nước ở tầng 2.** Làm tầng 2 cho **cả 114 nước**. Giao theo lô, app dùng được ngay từ lô đầu (mục 12.5)
- **Học theo bài.** Người học chọn bài trước mỗi phiên: hôm nay học Ấn Độ, hôm nay học Mỹ, hôm nay học Canada. Sheet `lessons` (mục 4.11), module ở mục 5
- **Quiz thì random.** Quiz bốc ngẫu nhiên trên toàn bộ dữ liệu đã nhập, **không** giới hạn theo bài vừa học — vì trong game thật không ai báo trước đang ở nước nào (mục 6)

**Thay đổi so với bản 1.1**

Bản 1.1 vẫn chỉ dừng ở tầng quốc gia — tức là phục vụ người mới. Người học mục tiêu đã qua trình độ đó; chỗ khó thật của họ là **đoán vùng trong nước**: bang nào của Mỹ, bang hay thành phố nào của Ấn Độ. Bản 1.2 thêm hẳn hai tầng mới:

- **Tầng 2 — đoán vùng**: sheet `regions`, `region_clues`, `region_confusions` (mục 4.6–4.8)
- **Tầng 3 — điểm mốc**: sheet `spotlight` (mục 4.10)
- **Bộ công cụ đoán vùng theo từng nước** — sheet `toolkit` (mục 4.9), nội dung mẫu cho Mỹ và Ấn Độ ở mục 11.4
- Cả ba module cũ đều có thêm chế độ cấp vùng; Street View chấm điểm hai tầng
- Tầng 1 giữ nguyên, vẫn cần — để ôn và để bắt các nước ít gặp

**Thay đổi ở bản 1.1**

Bản 1.0 bị lệch trọng tâm về Đông Nam Á. Đã cân lại cho đúng mục tiêu toàn cầu:

- Đơn vị học chuyển từ "từng nước" sang **cụm dễ nhầm** — 19 cụm phủ hết 114 nước (mục 11.2)
- Thứ tự nhập liệu xếp theo **tần suất gặp toàn cầu**, không theo khoảng cách địa lý tới Việt Nam (mục 12.3)
- Thêm mẫu dữ liệu **Mỹ** bên cạnh mẫu Việt Nam, để chứng minh khuôn dữ liệu chạy được ở mọi châu lục (mục 13)
- Quiz có thêm **chế độ cụm** (mục 6)

---

## Mục lục

1. [Mục tiêu & phạm vi](#1-mục-tiêu--phạm-vi)
2. [Kiến trúc tổng thể](#2-kiến-trúc-tổng-thể)
3. [Cấu trúc file trong Apps Script](#3-cấu-trúc-file-trong-apps-script)
4. [Schema Google Sheets](#4-schema-google-sheets)
5. [Module 1 — Học theo bài](#5-module-1--học-theo-bài)
6. [Module 2 — Quiz manh mối](#6-module-2--quiz-manh-mối)
7. [Module 3 — Tra cứu ngược](#7-module-3--tra-cứu-ngược)
8. [Module 4 — Street View thật](#8-module-4--street-view-thật)
9. [Lấy API key Google Maps](#9-lấy-api-key-google-maps)
10. [Kiểm soát chi phí](#10-kiểm-soát-chi-phí)
11. [114 nước · 19 cụm · bộ công cụ đoán vùng](#11-danh-sách-114-nước--vùng-lãnh-thổ)
12. [Quy trình thu thập dữ liệu](#12-quy-trình-thu-thập-dữ-liệu)
13. [Chuẩn chất lượng dữ liệu](#13-chuẩn-chất-lượng-dữ-liệu)
14. [Code khung](#14-code-khung)
15. [Lộ trình](#15-lộ-trình)

Phụ lục A — mẫu dữ liệu chuẩn · Phụ lục B — hai bộ công cụ đoán vùng mẫu · Phụ lục C — nguồn

---

## 1. Mục tiêu & phạm vi

**Mục tiêu:** người học nhìn một khung cảnh đường phố bất kỳ và gọi tên được quốc gia, dựa trên hệ manh mối có thể học thuộc (meta), không dựa vào cảm tính.

**Người học mục tiêu:** đã qua trình độ mới bắt đầu. Xác định nước không còn là vấn đề chính; vấn đề là **thu hẹp xuống vùng cụ thể**, và xa hơn là điểm chính xác.

**Ba tầng độ khó, app phải dạy đủ cả ba:**

| Tầng | Câu hỏi | Ví dụ | Vai trò |
|---|---|---|---|
| **1 — Quốc gia** | Nước nào? | Mỹ hay Canada? Việt Nam hay Campuchia? | Nền, và để bắt các nước ít gặp |
| **2 — Vùng** | Vùng nào trong nước? | Utah hay Arizona? Kerala hay Tamil Nadu? | **Trọng tâm — chỗ khó thật** |
| **3 — Điểm mốc** | Chính xác chỗ nào? | Devil's Tower; Chandigarh; Hạ Long | Ăn điểm tuyệt đối |

Tầng 2 chiếm phần lớn thời lượng học. Tầng 1 chuyển thành chế độ ôn nhanh, không phải nội dung chính.

**Ba năng lực, áp cho cả ba tầng:**

| Năng lực | Mô tả | Module phụ trách |
|---|---|---|
| Nhận diện xuôi | Thấy vùng X → nhớ được manh mối của X | Thẻ ghi nhớ |
| Nhận diện ngược | Thấy manh mối → suy ra vùng | Quiz + Tra cứu ngược |
| Tách trong cụm | Mỹ ↔ Canada; Utah ↔ Arizona ↔ Idaho; Kannada ↔ Telugu | Quiz chế độ cụm |

**Phạm vi:** 114 quốc gia / vùng lãnh thổ có Street View xuất hiện trong GeoGuessr (danh sách mục 11.1). Không ưu tiên khu vực nào — thứ tự học xếp theo tần suất gặp thật trong game.

### Nguyên tắc thiết kế cốt lõi: đơn vị học là **cụm**, không phải nước

Ở quy mô thế giới, học 114 nước rời rạc là cách học sai. Người chơi hiếm khi bí vì "không biết nước này là gì" — họ bí vì **không tách được nước này khỏi 3 nước trông y hệt**.

Bằng chứng lấy thẳng từ nguồn: trang hướng dẫn nước Mỹ của Plonk It gần như toàn bộ là các ghi chú "khác Canada ở chỗ nào" — biển tốc độ ghi *Speed Limit* thay vì *Maximum*, biển giao lộ hình chữ nhật thay vì hình thoi, biển nhường đường có chữ *YIELD* thay vì để trống, Gen 2 hiếm hơn hẳn, gương chiếu hậu Gen 3 mờ thành **một đỉnh** thay vì hai đỉnh. Không có ghi chú nào trong số đó dạy "nước Mỹ trông thế nào" — tất cả đều dạy "Mỹ khác Canada thế nào".

Vì vậy toàn bộ app xoay quanh sheet `confusions` (mục 4.3) và danh sách 19 cụm (mục 11.2). Thẻ ghi nhớ, quiz và tra cứu ngược đều đọc từ đó.

**Ngoài phạm vi v1:** bản đồ mù chấm điểm theo khoảng cách, đoán vùng trong nước (region-guessing), chế độ đối kháng nhiều người.

---

## 2. Kiến trúc tổng thể

```
┌─────────────────────────────────────────────────────┐
│  Trình duyệt người học                              │
│  ┌───────────────────────────────────────────────┐  │
│  │ HtmlService (iframe sandbox)                  │  │
│  │  Index.html + Style.html + Script.html        │  │
│  │  ├─ Module Thẻ                                │  │
│  │  ├─ Module Quiz                               │  │
│  │  ├─ Module Tra cứu                            │  │
│  │  └─ Module Street View ──► maps.googleapis.com│  │
│  └───────────────┬───────────────────────────────┘  │
└──────────────────┼──────────────────────────────────┘
                   │ google.script.run
┌──────────────────▼──────────────────────────────────┐
│  Apps Script server (.gs)                           │
│  Code.gs · Data.gs · Progress.gs · Quiz.gs · Util.gs│
└──────────────────┬──────────────────────────────────┘
                   │ SpreadsheetApp
┌──────────────────▼──────────────────────────────────┐
│  Google Sheet "GeoMeta DB"                          │
│  countries · clues · confusions · progress · config │
└─────────────────────────────────────────────────────┘
```

**Vì sao Apps Script hợp với bài này**

- Iframe của HtmlService **cho phép nạp script ngoài**, nên `maps.googleapis.com` chạy được — đây là lý do chọn Apps Script thay vì các nền tảng artifact có Content-Security-Policy chặn domain ngoài.
- Sheet làm DB: anh sửa dữ liệu trực tiếp trên Sheet, không cần deploy lại.
- Đăng nhập Google sẵn có → biết ai đang học → tiến độ chung cho cả team, không cần dựng auth.

**Ba điểm phải nhớ khi code**

1. Sheet chậm. **Không** gọi `getRange()` trong vòng lặp. Đọc một lần bằng `getDataRange().getValues()`, xử lý trên mảng.
2. Bọc toàn bộ dữ liệu tĩnh trong `CacheService` (TTL 6 giờ, tối đa 100 KB/khoá — dataset 114 nước sẽ vượt, nên **chia nhỏ theo vùng** hoặc dùng `PropertiesService` cho phần nén).
3. `google.script.run` là bất đồng bộ và **không trả Promise**. Tự bọc lại (mục 14).

---

## 3. Cấu trúc file trong Apps Script

| File | Vai trò |
|---|---|
| `Code.gs` | `doGet()`, `include()`, điều hướng |
| `Data.gs` | Đọc Sheet, cache, trả dataset cho client |
| `Quiz.gs` | Sinh câu hỏi, chọn đáp án nhiễu, chấm điểm |
| `Progress.gs` | Ghi/đọc tiến độ, thuật toán lặp ngắt quãng |
| `Util.gs` | Bỏ dấu tiếng Việt, random có seed, log |
| `Index.html` | Khung HTML, thanh tab |
| `Style.html` | CSS |
| `Script.html` | JS phía client |
| `SvPano.html` | JS riêng cho module Street View |

`appsscript.json` cần:

```json
{
  "timeZone": "Asia/Ho_Chi_Minh",
  "webapp": {
    "access": "DOMAIN",
    "executeAs": "USER_DEPLOYING"
  },
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/userinfo.email"
  ]
}
```

- `access: "DOMAIN"` → chỉ người trong tổ chức mở được. Đổi thành `ANYONE` nếu muốn public.
- `executeAs: "USER_DEPLOYING"` → mọi người ghi vào cùng một Sheet mà không cần cấp quyền Sheet riêng. Đổi thành `USER_ACCESSING` nếu muốn mỗi người ghi bằng danh tính của họ (khi đó phải share Sheet cho cả team).

---

## 4. Schema Google Sheets

Tạo 1 spreadsheet tên `GeoMeta DB`, gồm 5 sheet.

### 4.1 Sheet `countries` — một dòng một nước

| Cột | Tên | Kiểu | Ví dụ | Ghi chú |
|---|---|---|---|---|
| A | `iso` | text | `VN` | ISO 3166-1 alpha-2. Khoá chính |
| B | `name_vi` | text | `Việt Nam` | |
| C | `name_en` | text | `Vietnam` | Để đối chiếu tài liệu tiếng Anh |
| D | `region` | text | `Nam & Đông Nam Á` | Một trong 12 vùng ở mục 11.1 |
| E | `drive_side` | enum | `phải` | `phải` / `trái` |
| F | `plate` | text | `Trắng chữ đen, có bản dài và bản ngắn` | |
| G | `script` | text | `Latin nhiều dấu phụ nhất trên Street View` | |
| H | `tld` | text | `.vn` | |
| I | `phone` | text | `+84` | |
| J | `road_lines` | text | `Vạch giữa vàng nét đứt rất ngắn` | |
| K | `bollard` | text | `Bê tông vuông nhỏ, trắng đầu đỏ` | |
| L | `pole` | text | `Cột có lỗ; cột tròn lỗ ghim; đầu cột hình thang ngược` | |
| M | `sign` | text | `Biển báo nền vàng cam` | |
| N | `camera` | text | `Xe máy Gen 3 + Gen 4, vệt mờ hình khúc xương` | **Trường quan trọng nhất, đừng bỏ** |
| O | `landscape` | text | | |
| P | `architecture` | text | | |
| Q | `misc` | text | | Manh mối lặt vặt: quảng cáo, cây trồng, tập quán |
| R | `difficulty` | int 1–5 | `2` | 1 = rất dễ nhận, 5 = rất khó |
| S | `frequency` | int 1–5 | `4` | Tần suất gặp trong GeoGuessr World |
| T | `source` | text | `plonkit.net/vietnam` | |
| U | `updated` | date | `2026-09-10` | |
| V | `verified` | enum | `xong` | `xong` / `cần kiểm chứng` |
| W | `note_update` | text | `Sáp nhập tỉnh 2025, coverage phần lớn là tỉnh cũ` | Cảnh báo dữ liệu lệch thời gian |
| X | `lat` | number | `16.0` | Toạ độ mồi cho Street View |
| Y | `lng` | number | `107.0` | |
| Z | `cluster` | int 1–19 | `14` | Cụm dễ nhầm, mục 11.2. **Bắt buộc** — quiz chế độ cụm đọc cột này |

**Hai cột `verified` và `updated` là bắt buộc.** Chúng tồn tại vì lý do cụ thể: nguồn cộng đồng có thể lỗi thời hàng năm trời — geotips.net đến nay vẫn ghi Việt Nam là "coverage removed" dù Street View đã trở lại từ 6/2025. Không có hai cột này thì không ai biết dòng nào đáng ngờ.

### 4.2 Sheet `clues` — một dòng một manh mối

Quan hệ 1–n với `countries`. Đây là bảng nuôi Quiz và Tra cứu ngược.

| Cột | Tên | Kiểu | Ví dụ |
|---|---|---|---|
| A | `id` | text | `VN-014` |
| B | `iso` | text | `VN` |
| C | `category` | enum | `camera` |
| D | `text` | text | `Vệt mờ hình khúc xương, lệch cao về một bên` |
| E | `weight` | int 1–5 | `5` |
| F | `uniqueness` | enum | `độc nhất` |
| G | `scope` | text | `nông thôn` |
| H | `image_url` | text | (link ảnh trên Drive, có thể để trống) |
| I | `source` | text | `plonkit.net/vietnam` |

**`category`** — dùng đúng 12 giá trị này, không tự thêm:
`hướng lái` · `biển số` · `chữ viết` · `cột tiêu` · `cột điện` · `vạch kẻ` · `biển báo` · `hộ lan` · `camera` · `cảnh quan` · `kiến trúc` · `khác`

**`uniqueness`** — 3 giá trị:

| Giá trị | Nghĩa | Dùng trong quiz |
|---|---|---|
| `độc nhất` | Chỉ nước này có → chốt luôn | Chế độ dễ |
| `hiếm` | Vài nước có | Chế độ vừa |
| `phổ biến` | Nhiều nước có, chỉ để thu hẹp | Chế độ khó |

**`weight`** — 5 = thấy là chốt được; 1 = manh mối yếu, chỉ dùng để loại trừ.

**`scope`** — điều kiện kèm theo. Ô này chính là chỗ sửa lỗi hay gặp nhất. Ví dụ: manh mối "coverage xe máy" của Việt Nam **không** phải độc nhất — Indonesia và vài nước khác cũng có xe máy. Nhưng "coverage xe máy **ở vùng nông thôn**" thì gần như chắc chắn Việt Nam. Bỏ cột `scope` là biến một manh mối đúng thành một manh mối sai.

### 4.3 Sheet `confusions` — cặp nước dễ nhầm

| Cột | Tên | Ví dụ |
|---|---|---|
| A | `iso_a` | `VN` |
| B | `iso_b` | `KH` |
| C | `level` | `3` (1–5, càng cao càng dễ nhầm) |
| D | `how_to_tell` | `VN biển báo nền vàng cam; KH nền trắng. VN chữ nhiều dấu phụ.` |

Bảng này có hai công dụng, cả hai đều quan trọng:

1. **Sinh đáp án nhiễu cho quiz.** Đáp án nhiễu bốc ngẫu nhiên toàn thế giới thì quiz vô dụng — không ai nhầm Việt Nam với Iceland. Nhiễu phải lấy từ đây.
2. **Hiện ngay khi trả lời sai**, đúng lúc người học cần.

### 4.4 Sheet `progress` — tiến độ học

| Cột | Tên | Ví dụ |
|---|---|---|
| A | `email` | `oad@ngocdung.com` |
| B | `iso` | `VN` |
| C | `box` | `3` (hộp Leitner 1–5) |
| D | `due` | `2026-09-14` |
| E | `seen` | `12` |
| F | `correct` | `9` |
| G | `last_wrong_as` | `KH` — lần sai gần nhất đoán nhầm thành nước nào |
| H | `updated` | `2026-09-10T14:22:00+07:00` |

Cột `last_wrong_as` cho phép làm báo cáo "anh hay nhầm VN thành Campuchia" — thứ giá trị nhất trong toàn bộ dữ liệu học tập.

### 4.5 Sheet `config`

Cặp `key` / `value`. Ví dụ: `srs_intervals` = `1,3,7,16,35`, `quiz_length` = `10`, `sv_enabled` = `TRUE`.

**Không để API key ở đây.** Xem mục 9.

### 4.6 Sheet `regions` — tầng 2, một dòng một vùng

| Cột | Tên | Kiểu | Ví dụ (Mỹ) | Ví dụ (Ấn Độ) |
|---|---|---|---|---|
| A | `region_id` | text | `US-UT` | `IN-KL` |
| B | `iso` | text | `US` | `IN` |
| C | `name_vi` | text | `Utah` | `Kerala` |
| D | `name_en` | text | `Utah` | `Kerala` |
| E | `type` | text | `bang` | `bang` |
| F | `code` | text | `UT` | `KL` |
| G | `macro` | text | `Mountain West` | `Nam Ấn` |
| H | `cluster_r` | text | `US-BOLLARD-SQUARE` | `IN-SCRIPT-DRAVIDIAN` |
| I | `frequency` | int 1–5 | `3` | `3` |
| J | `difficulty` | int 1–5 | `4` | `2` |
| K | `source` | text | plonkit.net/united-states | plonkit.net/india |
| L | `updated` | date | 2026-09-10 | 2026-09-10 |
| M | `verified` | enum | `xong` | `xong` |
| N | `lat` / `lng` | number | | |

`macro` là nhóm vùng lớn (Deep South, New England, Đông Bắc Ấn…) — dùng để chấm điểm "gần đúng" khi người học đoán trượt bang nhưng trúng khu vực.

`cluster_r` là cụm vùng dễ nhầm **trong cùng một nước**. Đây là bản sao của khái niệm cụm ở tầng 1, hạ xuống tầng 2 — và ở tầng 2 nó còn quan trọng hơn.

### 4.7 Sheet `region_clues`

Cùng cấu trúc `clues` (mục 4.2), thay `iso` bằng `region_id`, và dùng bộ **16 category riêng cho tầng vùng**:

`mã biển số vùng` · `mã vùng điện thoại` · `mã bưu chính` · `tên hành chính trên biển` · `đánh số đường & khiên đường` · `chữ viết & ngôn ngữ` · `cột điện & đầu cột` · `sơn & nhãn cột` · `cột tiêu` · `mặt đường & vạch kẻ` · `biển tên đường` · `cảnh quan & địa hình` · `cây trồng & thảm thực vật` · `kiến trúc & mái nhà` · `xe cộ địa phương` · `chuỗi cửa hàng & thương hiệu`

Bốn category cuối gần như không tồn tại ở tầng 1 nhưng thống trị tầng 2. Riêng `chuỗi cửa hàng & thương hiệu` là category mạnh nhất của Mỹ và gần như vô dụng ở Ấn Độ — xem mục 11.4.

Cột `scope` ở tầng vùng cần chặt hơn nữa. Ví dụ có thật: cột tiêu phản quang hình thoi là kiểu **phổ biến ở nhiều bang**, nhưng **Montana thường 1 bu-lông còn South Dakota thường 2**. Manh mối thật nằm ở số bu-lông, không nằm ở hình thoi. Ghi thiếu vế bu-lông là dạy sai.

### 4.8 Sheet `region_confusions`

| Cột | Ví dụ |
|---|---|
| `region_a` | `US-UT` |
| `region_b` | `US-AZ` |
| `level` | `5` |
| `how_to_tell` | Cột tiêu phản quang vuông có ở cả hai. Utah thường **2 bu-lông**, Arizona thường **1**. Idaho có cả hai → phải dùng manh mối khác |

### 4.9 Sheet `toolkit` — thứ tự kiểm tra manh mối theo nước

Đây là sheet nhỏ nhưng đắt giá nhất cho người chơi trung–cao.

| Cột | Ví dụ |
|---|---|
| `iso` | `US` |
| `rank` | `1` |
| `category` | `chuỗi cửa hàng & thương hiệu` |
| `note` | Nhìn biển hiệu trước tiên. H-E-B → Texas. Publix → Florida |

Lý do tồn tại: **cùng một loại manh mối có sức mạnh rất khác nhau giữa các nước.** Ở Ấn Độ, cột điện gần như chốt được bang; ở Mỹ, cột điện hầu như vô dụng còn biển hiệu cửa hàng mới là thứ chốt. Người chơi giỏi biết nhìn cái gì trước ở nước nào — sheet này dạy đúng điều đó. Nội dung mẫu ở mục 11.4.

### 4.10 Sheet `spotlight` — tầng 3

| Cột | Ví dụ |
|---|---|
| `id` | `US-SL-011` |
| `iso` / `region_id` | `US` / `US-WY` |
| `name` | Devil's Tower |
| `text` | Khối đá đứng một mình rất cao ở đông bắc Wyoming, nhìn được từ xa vì xung quanh không có núi |
| `lat` / `lng` | 44.5902 / -104.7146 |
| `source` | plonkit.net/united-states |

Tầng 3 gồm ba loại: **cảnh quan độc nhất** (Devil's Tower, Đồng Văn), **thành phố nhận ra ngay** (cầu vàng Pittsburgh, nhà Victoria San Francisco, Chandigarh), và **coverage dị thường** (xe Ford Bronco mui đen nắp ca-pô đỏ chạy TransAmerica Trail từ Oregon tới North Carolina; đoạn NH326 phía tây Brahmapur ở Odisha có ăng-ten xám mảnh và ảnh nét bất thường).

Loại thứ ba là thứ người chơi giỏi ăn điểm tuyệt đối, và gần như không có trong tài liệu nào ngoài Plonk It.

### 4.11 Sheet `lessons` — bài học chọn được

Người học chọn bài trước mỗi phiên. Sheet này là danh mục bài.

| Cột | Kiểu | Ví dụ |
|---|---|---|
| `lesson_id` | text | `L-IN` |
| `title` | text | `Ấn Độ — toàn tập` |
| `kind` | enum | `nước` |
| `scope_key` | text | `IN` |
| `layer` | text | `1+2` |
| `est_cards` | int | `48` |
| `prereq` | text | `L-IN-SCRIPT` |
| `order` | int | `12` |

**Bốn loại bài (`kind`)**

| kind | `scope_key` trỏ tới | Ví dụ bài |
|---|---|---|
| `nước` | mã ISO | Ấn Độ — toàn tập · Mỹ — toàn tập · Canada — toàn tập |
| `công cụ` | `iso` + category | Mỹ — cột tiêu 50 bang · Ấn Độ — 13 hệ chữ viết · Mỹ — chuỗi cửa hàng |
| `cụm` | mã cụm tầng 1 hoặc `cluster_r` | Cụm Bắc Mỹ: Mỹ ↔ Canada · Cụm Nam Ấn: Kannada ↔ Telugu ↔ Tamil ↔ Malayalam |
| `điểm mốc` | `iso` | Mỹ — công viên quốc gia · Ấn Độ — 8 thành phố có đường sắt trên cao |

Bài loại `công cụ` là loại đáng dùng nhất cho người đã biết nước: học trọn một chiều manh mối trên toàn bộ các vùng cùng lúc, thay vì học từng vùng rời rạc. "Hôm nay học cột tiêu Mỹ" hiệu quả hơn "hôm nay học Utah".

`prereq` để gợi ý thứ tự, **không khoá** bài — người học vẫn mở được bài bất kỳ.

Bài không phải là bộ lọc cho quiz. Xem mục 6.

---

## 5. Module 1 — Học theo bài

**Chọn bài trước, rồi mới học.** Màn hình mở ra là danh mục bài (sheet `lessons`, mục 4.11), nhóm theo loại:

```
NƯỚC          Ấn Độ · Mỹ · Canada · Nhật · Brazil · Nga …
CÔNG CỤ       Mỹ — cột tiêu 50 bang
              Mỹ — chuỗi cửa hàng
              Ấn Độ — 13 hệ chữ viết
              Ấn Độ — cột điện & đầu cột
CỤM           Bắc Mỹ: Mỹ ↔ Canada
              Nam Ấn: Kannada ↔ Telugu ↔ Tamil ↔ Malayalam
ĐIỂM MỐC      Mỹ — công viên quốc gia
              Ấn Độ — 8 thành phố có đường sắt trên cao
```

Mỗi bài hiện: số thẻ, số thẻ đến hạn ôn, phần trăm đã thuộc. Chọn bài `Ấn Độ — toàn tập` là học tầng 1 và tầng 2 của Ấn Độ trong cùng một phiên, thứ tự theo `toolkit` — chữ viết trước, cột điện sau, biển hiệu cuối.

Bài luôn mở được tự do; `prereq` chỉ là gợi ý thứ tự, không khoá.

**Luồng trong một bài**

```
Chọn vùng (hoặc "đến hạn ôn")
   ↓
Mặt trước: cờ + tên nước + ảnh gợi ý (nếu có)
   ↓ bấm lật
Mặt sau: bảng manh mối nhóm theo 12 category
         + khối "Dễ nhầm với…" lấy từ sheet confusions
         + cảnh báo note_update nếu có
   ↓
Tự chấm: [Chưa thuộc] [Lơ mơ] [Thuộc rồi]
   ↓
Ghi progress
```

**Thuật toán lặp ngắt quãng (Leitner 5 hộp)**

```
Thuộc rồi  → box = min(box + 1, 5)
Lơ mơ      → box giữ nguyên
Chưa thuộc → box = 1

due = hôm nay + intervals[box]
intervals = [1, 3, 7, 16, 35] ngày
```

Đủ dùng và dễ hiểu hơn SM-2 nhiều. Chỉ nâng cấp khi thấy thật sự cần.

**Thứ tự thẻ trong phiên học:** ưu tiên `due <= hôm nay`, sắp xếp theo `frequency` giảm dần. Mỗi phiên tối đa 20 thẻ.

### 5.1 Thẻ cấp vùng (tầng 2)

Cùng cơ chế, đọc từ `regions` + `region_clues` thay vì `countries` + `clues`. Ba khác biệt:

1. **Mặt trước có bản đồ nhỏ** highlight vị trí vùng trong nước — nhớ tên bang mà không biết nó nằm đâu thì vô dụng khi phải đặt ghim.
2. **Mặt sau sắp xếp theo `toolkit`**, không theo thứ tự category cố định. Thẻ Utah mở ra là thấy cột tiêu ở trên cùng; thẻ Kerala mở ra là thấy chữ viết ở trên cùng.
3. **Khối "Tách khỏi vùng nào"** lấy từ `region_confusions` — với tầng 2 đây là phần đáng đọc nhất trên thẻ.

Chọn phạm vi phiên học theo nước, hoặc theo `macro` (chỉ học Deep South, chỉ học Đông Bắc Ấn).

---

## 6. Module 2 — Quiz manh mối

**Quiz bốc ngẫu nhiên trên toàn bộ dữ liệu đã nhập — không giới hạn theo bài vừa học.**

Đây là quy tắc cố ý, không phải thiếu tính năng. Học thì chọn bài để tập trung; nhưng quiz mà chỉ hỏi trong bài vừa học thì người học đoán đúng nhờ **biết trước phạm vi**, chứ không nhờ đọc được manh mối. Trong game thật không ai báo trước đang ở nước nào. Quiz phải mô phỏng đúng điều đó.

Hệ quả khi code: `makeQuestion()` **không nhận tham số bài học**. Phạm vi bốc câu hỏi là toàn bộ dòng có `verified = xong`.

Có một tuỳ chọn duy nhất được phép thu hẹp: **"Ưu tiên bài đã học"** — nâng xác suất bốc trúng nước/vùng người học đã mở bài, nhưng vẫn để lọt câu ngoài phạm vi. Mặc định **tắt**.

**Bốn chế độ

| Chế độ | Manh mối | Đáp án nhiễu | Dạy được gì |
|---|---|---|---|
| Dễ | 4, ưu tiên `độc nhất` | Nước cùng vùng | Làm quen |
| Vừa | 3, trộn `hiếm` + `phổ biến` | Từ `confusions` | Nhận diện ngược |
| Khó | 2, chỉ `phổ biến`, **cấm** `độc nhất` | Từ `confusions`, `level` cao nhất | Suy luận khi thiếu manh mối |
| **Cụm** | 3, ưu tiên manh mối phân biệt trong cụm | **Cả 4 đáp án cùng một cụm** (mục 11.2) | Tách nước khỏi hàng xóm giống nó |

Chế độ cụm là chế độ quan trọng nhất ở quy mô thế giới. Ví dụ một câu cụm 1: cả 4 lựa chọn đều là Mỹ hoặc Canada, manh mối là "biển giao lộ hình thoi" → đáp án Canada. Không có chế độ này thì người học vẫn tịt đúng ở chỗ họ hay tịt.

**Sinh một câu hỏi**

```
1. Chọn nước đích X (ưu tiên box thấp hoặc frequency cao)
2. Chọn n manh mối của X từ sheet clues theo bảng chế độ ở trên
3. Chọn 3 đáp án nhiễu:
      chế độ cụm  → bắt buộc lấy trong cùng cụm với X
      chế độ khác → lấy từ confusions của X, ưu tiên level cao
                    thiếu thì lấy nước cùng region
                    vẫn thiếu thì random toàn cầu
4. Xáo trộn 4 đáp án
```

**Bước 3 là linh hồn của quiz.** Nhiễu random toàn cầu biến quiz thành trò đoán mò không dạy được gì.

**Khi trả lời sai**

Hiện đủ 4 khối, không rút gọn:

1. Đáp án đúng là gì
2. Manh mối nào đáng lẽ phải chốt được — highlight cái có `weight` cao nhất
3. Bản `how_to_tell` từ `confusions` giữa nước đúng và nước vừa chọn sai
4. Nút "Mở thẻ nước này"

Ghi `last_wrong_as` = nước đã chọn sai.

**Chấm điểm:** đúng ngay +10, đúng sau khi xem gợi ý +3, sai 0. Cuối phiên hiện bảng nước hay sai nhất.

### 6.1 Quiz cấp vùng (tầng 2) — chế độ chính cho người chơi trung–cao

Chọn nước trước, rồi quiz trong nội bộ nước đó. Đáp án nhiễu **luôn** lấy từ `region_confusions` hoặc cùng `cluster_r` — không bao giờ random toàn nước, vì đoán Utah nhầm sang Maine không dạy được gì.

**Ba chế độ riêng của tầng 2**

| Chế độ | Cách chơi |
|---|---|
| **Streak bang** | Trả lời đúng liên tiếp, sai một câu là về 0. Đây là thước đo chuẩn của cộng đồng cho trình độ đoán vùng |
| **Theo công cụ** | Chỉ hiện manh mối thuộc một category — "hôm nay chỉ luyện cột tiêu Mỹ", "hôm nay chỉ luyện cột điện Ấn Độ" |
| **Gần đúng ăn điểm** | Sai bang nhưng trúng `macro` được nửa điểm. Phản ánh đúng cách GeoGuessr chấm theo khoảng cách |

**Ưu tiên câu hỏi:** bốc theo cặp trong `region_confusions` có `level` cao nhất mà người học đang sai nhiều — đọc từ `progress.last_wrong_as`.

**Quiz tầng 2 cũng random.** Không hỏi "trong nước Mỹ, bang nào?" mà hỏi thẳng từ manh mối, đáp án nhiễu rút từ `region_confusions` — có thể vắt qua biên giới nếu hai vùng của hai nước thật sự dễ nhầm. Chỉ khi người học chủ động bật chế độ **streak bang** thì mới khoá trong một nước, vì streak vốn là bài tập trong phạm vi một nước.

---

## 7. Module 3 — Tra cứu ngược

Đây là module dùng nhiều nhất khi đang chơi thật. Ưu tiên tốc độ hơn thẩm mỹ.

**Bộ lọc chồng nhau** (AND), mỗi ô là một dropdown / chip:

- Hướng lái: phải / trái
- Màu biển số: trắng / vàng / đen / xanh / có dải EU
- Hệ chữ viết: Latin / Latin nhiều dấu / Cyrillic / Ả Rập / Hán / Kana / Hangul / Thái / Khmer / Lào / Devanagari / Sinhala / Bengali / Hy Lạp / Do Thái / Gruzia
- Loại cột tiêu: trắng đầu đỏ / đen trắng / vàng đen / kiểu Anh / không có
- Màu vạch giữa: trắng / vàng / cả hai
- Loại camera: xe hơi / **xe máy** / trekker / snorkel / low cam / small cam
- Vùng: 12 vùng

**Kết quả** hiện dạng lưới thẻ nhỏ: cờ + tên + 2 manh mối mạnh nhất. Bấm vào mở thẻ đầy đủ.

**Đếm ngược số nước còn lại** hiển thị to ngay cạnh bộ lọc — người dùng cần biết còn 3 hay còn 30 lựa chọn.

Thêm ô tìm kiếm toàn văn, **bỏ dấu tiếng Việt trước khi so** (`Util.gs`):

```javascript
function boDau(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}
```

### 7.1 Tra cứu ngược cấp vùng

Chọn nước trước, bộ lọc đổi theo `toolkit` của nước đó — không dùng chung một bộ lọc cho mọi nước.

Bộ lọc dựng theo `toolkit` của nước đang chọn, nên mỗi nước có một bộ lọc khác nhau — xem quy tắc ở mục 11.4 và hai ví dụ ở Phụ lục B.

Ví dụ truy vấn thật: *cột tiêu phản quang vuông + 2 bu-lông* → còn 2 bang. *Chữ có nhiều nửa vòng tròn úp trên đỉnh* → còn 1 bang.

Vẫn hiện số vùng còn lại to bên cạnh bộ lọc.

---

## 8. Module 4 — Street View thật

### 8.1 Được và không được

| Được | Không được |
|---|---|
| Nhúng trực tiếp qua Maps JavaScript API (`StreetViewPanorama`) | Tải ảnh về lưu trữ / cache |
| Dùng Street View Static API cho ảnh tĩnh | Bóc tile panorama dựng kho ảnh riêng |
| Cache `pano_id` (Google cho phép rõ ràng) | Xoá / che logo Google, che dòng © |
| Ẩn tên đường, ẩn nút điều hướng | Chỉnh sửa ảnh rồi phát hành |

Điều khoản đầy đủ ở [Google Maps Platform Service Specific Terms](https://cloud.google.com/maps-platform/terms/maps-service-terms).

Lưu ý riêng: GeoGuessr có hợp đồng license thương mại với Google. App học tập nội bộ trong team thì bình thường; nếu sau này định thương mại hoá phải rà lại.

### 8.2 Luồng kỹ thuật

```
Chọn nước X (hoặc random theo vùng)
   ↓
Lấy toạ độ mồi (lat, lng) của X từ sheet countries
   ↓
Cộng nhiễu ngẫu nhiên ±1.5 độ
   ↓
StreetViewService.getPanorama({
    location: {lat, lng},
    radius: 50000,
    source: 'outdoor'
})
   ↓ không tìm thấy → thử lại tối đa 8 lần rồi báo lỗi
   ↓
Hiện panorama, tắt addressControl / linksControl / showRoadLabels
   ↓
Người học đoán → so với X → mở thẻ meta của X
```

**Cấu hình panorama để không lộ đáp án:**

```javascript
new google.maps.StreetViewPanorama(el, {
  pano: panoId,
  addressControl: false,      // ẩn tên đường — bắt buộc
  showRoadLabels: false,      // ẩn nhãn đường — bắt buộc
  linksControl: false,        // tuỳ: cho phép di chuyển hay không
  panControl: true,
  zoomControl: true,
  fullscreenControl: true,
  motionTracking: false,
  motionTrackingControl: false
});
```

Không có `showRoadLabels: false` là lộ đáp án ngay giây đầu.

### 8.3 Cách chọn toạ độ tốt hơn

Random quanh tâm nước làm rất nhiều lượt rơi vào biển hoặc vùng không phủ sóng, mỗi lần thử lại tốn 1 request tính phí. Ba cách, tăng dần độ tốt:

1. **Random quanh tâm** — dễ code nhất, tỉ lệ trúng thấp, tốn tiền nhất.
2. **Random quanh danh sách 10–20 thành phố mỗi nước** — tỉ lệ trúng cao, nhưng thiên vị đô thị, mà meta hay nhất lại nằm ở nông thôn.
3. **Dựng sẵn hồ toạ độ**: chạy một lần, gọi `getPanorama` cho vài nghìn điểm, lưu `pano_id` tìm được vào sheet `panos`. Lúc chơi bốc từ hồ này — **không tốn request tìm kiếm nữa**, và Google cho phép cache `pano_id`.

Khuyến nghị: v2 làm cách 2, v3 làm cách 3. Cách 3 giảm chi phí gần như về 0 cho phần tìm kiếm.

### 8.4 Gotcha riêng của Apps Script

HtmlService chạy trong iframe trên domain `*.googleusercontent.com`, **không phải** `script.google.com`. Khi giới hạn API key theo HTTP referrer (mục 9), phải thêm **cả hai**:

```
https://script.google.com/*
https://*.googleusercontent.com/*
```

Thiếu dòng thứ hai là lỗi `RefererNotAllowedMapError`, và thông báo lỗi của Google không nói rõ nguyên nhân. Đây là lỗi tốn thời gian nhất khi nhúng Maps vào Apps Script.

### 8.5 Chấm điểm hai tầng

Panorama thật là nơi duy nhất luyện được cả ba tầng cùng lúc. Luồng đoán:

```
Hiện panorama
   ↓
Đoán nước        → đúng +10, sai 0 và dừng vòng, mở thẻ nước
   ↓ (đúng)
Đoán vùng        → đúng +20
                   sai nhưng trúng macro +10
                   sai hẳn 0
   ↓
Mở bảng đối chiếu: manh mối nào có mặt trong ảnh vừa rồi,
xếp theo toolkit của nước đó
```

Điểm tầng 2 gấp đôi tầng 1 vì đó mới là chỗ cần luyện.

**Tuỳ chọn nên có:** giới hạn vòng chơi trong một nước (`Chỉ chơi Mỹ`) hoặc một `macro`. Toạ độ mồi khi đó lấy từ `regions.lat/lng` thay vì `countries.lat/lng` — luyện đoán bang thì phải rơi vào bang, không rơi ngẫu nhiên khắp nước.

---

## 9. Lấy API key Google Maps

### 9.1 Các bước

**1. Tạo project**
Vào <https://console.cloud.google.com> → menu chọn project ở thanh trên → **New Project** → đặt tên `geometa-vn` → Create.

**2. Bật thanh toán**
Menu trái → **Billing** → **Link a billing account** → **Create billing account**. Cần thẻ tín dụng hoặc thẻ ghi nợ quốc tế (Visa/Mastercard). Google giữ tạm ~1 USD để xác thực rồi hoàn lại.

Không bật billing thì API vẫn gọi được nhưng ảnh trả về là **watermark "for development purposes only"** đè kín màn hình — không dùng để học được.

**3. Bật API cần dùng**
**APIs & Services** → **Library** → tìm và bấm **Enable** cho:

- **Maps JavaScript API** — bắt buộc, dùng cho panorama tương tác
- **Street View Static API** — chỉ bật nếu dùng thêm ảnh tĩnh

**4. Tạo key**
**APIs & Services** → **Credentials** → **Create credentials** → **API key**. Copy chuỗi `AIza...`.

**5. Giới hạn key — đừng bỏ qua bước này**

Bấm vào key vừa tạo:

- **Application restrictions** → **Websites** → Add:
  ```
  https://script.google.com/*
  https://*.googleusercontent.com/*
  ```
- **API restrictions** → **Restrict key** → chỉ tick `Maps JavaScript API` (và `Street View Static API` nếu có bật)

Key không giới hạn mà lọt ra ngoài thì người khác gọi, anh trả tiền.

**6. Cất key vào Script Properties, không hard-code**

Apps Script Editor → ⚙️ **Project Settings** → **Script Properties** → Add:

| Property | Value |
|---|---|
| `MAPS_API_KEY` | `AIza...` |

Đọc ra trong `Code.gs`:

```javascript
function getMapsKey() {
  return PropertiesService.getScriptProperties().getProperty('MAPS_API_KEY');
}
```

Nhúng vào HTML qua template, không viết thẳng vào file:

```html
<script src="https://maps.googleapis.com/maps/api/js?key=<?= getMapsKey() ?>&v=weekly"></script>
```

Lưu ý thành thật: API key của Maps JavaScript API **luôn lộ ra ở phía client** — đó là bản chất của nó, không cách nào giấu. Vì vậy lớp bảo vệ thật sự là **giới hạn referrer + giới hạn API + trần quota**, chứ không phải giấu key.

### 9.2 Bảng giá hiện tại

| SKU | Miễn phí / tháng | Sau đó |
|---|---|---|
| Dynamic Street View (panorama tương tác) | 5.000 lượt | 14 USD / 1.000 |
| Static Street View (ảnh tĩnh) | 10.000 lượt | 7 USD / 1.000 |

Nguồn: [Google Maps Platform pricing](https://developers.google.com/maps/billing-and-pricing/pricing).

**Ước tính cho team OAD:** 10 người × 20 pano/ngày × 22 ngày ≈ **4.400 lượt/tháng** → vẫn nằm trong hạn mức miễn phí. Vượt lên 9.000 lượt thì phải trả khoảng 56 USD/tháng. Đặt trần quota ở mục 10 để không bao giờ bị bất ngờ.

---

## 10. Kiểm soát chi phí

Làm cả ba lớp, đừng chỉ làm một:

**Lớp 1 — Trần quota cứng (quan trọng nhất)**
**APIs & Services** → **Quotas & System Limits** → lọc `Maps JavaScript API` → chọn hạn mức *Map loads per day* → **Edit Quota** → đặt **160/ngày** (≈ 4.800/tháng, sát mép miễn phí).
Vượt trần thì API trả lỗi — tốn công chứ không tốn tiền. Đây là lớp duy nhất thực sự chặn được chi phí.

**Lớp 2 — Cảnh báo ngân sách**
**Billing** → **Budgets & alerts** → **Create budget** → đặt 5 USD, bật cảnh báo ở 50% / 90% / 100%.
Chỉ gửi email, **không tự dừng dịch vụ**. Đừng nhầm lớp này với lớp 1.

**Lớp 3 — Chặn phía app**
Trong `Progress.gs`, đếm số lần mở panorama theo email/ngày, quá 30 thì trả về thông báo thay vì gọi API. Vừa kiểm soát chi phí vừa nhắc người học đừng cày quá đà.

---

## 11. Danh sách 114 nước & vùng lãnh thổ

Lấy theo danh sách coverage hiện hành của GeoGuessr (Geometas), cộng 7 nước mới có phủ sóng năm 2025 (VirtualStreets).

### 11.1 Bảng theo dõi 114 nước

Toàn bộ phạm vi trong một bảng. Không nước nào bị cắt. `Lô T1` là thứ tự nhập tầng 1; `Cụm` vừa là nhóm dễ nhầm vừa là **lô nhập tầng 2** — nhập trọn một cụm mới sang cụm khác, vì nhập nửa cụm thì `confusions` khuyết và quiz chế độ cụm không chạy.

File `countries_seed.csv` kèm theo có sẵn 114 dòng này, dán thẳng vào sheet `countries`.

| Lô T1 | ISO | Nước / vùng lãnh thổ | Cụm | Tên cụm | Tier |
|---|---|---|---|---|---|
| 1 | `BR` | Brazil | 4 | Nam Mỹ — Andes & Bắc | 5 |
| 1 | `CA` | Canada | 1 | Bắc Mỹ | 5 |
| 1 | `US` | Mỹ | 1 | Bắc Mỹ | 5 |
| 1 | `RU` | Nga | 12 | Hậu Xô Viết | 5 |
| 1 | `JP` | Nhật Bản | 13 | Đông Á | 5 |
| 1 | `AU` | Úc | 20 | Châu Đại Dương | 5 |
| 1 | `NZ` | New Zealand | 20 | Châu Đại Dương | 4 |
| 2 | `GB` | Anh | 5 | Quần đảo Anh | 4 |
| 2 | `FR` | Pháp | 6 | Tây Âu lục địa | 4 |
| 2 | `ES` | Tây Ban Nha | 8 | Nam Âu | 4 |
| 2 | `IT` | Ý | 8 | Nam Âu | 4 |
| 2 | `DE` | Đức | 7 | Trung Âu | 4 |
| 2 | `BE` | Bỉ | 6 | Tây Âu lục địa | 3 |
| 2 | `PT` | Bồ Đào Nha | 8 | Nam Âu | 3 |
| 2 | `NL` | Hà Lan | 6 | Tây Âu lục địa | 3 |
| 2 | `IE` | Ireland | 5 | Quần đảo Anh | 3 |
| 2 | `CH` | Thụy Sĩ | 7 | Trung Âu | 3 |
| 2 | `AT` | Áo | 7 | Trung Âu | 3 |
| 3 | `AR` | Argentina | 3 | Nam Mỹ — Cone | 4 |
| 3 | `CL` | Chile | 3 | Nam Mỹ — Cone | 4 |
| 3 | `CO` | Colombia | 4 | Nam Mỹ — Andes & Bắc | 4 |
| 3 | `MX` | Mexico | 2 | Trung Mỹ & Caribe | 4 |
| 3 | `PE` | Peru | 4 | Nam Mỹ — Andes & Bắc | 4 |
| 3 | `BO` | Bolivia | 4 | Nam Mỹ — Andes & Bắc | 3 |
| 3 | `CR` | Costa Rica | 2 | Trung Mỹ & Caribe | 3 |
| 3 | `EC` | Ecuador | 4 | Nam Mỹ — Andes & Bắc | 3 |
| 3 | `GT` | Guatemala | 2 | Trung Mỹ & Caribe | 3 |
| 3 | `PA` | Panama | 2 | Trung Mỹ & Caribe | 3 |
| 3 | `UY` | Uruguay | 3 | Nam Mỹ — Cone | 3 |
| 4 | `NO` | Na Uy | 10 | Bắc Âu | 4 |
| 4 | `FI` | Phần Lan | 10 | Bắc Âu | 4 |
| 4 | `SE` | Thụy Điển | 10 | Bắc Âu | 4 |
| 4 | `EE` | Estonia | 11 | Baltic | 3 |
| 4 | `IS` | Iceland | 10 | Bắc Âu | 3 |
| 4 | `LV` | Latvia | 11 | Baltic | 3 |
| 4 | `LT` | Litva | 11 | Baltic | 3 |
| 4 | `DK` | Đan Mạch | 10 | Bắc Âu | 3 |
| 5 | `PL` | Ba Lan | 7 | Trung Âu | 4 |
| 5 | `RO` | Romania | 9 | Balkan | 4 |
| 5 | `UA` | Ukraine | 12 | Hậu Xô Viết | 4 |
| 5 | `BG` | Bulgaria | 9 | Balkan | 3 |
| 5 | `HR` | Croatia | 9 | Balkan | 3 |
| 5 | `HU` | Hungary | 7 | Trung Âu | 3 |
| 5 | `RS` | Serbia | 9 | Balkan | 3 |
| 5 | `SK` | Slovakia | 7 | Trung Âu | 3 |
| 5 | `SI` | Slovenia | 7 | Trung Âu | 3 |
| 5 | `CZ` | Séc | 7 | Trung Âu | 3 |
| 6 | `KR` | Hàn Quốc | 13 | Đông Á | 3 |
| 6 | `HK` | Hồng Kông | 13 | Đông Á | 3 |
| 6 | `KZ` | Kazakhstan | 12 | Hậu Xô Viết | 3 |
| 6 | `MN` | Mông Cổ | 12 | Hậu Xô Viết | 3 |
| 6 | `CN` | Trung Quốc | 13 | Đông Á | 3 |
| 6 | `TW` | Đài Loan | 13 | Đông Á | 3 |
| 6 | `KG` | Kyrgyzstan | 12 | Hậu Xô Viết | 2 |
| 7 | `IN` | Ấn Độ | 16 | Nam Á | 4 |
| 7 | `BD` | Bangladesh | 16 | Nam Á | 3 |
| 7 | `PK` | Pakistan | 16 | Nam Á | 3 |
| 7 | `LK` | Sri Lanka | 16 | Nam Á | 3 |
| 7 | `BT` | Bhutan | 16 | Nam Á | 2 |
| 7 | `NP` | Nepal | 16 | Nam Á | 2 |
| 8 | `ID` | Indonesia | 15 | ĐNÁ lái trái | 4 |
| 8 | `MY` | Malaysia | 15 | ĐNÁ lái trái | 4 |
| 8 | `PH` | Philippines | 14 | ĐNÁ lái phải | 4 |
| 8 | `TH` | Thái Lan | 15 | ĐNÁ lái trái | 4 |
| 8 | `KH` | Campuchia | 14 | ĐNÁ lái phải | 3 |
| 8 | `LA` | Lào | 15 | ĐNÁ lái trái | 3 |
| 8 | `SG` | Singapore | 15 | ĐNÁ lái trái | 3 |
| 8 | `VN` | Việt Nam | 14 | ĐNÁ lái phải | 3 |
| 9 | `ZA` | Nam Phi | 18 | Nam Phi châu | 4 |
| 9 | `TR` | Thổ Nhĩ Kỳ | 17 | Trung Đông & Vùng Vịnh | 4 |
| 9 | `BW` | Botswana | 18 | Nam Phi châu | 3 |
| 9 | `GH` | Ghana | 19 | Đông & Tây Phi | 3 |
| 9 | `IL` | Israel | 17 | Trung Đông & Vùng Vịnh | 3 |
| 9 | `JO` | Jordan | 17 | Trung Đông & Vùng Vịnh | 3 |
| 9 | `KE` | Kenya | 19 | Đông & Tây Phi | 3 |
| 9 | `MG` | Madagascar | 18 | Nam Phi châu | 3 |
| 9 | `NG` | Nigeria | 19 | Đông & Tây Phi | 3 |
| 9 | `QA` | Qatar | 17 | Trung Đông & Vùng Vịnh | 3 |
| 9 | `RW` | Rwanda | 19 | Đông & Tây Phi | 3 |
| 9 | `SN` | Senegal | 19 | Đông & Tây Phi | 3 |
| 9 | `TN` | Tunisia | 17 | Trung Đông & Vùng Vịnh | 3 |
| 9 | `AE` | UAE | 17 | Trung Đông & Vùng Vịnh | 3 |
| 9 | `UG` | Uganda | 19 | Đông & Tây Phi | 3 |
| 9 | `SZ` | Eswatini | 18 | Nam Phi châu | 2 |
| 9 | `LS` | Lesotho | 18 | Nam Phi châu | 2 |
| 9 | `PS` | Palestine | 17 | Trung Đông & Vùng Vịnh | 2 |
| 9 | `RE` | Réunion | 18 | Nam Phi châu | 2 |
| 10 | `DO` | CH Dominica | 2 | Trung Mỹ & Caribe | 3 |
| 10 | `GR` | Hy Lạp | 8 | Nam Âu | 3 |
| 10 | `AL` | Albania | 9 | Balkan | 2 |
| 10 | `AD` | Andorra | 6 | Tây Âu lục địa | 2 |
| 10 | `BM` | Bermuda | 2 | Trung Mỹ & Caribe | 2 |
| 10 | `MK` | Bắc Macedonia | 9 | Balkan | 2 |
| 10 | `MP` | Bắc Mariana | 20 | Châu Đại Dương | 2 |
| 10 | `CW` | Curaçao | 2 | Trung Mỹ & Caribe | 2 |
| 10 | `GL` | Greenland | 10 | Bắc Âu | 2 |
| 10 | `GU` | Guam | 20 | Châu Đại Dương | 2 |
| 10 | `IM` | Isle of Man | 5 | Quần đảo Anh | 2 |
| 10 | `LU` | Luxembourg | 6 | Tây Âu lục địa | 2 |
| 10 | `MT` | Malta | 8 | Nam Âu | 2 |
| 10 | `MC` | Monaco | 6 | Tây Âu lục địa | 2 |
| 10 | `ME` | Montenegro | 9 | Balkan | 2 |
| 10 | `PR` | Puerto Rico | 2 | Trung Mỹ & Caribe | 2 |
| 10 | `FO` | QĐ Faroe | 10 | Bắc Âu | 2 |
| 10 | `VI` | QĐ Virgin (Mỹ) | 2 | Trung Mỹ & Caribe | 2 |
| 10 | `AS` | Samoa thuộc Mỹ | 20 | Châu Đại Dương | 2 |
| 10 | `UM` | US Minor Outlying Is. | 20 | Châu Đại Dương | 2 |
| 10 | `CX` | Đảo Christmas | 15 | ĐNÁ lái trái | 2 |
| 10 | `GE` | Georgia | 12 | Hậu Xô Viết | 1 |
| 10 | `XK` | Kosovo | 9 | Balkan | 1 |
| 10 | `KW` | Kuwait | 17 | Trung Đông & Vùng Vịnh | 1 |
| 10 | `NA` | Namibia | 18 | Nam Phi châu | 1 |
| 10 | `PY` | Paraguay | 4 | Nam Mỹ — Andes & Bắc | 1 |
| 10 | `CY` | Síp | 17 | Trung Đông & Vùng Vịnh | 1 |

**Phân bố:** lô 1 có 7 nước · lô 2–8 mỗi lô 6–11 nước · lô 9 có 19 · lô 10 có 27 (phần lớn là vùng lãnh thổ nhỏ và 6 nước mới có phủ sóng 2025).
**Theo tier:** tier 5 có 6 nước · tier 4 có 24 · tier 3 có 52 · tier 2 có 26 · tier 1 có 6.

### Cần kiểm chứng trước khi thêm

Các nước sau có Street View ở dạng nào đó nhưng chưa rõ có xuất hiện trong GeoGuessr World hay không (có thể chỉ là photosphere hoặc trekker): Ai Cập · Maroc · Mali · Tanzania · Liban · Ả Rập Xê Út · Belize · Jamaica · Fiji · Vanuatu · Samoa · Liechtenstein · Gibraltar · San Marino. Để `verified = cần kiểm chứng`, chưa đưa vào quiz. Khi xác nhận được thì thêm vào bảng trên, không thay thế dòng nào.

### 11.2 Cụm dễ nhầm toàn cầu — 19 cụm

Đây là xương sống của app. 19 cụm này phủ gần hết 114 nước. Học xong 19 cụm là học xong thế giới; học 114 nước rời rạc thì không.

Mỗi cụm là một nhóm nước mà **manh mối bề mặt giống nhau** — cùng kiểu chữ viết, cùng phong cách biển báo, cùng loại cột điện, cùng cảnh quan. Trong quiz chế độ cụm, cả 4 đáp án đều rút từ một cụm.

| # | Cụm | Nước trong cụm | Trạng thái |
|---|---|---|---|
| 1 | Bắc Mỹ | Mỹ · Canada | ✅ đã có nguồn |
| 2 | Trung Mỹ & Caribe | Mexico · Guatemala · Costa Rica · Panama · CH Dominica · Puerto Rico · Curaçao · Bermuda · QĐ Virgin | cần kiểm chứng |
| 3 | Nam Mỹ — Cone | Chile · Argentina · Uruguay | cần kiểm chứng |
| 4 | Nam Mỹ — Andes & Bắc | Peru · Bolivia · Ecuador · Colombia · Brazil · Paraguay | cần kiểm chứng |
| 5 | Quần đảo Anh | Anh · Ireland · Isle of Man | cần kiểm chứng |
| 6 | Tây Âu lục địa | Pháp · Bỉ · Hà Lan · Luxembourg · Monaco · Andorra | cần kiểm chứng |
| 7 | Trung Âu | Đức · Áo · Thụy Sĩ · Séc · Ba Lan · Slovakia · Hungary · Slovenia | cần kiểm chứng |
| 8 | Nam Âu | Tây Ban Nha · Bồ Đào Nha · Ý · Hy Lạp · Malta · San Marino | cần kiểm chứng |
| 9 | Balkan | Serbia · Croatia · Montenegro · Bắc Macedonia · Albania · Bulgaria · Romania · Kosovo | cần kiểm chứng |
| 10 | Bắc Âu | Na Uy · Thụy Điển · Phần Lan · Đan Mạch · Iceland · Faroe · Greenland | cần kiểm chứng |
| 11 | Baltic | Estonia · Latvia · Litva | cần kiểm chứng |
| 12 | Hậu Xô Viết | Nga · Ukraine · Kazakhstan · Kyrgyzstan · Mông Cổ · Georgia | cần kiểm chứng |
| 13 | Đông Á | Nhật · Hàn · Đài Loan · Hồng Kông · Trung Quốc | cần kiểm chứng |
| 14 | Đông Nam Á lái phải | **Việt Nam** · Campuchia · Philippines | ✅ đã có nguồn |
| 15 | Đông Nam Á lái trái | Thái Lan · Indonesia · Malaysia · Singapore · Lào · Đảo Christmas | ✅ đã có nguồn |
| 16 | Nam Á | Ấn Độ · Bangladesh · Sri Lanka · Nepal · Pakistan · Bhutan | cần kiểm chứng |
| 17 | Trung Đông & Vùng Vịnh | UAE · Qatar · Kuwait · Jordan · Israel · Palestine · Thổ Nhĩ Kỳ · Tunisia · Síp | cần kiểm chứng |
| 18 | Nam Phi châu | Nam Phi · Botswana · Eswatini · Lesotho · Namibia · Madagascar · Réunion | cần kiểm chứng |
| 19 | Đông & Tây Phi | Kenya · Uganda · Rwanda · Ghana · Nigeria · Senegal | cần kiểm chứng |

Ngoài cụm: Úc · New Zealand · Guam · Bắc Mariana · Samoa thuộc Mỹ · UM — cụm Châu Đại Dương, ít nhầm với nơi khác nhưng Úc ↔ NZ ↔ Nam Phi nhầm nhau được.

**Cụm 1 làm mẫu — đã có nguồn:**

| Mỹ | Canada |
|---|---|
| Biển tốc độ ghi **Speed Limit**, số thường lẻ đuôi 5 (dặm) | Ghi **Maximum**, số theo km/h |
| Biển giao lộ **hình chữ nhật** | Biển giao lộ **hình thoi** |
| Biển nhường đường có chữ **YIELD** | Cùng hình dạng nhưng **không có chữ** |
| Biển cảnh báo vàng **nhiều chữ** | Dùng hình vẽ, chữ nằm ở biển phụ chữ nhật bên dưới |
| Biển đường một chiều luôn có chữ **ONE WAY** | Có thể không có chữ |
| Chính tả Mỹ (center, color), đơn vị **dặm/feet** | Chính tả Anh, đơn vị **km** |
| Biển cao tốc xanh lá **bo góc** | Biển cao tốc **góc vuông** |
| Gen 2 **hiếm** (trừ Alaska, Hawaii); Gen 3 ít hơn Canada | Gen 2 và Gen 3 nhiều hơn |
| Gương chiếu hậu Gen 3 mờ thành **một đỉnh** | Mờ thành **hai đỉnh** |
| Cọc mốc cáp quang trắng-cam gần như độc quyền | Rất hiếm |
| Vạch giữa vàng **đôi** rất phổ biến | Vạch giữa đôi ít gặp hơn |
| Rumble strip hai mép đường phổ biến | Hiếm hơn nhiều |

Nguồn: [plonkit.net/united-states](https://www.plonkit.net/united-states), truy cập 10/09/2026.

Bảng trên chính là nội dung cột `how_to_tell` của sheet `confusions`. 18 cụm còn lại dựng theo đúng khuôn này.

### 11.3 Tần suất gặp — xếp hạng làm việc

Điền vào cột `frequency`. Ước lượng theo độ rộng phủ sóng, **chưa đối chiếu thống kê thực tế** → khi nhập nhớ để `verified = cần kiểm chứng` cho riêng cột này, và chỉnh lại khi có số liệu tốt hơn.

| Tier | Nước | Ý nghĩa |
|---|---|---|
| 5 | Mỹ · Nga · Brazil · Nhật · Úc · Canada | Gặp liên tục, học đầu tiên |
| 4 | Pháp · Đức · Anh · Tây Ban Nha · Ý · Mexico · Nam Phi · Argentina · Thổ Nhĩ Kỳ · Ba Lan · Thụy Điển · Phần Lan · Na Uy · Indonesia · Ấn Độ · Thái Lan · Malaysia · Philippines · New Zealand · Chile · Colombia · Peru · Ukraine · Romania | Gặp thường xuyên |
| 3 | Phần lớn châu Âu còn lại · Việt Nam · Campuchia · Lào · Bangladesh · Sri Lanka · Kenya · Nigeria · Ghana · Israel · UAE · Jordan · Hàn · Đài · Mông Cổ · Kazakhstan · Ecuador · Bolivia · Uruguay | Gặp vừa phải |
| 2 | Nước nhỏ, phủ sóng hẹp: Bhutan · Curaçao · Bermuda · Faroe · Réunion · Eswatini · Lesotho · Rwanda… | Ít gặp |
| 1 | Vùng lãnh thổ tí hon + 7 nước mới 2025 | Học sau cùng |

### 11.4 Bộ công cụ đoán vùng — khung chung cho cả 114 nước

Nội dung sheet `toolkit` (mục 4.9). Đây là **quy tắc dựng**, áp cho mọi nước như nhau. Hai nước mẫu nằm ở Phụ lục B để phần thân giữ đúng phạm vi toàn cầu.

**16 category ở tầng vùng** — dùng chung cho mọi nước, không thêm bớt:

`mã biển số vùng` · `mã vùng điện thoại` · `mã bưu chính` · `tên hành chính trên biển` · `đánh số đường & khiên đường` · `chữ viết & ngôn ngữ` · `cột điện & đầu cột` · `sơn & nhãn cột` · `cột tiêu` · `mặt đường & vạch kẻ` · `biển tên đường` · `cảnh quan & địa hình` · `cây trồng & thảm thực vật` · `kiến trúc & mái nhà` · `xe cộ địa phương` · `chuỗi cửa hàng & thương hiệu`

**Nguyên tắc trung tâm: mỗi nước có thứ hạng riêng.** Cùng một category có sức mạnh rất khác nhau giữa các nước — ở nước này cột điện gần như chốt được vùng, ở nước kia nó đồng nhất toàn quốc và vô dụng. Người chơi đem thói quen nhìn của nước A sang nước B sẽ nhìn nhầm chỗ. Vì vậy `toolkit` phải nhập **cho từng nước một**, không có bảng dùng chung.

**Cách dựng thứ hạng — quy tắc máy móc, không phán đoán cảm tính**

Với mỗi nước, đọc mục "Step 2 — Regional clues" của nguồn rồi:

1. Đếm số manh mối nguồn liệt kê cho từng category → category nhiều manh mối nhất xếp trên.
2. Đếm số manh mối có `uniqueness = độc nhất` (chốt thẳng ra một vùng) → cộng trọng số gấp đôi. Một category có ít manh mối nhưng chốt được vùng vẫn phải xếp cao.
3. Giữ nguyên thứ tự tiểu mục của nguồn khi hai category ngang điểm — nguồn thường đã xếp theo mức hữu dụng.
4. Category không có manh mối nào → vẫn ghi vào `toolkit` với `rank` cuối và `note` = "gần như vô dụng ở nước này". Biết cái gì **không** nên nhìn cũng tiết kiệm thời gian như biết cái gì nên nhìn.

**Kiểm tra chất lượng:** một nước coi là xong tầng 2 khi `toolkit` có đủ 16 dòng và 3 rank đầu đều có ≥5 manh mối trong `region_clues`.

---

## 12. Quy trình thu thập dữ liệu

### 12.1 Thứ tự nguồn

Hai nguồn chính tổ chức dữ liệu theo **hai chiều ngược nhau**, và app cần cả hai chiều.

| Hạng | Nguồn | Chiều | Dùng cho |
|---|---|---|---|
| 1 | **plonkit.net/\<country\>** | nước → manh mối | Thẻ học, tầng 2, tầng 3. Mục NOTE trên mỗi trang chính là sheet `confusions`; mục Step 2 chính là `region_clues` |
| 1 | **geomastr.com** | manh mối → nước | **Module 3 tra cứu ngược ở tầng 1.** Có sẵn bảng tra theo hệ chữ viết (`/alphabets/`), biển số (`/license-plates/`), cột tiêu (`/bollards/`), bản đồ phủ sóng & hướng lái (`/coverage/`) |
| 2 | **virtualstreets.org** | tin tức | Nước nào mới có / bị gỡ phủ sóng, có ngày tháng |
| 3 | geometas.com, geohints.com | hỗn hợp | Đối chiếu khi hai nguồn trên không khớp |
| 4 | geotips.net | nước → manh mối | Chỉ dùng khi các nguồn trên không có, **và phải kiểm chứng lại** — trang này từng ghi Việt Nam là "coverage removed" rất lâu sau khi Street View đã trở lại |

**Vì sao cần cả hai chiều.** Plonk It viết theo nước: mở trang Ấn Độ ra thì thấy đủ manh mối của Ấn Độ. Nhưng khi đang chơi, câu hỏi ngược lại — *thấy hệ chữ này thì còn những nước nào?* Trả lời câu đó bằng Plonk It phải mở 114 trang. Geomastr đã sắp sẵn đúng chiều đó, nên dữ liệu module 3 lấy từ geomastr rồi đối chiếu chi tiết bằng Plonk It.

**Giới hạn của geomastr — vẫn phải biết.** Bảng của nó dừng ở tầng 1. Ví dụ `/alphabets/` ghi *Devanagari → Ấn Độ*, đủ để chốt nước; nhưng ở tầng 2, Plonk It cho biết Ấn Độ có tới 13 hệ chữ, và riêng Devanagari còn tách được Hindi với Marathi qua chữ ळ. Nên: **tầng 1 dùng geomastr, tầng 2 phải dùng Plonk It.** Ngoài ra chân trang geomastr ghi 2023 và không có ngày cập nhật, nên mọi thông tin liên quan tới phủ sóng vẫn phải đối chiếu VirtualStreets.

### 12.2 Ba quy tắc bắt buộc

**Quy tắc 1 — Không viết dữ liệu theo trí nhớ.** Mọi dòng phải có `source` trỏ tới trang cụ thể. Trí nhớ về coverage lỗi thời rất nhanh: Việt Nam bị gỡ Street View rồi được cấp phép lại tháng 6/2025, ai nhớ theo giai đoạn cũ sẽ sai toàn tập.

**Quy tắc 2 — Giữ nguyên điều kiện kèm theo.** Nguồn viết "xe máy ở vùng nông thôn ≈ Việt Nam" thì phải chép cả vế "ở vùng nông thôn" vào cột `scope`. Cắt vế điều kiện đi là tạo ra manh mối sai, vì Indonesia và vài nước khác cũng có coverage xe máy.

**Quy tắc 3 — Không chắc thì đánh dấu, không đoán.** `verified = cần kiểm chứng`. Một ô trống trung thực tốt hơn một ô sai.

### 12.3 Lưu ý kỹ thuật

Plonk It dựng bằng JavaScript nên `UrlFetchApp.fetch()` của Apps Script chỉ lấy được HTML rỗng, không có nội dung. Phải đọc bằng trình duyệt thật. Không tự động hoá được bằng Apps Script.

### 12.4 Thứ tự nhập liệu

Xếp theo **tần suất gặp toàn cầu** (mục 11.3) và theo **cụm** (mục 11.2), không theo khoảng cách địa lý. Nhập trọn một cụm rồi mới sang cụm khác — nhập nửa cụm thì sheet `confusions` bị khuyết, quiz chế độ cụm không chạy được.

| Lô | Nội dung | Cụm | Số nước |
|---|---|---|---|
| 1 | **Tier 5** — Mỹ, Canada, Nga, Brazil, Nhật, Úc | 1, 4, 12, 13 (một phần) | 6 |
| 2 | Tây Âu + Quần đảo Anh — Pháp, Đức, Anh, TBN, Ý, Hà Lan, Bỉ, Thụy Sĩ, Áo, BĐN, Ireland | 5, 6, 7, 8 | 11 |
| 3 | Mỹ Latinh — Mexico, Argentina, Chile, Colombia, Peru, Ecuador, Bolivia, Uruguay, Guatemala, Costa Rica, Panama | 2, 3, 4 | 11 |
| 4 | Bắc Âu + Baltic — Thụy Điển, Na Uy, Phần Lan, Đan Mạch, Iceland, Estonia, Latvia, Litva | 10, 11 | 8 |
| 5 | Đông Âu + Balkan — Ba Lan, Séc, Slovakia, Hungary, Romania, Bulgaria, Ukraine, Serbia, Croatia, Slovenia | 7, 9, 12 | 10 |
| 6 | Đông Á + Trung Á — Hàn, Đài, Hồng Kông, Trung Quốc, Mông Cổ, Kazakhstan, Kyrgyzstan | 12, 13 | 7 |
| 7 | Nam Á — Ấn Độ, Pakistan, Bangladesh, Sri Lanka, Nepal, Bhutan | 16 | 6 |
| 8 | Đông Nam Á — Thái, Indonesia, Malaysia, Philippines, Singapore, Campuchia, Lào (Việt Nam đã xong ở mục 13) | 14, 15 | 7 |
| 9 | Châu Phi + Trung Đông — Nam Phi, Botswana, Eswatini, Lesotho, Kenya, Uganda, Rwanda, Ghana, Nigeria, Senegal, Madagascar, Réunion, Thổ, Israel, Jordan, Palestine, Qatar, UAE, Tunisia | 17, 18, 19 | 19 |
| 10 | Vùng lãnh thổ nhỏ + 7 nước mới 2025 + New Zealand & Châu Đại Dương | rải rác | ~19 |

**Vì sao Đông Nam Á nằm ở lô 8 chứ không phải lô 1:** app dạy toàn thế giới, nên thứ tự học phải theo xác suất gặp thật trong game. Người chơi gặp nước Mỹ và Nga nhiều hơn Lào và Campuchia rất nhiều lần. Việt Nam đã có sẵn dữ liệu đầy đủ ở mục 13 nên không cần chờ tới lô 8.

### 12.5 Tầng 2 — khối lượng thật và cách khoanh vùng

Đây là chỗ dự án dễ chết vì tham. Con số thật:

| Nước | Số vùng cấp 1 | Ghi chú |
|---|---|---|
| Nga | 85 | |
| Ấn Độ | 28 bang + 8 lãnh thổ liên bang | Chữ viết gánh phần lớn |
| Mỹ | 50 bang | + hạt cho tầng sâu hơn |
| Nhật | 47 tỉnh | |
| Brazil | 27 | |
| Indonesia | **417 kabupaten có Street View** | Không thể học hết bằng thẻ |
| Pháp | 96 tỉnh (métropole) | |

Tổng nếu làm cấp 1 cho cả 114 nước: **vài nghìn vùng** — gấp hơn 20 lần tầng 1. Làm hết một lượt là bất khả thi và cũng không cần.

**Phạm vi: làm hết 114 nước.** Không cắt nước nào. Nhưng chia độ sâu và chia lô, để app dùng được từ lô đầu chứ không phải chờ xong hết.

**Hai nguyên tắc**

1. **Cấp 1 trước cho mọi nước, cấp sâu hơn sau.** Cột `level` trong `regions`: `1` = bang/tỉnh/vùng cấp một (Mỹ 50 bang, Ấn Độ 36, Indonesia 38 tỉnh, Nga 85). `2` = cấp sâu hơn nơi nguồn có tài liệu (hạt của Mỹ, 417 kabupaten của Indonesia). Làm trọn cấp 1 cho cả 114 nước rồi mới quay lại cấp 2 — cấp 2 chỉ có giá trị khi đã chắc cấp 1.
2. **Vào theo `toolkit`, không vào theo vùng.** Nhập trọn *một công cụ* cho cả nước — nhập hết bảng cột tiêu 50 bang Mỹ trong một lượt — thay vì nhập trọn từng bang một. Nguồn vốn viết dạng "kiểu này thấy ở bang A, B, C", nhập theo bang sẽ phải đọc lại cùng một đoạn 50 lần.

**Thứ tự nước cho tầng 2:**

| Lô R | Nước | Vì sao |
|---|---|---|
| R1 | **Mỹ, Ấn Độ** | Hai nước người học nêu đích danh; cũng là hai bộ công cụ tương phản nhất (mục 11.4) |
| R2 | Nga, Brazil, Nhật, Úc | Tier 5 còn lại |
| R3 | Pháp, Đức, TBN, Ý, Anh, Ba Lan | Châu Âu lớn |
| R4 | Mexico, Argentina, Chile, Colombia, Peru | Mỹ Latinh |
| R5 | Indonesia, Thái, Philippines, Malaysia | Đông Nam Á |
| R6 | Thổ, Nam Phi, Kenya, Nigeria, Ukraine, Romania… | Phần còn lại của tier 4 |

---

## 13. Chuẩn chất lượng dữ liệu

Hai mẫu đầy đủ ở **Phụ lục A** — một nước Bắc Mỹ và một nước Đông Nam Á, cùng một khuôn. Chúng có mặt để làm chuẩn so sánh, không phải để ưu tiên hai nước đó.

Một dòng `countries` coi là đạt khi: đủ 26 cột; mọi ô có nội dung đều truy được về `source` cụ thể; ô không chắc để `cần kiểm chứng` chứ không bỏ trống lặng lẽ; `note_update` ghi rõ nếu dữ liệu và coverage lệch thời gian.

Một nước coi là xong tầng 1 khi có ≥10 dòng `region_clues`… (xem mục 11.4) và mọi cặp trong cụm của nó đã có dòng `confusions`.

---

## 14. Code khung

### `Code.gs`

```javascript
const SHEET_ID = 'DÁN_ID_SPREADSHEET_VÀO_ĐÂY';

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('GeoMeta VN')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

function getMapsKey() {
  return PropertiesService.getScriptProperties().getProperty('MAPS_API_KEY') || '';
}

function getUserEmail() {
  return Session.getActiveUser().getEmail();
}
```

### `Data.gs`

```javascript
function sheetToObjects_(sheetName) {
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(sheetName);
  const values = sh.getDataRange().getValues();      // đọc MỘT lần
  const headers = values.shift();
  return values
    .filter(r => r[0] !== '')                        // bỏ dòng trống
    .map(row => {
      const o = {};
      headers.forEach((h, i) => { o[h] = row[i]; });
      return o;
    });
}

/** Trả toàn bộ dataset. Cache theo vùng vì mỗi khoá cache tối đa 100 KB. */
function getDataset() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('dataset_v1');
  if (hit) return JSON.parse(hit);

  const data = {
    countries:  sheetToObjects_('countries'),
    clues:      sheetToObjects_('clues'),
    confusions: sheetToObjects_('confusions')
  };

  const json = JSON.stringify(data);
  if (json.length < 100000) {
    cache.put('dataset_v1', json, 21600);            // 6 giờ
  }
  return data;
}

/** Gọi sau khi sửa Sheet để nạp lại ngay. */
function clearCache() {
  CacheService.getScriptCache().remove('dataset_v1');
}
```

### `Quiz.gs`

```javascript
const LEVELS = {
  'dễ':  { n: 4, allow: ['độc nhất', 'hiếm'] },
  'vừa': { n: 3, allow: ['hiếm', 'phổ biến'] },
  'khó': { n: 2, allow: ['phổ biến'] },
  'cụm': { n: 3, allow: ['hiếm', 'phổ biến'], cluster: true }
};

function makeQuestion(level, clusterId) {
  const cfg = LEVELS[level] || LEVELS['vừa'];
  const d = getDataset();

  // 1. nước đích — ưu tiên nước hay gặp; chế độ cụm thì giới hạn trong cụm
  let pool = d.countries.filter(c => c.verified === 'xong' && c.frequency >= 2);
  if (cfg.cluster && clusterId) {
    pool = pool.filter(c => Number(c.cluster) === Number(clusterId));
  }
  const target = pool[Math.floor(Math.random() * pool.length)];

  // 2. manh mối hợp mức khó
  const clues = d.clues
    .filter(c => c.iso === target.iso && cfg.allow.indexOf(c.uniqueness) !== -1)
    .sort(() => Math.random() - 0.5)
    .slice(0, cfg.n);

  if (clues.length < 2) return makeQuestion(level, clusterId);  // thiếu dữ liệu, bốc lại

  // 3. đáp án nhiễu — đây là điểm mấu chốt của toàn bộ quiz
  let distractors;

  if (cfg.cluster) {
    // chế độ cụm: cả 4 đáp án cùng một cụm, không lấy ra ngoài
    distractors = d.countries
      .filter(c => Number(c.cluster) === Number(target.cluster) && c.iso !== target.iso)
      .map(c => c.iso)
      .sort(() => Math.random() - 0.5);
  } else {
    // các chế độ khác: ưu tiên nước dễ nhầm, KHÔNG random toàn cầu
    distractors = d.confusions
      .filter(x => x.iso_a === target.iso || x.iso_b === target.iso)
      .sort((a, b) => b.level - a.level)
      .map(x => (x.iso_a === target.iso ? x.iso_b : x.iso_a));

    if (distractors.length < 3) {
      const sameRegion = d.countries
        .filter(c => c.region === target.region && c.iso !== target.iso)
        .map(c => c.iso);
      distractors = distractors.concat(sameRegion);
    }
  }

  distractors = [...new Set(distractors)].slice(0, 3);

  const options = [target.iso, ...distractors].sort(() => Math.random() - 0.5);

  return {
    answer: target.iso,
    clues: clues.map(c => ({ category: c.category, text: c.text, scope: c.scope })),
    options: options.map(iso => {
      const c = d.countries.find(x => x.iso === iso);
      return { iso: iso, name: c ? c.name_vi : iso };
    })
  };
}

/** Giải thích khi trả lời sai. */
function explain(answerIso, chosenIso) {
  const d = getDataset();
  const pair = d.confusions.find(x =>
    (x.iso_a === answerIso && x.iso_b === chosenIso) ||
    (x.iso_b === answerIso && x.iso_a === chosenIso));

  const strongest = d.clues
    .filter(c => c.iso === answerIso)
    .sort((a, b) => b.weight - a.weight)[0];

  return {
    correct: d.countries.find(c => c.iso === answerIso),
    keyClue: strongest ? strongest.text : '',
    howToTell: pair ? pair.how_to_tell : ''
  };
}
```

### `Progress.gs`

```javascript
const INTERVALS = [0, 1, 3, 7, 16, 35];   // index = box

function saveProgress(iso, result) {      // result: 'thuộc' | 'lơ mơ' | 'chưa'
  const email = Session.getActiveUser().getEmail();
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName('progress');
  const rows = sh.getDataRange().getValues();

  let rowIndex = -1, box = 1, seen = 0, correct = 0;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === email && rows[i][1] === iso) {
      rowIndex = i + 1;
      box = rows[i][2] || 1;
      seen = rows[i][4] || 0;
      correct = rows[i][5] || 0;
      break;
    }
  }

  if (result === 'thuộc')      { box = Math.min(box + 1, 5); correct++; }
  else if (result === 'chưa')  { box = 1; }

  seen++;
  const due = new Date();
  due.setDate(due.getDate() + INTERVALS[box]);

  const row = [email, iso, box, due, seen, correct, '', new Date()];
  if (rowIndex > 0) {
    sh.getRange(rowIndex, 1, 1, row.length).setValues([row]);
  } else {
    sh.appendRow(row);
  }
}
```

### `Script.html` — bọc `google.script.run` thành Promise

```html
<script>
// google.script.run KHÔNG trả Promise. Bọc lại một lần rồi dùng async/await cho gọn.
function call(fn, ...args) {
  return new Promise((resolve, reject) => {
    google.script.run
      .withSuccessHandler(resolve)
      .withFailureHandler(reject)
      [fn](...args);
  });
}

async function loadQuiz() {
  try {
    const q = await call('makeQuestion', 'vừa');
    render(q);
  } catch (e) {
    showError('Không tải được câu hỏi: ' + e.message);
  }
}
</script>
```

### `SvPano.html` — Street View

```html
<script src="https://maps.googleapis.com/maps/api/js?key=<?= getMapsKey() ?>&v=weekly"></script>
<script>
let svService, panorama;

function initSv() {
  svService = new google.maps.StreetViewService();
  panorama = new google.maps.StreetViewPanorama(
    document.getElementById('pano'), {
      addressControl: false,     // ẩn tên đường
      showRoadLabels: false,     // ẩn nhãn đường — thiếu dòng này là lộ đáp án
      linksControl: true,
      motionTracking: false,
      motionTrackingControl: false
    });
}

/** Tìm panorama gần một toạ độ, thử lại tối đa `tries` lần. */
function findPano(lat, lng, tries = 8) {
  return new Promise((resolve, reject) => {
    const attempt = (left) => {
      const jitterLat = lat + (Math.random() - 0.5) * 3;
      const jitterLng = lng + (Math.random() - 0.5) * 3;
      svService.getPanorama(
        { location: { lat: jitterLat, lng: jitterLng },
          radius: 50000, source: 'outdoor' },
        (data, status) => {
          if (status === 'OK') return resolve(data.location.pano);
          if (left > 1) return attempt(left - 1);
          reject(new Error('Không tìm được panorama quanh toạ độ này'));
        });
    };
    attempt(tries);
  });
}

async function newRound(country) {
  try {
    const panoId = await findPano(country.lat, country.lng);
    panorama.setPano(panoId);
    panorama.setPov({ heading: Math.random() * 360, pitch: 0 });
  } catch (e) {
    showError(e.message);
  }
}
</script>
```

---

## 15. Lộ trình

| Mốc | Nội dung | Điều kiện xong |
|---|---|---|
| **M1** | Dựng Sheet theo schema mục 4, nhập **lô 1** (Mỹ, Canada, Nga, Brazil, Nhật, Úc) + Việt Nam đã có sẵn | 7 dòng `countries`, ~70 dòng `clues`, cụm 1 đủ cặp trong `confusions` |
| **M2** | Apps Script chạy: Thẻ + Tra cứu ngược | Deploy được, mở trên điện thoại đọc tốt |
| **M3** | Quiz 4 chế độ, có chế độ cụm + tiến độ | Trả lời sai hiện đúng bản `how_to_tell`; cụm 1 chơi được Mỹ ↔ Canada |
| **M4** | Nhập lô 2–4 (Tây Âu, Mỹ Latinh, Bắc Âu + Baltic ≈ 30 nước) | Trọn cụm 2–3, 5–8, 10–11 |
| **M5** | Module Street View | Đặt xong trần quota, giới hạn referrer đủ 2 dòng |
| **M6** | Nhập lô 5–10, đủ 114 nước / 19 cụm | Không cụm nào còn khuyết nước |
| **M7** | Báo cáo "nước hay sai nhất" + "cụm yếu nhất", hồ pano dựng sẵn | |

Tầng 2 chạy song song, không chờ tầng 1 xong:

| Mốc | Nội dung | Điều kiện xong |
|---|---|---|
| **R1** | Sheet `regions`, `region_clues`, `region_confusions`, `toolkit`, `spotlight` + nhập **Mỹ** (50 bang) và **Ấn Độ** (36 bang/LTLB) | `toolkit` đủ 2 nước; cụm cột tiêu Mỹ và cụm chữ viết Ấn đủ cặp |
| **R2** | Thẻ vùng + Quiz vùng + streak bang | Chơi được streak Mỹ và streak Ấn |
| **R3** | Tra cứu ngược cấp vùng, bộ lọc đổi theo `toolkit` | Truy vấn "vuông + 2 bu-lông" ra đúng Utah, Idaho |
| **R4** | Street View chấm điểm hai tầng | Giới hạn vòng chơi theo một nước |
| **R5** | Nhập lô R2–R3 (Nga, Brazil, Nhật, Úc, châu Âu lớn) | |
| **R6** | Tầng 3 — điểm mốc, ưu tiên coverage dị thường | |

**Thứ tự làm thực tế:** M1 → M2 → **R1 → R2** → M3 → R3 → M4 → R4 → … Tầng 2 chen lên sớm vì đó mới là thứ người học cần; tầng 1 đủ 114 nước có thể bổ sung dần trong lúc dùng.

---

## Phụ lục A — mẫu dữ liệu chuẩn

Hai mẫu ở hai châu lục, làm chuẩn chất lượng cho 112 nước còn lại. Khuôn dữ liệu giống hệt nhau — đó là điểm cần chứng minh.

### A.1 Mẫu Bắc Mỹ — Mỹ (tier 5, học lô 1)

Nguồn: [plonkit.net/united-states](https://www.plonkit.net/united-states), truy cập 10/09/2026.

| Cột | Giá trị |
|---|---|
| `iso` | US |
| `name_vi` | Mỹ |
| `name_en` | United States of America |
| `region` | Bắc Mỹ |
| `drive_side` | phải |
| `plate` | Mỗi bang một mẫu riêng, màu sắc và hoạ tiết rất đa dạng — *cần kiểm chứng chi tiết từng bang* |
| `script` | Latin, tiếng Anh **chính tả Mỹ** (center, color) |
| `tld` | .us (thực tế rất ít dùng, phần lớn là .com) |
| `phone` | +1 (**dùng chung với Canada** — không phân biệt được hai nước) |
| `road_lines` | Vạch giữa **vàng**, vạch mép **trắng**. Vạch giữa **đôi** rất phổ biến. Đường có dải phân cách: vạch sát dải là vàng, còn lại trắng |
| `bollard` | *cần kiểm chứng* |
| `pole` | Cột **gỗ** (đặc trưng Bắc Mỹ nói chung, không tách được Mỹ với Canada) |
| `sign` | Biển tốc độ ghi **Speed Limit**, số hay lẻ đuôi 5. Biển giao lộ **hình chữ nhật**. Biển nhường đường có chữ **YIELD**. Biển một chiều luôn có chữ **ONE WAY**. Biển cảnh báo vàng nhiều chữ. Biển tam giác vàng **No Passing Zone** — độc quyền Mỹ. Biển cao tốc xanh lá **bo góc**, biển dịch vụ xanh dương |
| `camera` | Gen 2 **hiếm** (trừ Alaska, ít hơn ở Hawaii, hiếm ở Deep South nông thôn). Gen 3 ít hơn Canada rõ rệt; gương chiếu hậu Gen 3 mờ thành **một đỉnh** (Canada hai đỉnh) |
| `landscape` | Rất đa dạng theo bang — *đoán bang là phạm vi v2* |
| `architecture` | Nhà lưu động (mobile/trailer home) phổ biến ở nông thôn, nhiều nhất ở Đông Nam. Nhà thờ Baptist rất phổ biến, đặc biệt vùng Southern Plains và Đông Nam |
| `misc` | Cọc mốc cáp quang **trắng-cam** gần như độc quyền Mỹ. Rumble strip hai mép đường phổ biến trên interstate. Thùng công trường nhựa cam sọc trắng đế cao su đen. Đơn vị **dặm, feet, inch** |
| `difficulty` | 2 |
| `frequency` | 5 |
| `source` | plonkit.net/united-states |
| `updated` | 2026-09-10 |
| `verified` | xong (trừ `plate`, `bollard`) |
| `note_update` | — |
| `lat` / `lng` | 39.0 / -98.0 |

Ba manh mối mạnh nhất của Mỹ (`weight = 5`): chữ **No Passing Zone**, cọc mốc cáp quang trắng-cam, chữ **Speed Limit** trên biển tốc độ. Cả ba đều là chữ viết trên biển — ở Bắc Mỹ, **đọc biển nhanh hơn nhìn cảnh**.

### A.2 Mẫu Đông Nam Á — Việt Nam (tier 3, học lô 8)

Nguồn: [plonkit.net/vietnam](https://www.plonkit.net/vietnam), truy cập 10/09/2026.

### Dòng trong sheet `countries`

| Cột | Giá trị |
|---|---|
| `iso` | VN |
| `name_vi` | Việt Nam |
| `name_en` | Vietnam |
| `region` | Nam & Đông Nam Á |
| `drive_side` | phải |
| `plate` | Trắng chữ đen, có cả bản dài và bản ngắn |
| `script` | Latin, nhiều dấu phụ nhất trong toàn bộ Street View; từ thường ngắn, một âm tiết |
| `tld` | .vn |
| `phone` | +84 |
| `road_lines` | Nhiều loại, cả trắng lẫn vàng; đặc trưng nhất là vạch giữa vàng nét đứt **rất ngắn** |
| `bollard` | Bê tông vuông nhỏ, sơn trắng đầu đỏ |
| `pole` | Cột có lỗ (nửa dưới hoặc gần hết); cột tròn bê tông có vết lõm + lỗ ghim gần đỉnh; đầu cột hình thang ngược; cột đôi; hộp điện xám nhạt đáy hơi xuôi |
| `sign` | Nền vàng cam — độc nhất Đông Nam Á. Cột biển sơn sọc đỏ-trắng. Biển chỉ đường xanh dương viền trắng rất mảnh hoặc không viền, mũi tên hay chỉ hướng hơi lệch |
| `camera` | Xe máy Gen 3 **và** Gen 4; vệt mờ hình khúc xương, lệch cao về một bên; đôi khi chỉ thấy mũ bảo hiểm. Nhiều coverage xe máy nhất thế giới. Có shitcam ở vài điểm ĐB sông Hồng, vệt mờ vẫn dạng khúc xương |
| `landscape` | ĐB sông Hồng và Mekong phẳng tuyệt đối; Tây Nguyên đất đỏ, đồi thoải, khô hơn; cao su phía bắc TP.HCM; chè ở miền Bắc và Bảo Lộc; thanh long quanh Phan Thiết |
| `architecture` | ĐB sông Hồng: nhà ống nhiều tầng, chi tiết Hy-La (cột, phào, ban công cổ điển). ĐB Mekong: nhà hộp một tầng. Tây Bắc: nhà sàn gỗ, mái tôn, khe thoáng tam giác |
| `misc` | Hộ lan loại A, mắt phản quang một mặt đỏ một mặt vàng. Chevron đen/vàng hoặc trắng/đỏ, thường một mũi. Đường nhỏ lát tấm bê tông. Phơi thóc trên đường |
| `difficulty` | 2 |
| `frequency` | 4 |
| `source` | plonkit.net/vietnam |
| `updated` | 2026-09-10 |
| `verified` | xong |
| `note_update` | Sáp nhập tỉnh 2025 — gần hết coverage là ảnh **trước** sáp nhập, phải thuộc tên tỉnh cũ |
| `lat` / `lng` | 16.0 / 107.0 |

### Một số dòng trong sheet `clues`

| id | category | text | weight | uniqueness | scope |
|---|---|---|---|---|---|
| VN-001 | biển báo | Biển báo nền vàng cam | 5 | độc nhất | toàn quốc |
| VN-002 | chữ viết | Chữ Latin với mật độ dấu phụ dày nhất trên Street View | 5 | độc nhất | toàn quốc |
| VN-003 | camera | Vệt mờ hình khúc xương, lệch cao về một bên; đôi khi chỉ thấy mũ bảo hiểm | 5 | hiếm | **nông thôn** |
| VN-004 | vạch kẻ | Vạch giữa vàng, nét đứt rất ngắn | 4 | hiếm | toàn quốc |
| VN-005 | hộ lan | Hộ lan loại A, phản quang một mặt đỏ một mặt vàng | 4 | độc nhất | quốc lộ |
| VN-006 | cột tiêu | Bê tông vuông nhỏ, trắng đầu đỏ | 3 | phổ biến | toàn quốc |
| VN-007 | cột điện | Cột bê tông có lỗ ở nửa dưới | 3 | hiếm | toàn quốc |
| VN-008 | biển báo | Cột biển báo sơn sọc đỏ-trắng | 3 | hiếm | toàn quốc |
| VN-009 | hướng lái | Lái bên phải | 2 | phổ biến | toàn quốc |
| VN-010 | biển số | Biển trắng chữ đen, bản dài và bản ngắn | 2 | phổ biến | toàn quốc |
| VN-011 | khác | Phơi thóc trên mặt đường | 1 | phổ biến | nông thôn |
| VN-012 | khác | Đường nhỏ lát tấm bê tông | 1 | phổ biến | nông thôn |

Chú ý VN-003: `uniqueness = hiếm`, **không phải** `độc nhất`, và `scope = nông thôn`. Indonesia cũng có coverage xe máy; chỉ khi ở vùng nông thôn thì mới gần như chắc chắn là Việt Nam. Bỏ hai ô này là dạy sai.

### Dòng trong sheet `confusions`

| iso_a | iso_b | level | how_to_tell |
|---|---|---|---|
| VN | KH | 4 | Cả hai lái phải, đều có cột tròn lỗ ghim. VN biển báo **nền vàng cam**, KH nền trắng. Chữ VN nhiều dấu phụ, KH dùng chữ Khmer |
| VN | TH | 3 | TH lái **trái**, VN lái phải. Cột mốc hai nước giống nhau. TH dùng chữ Thái |
| VN | PH | 3 | Cả hai lái phải, đều có đường bê tông tấm và phơi thóc. PH dùng tiếng Anh/Tagalog không dấu phụ, cột mốc vuông góc với đường |
| VN | LK | 2 | Cả hai có cột điện lỗ, nhưng lỗ ở Sri Lanka **to hơn hẳn**. LK lái trái, chữ Sinhala |
| VN | ID | 2 | Đầu cột hình thang ngược giống Sulawesi. ID lái **trái**, biển số **đen chữ trắng** |
| VN | TW | 2 | Cột tròn lỗ ghim giống nhau. TW dùng chữ Hán phồn thể |

---

## Phụ lục B — hai bộ công cụ đoán vùng mẫu

Nội dung sheet `toolkit` (mục 4.9). Hai nước dưới đây cố tình chọn tương phản nhau, để thấy rõ vì sao không thể dùng chung một thứ tự kiểm tra cho mọi nước.

### Mỹ — nhìn **biển hiệu cửa hàng** trước, cột điện sau cùng

Nguồn: [plonkit.net/united-states](https://www.plonkit.net/united-states), truy cập 10/09/2026.

| Rank | Category | Vì sao xếp ở đây |
|---|---|---|
| 1 | chuỗi cửa hàng & thương hiệu | Nhiều chuỗi chốt được bang chỉ bằng cái logo |
| 2 | mã biển số vùng · đánh số đường & khiên đường | Mỗi bang một mẫu biển số, một khiên đường, một biển Adopt-a-Highway riêng |
| 3 | cột tiêu | Rất phân hoá theo bang, kể cả số bu-lông |
| 4 | sơn & nhãn cột | Vài kiểu đánh dấu chốt được bang |
| 5 | mặt đường & vạch kẻ | Phân hoá rõ theo bang |
| 6 | biển tên đường | Nhiều bang có kiểu riêng |
| 7 | cây trồng & thảm thực vật | Lúa gạo cực kỳ giá trị |
| 8 | cảnh quan & kiến trúc | Rộng, chỉ để khoanh khu vực |
| 9 | mã vùng điện thoại | Phải học thuộc, chậm |
| 10 | cột điện & đầu cột | Gần như đồng nhất toàn quốc — **gần như vô dụng ở Mỹ** |

**Chuỗi cửa hàng — bảng chốt bang**

| Chuỗi | Bang |
|---|---|
| H-E-B | **chỉ Texas** |
| Buc-ee's | Chủ yếu Texas |
| Whataburger | Nam Trung, tập trung Texas |
| Publix | Florida và vùng Deep South lân cận |
| Wawa | Trung Đại Tây Dương + Florida; đậm nhất New Jersey và vùng Philadelphia |
| Sheetz | Trung Đại Tây Dương + Appalachia; nhiều nhất Pennsylvania |
| Kwik Trip | Wisconsin, Minnesota (ở Iowa đổi tên **Kwik Star**) |
| Kum & Go | Gốc Iowa; rải rác Ozarks, Colorado, Wyoming, North Dakota |
| Casey's | Midwest và Plains; nhiều nhất Illinois, Iowa, Missouri |
| Hy-Vee | Iowa, Minnesota, Wisconsin, Illinois |
| Pizza Ranch | Giữa nước; nhiều nhất Iowa, Minnesota |
| Piggly Wiggly | Đông Nam + **Wisconsin** |
| Waffle House | Miền Nam & Đông Nam; nhiều nhất Georgia |
| Zaxby's | Đông Nam; nhiều nhất Georgia; có ổ lẻ ở Utah, Montana |
| ShopRite | 6 bang Đông Bắc: CT, NY, NJ, PA, DE, MD |
| In-N-Out | Tây Nam; ~2/3 số cửa hàng ở California |
| Carl's Jr. / Hardee's | Cùng công ty, **logo giống nhau**: Carl's Jr. ở Bờ Tây & Tây Nam, Hardee's ở trung và đông. Chỉ **Wyoming và Oklahoma** có cả hai |
| Tim Hortons | Chuỗi Canada nhưng có ở Mỹ, chủ yếu các bang giáp Ontario và Québec |

**Cột tiêu — đếm bu-lông**

| Kiểu | Bang | Cách tách |
|---|---|---|
| Phản quang vuông | Utah · Arizona · Idaho | Utah thường **2 bu-lông**, Arizona **1**, Idaho có cả hai |
| Phản quang thoi | South Dakota · Montana | Montana **1 bu-lông**, South Dakota **2** |
| Thân đen dạng mái chèo | Utah · Wyoming · Nebraska | Phản quang **vuông** trên kiểu này chỉ có ở Wyoming |
| Cọc mảnh, phản quang chữ nhật đứng trắng viền đen | **Nevada** | |
| Cọc kim loại sẫm, phản quang tròn không nằm hẳn trên đỉnh | Colorado · Wyoming | Đỉnh cọc sơn trắng/xám → **chỉ Wyoming** |
| Cọc trắng/nâu, 1 chữ nhật trắng mặt trước + 2 vuông nhỏ mặt sau | **Washington** | |
| Phản quang chữ nhật rất dài trên đỉnh | Oregon | California có kiểu tương tự |
| 3 phản quang tròn | **New Mexico** | |
| Cọc trắng đơn giản, phản quang đen | **Wisconsin** | |

Cảnh báo bắt buộc ghi vào cột `scope`: hình thoi có thể chỉ là hình vuông bị xoay nghiêng. Đừng đoán chỉ dựa vào hình dạng.

**Vài manh mối chốt bang khác**

- Sơn cột: California 3 sọc vàng dưới chân cột (trừ Modoc và Lassen; còn thấy ở Grants Pass, Oregon) · Wisconsin + bán đảo trên Michigan tấm trắng có chữ nhật và hình thoi cam · PacifiCorp tấm vàng dày ở Oregon, đông Idaho, Utah, Wyoming
- Mặt đường: Texas nhám kiểu "muối tiêu" · Iowa đường thường đổ bê tông (đừng tính cầu, cao tốc, trong phố) · California có sọc đen giữa hai vạch vàng · vạch vàng cách xa nhau ở TX, AR, LA, MS, OR · RPM chữ H chống xe cào tuyết chỉ có ở các bang miền Đông
- Biển tên đường: West Virginia ký hiệu giống phân số trong vòng tròn · North Carolina có số nhà + mũi tên · South Carolina biển đen chữ trắng · New York và Vermont biển xanh 3 hàng số, **Vermont hàng hai gần như luôn bắt đầu bằng 0** · New Hampshire biển trắng "E-2" ở hai đầu cầu · Kansas phản quang trắng trên cột biển stop · Oklahoma biển xanh 3 hàng số gắn **sau lưng** biển stop ở ngã tư nông thôn · Wisconsin và Missouri là hai bang duy nhất đánh đường hạt bằng **chữ cái** A–ZZZ, Wisconsin thường có chữ "county" phía trên
- Cây trồng: **lúa gạo chỉ trồng ở bắc-trung California và hạ lưu Mississippi** (Arkansas, Louisiana, Texas, Mississippi) — manh mối giá trị nhất trong nhóm · canola vàng dọc biên giới Canada ở North Dakota · bông ở Đông Nam ven biển, hạ Mississippi, tây Texas, một phần California và Arizona
- Kiến trúc: Pueblo Revival = New Mexico · shotgun house = New Orleans, Houston, Louisville, bang Mississippi · stacked triplex 3 tầng gỗ = NY, CT, RI, MA · brownstone = Đông Bắc + Chicago
- Đường cao tốc: Interstate số **chẵn** chạy tây–đông, số nhỏ ở phía nam; số **lẻ** chạy nam–bắc, số nhỏ ở Bờ Tây. US Highway ngược lại, nhưng nhiều ngoại lệ hơn

### Ấn Độ — nhìn **chữ viết** trước, cột điện thứ hai, biển hiệu gần như vô dụng

Nguồn: [plonkit.net/india](https://www.plonkit.net/india), truy cập 10/09/2026.

| Rank | Category | Vì sao xếp ở đây |
|---|---|---|
| 1 | chữ viết & ngôn ngữ | 13 hệ chữ, phần lớn chốt thẳng ra bang |
| 2 | cột điện & đầu cột | Ấn Độ là nước cột điện phân hoá theo bang mạnh nhất thế giới |
| 3 | sơn & nhãn cột | Vài kiểu sơn chốt được bang |
| 4 | xe cộ địa phương | Tuk tuk và taxi phân hoá rõ |
| 5 | kiến trúc & mái nhà | Ngói phân hoá bắc–nam–đông |
| 6 | cây trồng & thảm thực vật · cảnh quan | Đất và cây khoanh được vùng lớn |
| 7 | tên hành chính trên biển | Tiếng Anh có mặt khắp nơi, đọc được tên bang/huyện |
| 8 | chuỗi cửa hàng & thương hiệu | Gần như không có chuỗi phân vùng — **ngược hẳn nước Mỹ** |

**Chữ viết — bảng chốt bang**

| Hệ chữ | Bang | Dấu hiệu nhận biết |
|---|---|---|
| Devanagari (Hindi) | Trung & Bắc Ấn | Gạch ngang chạy suốt đỉnh chữ, nhiều nét dọc thẳng |
| Devanagari + ळ (Marathi) | **Maharashtra** | Có chữ ळ mà Hindi không có |
| Punjabi | **Punjab** | Nét mềm hơn Hindi, gạch trên bị **đứt quãng** ở vài chữ |
| Gujarati | **Gujarat** | Giống Hindi nhưng **không có gạch ngang trên đỉnh chữ** |
| Bengali | Đông bắc | Nhiều chữ có mảng tam giác hướng trái. Cũng là chữ của Bangladesh |
| Assamese | **Assam** | Bengali cộng thêm ৰ và ৱ |
| Kannada | **Karnataka** | Nhiều nét cong mượt và vòng tròn nhỏ; hay có đuôi ngoằn ngoèo ở góc trên phải |
| Telugu | **Telangana, Andhra Pradesh** | Rất giống Kannada, khác ở **dấu như dấu tích** trên đỉnh chữ |
| Tamil | **Tamil Nadu** | Trộn cong, thẳng và góc vuông 90°; vài chữ có dấu chấm. Cũng có ở Sri Lanka |
| Oriya | **Odisha** | Nhiều nửa vòng tròn rộng úp trên đỉnh — **trông như emoji đầu lâu** |
| Malayalam | **Kerala** | Chữ cong đơn giản, nhiều hình chữ U ngược |
| Meitei | **Manipur** | Nhiều nét dọc và góc vuông |
| Latin (Mizo) | **Mizoram** | Ngôn ngữ non-English phổ biến nhất viết bằng chữ Latin |
| Chỉ tiếng Anh | **Meghalaya** | Bang duy nhất gần như chỉ dùng tiếng Anh |

**Cột điện — bảng chốt bang**

Cột mặc định toàn Ấn Độ: bê tông vuông, đầu cột hình đinh ba. Các biến thể sau mới có giá trị:

| Kiểu cột | Bang |
|---|---|
| Bê tông **có lỗ** | **Gujarat** (+ Daman & Diu, Dadra & Nagar Haveli). Ưu tiên hơn mọi meta đầu cột khác |
| Kim loại **có lỗ** | **Kerala** |
| Kim loại đan lưới | **Sikkim** |
| Chia hai đoạn kiểu Brazil | Andhra Pradesh, Telangana |
| Kim loại xám mảnh, thường đi thành đôi | Đông bắc + Uttarakhand, Himachal Pradesh |
| Đầu cột tam giác ngược, đặt thấp hơn đỉnh | Maharashtra, Chhattisgarh, ít hơn ở Madhya Pradesh |
| Thanh kim loại hình chữ A ngược dưới đỉnh | **Madhya Pradesh** |
| Nối hình thang ngược | Chhattisgarh; cũng có ở Meghalaya, Tripura, Maharashtra |
| Đinh ba, sứ giữa gắn thẳng lên đỉnh cột, hai sứ kia trên xà thấp hơn | **Karnataka**, đôi khi Haryana |
| Đinh ba trên cột toàn kim loại | **Manipur** |
| Hai thanh chéo hình `<` | Meghalaya, Arunachal Pradesh, đôi khi Assam |
| Hai xà, mỗi xà hai sứ | Assam, Meghalaya, Mizoram — **nhiều hơn 2 xà → Meghalaya hoặc Mizoram** |
| Đinh ba có đầu thanh giữa bẻ gập 90° | **Assam** |
| Đầu cột gắn bằng hai thanh dọc tạo chữ nhật cao hẹp | West Bengal |
| Xà ngắn nằm trên xà dài | **Goa** |
| Đầu cột hình cửa sổ nhỏ bằng kim loại | Punjab, Haryana |

**Sơn và nhãn cột**

| Kiểu sơn | Bang |
|---|---|
| **≥5** sọc đen-vàng mảnh | **Delhi** |
| **Đúng 4** sọc đen-vàng dày | **Bihar** |
| 1 sọc đen kẹp giữa 2 sọc trắng (trên cột và trên cây) | **Tamil Nadu** |
| Nhãn vàng nhỏ | Kerala |
| Công tơ điện xanh bạc hà có ô vuông như cửa sổ | **Punjab**, hiếm ở Haryana |
| Cây sơn 4 sọc đỏ-trắng gần gốc | Bihar, ít hơn Jharkhand |

**Xe cộ, mái nhà, đất**

- Tuk tuk **vàng mái đen** → Telangana, Andhra Pradesh, Tamil Nadu · Taxi **đen mui vàng** → Meghalaya và Mumbai · Taxi mui vàng hoặc chấm tròn vàng → Sikkim · Xe buýt cam và xanh lá sáng → Delhi
- Ngói tròn xếp lộn xộn → trung Ấn · Ngói cam phẳng có gờ giữa → nam Ấn, nhất Tamil Nadu · Ngói phẳng có núm hình thoi → quanh West Bengal · Mái tôn hông lớn → West Bengal, Bihar, Odisha · Mái tôn có tam giác nhỏ gần đỉnh → đông bắc · Gurdwara mái vòm trắng → Punjab
- Đất **đen** → Maharashtra và lân cận · Đất **đỏ** → tây nam ven biển, Chhattisgarh, tây Odisha · **Cát** khô → tây Rajasthan · Đồn điền trà trên đất **phẳng** → Assam hoặc đông bắc West Bengal (trà trên đồi thì không kết luận được)

**Thành phố — tầng 3 của Ấn Độ**

- **Đường sắt trên cao** chỉ có ở 8 thành phố: Bengaluru · Chennai · Delhi · Hyderabad · Jaipur · Kochi · Kolkata · Mumbai. Thấy đường sắt trên cao là danh sách rút còn 8
- **Chandigarh**: thành phố quy hoạch — biển xanh ghi "sector", vạch tròn vàng trên cột đèn, biển tên đường toàn số thay vì tên. Hai thành phố quy hoạch gần đó (Sahibzada Ajit Singh Nagar, Panchkula) có biển hơi giống
- **Ahmedabad và Surat**: làn buýt riêng ở giữa đường lớn

### Đối chiếu hai nước

| | Mỹ | Ấn Độ |
|---|---|---|
| Công cụ số 1 | Biển hiệu chuỗi cửa hàng | Chữ viết |
| Công cụ số 2 | Biển số bang, khiên đường | Cột điện & đầu cột |
| Gần như vô dụng | Cột điện | Chuỗi cửa hàng |
| Kiểu tư duy | Nhận diện **thương hiệu** | Nhận diện **hình thái** |

Đây chính là lý do sheet `toolkit` tồn tại. Người chơi đem thói quen nhìn của nước Mỹ sang Ấn Độ sẽ nhìn nhầm chỗ và mất thời gian, và ngược lại.

---

## Phụ lục C — nguồn tham khảo

- [Plonk It](https://www.plonkit.net) — hướng dẫn meta theo nước, nguồn chính
- [Plonk It — Vietnam](https://www.plonkit.net/vietnam)
- [Plonk It — Indonesia](https://www.plonkit.net/indonesia)
- [VirtualStreets](https://virtualstreets.org) — tin coverage Street View
- [Street View trở lại Việt Nam, 6/2025](https://virtualstreets.org/index.php/2025/06/29/google-street-view-returns-to-vietnam/)
- [Tổng kết coverage 2025](https://virtualstreets.org/index.php/2026/01/07/2025-in-google-street-view-from-last-year-to-what-lies-ahead/)
- [Geomastr](https://geomastr.com) — bảng tra theo manh mối: [hệ chữ viết](https://geomastr.com/alphabets/) · [biển số](https://geomastr.com/license-plates/) · [cột tiêu](https://geomastr.com/bollards/) · [bản đồ phủ sóng & hướng lái](https://geomastr.com/coverage/)
- [Geometas — danh sách coverage theo nước](https://geometas.com/learn/geoguessr_country_coverage)
- [Google Maps Platform — bảng giá](https://developers.google.com/maps/billing-and-pricing/pricing)
- [Google Maps Platform — điều khoản dịch vụ](https://cloud.google.com/maps-platform/terms/maps-service-terms)
- [Street View Static API — usage & billing](https://developers.google.com/maps/documentation/streetview/usage-and-billing)
- [Apps Script HtmlService](https://developers.google.com/apps-script/guides/html)
