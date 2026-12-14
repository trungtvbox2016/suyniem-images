'use strict';
// node tet/test/unit.test.js   (chay them voi TZ=UTC va TZ=America/Los_Angeles)
var assert = require('assert');
var tet = require('../tet-theme.js');
var L = require('./lunar-reference.js');
var fails = 0, n = 0;
function t(name, fn) { n++; try { fn(); } catch (e) { fails++; console.log('FAIL', name, '-', e.message); } }
function vn(s) { return Date.parse(s); } // chuoi ISO co offset +07:00

t('process TZ shown', function () { console.log('  (TZ=' + (process.env.TZ || 'unset') + ', offset ' + new Date().getTimezoneOffset() + 'min)'); });

// Nam 2027: Tet = 6/2/2027; 23 Chap = 30/1/2027; Mong 3 = 8/2/2027
t('2027 window dates', function () {
  var w = tet.windowFor(2027);
  assert.strictEqual(w[0], vn('2027-01-30T00:00:00+07:00'));
  assert.strictEqual(w[1], vn('2027-02-09T00:00:00+07:00'));
});
t('2027 boundaries', function () {
  assert.strictEqual(tet.isActive(vn('2027-01-29T23:59:59+07:00')), false, 'truoc 23 Chap 1s');
  assert.strictEqual(tet.isActive(vn('2027-01-29T23:59:59.999+07:00')), false);
  assert.strictEqual(tet.isActive(vn('2027-01-30T00:00:00+07:00')), true, 'giay dau tien');
  assert.strictEqual(tet.isActive(vn('2027-02-05T21:00:00+07:00')), true);
  assert.strictEqual(tet.isActive(vn('2027-02-06T12:00:00+07:00')), true, 'Mong 1');
  assert.strictEqual(tet.isActive(vn('2027-02-08T23:59:59+07:00')), true, 'giay cuoi Mong 3');
  assert.strictEqual(tet.isActive(vn('2027-02-08T23:59:59.999+07:00')), true);
  assert.strictEqual(tet.isActive(vn('2027-02-09T00:00:00+07:00')), false, 'Mong 4 00:00');
});
t('same instants given in UTC / Los Angeles offsets', function () {
  assert.strictEqual(tet.isActive(Date.parse('2027-01-29T16:59:59Z')), false);   // = 29/1 23:59:59 +07
  assert.strictEqual(tet.isActive(Date.parse('2027-01-29T17:00:00Z')), true);    // = 30/1 00:00:00 +07
  assert.strictEqual(tet.isActive(Date.parse('2027-02-08T16:59:59Z')), true);    // = 8/2 23:59:59 +07
  assert.strictEqual(tet.isActive(Date.parse('2027-02-08T17:00:00Z')), false);   // = 9/2 00:00 +07
  assert.strictEqual(tet.isActive(Date.parse('2027-01-29T09:00:00-08:00')), true);  // LA sang 29/1 = 00:00 30/1 VN
  assert.strictEqual(tet.isActive(Date.parse('2027-01-29T08:59:59-08:00')), false);
  assert.strictEqual(tet.isActive(Date.parse('2027-02-08T08:59:59-08:00')), true);  // LA = 23:59:59 8/2 VN
  assert.strictEqual(tet.isActive(Date.parse('2027-02-08T09:00:00-08:00')), false);
});
t('hop le ngoai cua so', function () {
  ['2027-06-15T12:00:00+07:00', '2027-12-31T23:59:59+07:00', '2027-01-01T00:00:00+07:00', '2026-12-25T10:00:00+07:00'].forEach(function (s) {
    assert.strictEqual(tet.isActive(vn(s)), false, s);
  });
});
t('parseNow', function () {
  assert.strictEqual(tet.parseNow('2027-01-30T08:00:00+07:00'), vn('2027-01-30T08:00:00+07:00'));
  assert.strictEqual(tet.parseNow('2027-01-30T08:00:00 07:00'), vn('2027-01-30T08:00:00+07:00'), '%2B bi doi thanh dau cach');
  assert.strictEqual(tet.parseNow('2027-01-30T08:00:00Z'), Date.parse('2027-01-30T08:00:00Z'));
  assert.strictEqual(tet.parseNow('2027-01-30T08:00:00'), null, 'thieu mui gio');
  assert.strictEqual(tet.parseNow('rac'), null);
  assert.strictEqual(tet.parseNow(''), null);
});
// Doi chieu thuat toan nhung trong tet-theme.js voi lunar-reference.js (ban goc) cho 2026..2100
t('window == reference lunar.js, 2026..2100, va dao nguoc solarToLunar', function () {
  for (var y = 2026; y <= 2100; y++) {
    var w = tet.windowFor(y);
    var s = L.lunarToSolarJd(23, 12, y - 1, false), e = L.lunarToSolarJd(3, 1, y, false);
    assert.strictEqual((w[0] + 7 * 3600000) / 86400000, s - 2440588, 'start ' + y);
    assert.strictEqual((w[1] + 7 * 3600000) / 86400000, e + 1 - 2440588, 'end ' + y);
    var a = L.solarToLunarJd(s), b = L.solarToLunarJd(s - 1), c = L.solarToLunarJd(e), d = L.solarToLunarJd(e + 1);
    assert.deepStrictEqual([a.day, a.month, a.leap], [23, 12, false], 'start lunar ' + y);
    assert.ok(!(b.day === 23 && b.month === 12), 'ngay truoc 23 Chap ' + y);
    assert.deepStrictEqual([c.day, c.month, c.leap], [3, 1, false], 'end lunar ' + y);
    assert.ok(!(d.day === 3 && d.month === 1) && d.day === 4, 'ngay sau Mong 3 ' + y);
    // 29/30 Chap la ngay cuoi thang 12, Mong 1 ngay ke tiep
    var m1 = L.lunarToSolarJd(1, 1, y, false);
    assert.strictEqual(L.solarToLunarJd(m1).day, 1); assert.strictEqual(L.solarToLunarJd(m1 - 1).month, 12);
  }
});
// Ngay Mong 1 Tet da biet (lich Viet Nam, UTC+7)
t('ngay Mong 1 Tet 2026..2040 (2030: VN la 2/2, Trung Quoc 3/2 vi trang moi 16:08 UTC)', function () {
  var known = { 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-02',
    2031: '2031-01-23', 2032: '2032-02-11', 2033: '2033-01-31', 2034: '2034-02-19', 2035: '2035-02-08',
    2036: '2036-01-28', 2037: '2037-02-15', 2038: '2038-02-04', 2039: '2039-01-24', 2040: '2040-02-12' };
  Object.keys(known).forEach(function (y) {
    var w = tet.windowFor(+y), tetDay = new Date(Date.parse(known[y] + 'T00:00:00+07:00'));
    var m1 = L.lunarToSolarJd(1, 1, +y, false);
    assert.strictEqual(m1 - 2440588, Date.parse(known[y] + 'T00:00:00Z') / 86400000, 'Tet ' + y + ' khong khop ' + known[y]);
    // Mong 3 end = Tet + 3 ngay (00:00 VN); cua so mo sau 23 Chap = Tet - 7 hoac -8 ngay
    assert.strictEqual(w[1], Date.parse(known[y] + 'T00:00:00+07:00') + 3 * 86400000, 'end ' + y);
    var gap = (Date.parse(known[y] + 'T00:00:00+07:00') - w[0]) / 86400000;
    assert.ok(gap === 7 || gap === 8, 'gap ' + y + '=' + gap);
  });
});
// Ngay duong lich "gio VN" khong phu thuoc may nguoi xem
t('moi nam deu co cua so 10 ngay (Chap thieu/du)', function () {
  for (var y = 2026; y <= 2100; y++) { var w = tet.windowFor(y); var days = (w[1] - w[0]) / 86400000; assert.ok(days === 10 || days === 11, y + ':' + days); }
});
console.log(n + ' tests, ' + fails + ' fail');
process.exit(fails ? 1 : 0);
