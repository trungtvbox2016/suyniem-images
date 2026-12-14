# Giao dien Tet tu dong (nhanh `tet-theme`)

Chua duoc ap vao Blogger. Khi duyet moi nhung 1 dong script vao theme (xem duoi).

- `tet-theme.js` - ES5, khong phu thuoc, chi ASCII. Trong cua so Tet no them class `tet-mode` vao <html>, nap `tet-theme.css`,
  doi anh `theme/` -> `theme-tet/` (bien CSS --sn-*, data-bg cua slider, img/srcset, favicon). Anh Tet 404 thi tu quay ve anh thuong.
  Ngoai cua so thi khong lam gi.
- `tet-theme.css` - mau do/vang, chi co tac dung duoi `.tet-mode`.
- Cua so: 00:00 ngay 23 thang Chap -> het 23:59:59 Mong 3 Tet, gio Viet Nam (UTC+7), bat ke mui gio nguoi xem. Am lich: thuat toan Ho Ngoc Duc (nhung trong script, dung moi nam).
- Thu: them `?tet_now=2027-01-30T08:00:00%2B07:00` vao URL (nho trong sessionStorage cua tab; `?tet_now=off` de tat).
- Anh Tet: `theme-tet/<cung ten voi theme/>` tren nhanh main (header-1920x480.jpg, sidebar-600x900.jpg, slider-1..4.jpg, divider-600x80.png, favicon-512.png).
- Test: `TZ=UTC node tet/test/unit.test.js` (chay them TZ=America/Los_Angeles). `test/lunar-reference.js` la ban goc de doi chieu.
