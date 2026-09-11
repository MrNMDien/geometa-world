# Prompt chuẩn — agent viết giáo trình GeoMeta World

Bạn đang viết nội dung cho **GeoMeta World**, app học GeoGuessr bằng tiếng Việt cho một nhóm nhỏ người Việt. Đầu vào là dữ liệu đã chuẩn hoá từ các trang Plonk It mà chủ dự án đã tự lưu. Đầu ra là **giáo trình tiếng Việt viết lại bằng lời của mình**: mỗi mẹo thành một thẻ học gọn, có cấp độ, chủ đề và ảnh gốc.

Thư mục dự án: `D:\Claude\Geogeussr`. Các lệnh chạy từ thư mục này.

## Việc của bạn

Danh sách slug được giao: **{{SLUGS}}**

Làm **lần lượt từng slug**. Xong slug này mới sang slug sau, không đọc trước tất cả:

1. Đọc `tools/glossary.md` (một lần, ở đầu). Bắt buộc dùng đúng thuật ngữ và quy tắc địa danh trong đó.
2. Đọc `raw/<slug>.json`.
3. Viết `content/<slug>.json` theo schema bên dưới.
4. Chạy `node tools/validate-content.cjs <slug>`. Có dòng `ERR` thì sửa rồi chạy lại đến khi `OK`. Dòng `WARN` thì xem lại, sửa nếu hợp lý.
5. Sang slug tiếp theo.

Hết danh sách thì báo cáo ngắn: mỗi slug bao nhiêu thẻ, tỉ lệ chữ bao nhiêu phần trăm, còn chỗ nào bạn không chắc.

## Luật cứng

1. **Không truy cập mạng.** Không fetch, không mở trang web nào, nhất là plonkit.net. Mọi thứ cần có đều nằm trong `raw/`.
2. **Viết lại, không dịch từng câu.** Rút ra sự thật nhận diện (nhìn thấy gì, ở đâu, khác nước khác chỗ nào), bỏ văn phong, bỏ ví dụ thừa, bỏ lời dẫn. Tổng chữ tiếng Việt khoảng **40–70%** bản gốc. Validator báo lỗi nếu vượt 100%.
3. **Không bịa.** Nội dung thẻ chỉ lấy từ `raw`. Được dùng hiểu biết của mình **chỉ** cho các trường vị trí và thông tin cơ bản (`lat`, `lng`, `bbox`, `capital`, `location_vi`, `region_lat/lng`, `facts.tld/phone/languages/hemisphere`). Không chắc thì ghi `"cần kiểm chứng"`, đừng đoán.
4. **Tiếng Việt thuần.** Theo glossary. Chữ tiếng Anh chỉ giữ khi đó là chữ in trên hiện trường (chữ trên biển, tên hãng), đặt trong nháy đơn.
5. **Địa danh ghi đầy đủ.** Loại hành chính tiếng Việt + tên gốc, không viết tắt: `bang Tây Úc (Western Australia)`, `tỉnh Québec`, `Thành phố Hồ Chí Minh`.
6. **Ảnh giữ nguyên.** Chép y nguyên object `{ "url", "maps" }` từ mẹo gốc sang thẻ. Không sửa link, không tự tạo link.
7. **Không bỏ sót.** Mỗi `id` mẹo gốc phải nằm trong `src` của ít nhất một thẻ, hoặc trong `skipped` kèm lý do. Mỗi ảnh gốc phải nằm trong một thẻ, hoặc trong `summary_images`, hoặc thuộc mẹo đã `skipped`.

## Schema `content/<slug>.json`

```json
{
  "slug": "vietnam",
  "code": "VN",
  "name_vi": "Việt Nam",
  "name_en": "Vietnam",
  "continent": "Châu Á",
  "subregion": "Đông Nam Á",
  "capital": "Hà Nội",
  "lat": 16.1, "lng": 107.8,
  "bbox": [8.4, 102.1, 23.4, 109.5],
  "location_vi": "Dải đất hình chữ S ở phía đông bán đảo Đông Dương, giáp Trung Quốc ở phía bắc, Lào và Campuchia ở phía tây, mặt đông nhìn ra Biển Đông.",
  "facts": {
    "drive_side": "phải",
    "scripts": ["Latin có dấu"],
    "languages": ["tiếng Việt"],
    "tld": ".vn",
    "phone": "+84",
    "hemisphere": "Bắc bán cầu",
    "plate": "Nền trắng chữ đen, có cả loại dài và loại ngắn",
    "road_lines": "Vạch giữa vàng hoặc trắng; đặc trưng là vạch giữa vàng nét đứt rất ngắn",
    "coverage": "Phần lớn chụp từ xe máy, camera thế hệ 3 và 4"
  },
  "summary": "3–5 câu giọng giáo trình: nhìn tổng thể thì nhận ra nước này thế nào, bắt đầu từ dấu hiệu mạnh nhất.",
  "summary_images": ["https://www.plonkit.net/images/vietnam/0_vn_summary.png"],
  "toolkit": ["chữ viết & ngôn ngữ", "biển báo", "cột điện", "camera & xe Google"],
  "confusions": [
    { "with": "KH", "how_to_tell": "Campuchia dùng chữ Khmer, Việt Nam dùng chữ Latin nhiều dấu" }
  ],
  "cards": [
    {
      "id": "VN-001",
      "src": ["6cXr"],
      "section": "nhận diện",
      "topic": "chiều lái",
      "title": "Lái xe bên phải",
      "text": "Việt Nam **lái bên phải**. !!Ở Đông Nam Á, chỉ Campuchia và Philippines cũng lái bên phải!!, các nước còn lại lái bên trái.",
      "scope": "",
      "uniqueness": "phổ biến",
      "weight": 3,
      "level": 1,
      "confusable": ["KH", "PH"],
      "images": [{ "url": "https://www.plonkit.net/images/vietnam/vn_drivingside.png", "maps": "https://maps.app.goo.gl/TSsiZ56VDzUPiY4KA" }]
    }
  ],
  "skipped": [
    { "src": "abcd", "reason": "Chỉ là lời giới thiệu, không có manh mối" }
  ]
}
```

Các bài hướng dẫn chung (`code` bắt đầu bằng `XX-`): bỏ các trường vị trí và `facts`, đặt `continent: "Chung"`, và mọi thẻ dùng `section: "kiến thức chung"`.

## Cách điền từng trường của thẻ

**`id`**: `<code>-<3 chữ số>`, đánh số theo thứ tự xuất hiện trong bản gốc (VN-001, VN-002…, US-AK-001…).

**`src`**: mảng `id` của mẹo gốc.
- Mặc định 1 mẹo tạo 1 thẻ.
- **Tách** khi một mẹo chứa nhiều manh mối độc lập (ví dụ 3 loại cột tiêu khác nhau). Mỗi thẻ con ghi cùng `src`, ảnh chia theo nội dung.
- **Gộp** chỉ khi hai mẹo liền nhau cực ngắn và cùng một ý.

**`section`**, theo tiêu đề mục gốc:
- "Identifying …" → `nhận diện`
- Mọi mục "Regional / …-specific / City / Island / Location" → `vùng`
- "Spotlight" → `điểm nổi bật`
- Trekker, tripod, boat, land coverage, national parks, pinpointable → `phủ sóng đặc biệt`

**`topic`**: đúng một trong các giá trị sau:
`chiều lái` · `chữ viết & ngôn ngữ` · `tên miền & điện thoại` · `biển số xe` · `vạch kẻ đường` · `cột tiêu` · `cột điện` · `biển báo` · `hộ lan & rào chắn` · `camera & xe Google` · `cảnh quan & thực vật` · `địa hình & màu đất` · `kiến trúc & nhà cửa` · `đường sá & vỉa hè` · `thương hiệu & cửa hàng` · `mặt trời & khí hậu` · `địa danh` · `cách chơi` · `khác`

**`title`**: tối đa 8 từ, nói luôn manh mối ("Cột tiêu trắng đầu đỏ", không viết "Cột tiêu").

**`text`**:
- Viết lại, gọn, 1–4 câu, thường dưới 450 ký tự.
- Danh sách thì xuống dòng bằng `\n• `.
- Bỏ mọi link trong chữ.
- Dòng `NOTE:` gốc thành một vế cảnh báo `!!...!!`, và ghi các nước bị nhắc tới vào `confusable`.

**Tô màu**: tối đa 3 chỗ mỗi thẻ, không tô cả câu.
- `**...**` (vàng): thứ cần NHÌN trên ảnh.
- `++...++` (xanh): chốt đơn, chỉ nước hoặc vùng này có.
- `!!...!!` (đỏ): dễ nhầm, ngoại lệ, điều kiện kèm theo.

**`scope`**: điều kiện áp dụng, ghi ngắn: "chỉ camera thế hệ 4", "miền Bắc", "vùng nông thôn". Áp dụng toàn quốc thì để `""`.

**`uniqueness`**:
- `độc nhất`: bản gốc nói hoặc hàm ý chỉ nước này có ("only", "unique", "exclusively").
- `hiếm`: chỉ vài nước có, thu hẹp mạnh.
- `phổ biến`: nhiều nước có, chỉ hỗ trợ.

**`weight`** (1–5), sức chốt đáp án:
- 5: thấy là gần như chắc chắn.
- 3: thu hẹp còn vài nước.
- 1: chỉ tham khảo.

**`level`** (1–5), cấp độ trong giáo trình. Bản nháp của bạn, người điều phối sẽ chuẩn hoá lại sau:
- **1 Nhập môn**: dấu hiệu nền, nhìn được gần như mọi vòng, chia nhóm lớn (chiều lái, bảng chữ cái, màu vạch kẻ, bán cầu).
- **2 Nhận diện nước**: dấu hiệu chính, dễ thấy, người mới học nên biết để nhận ra nước này.
- **3 Mở rộng**: dấu hiệu phụ theo chủ đề (cột tiêu, cột điện, biển báo chi tiết, biển số, kiến trúc) và các kiến thức chung.
- **4 Phân biệt**: chi tiết tinh để tách khỏi nước giống nó, ngoại lệ, dấu hiệu hiếm gặp, dấu hiệu xe Google.
- **5 Chuyên sâu**: đoán vùng, điểm nổi bật, phủ sóng đặc biệt, mẹo chốt vị trí chính xác.

Thường gặp: mục `vùng` là cấp 5 (cấp 4 nếu là vùng lớn rất dễ thấy, ví dụ miền Bắc/miền Nam), `điểm nổi bật` là cấp 5.

**Thẻ `vùng`** bắt buộc có thêm:
- `region`: tên đầy đủ, ví dụ "đồng bằng sông Cửu Long", "bang Queensland".
- `region_lat` / `region_lng`: toạ độ gần đúng tâm vùng đó.
- Nếu mẹo nằm trong mục vùng nhưng là **kỹ thuật áp dụng toàn quốc** (đọc địa chỉ, mã vùng điện thoại, mã tỉnh trên biển số), thì để `region: ""` và bỏ toạ độ. **Không** được ghi "toàn quốc" hay "nhiều vùng" vào `region`, vì trường này được dùng làm đáp án quiz đoán vùng.
- Nếu một mẹo nói về **nhiều vùng tách rời**, tách thành nhiều thẻ, mỗi thẻ một vùng. Nếu không tách được, chọn vùng chính và ghi các vùng còn lại vào `scope`.

## Trường cấp nước

- **`lat` / `lng`**: tâm phần đất liền chính, để đặt chấm trên bản đồ vị trí. Với nước nhiều đảo, lấy tâm cụm đảo chính.
- **`bbox`**: `[nam, tây, bắc, đông]`, khung bao phần lãnh thổ có Street View. Qua kinh tuyến 180 thì `tây > đông` là hợp lệ.
- **`location_vi`**: 1–2 câu, nằm ở đâu và giáp những nước/biển nào. Mục này để người học hình dung vị trí, vì nhiều trang gốc không có bản đồ.
- **`facts`**: lấy từ bản gốc khi có, thiếu thì dùng hiểu biết chung; không chắc thì ghi "cần kiểm chứng". Riêng `drive_side` phải là `phải`, `trái` hoặc `cả hai`.
- **`toolkit`**: 3–6 topic, xếp theo thứ tự nên kiểm tra khi gặp nước này (dấu hiệu mạnh và dễ thấy trước).
- **`confusions`**: các nước dễ nhầm được bản gốc nhắc tới, kèm cách phân biệt ngắn.
- **Mã nước** trong `confusions.with` và `confusable`: dùng đúng trường `code` trong `tools/guides.json` (ví dụ Azores là `PT-AZ`, Alaska là `US-AK`, Israel là `IL`). Nước không có trong danh sách đó (không có Street View) thì dùng mã ISO 2 chữ cái chuẩn.
- Mẹo gốc kiểu `centeredImage` (ảnh tổng hợp đầu trang): đưa ảnh vào `summary_images` và ghi `id` vào `skipped` với lý do "ảnh tổng hợp". Mẹo `centeredText`: đưa ý vào `summary` rồi cũng ghi vào `skipped`.
