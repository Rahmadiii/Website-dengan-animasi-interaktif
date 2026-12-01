# Frontend

Struktur frontend dipisahkan berdasarkan halaman dan aset.

```text
frontend/
├── index.html
├── pages/
│   └── login.html
├── assets/
│   ├── css/
│   │   ├── base.css
│   │   └── pages/
│   │       ├── home.css
│   │       └── login.css
│   ├── js/
│   │   ├── pages/
│   │   │   └── login.js
│   │   └── components/
│   │       └── mascot.js
│   └── images/
│       └── tangan.svg
```

- `index.html`: kerangka beranda dengan navigasi ke halaman login dan area konten untuk desain berikutnya.
- `pages/login.html`: halaman login, termasuk SVG maskot inline agar animasi GSAP dapat mengakses elemennya.
- `assets/css/base.css`: reset ringan dan token warna/typografi bersama.
- `assets/css/pages/home.css`: navigasi dan kerangka beranda dengan palet bersama.
- `assets/css/pages/login.css`: layout responsif dan state visual login.
- `assets/js/pages/login.js`: interaksi dan validasi login.
- `assets/js/components/mascot.js`: animasi maskot.
- `assets/images/`: aset gambar.
