# GeoMeta World — ghi chú bàn giao

> Web app học meta GeoGuessr, Apps Script + Google Sheet. Spec gốc: `GeoMeta-World-Spec.md` (v1.4). Từ 10/09/2026 tối: **Phase 1 = giáo trình v2** (dưới đây) thay cho kiểu "mỗi bài một nước" của spec.
> ⚠️ `C:\Claude\CLAUDE.md` ở thư mục cha là của dự án **OAD Dashboard** — không liên quan app này.
> Cập nhật lần cuối: 11/09/2026 trưa (máy nhà, `D:\Claude\Geogeussr`).

## 🔜 LÀM TIẾP — đọc trước

Mục tiêu Phase 1 (user chốt): lấy **toàn bộ** Plonk It (138 trang) → viết lại thành giáo trình tiếng Việt thuần, 5 cấp từ nhập môn đến chuyên sâu, địa danh ghi đầy đủ, điểm quan trọng tô màu; cuối mỗi bài có quiz + test Street View. Phase 2 (sau) = quiz kiến thức tổng quát.

**Tình trạng 11/09/2026 trưa:** ✅ **đủ 138/138 trang**, validate OK hết, đã build: **5.531 thẻ, 683 bài** (C1 30 · C2 55 · C3 116 · C4 39 · C5 443), DATA ~1 MB / 11 chunk. **Đã push 11/09 ~19h** (28 file). Chờ user chạy `setupV2` + Deploy version mới (bước 4).

Đã làm thêm (11/09): thẻ `XX-WORLD` (Cấp 1, sinh tự động trong `build-data.cjs` từ `facts`: lái trái, Nam bán cầu, vắt xích đạo, chữ viết, tên miền lạ); **quiz kiến thức** cho bài Cấp 1 (thẻ chung không gắn nước → hỏi "nước nào lái trái / tên miền .xx / mã +xx / chữ Kirin…" từ `qf` trong hồ sơ nước); test Street View Cấp 1 lấy ảnh ngẫu nhiên 8 nước tier ≥3; **không có `MAPS_API_KEY` → bỏ qua bước Street View** (quiz xong ra kết quả luôn); tách thẻ Đức gộp nhiều bang/thành phố (DE-023/024/047/062 → DE-072..091); Nga dời chấm về (56, 50); "Austria" → "Áo"; thủ đô Israel/Bolivia/Nam Phi ghi rõ; thẻ thuật ngữ XX-BEGINNERS-080..082 có từ gốc trong ngoặc; form nhập tên bấm Enter được; map-link đầy đủ (http…) không bị cộng prefix.

**Google Maps API: user đã HUỶ (11/09)** — không muốn giữ thẻ/billing. App chạy bình thường không có key. Muốn bật lại: tạo key Maps JavaScript API → Script Properties `MAPS_API_KEY` (referrer `https://script.google.com/*` + `https://*.googleusercontent.com/*`, đặt quota ~150/ngày), không cần sửa code.

**Giao diện v3 (11/09 tối):** đập đi xây lại theo hướng "phụ đề show thực tế" (user chọn qua skill impeccable) + tab Xếp hạng + popup nguồn Plonk It song ngữ. Test trên dev server OK. **Đã push 11/09 ~20h30**, thêm sáng/tối push ~21h (29 file, clone về so khớp). Chờ user Deploy → New version.

Còn ngỏ: sao lưu `content/` + `plonkit-raw/` (chỉ có ở ổ D máy nhà) — user chưa chọn Google Drive hay GitHub private.

1. **(Đã xong) Chạy các lô nội dung.** Lệnh kiểm tra lô thiếu (giữ để dùng khi thêm trang mới):
   ```bash
   node -e "const fs=require('fs');const d=new Set(fs.readdirSync('content').map(f=>f.replace('.json','')));require('./tools/lots.json').forEach((l,i)=>{const m=l.filter(s=>!d.has(s));if(m.length)console.log('Lo '+(i+1)+': '+m.join(' '))})"
   ```
   Mỗi lô thiếu → 1 agent Sonnet (`subagent_type: general-purpose`, `model: sonnet`, chạy nền), prompt mẫu ở mục "Prompt gọi agent". Chạy ~8 agent cùng lúc, xong lô nào thả lô kế. Slug đã có file OK thì agent tự bỏ qua → chạy lại lô dở dang là an toàn.
2. Đủ 138 file → `node tools/validate-content.cjs` (phải OK hết) → `node tools/build-data.cjs`.
3. Soát tiếp (không gấp): nhiều thẻ vùng gộp 2–4 tỉnh/bang vào 1 `region` (Brazil, New Zealand, Kazakhstan, Malaysia, Mỹ) — quiz đoán vùng chỉ nhận vùng chính; tách dần như đã làm với Đức nếu cần. Toạ độ `region_lat/lng` do agent ước lượng. Mã lạ trong `confusable` (PY, PS, GE, SA) vô hại — client lọc bỏ.
4. Push + deploy (cần user):
   ```bash
   node check.cjs && clasp push --force
   ```
   User mở Apps Script editor → chạy **`setupV2`** (dựng 4 sheet mới + cấp quyền) → Deploy → Manage deployments → sửa deployment đang dùng → version mới nhất.
5. ~~Google Maps API key~~ — user đã huỷ (xem trên). Không có key thì bước Street View tự ẩn.

## Bản web (Vercel + Supabase) — bản đang dùng thật (08/10/2026)

- Thư mục `web/` — web thật: **https://geometa-world.vercel.app** (Vercel tự dựng khi push `main`, Root Directory = `web`). 🔴 **Commit phải đứng tên tài khoản GitHub `MrNMDien`** (repo đã đặt `git config user.email 294411581+MrNMDien@users.noreply.github.com`): commit bằng email `oad@ngocdung.com` (không gắn tài khoản GitHub nào) bị Vercel chặn "Deployment was blocked" — MỌI lần push 11/09→08/10 đều không lên web mà không ai biết. Push xong soi: `gh api repos/MrNMDien/geometa-world/deployments?per_page=1` → statuses phải `success`. Giáo trình là file tĩnh `web/data/*.json` (sinh bởi `tools/build-data.cjs` — lệnh này **xoá sạch `*.json` trong `web/data`** mỗi lần chạy). Tiến độ người học ở Supabase, chỉ qua các hàm RPC trong `supabase/schema.sql`.
- **Supabase gói miễn phí tự DỪNG project sau 7 ngày không ai dùng** → địa chỉ `…supabase.co` biến mất, web báo "Failed to fetch" (dính 08/10, user vào supabase.com bấm Restore, ~1 phút là sống). Đã chống 2 lớp: (1) `getBoot` (web/api.js) bắt lỗi Supabase → vẫn mở giáo trình, toast "kết quả chưa được lưu" (`dbDown`); (2) job GitHub `.github/workflows/supabase-keepalive.yml` 3 ngày/lần đọc bảng xếp hạng (chỉ đọc) — job đỏ = Supabase đã dừng, GitHub gửi mail → vào Restore.
- **Đoán cờ** (tab thứ 5, 08/10): màn 10 câu, 30 giây/câu, **2 kiểu chơi** (nút pill, nhớ ở localStorage `geometa_flag_mode`, đổi kiểu = sang màn mới): **Trắc nghiệm** (1 lá cờ + 4 tên nước, phím 1–4) · **Nhập tay** (gõ tên nước, Enter; ô trống không tính; có nút Bỏ qua). Chấm Nhập tay: `normName` (web/api.js) bỏ dấu + chữ thường + bỏ dấu cách/dấu câu, `St.`=`Saint`, bỏ từ nối `và/and/the/of/quần đảo/islands` (🚫 bỏ `cộng hòa`: Dominica ≠ Cộng hòa Dominica); nhận tên trên nút `n` + tên gọi khác `a` trong flags.json (Mỹ/USA/Hoa Kỳ, Nam Hàn, Miến Điện…). 🚫 Không có tên nào được trùng giữa 2 nước (test chặn) · 🚫 không cho gõ gần đúng (Iran/Iraq, Niger/Nigeria lệch 1 chữ). Tổng kết ghi "Bạn gõ: …" cho câu sai.
  Chi tiết chung: 1 lá cờ + 4 tên nước (Trắc nghiệm) (bấm giờ SAU khi ảnh cờ tải xong, tối đa chờ 6s), trả lời xong hiện mẹo; hết màn có tổng kết (cờ sai lên đầu kèm mẹo). Dữ liệu `web/flags.json` (199 nước: `c` mã · `n` tên · `r` châu lục · `t` mẹo + `lookalike` cặp cờ dễ nhầm) — để NGOÀI `web/data` vì build-data xoá thư mục đó. Sửa mẹo = sửa thẳng file này. Tên nước theo tên giáo trình (UAE, Vương quốc Anh, Ukraina…). Câu hỏi ra ở `makeFlagQuestion` (web/api.js): đáp án nhiễu = cờ dễ nhầm → cùng châu lục → còn lại; nhớ 60 nước vừa hỏi (màn sau khác màn trước). Không cần Supabase, KHÔNG lưu điểm. Nút đáp án KHÔNG kèm hình cờ (`optButtons` của bài học có cờ → lộ đáp án, nên tab cờ tự vẽ nút). Ảnh flagcdn.com `w640`. Bản Apps Script CHƯA có tab này. Bản cũ làm trên Apps Script v1: `C:\Claude\GeoGeussr\Flags.gs` (máy công ty, không nối git).
- **Tên nước toàn web = "Tiếng Anh (Tiếng Việt)"** (user chốt 08/10, vd `Spain (Tây Ban Nha)`; hai tên như nhau thì 1 tên: `Canada`, `Solomon Islands` = Quần đảo Solomon). MỘT cửa: `countryLabel(en, vi)` (web/api.js) ← `clabel(c)`/`cname(code)` (web/app.js) — 🚫 in thẳng `name_vi` ra màn hình. Mã `XX-*` (chủ đề) giữ tiếng Việt. Tiêu đề bài/chương đi `tlabel()`: tách theo ` · `, CHỈ đổi đoạn trùng NGUYÊN VĂN 1 tên nước (🚫 tìm-thay chuỗi con: "Nam Phi châu" là vùng, không phải Nam Phi). Tên Anh: giáo trình `name_en` (Plonk It); trò cờ `e` trong flags.json (ưu tiên `name_en` giáo trình, còn lại tên chuẩn + sửa tay DR Congo/Côte d'Ivoire/Turkey…). Nhập tay nhận cả `e`. Chữ trong thân thẻ học (văn xuôi) KHÔNG đổi.
- Thanh trên cùng: 5 tab + tên người học cần ~1130px → `@media (max-width: 1140px)` cho tab xuống hàng riêng (trước đây chỉ ở ≤640px nên màn 641–930px đã tràn ngang từ trước).
- Kiểm trước khi push web: `node tools/check-web-boot.cjs` (web mở được khi Supabase chết) · `node tools/check-web-flags.cjs` (dữ liệu cờ + 400 câu đúng luật + ưu tiên cờ dễ nhầm + Nhập tay: tên của chính nó luôn nhận, cách gọi quen miệng phải nhận, cặp dễ nhầm cấm nhận, không tên trùng 2 nước; mutation 5/5 + 5/5). Chạy thử: `node tools/web-dev.cjs` (ghi Supabase THẬT — thử không ghi thì chép `web/` ra chỗ khác và đổi `supabaseUrl` trong config.js).

## Nguồn dữ liệu — quy tắc đã chốt với user

- `robots.txt` của plonkit.net **chặn mọi crawler + chặn đích danh ClaudeBot**, `ai-train=no, use=reference`. → **Claude KHÔNG tự fetch plonkit.net** (không curl, không browser tool). User đã tự lưu tay 138 trang (Ctrl+S) vào `plonkit-raw/`. Cần trang mới → nhờ user lưu (checklist: `tools/plonkit-checklist.html`).
- Không dịch từng câu (bản quyền Plonk It) → **viết lại** thành thẻ gọn, chữ ≈ 40–70% bản gốc; validator báo lỗi nếu > 100%.
- Ảnh: dùng link ảnh Plonk It trực tiếp. ⚠️ Link gốc `/images/x.png` bị **403**; phải dùng `/images/resize/900/80/x.png` (Content.gs tự đổi, prefix `p:`).
- Link Google Maps kèm mỗi ảnh (`maps.app.goo.gl/...`) → giải ra pano id cho test Street View (StreetView.gs, cache sheet `panos`).

## Kiến trúc v2

```
plonkit-raw/*.html  (user lưu tay)
   └─ node tools/parse-plonkit.cjs → raw/<slug>.json      (chuẩn hoá: mục, mẹo, ảnh, link Maps)
        └─ agent Sonnet theo tools/AGENT-PROMPT.md + glossary.md → content/<slug>.json
             └─ node tools/validate-content.cjs <slug>     (bắt sót mẹo/ảnh, tiếng Anh, tiếng lóng, địa danh viết tắt…)
                  └─ node tools/build-data.cjs → DATA-INDEX.html + DATA-C01..Cnn.html (gốc dự án, clasp đẩy lên)
```
- File `DATA-*.html` = JSON → gzip → base64url: chỉ có `A-Za-z0-9-_` nên **không bao giờ dính bẫy `//`**. Server giải bằng `Utilities.ungzip`.
- Nội dung thẻ **không nằm trong Sheet**. Sheet chỉ giữ dữ liệu người dùng: `learn_progress`, `learn_results`, `card_edits` (sửa ảnh/chữ tay, ghi đè lên DATA), `panos`, `learn_time` (thời gian học cho bảng xếp hạng — **tự tạo khi ghi lần đầu**, không cần chạy lại setup).
- Phân cấp (Opus, trong `build-data.cjs`): Cấp 1 Nhập môn (Beginner's Guide + Spillover) · Cấp 2 Nhận diện nước (thẻ giới thiệu `@CODE` có bản đồ + 3–8 thẻ mạnh nhất, theo cụm, nước tier cao học trước) · Cấp 3 Mở rộng theo chủ đề × châu lục · Cấp 4 Phân biệt trong cụm · Cấp 5 Đoán vùng + điểm nổi bật theo nước. Bài 8–12 thẻ, chia đều.
- `tools/meta.json`: tier (tần suất) + cụm (21 cụm) cho 136 mã. 108 lấy từ spec 11.1, 28 Opus tự xếp.
- Người học: nhập tên lần đầu (localStorage), tiến độ theo tên (web app ẩn danh nên không có email).
- Tô màu trong chữ thẻ: `**vàng**` cần nhìn · `++xanh++` chốt đơn · `!!đỏ!!` dễ nhầm/ngoại lệ.
- Cờ: ảnh flagcdn (Windows không có font emoji cờ). Bản đồ vị trí: Google Maps nhúng `output=embed` (miễn phí, không key; tải lần đầu hơi chậm).

## Chạy thử cục bộ (không cần deploy)

```bash
node tools/dev-server.cjs      # http://localhost:8787 — chạy nguyên .gs trong Node, Sheet giả lập ở tools/.dev-sheets.json
```
Có sẵn trong `.claude/launch.json` (tên `geometa-dev`). Sửa `.gs`/`.html` là thấy ngay (nạp lại mỗi lần gọi). Browser tool của Claude **không bấm được** vào app thật trên script.google.com (iframe lồng) → test UI bằng dev server.

## Định danh

| | |
|---|---|
| Script ID (bound vào Sheet của user) | `1m1iWfQL4-sHsdaG7gwt3TOAGBNmyb_1neZ6RHDWFPsuYU1Pt2LYYF2Mg` |
| Deployment web app | `AKfycbzdmwJaUQ1BWYApmuoRjYP943RK7sCyn4hEnplDRcqRr5B47UgIwJZMoaOXF5Xj0EgM` (đang ghim **version 6** = bản v1 đã hết trang trắng) |
| Link web app | `https://script.google.com/macros/s/<deployment ID ở trên>/exec` |
| Account clasp máy nhà | `nmd27175@gmail.com` — đã có quyền, clone được |
| Account clasp máy công ty | `nguyenminhdien@ngocdung.com` — được share Editor |

- Code dùng `SpreadsheetApp.getActiveSpreadsheet()` (script bound) — 🚫 **đừng hardcode Sheet ID**.
- Manifest: `executeAs: USER_DEPLOYING`, `access: ANYONE_ANONYMOUS`.
- Máy nhà clone về `D:\Claude\Geogeussr`; `clasp clone` ra `.js` → đã đổi thành `.gs`; 3 file đi nhờ `CLAUDE-MD.html`/`SPEC-MD.html`/`CHECK-CJS.html` giữ lại (xoá thì push sẽ xoá luôn trên Apps Script). Sửa `CLAUDE.md` → `cp CLAUDE.md CLAUDE-MD.html` trước khi push.
- ⚠️ `plonkit-raw/`, `raw/`, `content/`, `tools/` **chỉ có ở máy nhà** (clasp không đẩy thư mục con — `.claspignore` chặn). Làm ở máy khác thì phải chép cả thư mục.

## File

| File | Việc |
|---|---|
| `Code.gs` | `doGet`, `include`, `getMapsKey` |
| `Content.gs` | v2: đọc DATA-*, `getBoot`, `getLesson`, `getCountry`, mở rộng link ảnh/Maps, áp `card_edits` |
| `Learn.gs` | v2: tiến độ Leitner theo tên, `saveLessonResult` (+ giây học), `rateCard` (+ giây ôn), `getReview`, `streak_` (chuỗi ngày) |
| `Rank.gs` | thời gian học (`logTime_` → sheet `learn_time`) + `getLeaderboard` (7 ngày / từ trước tới nay) |
| `StreetView.gs` | v2: `getSvTest` (5 pano từ link Maps của thẻ), `getMapsScriptUrl` |
| `Setup.gs` | v1 `setupAll()` + v2 **`setupV2()`** (4 sheet người dùng). Chạy tay trong editor |
| `Data.gs` `Quiz.gs` `Progress.gs` | v1 — không còn dùng ở giao diện mới, giữ lại cho Phase 2 |
| `Index.html` `Style.html` `Script.html` | giao diện v3 "phụ đề show" (11/09): Lộ trình · Ôn tập · Tra cứu · Xếp hạng; popup giới thiệu/nguồn Plonk It song ngữ hiện mỗi lần mở + nút (i). **Sáng/Tối** (11/09 tối): nút mặt trăng/mặt trời, chưa chọn thì theo máy; token tối ở `:root[data-theme="dark"]`, màu chữ là `--text` (tách khỏi `--ink` = viền/bóng). Phông Dela Gothic One + Be Vietnam Pro nạp bằng JS trong `<head>` (ghép `'/' + '/'`). Hướng thiết kế: `PRODUCT.md`, `.impeccable/surfaces/index-html.md` |
| `DATA-*.html` | **sinh tự động** bởi `tools/build-data.cjs` — đừng sửa tay |
| `tools/` | parse, prompt agent, glossary, validator, build, dev-server, checklist, lots.json, meta.json, `shoot.cjs` (chụp màn hình dev server bằng Chrome headless → `.impeccable/review/`) |

## Prompt gọi agent (mỗi lô)

> Bạn là agent viết nội dung cho dự án GeoMeta World tại D:\Claude\Geogeussr. Đọc kỹ file D:\Claude\Geogeussr\tools\AGENT-PROMPT.md — đó là toàn bộ nhiệm vụ, luật và schema. Làm đúng theo đó. File mẫu đạt chuẩn: D:\Claude\Geogeussr\content\vietnam.json (chỉ xem vài thẻ đầu). Danh sách slug được giao cho bạn: `<slug ...>`. Ghi chú: chạy lệnh bằng Bash từ D:\Claude\Geogeussr; không truy cập mạng; slug đã có file OK thì bỏ qua; viết từng slug, validate OK rồi mới sang slug sau; slug dài được ghi file nhiều lần nhưng file cuối phải là JSON hoàn chỉnh; mã nước trong confusable/confusions dùng đúng `code` trong tools/guides.json. Xong trả báo cáo ngắn: số thẻ, tỉ lệ chữ %, phân bố level, điểm không chắc.

Mỗi lô ~15–30 phút, ~170–300k token. Pilot VN + Úc và 8 lô đầu đều đạt.

## 🐞 Bẫy đã dính — đừng lặp lại

1. **`//` trong CHUỖI ở `Script.html` làm trang trắng.** Google cắt mọi thứ sau `//` tới hết dòng khi phục vụ trang — kể cả trong chuỗi `'https://...'`. Trang trắng, **không báo lỗi**. → Link trong Script.html ghép `'https:' + SL2`; `node check.cjs` mô phỏng đúng việc cắt.
2. `clasp create --parentId <sheet>` **không gắn** vào sheet có sẵn. Muốn gắn: mở sheet → Extensions → Apps Script → lấy Script ID → `clasp clone`.
3. Ký tự dấu kết hợp (U+0300–036F) trong regex: dựng bằng `String.fromCharCode`, 🚫 đừng gõ thẳng vào source.
4. Chẩn đoán thì **dựng lại/xem trang thật trước**, đừng đoán.
5. Ảnh Plonk It link gốc → 403. Luôn dùng `/images/resize/<rộng>/80/...`.
6. Agent Sonnet gom quá nhiều nước một lô sẽ tràn ngữ cảnh (tiếng Việt tốn token) → lô ≤ ~115 KB raw (`tools/lots.json`).
7. Lệnh Bash có `cat` không đối số sẽ treo chờ stdin.
8. **Tab Apps Script editor đang mở sẵn có thể lưu đè lên bản vừa `clasp push`** (11/09: push 28 file, vài phút sau trên server còn 13 file cũ). Sau khi push → kiểm bằng `clasp clone` vào thư mục tạm rồi so file; nhắc user F5 tab editor trước khi bấm gì.
