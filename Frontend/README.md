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
│   │   │   └── login.css
│   ├── js/
│   │   ├── pages/
│   │   │   └── login.js
│   │   └── components/
│   │       └── mascot.js
│   └── images/
│       └── tangan.svg
```

- `index.html`: landing page (placeholder sementara).
- `pages/login.html`: halaman login, termasuk SVG maskot inline agar animasi GSAP dapat mengakses elemennya.
- `assets/css/base.css`: reset dan variabel dasar.
- `assets/css/pages/login.css`: style login.
- `assets/js/pages/login.js`: interaksi dan validasi login.
- `assets/js/components/mascot.js`: animasi maskot.
- `assets/images/`: aset gambar.
