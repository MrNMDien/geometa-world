/** Doi link Google Drive dang share (view) sang link nhung duoc vao <img>. Link khac giu nguyen.
 *  Dat o server vi Script.html bi Google cat mat chuoi co 2 dau gach cheo. */
function toDirectImg_(url) {
  var s = String(url || '');
  var m = s.match(/drive\.google\.com\/file\/d\/([^\/]+)/) || s.match(/drive\.google\.com\/.*[?&]id=([^&]+)/);
  return m ? 'https://drive.google.com/uc?export=view&id=' + m[1] : s;
}

/** Bo dau tieng Viet + ha chu thuong, dung cho tim kiem toan van (muc 7).
 *  Regex dung tren range Unicode 0x0300-0x036f (combining diacritical marks),
 *  dung String.fromCharCode de dung ky tu that thay vi go thang vao source -
 *  tranh bay cong cu/encoding nuot mat dau khi luu file. */
function boDau(s) {
  var lo = String.fromCharCode(0x0300);
  var hi = String.fromCharCode(0x036f);
  var diacritics = new RegExp('[' + lo + '-' + hi + ']', 'g');
  var dChar = String.fromCharCode(0x0111);   // đ
  var DChar = String.fromCharCode(0x0110);   // Đ
  return String(s)
    .normalize('NFD').replace(diacritics, '')
    .split(dChar).join('d')
    .split(DChar).join('D')
    .toLowerCase();
}
