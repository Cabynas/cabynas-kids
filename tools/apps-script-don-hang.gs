// Cabynas Kids – nhận đơn từ web kids.cabynas.com.vn, ghi vào tab "Web".
// Dán vào Tiện ích > Apps Script của Sheet "Data Cabynas Kids", triển khai Ứng dụng web
// (Thực thi với: Tôi, Ai có quyền truy cập: Bất kỳ ai). Web chỉ GHI được đơn, không đọc được Sheet.
var TAB = 'Web';
// Mỗi dòng = 1 sản phẩm của 1 đơn (ERP đọc cột theo tên ở dòng 1). Tổng tiền = Số lượng × Đơn giá của dòng đó.
var HEAD = ['Thời gian','Mã đơn','Họ tên','SĐT','Địa chỉ','Mã SP','Tên SP','Size','Số lượng','Đơn giá','Tổng tiền','Ghi chú','Nguồn','Trang đặt','Trạng thái','Nhân viên xử lý'];

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return out_({ok: true});                 // bẫy bot
  var phone = String(p.phone || '').replace(/[^\d+]/g, '');
  if (!p.name || phone.length < 9) return out_({ok: false, error: 'thiếu tên hoặc số điện thoại'});
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEAD);
      sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#7A1230').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
    var tz = 'Asia/Ho_Chi_Minh', now = new Date();
    var id = 'CK' + Utilities.formatDate(now, tz, 'yyMMdd-HHmmss');
    var clip = function (s, n) { s = String(s || '').trim(); s = s.replace(/^[=+\-@]/, "'$&"); return s.slice(0, n); };
    var items = []; try { items = JSON.parse(p.cart || '[]'); } catch (err) {}
    if (!items.length) items = [{code: '', name: p.items || '', size: '', qty: '', price: ''}];
    var rows = items.slice(0, 30).map(function (it) {
      var q = Number(it.qty) || '', pr = Number(it.price) || '';
      return [Utilities.formatDate(now, tz, 'dd/MM/yyyy HH:mm:ss'), id, clip(p.name, 80), "'" + phone.slice(0, 15),
        clip(p.address, 300), clip(it.code, 20), clip(it.name, 120), clip(it.size, 10), q, pr, (q && pr) ? q * pr : '',
        clip(p.note, 500), clip(p.source, 120), clip(p.page, 300), 'Mới', ''];
    });
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD.length).setValues(rows);
    try {
      MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Đơn mới ' + id + ' – ' + clip(p.name, 80),
        'Khách: ' + p.name + '\nSĐT: ' + phone + '\nĐịa chỉ: ' + (p.address || '') + '\nSản phẩm:\n' + (p.items || '') +
        '\nTổng: ' + (p.total || '') + 'đ\nGhi chú: ' + (p.note || '') + '\nNguồn: ' + (p.source || '') + '\n\n' + ss.getUrl());
    } catch (err) {}
    return out_({ok: true, id: id});
  } finally { lock.releaseLock(); }
}
function doGet() { return out_({ok: true, app: 'cabynas-kids-don-hang'}); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
