/**
 * Dung sheet theo schema muc 4 + nap du lieu mau (Phu luc A/B + lo 1 tier 5).
 * CHAY TAY trong Apps Script editor: chon setupAll -> nut Run.
 * Idempotent theo TUNG DONG: moi dong seed co 1 khoa (vd ma iso, id clue,
 * cap iso_a|iso_b) - da co khoa do thi BO QUA, chua co thi THEM. Vi vay
 * chay lai nhieu lan (hoac them lo moi vao seedBatch1_) khong tao dong trung.
 */

var SCHEMA_ = {
  countries: ['iso', 'name_vi', 'name_en', 'region', 'drive_side', 'plate', 'script',
    'tld', 'phone', 'road_lines', 'bollard', 'pole', 'sign', 'camera', 'landscape',
    'architecture', 'misc', 'difficulty', 'frequency', 'source', 'updated', 'verified',
    'note_update', 'lat', 'lng', 'cluster'],
  clues: ['id', 'iso', 'category', 'text', 'weight', 'uniqueness', 'scope', 'image_url', 'source'],
  confusions: ['iso_a', 'iso_b', 'level', 'how_to_tell'],
  progress: ['email', 'iso', 'box', 'due', 'seen', 'correct', 'last_wrong_as', 'updated'],
  config: ['key', 'value'],
  regions: ['region_id', 'iso', 'name_vi', 'name_en', 'type', 'code', 'macro', 'cluster_r',
    'frequency', 'difficulty', 'source', 'updated', 'verified', 'lat', 'lng'],
  region_clues: ['id', 'region_id', 'category', 'text', 'weight', 'uniqueness', 'scope', 'image_url', 'source'],
  region_confusions: ['region_a', 'region_b', 'level', 'how_to_tell'],
  toolkit: ['iso', 'rank', 'category', 'note'],
  spotlight: ['id', 'iso', 'region_id', 'name', 'text', 'lat', 'lng', 'source'],
  lessons: ['lesson_id', 'title', 'kind', 'scope_key', 'layer', 'est_cards', 'prereq', 'order']
};

function setupAll() {
  Object.keys(SCHEMA_).forEach(function (name) {
    ensureSheet_(name, SCHEMA_[name]);
  });
  seedSampleData_();  // Viet Nam + My (chuan Phu luc A)
  seedBatch1_();       // Lo 1 tier 5: Nga, Brazil, Nhat, Uc (moi seed 04/09... lan 2)
  upgradeCanadaData_(); // Canada: nang tu "can kiem chung" len du lieu co nguon that
  clearCache();
  Logger.log('Xong. Đã dựng %s sheet, sẵn sàng chạy thử.', Object.keys(SCHEMA_).length);
}

/** Tao sheet neu chua co; neu header trong thi ghi header; header khac thi NEM LOI (khong de). */
function ensureSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.setFrozenRows(1);
    return sh;
  }
  var firstRow = sh.getRange(1, 1, 1, Math.max(headers.length, sh.getLastColumn() || 1)).getValues()[0];
  var isEmpty = firstRow.join('') === '';
  if (isEmpty) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.setFrozenRows(1);
    return sh;
  }
  var current = firstRow.slice(0, headers.length).join('|');
  var expected = headers.join('|');
  if (current !== expected) {
    throw new Error('Sheet "' + name + '" đang có header khác — không tự ghi đè. ' +
      'Header hiện có: ' + firstRow.join(', '));
  }
  return sh;
}

/** Tra Set cac gia tri khoa da co trong sheet (dung keyFn de doc tu 1 dong). */
function existingKeys_(sheetName, keyFn) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  var lastRow = sh.getLastRow();
  var keys = {};
  if (lastRow < 2) return keys;
  var values = sh.getRange(2, 1, lastRow - 1, sh.getLastColumn()).getValues();
  values.forEach(function (r) { if (r[0] !== '') keys[keyFn(r)] = true; });
  return keys;
}

/** Them cac dong CHUA CO khoa (theo keyFn) vao cuoi sheet. Dong da co khoa thi bo qua. */
function appendRowsIfMissing_(sheetName, rows, keyFn) {
  if (!rows.length) return;
  var have = existingKeys_(sheetName, keyFn);
  var toAdd = rows.filter(function (r) { return !have[keyFn(r)]; });
  if (!toAdd.length) return;
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  sh.getRange(sh.getLastRow() + 1, 1, toAdd.length, toAdd[0].length).setValues(toAdd);
}

var KEY_ISO_ = function (r) { return r[0]; };
var KEY_CLUE_ID_ = function (r) { return r[0]; };
var KEY_CONFUSION_ = function (r) { return r[0] + '|' + r[1]; };
var KEY_CONFIG_ = function (r) { return r[0]; };

function seedSampleData_() {
  // countries: Viet Nam + My (chuan Phu luc A) + Canada (placeholder, xem upgradeCanadaData_)
  appendRowsIfMissing_('countries', [
    ['VN', 'Việt Nam', 'Vietnam', 'Nam & Đông Nam Á', 'phải',
      'Trắng chữ đen, có cả bản dài và bản ngắn',
      'Latin, nhiều dấu phụ nhất trong toàn bộ Street View; từ thường ngắn, một âm tiết',
      '.vn', '+84',
      'Nhiều loại, cả trắng lẫn vàng; đặc trưng nhất là vạch giữa vàng nét đứt rất ngắn',
      'Bê tông vuông nhỏ, sơn trắng đầu đỏ',
      'Cột có lỗ (nửa dưới hoặc gần hết); cột tròn bê tông có vết lõm + lỗ ghim gần đỉnh; đầu cột hình thang ngược; cột đôi; hộp điện xám nhạt đáy hơi xuôi',
      'Nền vàng cam — độc nhất Đông Nam Á. Cột biển sơn sọc đỏ-trắng. Biển chỉ đường xanh dương viền trắng rất mảnh hoặc không viền',
      'Xe máy Gen 3 và Gen 4; vệt mờ hình khúc xương, lệch cao về một bên; đôi khi chỉ thấy mũ bảo hiểm. Nhiều coverage xe máy nhất thế giới',
      'ĐB sông Hồng và Mekong phẳng tuyệt đối; Tây Nguyên đất đỏ, đồi thoải, khô hơn; cao su phía bắc TP.HCM; chè miền Bắc và Bảo Lộc; thanh long quanh Phan Thiết',
      'ĐB sông Hồng: nhà ống nhiều tầng, chi tiết Hy-La. ĐB Mekong: nhà hộp một tầng. Tây Bắc: nhà sàn gỗ, mái tôn, khe thoáng tam giác',
      'Hộ lan loại A, mắt phản quang một mặt đỏ một mặt vàng. Chevron đen/vàng hoặc trắng/đỏ. Đường nhỏ lát tấm bê tông. Phơi thóc trên đường',
      2, 4, 'plonkit.net/vietnam', new Date('2026-09-10'), 'xong',
      'Sáp nhập tỉnh 2025 — gần hết coverage là ảnh trước sáp nhập, phải thuộc tên tỉnh cũ',
      16.0, 107.0, 14],
    ['US', 'Mỹ', 'United States of America', 'Bắc Mỹ', 'phải',
      'Mỗi bang một mẫu riêng, màu sắc và hoạ tiết rất đa dạng — cần kiểm chứng chi tiết từng bang',
      'Latin, tiếng Anh chính tả Mỹ (center, color)',
      '.us (thực tế rất ít dùng, phần lớn .com)', '+1 (dùng chung với Canada — không phân biệt được hai nước)',
      'Vạch giữa vàng, vạch mép trắng. Vạch giữa đôi rất phổ biến. Đường có dải phân cách: vạch sát dải vàng, còn lại trắng',
      'cần kiểm chứng',
      'Cột gỗ (đặc trưng Bắc Mỹ nói chung, không tách được Mỹ với Canada)',
      'Biển tốc độ ghi Speed Limit, số hay lẻ đuôi 5. Biển giao lộ hình chữ nhật. Biển nhường đường có chữ YIELD. Biển một chiều có chữ ONE WAY. Biển tam giác vàng No Passing Zone — độc quyền Mỹ. Biển cao tốc xanh lá bo góc',
      'Gen 2 hiếm (trừ Alaska, ít hơn Hawaii, hiếm ở Deep South nông thôn). Gen 3 ít hơn Canada; gương chiếu hậu Gen 3 mờ thành một đỉnh (Canada hai đỉnh)',
      'Rất đa dạng theo bang — đoán bang là tầng 2',
      'Nhà lưu động phổ biến ở nông thôn, nhiều nhất Đông Nam. Nhà thờ Baptist rất phổ biến, đặc biệt Southern Plains và Đông Nam',
      'Cọc mốc cáp quang trắng-cam gần như độc quyền Mỹ. Rumble strip hai mép đường phổ biến trên interstate. Đơn vị dặm, feet, inch',
      2, 5, 'plonkit.net/united-states', new Date('2026-09-10'), 'xong',
      'Cột plate và bollard chưa có nguồn xác nhận chi tiết theo bang',
      39.0, -98.0, 1],
    ['CA', 'Canada', 'Canada', 'Bắc Mỹ', 'phải',
      'cần kiểm chứng', 'cần kiểm chứng', '.ca', 'cần kiểm chứng',
      'cần kiểm chứng', 'cần kiểm chứng', 'cần kiểm chứng', 'cần kiểm chứng',
      'cần kiểm chứng', 'cần kiểm chứng', 'cần kiểm chứng', 'cần kiểm chứng',
      2, 5, '(placeholder, xem upgradeCanadaData_)', new Date('2026-09-10'), 'cần kiểm chứng',
      'Dòng placeholder — hàm upgradeCanadaData_ sẽ ghi đè bằng dữ liệu có nguồn thật',
      56.0, -106.0, 1]
  ], KEY_ISO_);

  appendRowsIfMissing_('clues', [
    ['VN-001', 'VN', 'biển báo', 'Biển báo nền vàng cam', 5, 'độc nhất', 'toàn quốc', '', 'plonkit.net/vietnam'],
    ['VN-002', 'VN', 'chữ viết', 'Chữ Latin với mật độ dấu phụ dày nhất trên Street View', 5, 'độc nhất', 'toàn quốc', '', 'plonkit.net/vietnam'],
    ['VN-003', 'VN', 'camera', 'Vệt mờ hình khúc xương, lệch cao về một bên; đôi khi chỉ thấy mũ bảo hiểm', 5, 'hiếm', 'nông thôn', '', 'plonkit.net/vietnam'],
    ['VN-004', 'VN', 'vạch kẻ', 'Vạch giữa vàng, nét đứt rất ngắn', 4, 'hiếm', 'toàn quốc', '', 'plonkit.net/vietnam'],
    ['VN-005', 'VN', 'hộ lan', 'Hộ lan loại A, phản quang một mặt đỏ một mặt vàng', 4, 'độc nhất', 'quốc lộ', '', 'plonkit.net/vietnam'],
    ['VN-006', 'VN', 'cột tiêu', 'Bê tông vuông nhỏ, trắng đầu đỏ', 3, 'phổ biến', 'toàn quốc', '', 'plonkit.net/vietnam'],
    ['VN-007', 'VN', 'cột điện', 'Cột bê tông có lỗ ở nửa dưới', 3, 'hiếm', 'toàn quốc', '', 'plonkit.net/vietnam'],
    ['VN-008', 'VN', 'biển báo', 'Cột biển báo sơn sọc đỏ-trắng', 3, 'hiếm', 'toàn quốc', '', 'plonkit.net/vietnam'],
    ['VN-009', 'VN', 'hướng lái', 'Lái bên phải', 2, 'phổ biến', 'toàn quốc', '', 'plonkit.net/vietnam'],
    ['VN-010', 'VN', 'biển số', 'Biển trắng chữ đen, bản dài và bản ngắn', 2, 'phổ biến', 'toàn quốc', '', 'plonkit.net/vietnam'],
    ['VN-011', 'VN', 'khác', 'Phơi thóc trên mặt đường', 1, 'phổ biến', 'nông thôn', '', 'plonkit.net/vietnam'],
    ['VN-012', 'VN', 'khác', 'Đường nhỏ lát tấm bê tông', 1, 'phổ biến', 'nông thôn', '', 'plonkit.net/vietnam'],

    ['US-001', 'US', 'biển báo', "Biển tam giác vàng 'No Passing Zone' — độc quyền Mỹ", 5, 'độc nhất', 'toàn quốc', '', 'plonkit.net/united-states'],
    ['US-002', 'US', 'khác', 'Cọc mốc cáp quang trắng-cam gần như độc quyền Mỹ', 5, 'độc nhất', 'dọc quốc lộ / interstate', '', 'plonkit.net/united-states'],
    ['US-003', 'US', 'biển báo', "Biển tốc độ ghi 'Speed Limit', số hay lẻ đuôi 5 (dặm)", 4, 'hiếm', 'toàn quốc', '', 'plonkit.net/united-states'],
    ['US-004', 'US', 'vạch kẻ', 'Vạch giữa vàng, vạch mép trắng; vạch giữa đôi rất phổ biến', 3, 'phổ biến', 'toàn quốc', '', 'plonkit.net/united-states'],
    ['US-005', 'US', 'camera', 'Gen 2 hiếm (trừ Alaska/Hawaii); gương chiếu hậu Gen 3 mờ thành MỘT đỉnh', 4, 'hiếm', 'toàn quốc', '', 'plonkit.net/united-states'],
    ['US-006', 'US', 'kiến trúc', 'Nhà lưu động (mobile/trailer home) phổ biến ở nông thôn, nhiều nhất Đông Nam', 2, 'phổ biến', 'nông thôn', '', 'plonkit.net/united-states'],
    ['US-007', 'US', 'kiến trúc', 'Nhà thờ Baptist rất phổ biến, đặc biệt Southern Plains và Đông Nam', 2, 'phổ biến', 'Southern Plains & Đông Nam', '', 'plonkit.net/united-states'],
    ['US-008', 'US', 'hướng lái', 'Lái bên phải', 1, 'phổ biến', 'toàn quốc', '', 'plonkit.net/united-states'],
    ['US-009', 'US', 'khác', 'Đơn vị dặm, feet, inch trên biển báo', 4, 'hiếm', 'toàn quốc', '', 'plonkit.net/united-states'],
    ['US-010', 'US', 'biển báo', "Biển đường một chiều luôn có chữ 'ONE WAY'", 2, 'phổ biến', 'toàn quốc', '', 'plonkit.net/united-states']
  ], KEY_CLUE_ID_);

  appendRowsIfMissing_('confusions', [
    ['VN', 'KH', 4, 'Cả hai lái phải, đều có cột tròn lỗ ghim. VN biển báo nền vàng cam, KH nền trắng. Chữ VN nhiều dấu phụ, KH dùng chữ Khmer'],
    ['VN', 'TH', 3, 'TH lái trái, VN lái phải. Cột mốc hai nước giống nhau. TH dùng chữ Thái'],
    ['VN', 'PH', 3, 'Cả hai lái phải, đều có đường bê tông tấm và phơi thóc. PH dùng tiếng Anh/Tagalog không dấu phụ, cột mốc vuông góc với đường'],
    ['VN', 'LK', 2, 'Cả hai có cột điện lỗ, nhưng lỗ ở Sri Lanka to hơn hẳn. LK lái trái, chữ Sinhala'],
    ['VN', 'ID', 2, 'Đầu cột hình thang ngược giống Sulawesi. ID lái trái, biển số đen chữ trắng'],
    ['VN', 'TW', 2, 'Cột tròn lỗ ghim giống nhau. TW dùng chữ Hán phồn thể'],
    ['US', 'CA', 5,
      'Mỹ: Speed Limit + dặm, biển giao lộ hình chữ nhật, YIELD có chữ, biển một chiều có ONE WAY, ' +
      'biển cảnh báo vàng nhiều chữ, chính tả Mỹ (center/color), biển cao tốc xanh lá bo góc, ' +
      'Gen 2 hiếm trừ Alaska/Hawaii, gương Gen 3 mờ MỘT đỉnh, cọc cáp quang trắng-cam gần như độc quyền, ' +
      'vạch giữa đôi rất phổ biến, rumble strip phổ biến. ' +
      'Canada: Maximum + km/h, biển giao lộ hình thoi, YIELD không chữ, biển cảnh báo dùng hình vẽ, ' +
      'chính tả Anh (centre/colour), biển cao tốc góc vuông, Gen 2/Gen 3 nhiều hơn, gương Gen 3 mờ HAI đỉnh, ' +
      'cọc cáp quang trắng-cam rất hiếm.']
  ], KEY_CONFUSION_);

  appendRowsIfMissing_('config', [
    ['srs_intervals', '1,3,7,16,35'],
    ['quiz_length', '10'],
    ['sv_enabled', 'FALSE']
  ], KEY_CONFIG_);
}

/**
 * Lo 1 (muc 12.4) - hoan thien tier 5: Nga, Brazil, Nhat, Uc.
 * Nguon: plonkit.net (chi tiet) doi chieu geomastr.com (drive_side/script/tld/phone).
 * Da tu duyet browser that ngay 10/09/2026, khong doan tu tri nho.
 */
function seedBatch1_() {
  appendRowsIfMissing_('countries', [
    ['RU', 'Nga', 'Russia', 'Hậu Xô Viết', 'phải',
      'Nền trắng chữ đen hoàn toàn (đa số nước Âu lân cận có sọc xanh bên trái)',
      'Chữ Kirin (Cyrillic), có 4 chữ đặc trưng Ы, Э, Ё, Ъ (Ё cũng ở Mông Cổ, Ъ cũng ở Bulgaria)',
      '.ru', '+7',
      'cần kiểm chứng chi tiết (Plonk It chưa mô tả riêng mục này)',
      '3 kiểu chính: cọc mảnh gắn que, cọc đầu đen kèm phản quang đỏ dọc, kiểu Đức',
      'Cột bê tông vuông là chủ đạo; chân cột gỗ thường có khối bê tông đỡ (cũng thấy ở Ukraine/Baltic/Kazakhstan)',
      'Chân cột biển báo sơn đen (cũng có ở Kazakhstan). Biển đi bộ hình người đơn giản + 3 sọc viền vàng',
      'Xe Gen 3 ăng-ten dài, có cả xe đen và trắng',
      'Rừng bạch dương (vỏ trắng bong) trải rộng, dày nhất phía đông dãy Ural; không quá xa nam/bắc ở phần phía tây',
      'Đô thị: chung cư khối chữ nhật bê tông đơn giản. Nông thôn: nhà gỗ mái tôn, khung cửa sổ chạm khắc sơn xanh',
      'Hộ lan/vỉa hè/thành cầu sọc đen-trắng phổ biến. Từ "улица" (ulitsa - phố) và "город" (gorod - thành phố) hay in trên biển',
      2, 5, 'plonkit.net/russia; geomastr.com/country/russia', new Date('2026-09-10'), 'xong',
      'Phủ sóng thưa ở vùng viễn đông và cực bắc; chưa kiểm chứng chi tiết cột tiêu (bollard) và tin tức phủ sóng gần nhất trên virtualstreets.org',
      61.5, 105.3, 12],
    ['BR', 'Brazil', 'Brazil', 'Nam Mỹ', 'phải',
      'Từ 2018 dùng biển trắng có sọc xanh trên đỉnh; xe thương mại vẫn dùng biển đỏ (ảnh cũ trước 2018 vẫn còn biển trắng trơn)',
      'Tiếng Bồ Đào Nha — khác Tây Ban Nha ở đuôi -ão (TBN -ón), -ch/-lh (TBN -ll), -nh (TBN -ñ)',
      '.br', '+55',
      'Vạch giữa vàng đôi rất phổ biến, vạch mép trắng; chevron vàng nền đen (ngược đa số Nam Mỹ dùng đen nền vàng)',
      'cần kiểm chứng',
      'Cột dạng thang: chữ nhật, có thanh ngang chạy dọc phần dưới, lỗ nhỏ gần đỉnh (Paraguay dùng cột tương tự)',
      'Mặt sau biển báo sơn đen (cũng có ở Paraguay)',
      'Gen 3: xe trắng ăng-ten cụt có cuộn dây chéo, hoặc xe trắng không ăng-ten (ăng-ten cụt cũng có ở Ecuador/Colombia/Mexico). Có smallcam Gen 4 (chỉ Brazil, Peru, Argentina ở Nam Mỹ)',
      'Đất đỏ đặc trưng đa số vùng (nhạt hồng ở Mato Grosso, đỏ sẫm gần sông Paraná; KHÔNG đỏ ở Đông Bắc và phần lớn Rio Grande do Sul). Rừng Amazon chiếm 40% diện tích, thưa đường',
      'Nhiều nhà mái ngói cam; bồn nước Fortlev màu xanh dương trên mái; chảo vệ tinh trong suốt (khá riêng biệt trong khu vực Mỹ Latinh)',
      'Mã vùng điện thoại + mã bang 2 chữ cái hay xuất hiện trên biển/cột km. Mã bưu chính (CEP) 2 số đầu trên biển tên đường',
      2, 5, 'plonkit.net/brazil; geomastr.com/country/brazil', new Date('2026-09-10'), 'xong',
      'Landscape/thực vật rất khác theo vùng — phần chi tiết theo bang thuộc tầng 2 (regions), chưa nhập',
      -10.0, -55.0, 4],
    ['JP', 'Nhật', 'Japan', 'Đông Á', 'trái',
      'Biển ngắn nền trắng chữ xanh lá; xe kei-car (xe nhỏ) dùng biển vàng chữ đen',
      '3 hệ chữ trộn: Kanji (mượn từ Hán), Hiragana (nét cong mềm, dùng ngữ pháp), Katakana (hình học, dùng cho từ mượn nước ngoài)',
      '.jp', '+81',
      '3 kiểu chính, luôn có vạch mép TRẮNG (không bao giờ vạch mép vàng): trắng-trắng đứt giữa; trắng-vàng; trắng-vàng+trắng',
      'Cọc tiêu trắng đơn giản, đầu có phản quang tròn; đôi khi ghi tên tỉnh bằng kanji; có bản màu đen',
      'Cột bê tông tròn có đường vặn xoắn hình ốc vít; thường gắn bảng điện, dây chằng, tấm phản quang riêng theo vùng',
      'Biển đường tỉnh hình lục giác, số đường + tên tỉnh kanji bên dưới. Biển dừng hình dạng riêng (không bát giác như đa số thế giới)',
      'Xe camera đặt THẤP hơn bình thường (low-cam): góc nhìn xuống thấp, vệt mờ to hơn, đường có vẻ rộng hơn (chỉ Thuỵ Sĩ luôn low-cam tương tự, kèm xe bị làm mờ; Sri Lanka có ở Gen4)',
      'cần kiểm chứng (phần landscape/vegetation của Plonk It chia theo từng tỉnh, thuộc tầng 2, chưa trích ở dòng tổng quan này)',
      'Kiến trúc đa dạng theo vùng — nhà truyền thống, phong cách vùng miền, đô thị hiện đại, nhà ven biển gia cố',
      'Gồm 4 đảo chính (Hokkaido/Honshu/Shikoku/Kyushu) chia 47 tỉnh. Gương giao thông cầu lồi ở khúc cua khuất tầm nhìn phổ biến',
      1, 5, 'plonkit.net/japan; geomastr.com/country/japan', new Date('2026-09-10'), 'xong',
      'Manh mối theo tỉnh (pole plate, guy-wire, road diamond...) thuộc tầng 2, chưa nhập',
      36.2, 138.3, 13],
    ['AU', 'Úc', 'Australia', 'Châu Đại Dương', 'trái',
      'Mỗi bang một mẫu biển số riêng, khó thấy rõ do bị làm mờ',
      'Tiếng Anh, chữ Latin thường',
      '.au', '+61',
      'Hầu như chỉ dùng vạch TRẮNG, trừ vài vùng núi cao (Kosciuszko, Hotham). Vạch vàng mép ngoài → khả năng Nam Phi; vạch vàng giữa → khả năng New Zealand',
      'Cột tiêu trắng, phản quang ĐỎ mặt trước, phản quang XÁM mặt sau (New Zealand: phản quang đỏ chạy hết vòng ra sau, còn Úc chỉ dừng ở giữa)',
      'cần kiểm chứng (theo bang, xem toolkit khi nhập tầng 2)',
      'Biển nhường đường viền trắng chữ ĐEN (New Zealand dùng chữ ĐỎ). Biển tốc độ: chữ đen trong vòng tròn đỏ, nền chữ nhật trắng lớn (New Zealand không có khung trắng này)',
      'Ăng-ten dài trên xe Gen 3',
      'Cây khuynh diệp (eucalyptus/gum tree) phổ biến nhất, vỏ sáng màu, tán lá lơ thơ dạng cụm (hình dạng đổi nhiều theo vùng)',
      'cần kiểm chứng',
      'Mỗi bang một kiểu trạm xe buýt riêng. Biển chỉ hướng thị trấn màu xanh lá + mũi tên trắng ở giao lộ, có ghi số km',
      2, 5, 'plonkit.net/australia; geomastr.com/country/australia', new Date('2026-09-10'), 'xong',
      'Manh mối cột điện/cảnh quan theo bang thuộc tầng 2, chưa nhập. Dễ nhầm nhất với New Zealand (xem confusions AU-NZ)',
      -25.3, 133.8, 20]
  ], KEY_ISO_);

  appendRowsIfMissing_('clues', [
    ['RU-001', 'RU', 'chữ viết', 'Chữ Kirin (Cyrillic) với 4 chữ đặc trưng Ы, Э, Ё, Ъ', 5, 'hiếm', 'toàn quốc (Ё cũng ở Mông Cổ, Ъ cũng ở Bulgaria)', 'https://www.plonkit.net/images/resize/600/80/russia/cyrillic.png', 'plonkit.net/russia'],
    ['RU-002', 'RU', 'biển số', 'Biển số nền trắng chữ đen hoàn toàn', 3, 'phổ biến', 'toàn quốc', 'https://www.plonkit.net/images/resize/450/80/russia/licenceplate.png', 'plonkit.net/russia'],
    ['RU-003', 'RU', 'cột tiêu', '3 kiểu cột tiêu chính: cọc mảnh gắn que, cọc đầu đen phản quang đỏ dọc, kiểu Đức', 3, 'hiếm', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/russia/bollards.png', 'plonkit.net/russia'],
    ['RU-004', 'RU', 'cột điện', 'Cột bê tông vuông là chủ đạo, chân cột gỗ thường có khối bê tông đỡ', 2, 'phổ biến', 'toàn quốc (cũng ở Ukraine/Baltic/Kazakhstan/Kyrgyzstan)', 'https://www.plonkit.net/images/resize/600/80/russia/Russian_pole.png', 'plonkit.net/russia'],
    ['RU-005', 'RU', 'biển báo', 'Chân cột biển báo sơn đen', 3, 'hiếm', 'toàn quốc (cũng có ở Kazakhstan)', 'https://www.plonkit.net/images/resize/600/80/russia/blacksocks.png', 'plonkit.net/russia'],
    ['RU-006', 'RU', 'camera', 'Xe Gen 3 ăng-ten dài, có cả xe đen và xe trắng', 3, 'phổ biến', 'toàn quốc (ăng-ten ngắn phổ biến ở châu Âu)', 'https://www.plonkit.net/images/resize/600/80/russia/gen3car.png', 'plonkit.net/russia'],
    ['RU-007', 'RU', 'hộ lan', 'Hộ lan, vỉa hè, thành cầu sọc đen-trắng phổ biến', 3, 'hiếm', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/russia/blackandwhiteguardrail.png', 'plonkit.net/russia'],
    ['RU-008', 'RU', 'kiến trúc', 'Đô thị: chung cư khối chữ nhật bê tông đơn giản; nông thôn: nhà gỗ mái tôn', 2, 'phổ biến', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/russia/urbanapartmentblock.png', 'plonkit.net/russia'],
    ['RU-009', 'RU', 'cảnh quan', 'Rừng bạch dương (vỏ trắng bong) trải rộng, dày nhất phía đông dãy Ural', 3, 'hiếm', 'không quá xa nam/bắc ở phần phía tây', 'https://www.plonkit.net/images/resize/600/80/russia/birchtree.png', 'plonkit.net/russia'],
    ['RU-010', 'RU', 'khác', "Từ 'улица' (ulitsa - phố) và 'город' (gorod - thành phố) hay in trên biển", 3, 'hiếm', 'toàn quốc (tiếng Slav khác dùng dạng ulica)', 'https://www.plonkit.net/images/resize/600/80/russia/ulitsa.png', 'plonkit.net/russia'],

    ['BR-001', 'BR', 'biển số', 'Từ 2018 dùng biển trắng có sọc xanh trên đỉnh; xe thương mại vẫn biển đỏ', 4, 'độc nhất', 'toàn quốc (ảnh trước 2018 vẫn còn biển trắng trơn)', 'https://www.plonkit.net/images/resize/450/80/brazil/Brazil_License_Plate.png', 'plonkit.net/brazil'],
    ['BR-002', 'BR', 'chữ viết', 'Tiếng Bồ Đào Nha — đuôi -ão, -ch/-lh, -nh (khác Tây Ban Nha -ón, -ll, -ñ)', 4, 'độc nhất', 'Nam Mỹ (so với các nước nói Tây Ban Nha)', 'https://www.plonkit.net/images/resize/450/80/brazil/Portuguese.png', 'plonkit.net/brazil'],
    ['BR-003', 'BR', 'cảnh quan', 'Đất đỏ đặc trưng đa số vùng, nhạt hồng ở Mato Grosso, đỏ sẫm gần sông Paraná', 3, 'hiếm', 'không đỏ ở Đông Bắc và phần lớn Rio Grande do Sul; Paraguay/Misiones (Argentina) cũng đất đỏ', 'https://www.plonkit.net/images/resize/600/80/brazil/soil.png', 'plonkit.net/brazil'],
    ['BR-004', 'BR', 'cột điện', 'Cột dạng thang: chữ nhật, thanh ngang chạy dọc phần dưới, lỗ nhỏ gần đỉnh', 3, 'hiếm', 'toàn quốc (Paraguay dùng cột tương tự)', 'https://www.plonkit.net/images/resize/600/80/brazil/ladders.png', 'plonkit.net/brazil'],
    ['BR-005', 'BR', 'biển báo', 'Mặt sau biển báo sơn đen', 2, 'phổ biến', 'toàn quốc (cũng có ở Paraguay)', 'https://www.plonkit.net/images/resize/600/80/brazil/Black_sign_back.png', 'plonkit.net/brazil'],
    ['BR-006', 'BR', 'vạch kẻ', 'Vạch giữa vàng đôi phổ biến, vạch mép trắng; chevron vàng nền đen', 3, 'hiếm', 'toàn quốc (ngược đa số Nam Mỹ dùng đen nền vàng)', 'https://www.plonkit.net/images/resize/600/80/brazil/doubleyellow.png', 'plonkit.net/brazil'],
    ['BR-007', 'BR', 'kiến trúc', 'Nhiều nhà mái ngói cam; bồn nước Fortlev màu xanh dương trên mái', 2, 'phổ biến', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/brazil/watertanks.png', 'plonkit.net/brazil'],
    ['BR-008', 'BR', 'khác', 'Chảo vệ tinh trong suốt — khá riêng biệt trong khu vực Mỹ Latinh', 3, 'hiếm', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/brazil/transparentdish.png', 'plonkit.net/brazil'],

    ['JP-001', 'JP', 'hướng lái', 'Lái bên trái', 2, 'hiếm', 'toàn quốc (Hồng Kông cũng lái trái; Hàn Quốc, Đài Loan lái phải)', '', 'plonkit.net/japan'],
    ['JP-002', 'JP', 'chữ viết', '3 hệ chữ trộn: Kanji, Hiragana (nét cong mềm), Katakana (hình học, dùng từ mượn)', 5, 'độc nhất', 'toàn quốc', '', 'plonkit.net/japan'],
    ['JP-003', 'JP', 'camera', 'Xe camera đặt thấp hơn bình thường (low-cam), vệt mờ to hơn, nhìn xuống thấp', 5, 'hiếm', 'toàn quốc (Thuỵ Sĩ luôn low-cam kèm xe bị mờ; Sri Lanka có ở Gen4)', '', 'plonkit.net/japan'],
    ['JP-004', 'JP', 'biển số', 'Biển ngắn nền trắng chữ xanh lá; xe kei-car biển vàng chữ đen', 4, 'hiếm', 'toàn quốc', '', 'plonkit.net/japan'],
    ['JP-005', 'JP', 'cột điện', 'Cột bê tông tròn có đường vặn xoắn hình ốc vít, gắn bảng điện/dây chằng/phản quang', 3, 'phổ biến', 'toàn quốc', '', 'plonkit.net/japan'],
    ['JP-006', 'JP', 'cột tiêu', 'Cọc tiêu trắng đơn giản đầu có phản quang tròn, đôi khi ghi tên tỉnh bằng kanji', 2, 'phổ biến', 'toàn quốc', '', 'plonkit.net/japan'],
    ['JP-007', 'JP', 'biển báo', 'Biển đường tỉnh hình lục giác, số đường + tên tỉnh kanji bên dưới', 3, 'hiếm', 'toàn quốc', '', 'plonkit.net/japan'],

    ['AU-001', 'AU', 'cảnh quan', 'Cây khuynh diệp (eucalyptus) phổ biến nhất, vỏ sáng màu, tán lá lơ thơ dạng cụm', 2, 'phổ biến', 'toàn quốc (hình dạng đổi nhiều theo vùng)', 'https://www.plonkit.net/images/resize/600/80/australia/Eucalyptus.png', 'plonkit.net/australia'],
    ['AU-002', 'AU', 'cột tiêu', 'Cột tiêu trắng, phản quang đỏ mặt trước, phản quang xám mặt sau', 4, 'hiếm', 'toàn quốc (NZ: phản quang đỏ chạy hết vòng ra sau)', 'https://www.plonkit.net/images/resize/600/80/australia/Australian_bollard.png', 'plonkit.net/australia'],
    ['AU-003', 'AU', 'hướng lái', 'Lái bên trái', 2, 'hiếm', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/australia/Untitled_design17.png', 'plonkit.net/australia'],
    ['AU-004', 'AU', 'vạch kẻ', 'Hầu như chỉ dùng vạch trắng, trừ một số vùng núi cao', 3, 'hiếm', 'toàn quốc (vàng mép ngoài → Nam Phi; vàng giữa → New Zealand)', 'https://www.plonkit.net/images/resize/600/80/australia/round.png', 'plonkit.net/australia'],
    ['AU-005', 'AU', 'biển báo', 'Biển nhường đường viền trắng chữ đen', 3, 'hiếm', 'toàn quốc (New Zealand dùng chữ đỏ)', 'https://www.plonkit.net/images/resize/600/80/australia/Untitled_design_11.png', 'plonkit.net/australia'],
    ['AU-006', 'AU', 'biển báo', 'Biển tốc độ: chữ đen trong vòng tròn đỏ trên nền chữ nhật trắng lớn', 3, 'hiếm', 'toàn quốc (New Zealand không có khung trắng này)', 'https://www.plonkit.net/images/resize/600/80/australia/Speed_limit_sign.png', 'plonkit.net/australia'],
    ['AU-007', 'AU', 'biển số', 'Mỗi bang một mẫu biển số riêng', 2, 'hiếm', 'toàn quốc (khó thấy rõ do bị làm mờ)', 'https://www.plonkit.net/images/resize/600/80/australia/aus_license_plates.png', 'plonkit.net/australia'],
    ['AU-008', 'AU', 'camera', 'Ăng-ten dài trên xe Gen 3', 2, 'phổ biến', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/australia/au_antenna.webp', 'plonkit.net/australia']
  ], KEY_CLUE_ID_);

  appendRowsIfMissing_('confusions', [
    ['RU', 'KZ', 3, 'Cả hai dùng cột bê tông vuông, chân biển báo sơn đen, biển đi bộ 3 sọc viền vàng, vạch qua đường sọc trắng-vàng. Phải dựa manh mối khác (thực vật, kiến trúc, chữ viết) để tách hai nước'],
    ['AU', 'NZ', 4, 'Cột tiêu: NZ phản quang đỏ chạy hết vòng ra sau, Úc chỉ dừng ở giữa. Vạch giữa vàng → khả năng NZ (Úc gần như toàn trắng). Biển nhường đường: NZ chữ đỏ, Úc chữ đen. Biển tốc độ NZ không có khung chữ nhật trắng như Úc']
  ], KEY_CONFUSION_);
}

/**
 * Nang du lieu Canada tu "can kiem chung" (rut tu bang cum 1) len ban co nguon
 * that (da tu duyet plonkit.net/canada 10/09/2026). Ghi de CO CHU DICH dung
 * mot dong nay - khac voi appendRowsIfMissing_ vi day la sua du lieu CU, khong
 * phai them du lieu MOI.
 */
function upgradeCanadaData_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('countries');
  var values = sh.getDataRange().getValues();
  var rowIndex = -1;
  for (var i = 1; i < values.length; i++) {
    if (values[i][0] === 'CA') { rowIndex = i + 1; break; }
  }
  if (rowIndex < 0) return; // chua co dong CA, seedSampleData_ se lo phan nay

  var row = ['CA', 'Canada', 'Canada', 'Bắc Mỹ', 'phải',
    'Mỗi tỉnh một mẫu biển riêng; nhiều tỉnh không bắt buộc gắn biển phía trước (từ 2019 New Brunswick bỏ luôn)',
    'Latin, tiếng Anh chính tả Anh (colour, centre); tiếng Pháp là ngôn ngữ chính ở Québec (và một phần New Brunswick)',
    '.ca', '+1 (dùng chung với Mỹ)',
    'Vạch giữa vàng đơn phổ biến nhất; vạch đôi vẫn khá thường gặp (Mỹ: đôi phổ biến hơn hẳn)',
    'cần kiểm chứng (Plonk It chưa mô tả riêng mục này)',
    'Cột gỗ chủ đạo (đặc trưng Bắc Mỹ nói chung); hộp biến áp hình trụ kim loại lớn, sứ cách điện nhô cao trên đỉnh — cả hai không có ở châu Âu',
    'Biển giao lộ chữ T hình thoi — ĐỘC QUYỀN Canada trên toàn thế giới (Mỹ dùng biển chữ nhật). Biển ít chữ hơn Mỹ: biển giao cắt đường sắt và nhường đường thường để trống, không ghi chữ',
    'Có nhiều coverage Gen 2 (vệt mờ tròn to + quầng màu trên trời) hơn hẳn Mỹ. Gen 3 cũng phổ biến hơn; gương chiếu hậu mờ thành HAI đỉnh (Mỹ một đỉnh)',
    'cần kiểm chứng chi tiết theo tỉnh',
    'cần kiểm chứng chi tiết theo tỉnh',
    'Hộp thư cộng đồng với logo Canada Post màu đỏ (Mỹ dùng hộp thư cá nhân, logo USPS xanh dương). Metric toàn quốc',
    2, 5, 'plonkit.net/canada', new Date('2026-09-10'), 'xong',
    'Cột tiêu (bollard) chưa có nguồn xác nhận riêng; landscape/architecture theo tỉnh thuộc tầng 2, chưa nhập',
    56.0, -106.0, 1];
  sh.getRange(rowIndex, 1, 1, row.length).setValues([row]);

  appendRowsIfMissing_('clues', [
    ['CA-001', 'CA', 'biển báo', "Biển tốc độ ghi 'Maximum', số theo km/h (thường cao hơn Mỹ vì đơn vị km)", 5, 'hiếm', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/canada/Canada_maximum_sign.png', 'plonkit.net/canada'],
    ['CA-002', 'CA', 'biển báo', 'Biển giao lộ chữ T hình thoi — CHỈ CÓ ở Canada trên toàn thế giới', 5, 'độc nhất', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/canada/Checkerboard.png', 'plonkit.net/canada'],
    ['CA-003', 'CA', 'khác', 'Chính tả Anh (colour, centre) + đơn vị mét/km', 3, 'phổ biến', 'toàn quốc', 'https://www.plonkit.net/images/resize/600/80/canada/Canada_British_English_and_metric_v2.png', 'plonkit.net/canada'],
    ['CA-004', 'CA', 'camera', 'Coverage Gen 2 khá phổ biến (vệt mờ tròn to + quầng màu trên trời)', 4, 'hiếm', 'toàn quốc (Gen2 rất hiếm ở Mỹ)', 'https://www.plonkit.net/images/resize/600/80/canada/Canada_gen_2.png', 'plonkit.net/canada'],
    ['CA-005', 'CA', 'khác', 'Hộp thư cộng đồng với logo Canada Post màu đỏ', 3, 'hiếm', 'toàn quốc (Mỹ dùng hộp thư cá nhân, USPS logo xanh dương)', 'https://www.plonkit.net/images/resize/600/80/canada/Canada_communal_mailbox.png', 'plonkit.net/canada']
  ], KEY_CLUE_ID_);

  // Cap nhat lai dong US-CA voi 2 manh moi moi kiem chung: bien chu T hinh thoi + hop thu cong dong
  var conf = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('confusions');
  var cValues = conf.getDataRange().getValues();
  for (var j = 1; j < cValues.length; j++) {
    if (cValues[j][0] === 'US' && cValues[j][1] === 'CA') {
      var text = cValues[j][3] +
        ' Canada CÒN CÓ: biển giao lộ chữ T hình thoi (độc quyền Canada) và hộp thư cộng đồng logo Canada Post đỏ (Mỹ không có).';
      conf.getRange(j + 1, 4).setValue(text);
      break;
    }
  }
}

/**
 * Giao trinh v2 - dung 4 sheet du lieu nguoi dung. Noi dung the KHONG nam trong Sheet
 * (nam trong DATA-*.html). CHAY TAY 1 lan trong editor: chon setupV2 -> Run.
 */
var SCHEMA_V2_ = {
  learn_progress: ['user', 'card_id', 'box', 'due', 'seen', 'correct', 'updated'],
  learn_results: ['user', 'lesson_id', 'quiz', 'quiz_total', 'sv', 'sv_total', 'date'],
  card_edits: ['card_id', 'images_json', 'text', 'updated_by', 'updated'],
  panos: ['key', 'pano', 'lat', 'lng', 'heading', 'pitch', 'status', 'updated'],
  learn_time: ['user', 'name', 'date', 'seconds', 'kind', 'lesson_id']
};

function setupV2() {
  Object.keys(SCHEMA_V2_).forEach(function (name) { ensureSheet_(name, SCHEMA_V2_[name]); });
  var idx = getIndex_();
  Logger.log('Xong setupV2. Giáo trình bản %s: %s nước, %s cấp.', idx.version, Object.keys(idx.countries).length, idx.levels.length);
}
