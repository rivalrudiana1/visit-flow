# Visit Flow

Visit Flow adalah prototipe aplikasi internal untuk merencanakan dan memantau kunjungan sales. Aplikasi ini memisahkan kunjungan ke segmen **B2G** dan **B2B**, menampilkan ringkasan status kunjungan, serta menyediakan pencarian entitas dari master data dengan fallback ke riwayat kunjungan.

Antarmuka menggunakan gaya minimalist B2B SaaS: latar bersih, border tipis, tanpa gradasi mencolok, dan angka/tanggal ditampilkan dengan `font-mono` agar mudah dipindai.

---

## Fitur Utama

- Login dengan email dan password, sesi disimpan pada cookie HttpOnly.
- Dashboard ringkasan: total kunjungan, sudah dikunjungi, dan belum dikunjungi.
- Filter server-side yang dapat dikombinasikan:
  - pencarian nama entitas atau sales,
  - segmen B2G/B2B,
  - status `VISITED`/`NOT_VISITED`,
  - rentang tanggal inklusif.
- Tambah rencana kunjungan dengan pencarian entitas per segmen.
- Entitas dari master data diprioritaskan; entitas yang hanya ada di riwayat diberi badge **Riwayat**.
- Ubah status kunjungan langsung dari tabel.
- Loading skeleton, error banner, empty state, dan layout responsif untuk mobile.
- Seluruh endpoint data dilindungi sesi JWT.

---

## Tech Stack

| Lapisan | Teknologi | Alasan singkat |
| --- | --- | --- |
| Framework | Next.js 16 App Router | Server Components, Route Handlers, middleware, dan client rendering dalam satu proyek. |
| Bahasa | TypeScript | Kontrak data dan API lebih aman saat proyek berkembang. |
| Database | MongoDB 7 + native driver | Fleksibel untuk data master dan riwayat; aggregation pipeline dipakai untuk filter dan ringkasan. |
| Validasi | Zod | Satu sumber aturan validasi untuk payload dan query parameter. |
| Autentikasi | JWT HS256 + `jose` | Kompatibel dengan Edge middleware, ditandatangani server, disimpan di cookie HttpOnly. |
| Testing | Jest + ts-jest | Unit test dan integration test route handler tanpa framework tambahan. |
| Styling | Tailwind CSS v4 | Utility-first, konsisten, dan mudah dijaga tetap minimal. |
| Ikon | `lucide-react` | Ikon garis yang sesuai gaya antarmuka. |

---

## Prasyarat

- Node.js **20.9+** (disarankan Node 22 LTS)
- npm
- MongoDB **7.x** yang berjalan di `127.0.0.1:27017` (atau URI lain)
- Git

---

## Instalasi dan Konfigurasi

### 1. Install dependency

```bash
npm install
```

### 2. Buat `.env.local`

Buat file `.env.local` di root proyek:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=visit_flow
JWT_SECRET=ganti-dengan-secret-acak-minimal-32-karakter
```

Membuat secret acak:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`MONGODB_DB` opsional; jika kosong, aplikasi memakai `visit_flow`.

### 3. Isi database dengan data demo

Pastikan MongoDB sudah berjalan, lalu:

```bash
npm run seed
```

Perintah ini membuat:

- 2 akun demo,
- 6 entitas master,
- 8 aktivitas kunjungan Maret 2026,
- satu entitas riwayat (`Klinik Pratama Harapan`) yang sengaja tidak ada di master.

> **Peringatan:** `npm run seed` menghapus seluruh dokumen pada koleksi `users`, `entities`, dan `activities` di database yang ditunjuk `MONGODB_DB`. Jangan jalankan terhadap database produksi.

### 4. Jalankan development server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Pengguna yang belum punya sesi akan diarahkan ke `/login`.

### 5. Build produksi

```bash
npm run build
npm run start
```

Pada deployment, isi variabel environment melalui platform hosting, bukan file `.env.local`. Jalankan seed satu kali sebelum aplikasi dipakai.

---

## Akun Demo

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@visitflow.id` | `Admin123!` |
| Sales | `sales@visitflow.id` | `Sales123!` |

Tombol **Isi Akun Demo Admin** dan **Isi Akun Demo Sales** di halaman login akan mengisi form secara otomatis. Kedua role saat ini memiliki hak akses yang sama; role hanya ditampilkan untuk kebutuhan prototipe.

Ganti kredensial ini sebelum aplikasi digunakan di luar lingkungan demo.

---

## Panduan Penggunaan

1. Buka `/login`, pilih akun demo atau masukkan email/password, lalu klik **Masuk**.
2. Dashboard menampilkan tiga kartu ringkasan yang mengikuti hasil filter aktif.
3. Gunakan filter untuk mencari entitas/sales, memilih segmen atau status, dan membatasi tanggal. Pencarian memiliki debounce 300 ms; filter lain langsung dikirim ke server.
4. Klik **Tambah Kunjungan**:
   - pilih segmen B2G atau B2B,
   - cari entitas; label ditampilkan sebagai `Nama (Jenis - Wilayah)`,
   - entitas yang berasal dari riwayat memiliki badge **Riwayat**,
   - isi tanggal dan nama sales.
5. Gunakan tombol aksi pada tabel untuk mengubah status antara **Dikunjungi** dan **Belum dikunjungi**.
6. Klik **Keluar** pada header untuk menghapus sesi.

Status awal setiap kunjungan baru adalah `NOT_VISITED`.

---

## Autentikasi dan Proteksi Endpoint

- JWT ditandatangani dengan HS256 menggunakan `JWT_SECRET`, berlaku 7 hari.
- Payload sesi: `sub` (ID user), `name`, `email`, dan `role`.
- Token disimpan pada cookie `visitflow_token` dengan opsi:
  - `httpOnly: true`,
  - `secure: true` saat production,
  - `sameSite: "lax"`,
  - `path: "/"`.
- `src/middleware.ts` melindungi:
  - `/`,
  - `/api/activities/:path*`,
  - `/api/entities/:path*`.
- Setiap route handler activities/entities juga memanggil `getSession()` sendiri. Jadi, selain middleware, handler tetap menolak request tanpa sesi yang valid.
- Request API tanpa sesi menerima:

```json
{ "error": "Sesi tidak valid atau tidak ditemukan." }
```

dengan status `401`.

Endpoint `POST /api/auth/login` bersifat publik. `POST /api/auth/logout` menghapus cookie. `GET /api/auth/me` memeriksa sesi dan mengambil user aktif.

> Catatan: role belum dipakai untuk otorisasi per aksi. Semua user yang login dapat melihat dan mengubah data.

---

## Referensi API

Semua respons error memakai bentuk:

```json
{ "error": "Pesan kesalahan dalam bahasa Indonesia." }
```

### `POST /api/auth/login`

```json
{
  "email": "admin@visitflow.id",
  "password": "Admin123!"
}
```

- `200` → `{ "user": { ... } }` dan cookie sesi.
- `400` → email/password kosong.
- `401` → kredensial salah.

### `POST /api/auth/logout`

- `200` → `{ "success": true }`, cookie dihapus.

### `GET /api/auth/me`

- `200` → `{ "user": { ... } }`.
- `401` → sesi tidak valid.

### `GET /api/activities`

Query parameter opsional dan dapat dikombinasikan:

| Parameter | Nilai | Keterangan |
| --- | --- | --- |
| `segment` | `B2G`, `B2B` | Filter segmen. |
| `status` | `VISITED`, `NOT_VISITED` | Filter status. |
| `from` | `YYYY-MM-DD` | Batas awal, inklusif. |
| `to` | `YYYY-MM-DD` | Batas akhir, inklusif. |
| `search` | teks | Regex case-insensitive pada `entityName` atau `salesName`; karakter khusus di-escape. |

Respons:

```json
{
  "data": [
    {
      "id": "act-001",
      "entityId": "ent-001",
      "entityName": "Kantor Layanan Melati",
      "entityType": "Instansi",
      "entityRegion": "Bandung",
      "segment": "B2G",
      "visitDate": "2026-03-02",
      "status": "VISITED",
      "salesName": "Budi Santoso",
      "createdAt": "2026-03-02T01:00:00.000Z",
      "updatedAt": "2026-03-02T01:00:00.000Z"
    }
  ],
  "summary": { "total": 1, "visited": 1, "notVisited": 0 }
}
```

- `data` diurutkan `visitDate` menurun, lalu `createdAt` menurun.
- `summary` dihitung dari himpunan data yang sudah difilter, bukan seluruh koleksi.
- `_id` MongoDB tidak dikirim ke client.
- Query menggunakan `$match` + `$facet`, sehingga data dan summary berasal dari satu aggregation.
- Filter tanggal tidak valid atau `from > to` menghasilkan `400`.

### `POST /api/activities`

```json
{
  "entityId": "ent-001",
  "segment": "B2G",
  "visitDate": "2026-04-01",
  "salesName": "Budi Santoso"
}
```

Alur resolusi entitas:

1. Cari `entityId` di koleksi `entities`.
2. Jika tidak ada, cari aktivitas sebelumnya dengan `entityId` dan `segment` yang sama.
3. Jika keduanya tidak ditemukan → `404`.
4. Jika entitas master ditemukan tetapi segmen berbeda → `400`.

Respons sukses `201`:

```json
{
  "data": {
    "id": "act-...",
    "entityId": "ent-001",
    "entityName": "Kantor Layanan Melati",
    "entityType": "Instansi",
    "entityRegion": "Bandung",
    "segment": "B2G",
    "visitDate": "2026-04-01",
    "status": "NOT_VISITED",
    "salesName": "Budi Santoso",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

Validasi: `entityId` wajib, `segment` harus `B2G`/`B2B`, `visitDate` harus tanggal nyata berformat `YYYY-MM-DD`, dan `salesName` minimal 2 karakter.

### `PATCH /api/activities/:id`

```json
{ "status": "VISITED" }
```

- `200` → `{ "data": <dokumen terbaru> }`; `status` dan `updatedAt` diperbarui.
- `400` → ID tidak valid/dimanipulasi atau status tidak dikenal.
- `404` → aktivitas tidak ditemukan.

Pola ID yang diterima: `^act-[A-Za-z0-9_-]{1,64}$`.

### `GET /api/entities`

| Parameter | Nilai | Keterangan |
| --- | --- | --- |
| `segment` | `B2G`, `B2B` | Filter segmen. |
| `search` | teks | Pencarian nama entitas, case-insensitive. |

Respons:

```json
{
  "data": [
    {
      "id": "ent-001",
      "name": "Kantor Layanan Melati",
      "type": "Instansi",
      "segment": "B2G",
      "region": "Bandung",
      "source": "MASTER"
    }
  ]
}
```

Aturan:

- Master `entities` dicari terlebih dahulu.
- Riwayat `activities` hanya dipakai jika hasil master **kosong**.
- Hasil riwayat dideduplikasi berdasarkan `name + type + segment`.
- `source` bernilai `MASTER` atau `HISTORY`.
- Nama yang sama tetap dibedakan melalui `type` dan `segment`.

---

## Struktur Proyek

```text
visit-flow/
├── __tests__/
│   ├── api-auth.test.ts
│   ├── auth.test.ts
│   ├── validators.test.ts
│   └── visit-flow.test.ts          # integration test aturan bisnis inti
├── scripts/
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── activities/route.ts
│   │   │   ├── activities/[id]/route.ts
│   │   │   ├── auth/login/route.ts
│   │   │   ├── auth/logout/route.ts
│   │   │   ├── auth/me/route.ts
│   │   │   └── entities/route.ts
│   │   ├── login/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── activity-table.tsx
│   │   ├── create-activity-modal.tsx
│   │   ├── filter-bar.tsx
│   │   ├── header.tsx
│   │   ├── login-form.tsx
│   │   ├── summary-cards.tsx
│   │   └── visit-flow-app.tsx
│   ├── lib/
│   │   ├── api.ts                  # fetch wrapper + ApiError
│   │   ├── auth.ts                 # JWT, cookie, getSession
│   │   ├── mongodb.ts              # koneksi global + ensureIndexes
│   │   └── validators.ts           # schema Zod
│   ├── types/index.ts
│   └── middleware.ts
├── .env.local                      # tidak di-commit
├── next.config.ts
├── jest.config.ts
├── package.json
└── README.md
```

### Index MongoDB

Dibuat otomatis oleh `ensureIndexes()` saat koneksi pertama:

- `users.email` — unique
- `entities.id` — unique
- `entities(segment, name)`
- `activities.id` — unique
- `activities(segment, status, visitDate)`

---

## Testing

```bash
# semua test
npm test

# watch mode
npm run test:watch

# typecheck
npx tsc --noEmit

# lint
npm run lint

# build produksi
npm run build
```

Cakupan saat ini: **4 test suite, 36 test**.

- `validators.test.ts` — validasi payload, tanggal mustahil, status, ID, rentang tanggal.
- `auth.test.ts` — signing/verifikasi JWT dan perilaku middleware.
- `api-auth.test.ts` — penolakan `401` pada endpoint tanpa token.
- `visit-flow.test.ts` — integration test:
  - kombinasi filter dan konsistensi `summary`,
  - pencarian case-insensitive dan escape regex,
  - prioritas master, fallback riwayat, deduplikasi, nama sama dengan tipe berbeda,
  - validasi payload tambah kunjungan,
  - resolusi entitas master/riwayat,
  - pembaruan status dan `updatedAt`,
  - penolakan ID atau status tidak valid.

Integration test memakai database terpisah bernama **`visit_flow_test`** dan **membutuhkan MongoDB yang berjalan**. Test membuat data fixture sendiri, lalu membersihkan koleksi di database tersebut. Database utama `visit_flow` tidak disentuh.

Jika MongoDB tidak tersedia, test integration akan gagal dengan pesan yang menjelaskan koneksi. Tidak ada mock database, sehingga query dan aggregation benar-benar dijalankan oleh MongoDB.

---

## Keputusan Teknis

### Next.js App Router

Halaman `/` memverifikasi cookie sesi di server, mengambil user aktif, lalu menyerahkan interaksi ke client component. Pola ini menghindari flicker data user dan tetap memungkinkan dashboard reaktif. Dynamic data dibungkus `Suspense` agar kompatibel dengan `cacheComponents`.

Filter, daftar kunjungan, modal, dan aksi status berjalan di client karena membutuhkan state dan fetch ulang tanpa reload.

### MongoDB native driver

ODM tidak dipakai agar query tetap eksplisit dan ringan. Filter aktivitas dibangun sebagai `Filter<Activity>`, lalu dijalankan melalui satu aggregation:

```text
$match → $facet { data: $sort + $project, summary: $group + $project }
```

`$facet` memastikan `summary` selalu dihitung dari data yang sama dengan `data`, tanpa dua query terpisah. Index `activities(segment, status, visitDate)` mendukung filter yang paling sering dipakai.

Fallback entitas memakai query master terlebih dahulu, baru aggregation riwayat dengan `$group` pada `entityName + entityType + segment`. Deduplikasi master dilakukan saat mapping agar nama yang sama tetap terbedakan melalui tipe.

### JWT dengan `jose`

`jose` bekerja di Edge Runtime, sehingga token dapat diverifikasi di middleware maupun route handler Node.js. Token disimpan di cookie HttpOnly agar tidak dapat dibaca JavaScript. Middleware memberi lapisan pertama; handler tetap memeriksa sesi sendiri sebagai defense in depth.

### Zod

Schema di `src/lib/validators.ts` menjaga aturan yang sama untuk create, update, ID, dan query. Tanggal tidak hanya dicek dengan regex, tetapi juga dipastikan merupakan tanggal kalender yang nyata.

### Jest

ts-jest dipakai agar test dapat mengimpor route handler TypeScript dan alias `@/` secara langsung. Route handler dipanggil seperti fungsi biasa dengan `NextRequest`, sehingga autentikasi, validasi, query MongoDB, dan bentuk respons ikut teruji. Script test memakai `--experimental-vm-modules` karena `jose` adalah paket ESM.

### Date-only string

`visitDate` disimpan sebagai string `YYYY-MM-DD`, bukan `Date`, agar tidak bergeser akibat konversi timezone. Filter rentang tanggal memakai perbandingan string leksikografis yang aman untuk format ISO date. `createdAt` dan `updatedAt` tetap berupa `Date`.

---

## Batasan yang Diketahui

- **Belum ada pagination.** `GET /api/activities` dan `GET /api/entities` mengembalikan seluruh hasil yang cocok. Untuk data besar, perlu `limit`, `page`, dan total.
- **Belum ada edit/hapus/reschedule.** Aktivitas hanya bisa dibuat dan statusnya diubah.
- **Belum ada CRUD master entitas.** Master diisi melalui seed atau proses lain di luar UI.
- **Role belum membatasi aksi.** `ADMIN` dan `SALES` saat ini memiliki akses yang sama.
- **Belum ada CSRF token eksplisit.** Cookie memakai `SameSite=Lax` dan API menerima JSON, tetapi hardening CSRF tetap diperlukan untuk produksi.
- **Belum ada rate limiting.** Login belum dibatasi jumlah percobaan.
- **Belum ada audit trail.** Perubahan status tidak mencatat siapa yang mengubah dan kapan dalam bentuk riwayat.
- **JWT stateless.** Logout menghapus cookie, tetapi token yang sudah tersalin tetap valid sampai kedaluwarsa. Belum ada refresh token atau revocation list.
- **Testing membutuhkan MongoDB lokal.** Tidak ada `mongodb-memory-server`; integration test sengaja memakai database nyata.
- **Pencarian memakai regex.** Untuk dataset sangat besar, pertimbangkan text index atau Atlas Search.
- **Modal entitas belum dipaginasi.** Semua hasil master untuk segmen dan kata kunci dimuat.
- **Halaman `/login` tidak otomatis redirect** jika pengguna sudah memiliki sesi valid.
- **Peringatan Next.js 16.** `middleware.ts` masih dipakai sesuai kebutuhan tugas; Next.js menyarankan migrasi ke `proxy.ts`.
- **Belum ada mode gelap.** Antarmuka dikunci ke tema terang agar konsisten.
- **Belum ada toast.** Setelah mutasi, daftar dimuat ulang; feedback utama berupa perubahan data dan banner error.

---

## Rencana Pengembangan

1. Pagination, sorting kolom, dan filter sales.
2. Otorisasi berbasis role dan kepemilikan data sales.
3. CRUD master entitas dan riwayat kunjungan.
4. Edit, hapus, dan reschedule kunjungan.
5. Optimistic update dan toast untuk aksi status.
6. CSRF protection, rate limiting login, dan audit log.
7. Refresh token/rotasi sesi dan manajemen sesi aktif.
8. End-to-end test dengan Playwright.
9. Text index/Atlas Search untuk pencarian.
10. Migrasi `middleware.ts` ke `proxy.ts`, observability, dan deployment dengan MongoDB terkelola.

---

## Transparansi Penggunaan AI

Sesuai ketentuan tugas, berikut estimasi kontribusi AI dalam pengerjaan prototipe ini.

### Estimasi kontribusi

| Pihak | Estimasi | Kontribusi |
| --- | --- | --- |
| AI | **±90%** | Implementasi kode backend, frontend, test, seed, dan penyusunan dokumentasi. |
| Manusia | **±10%** | Menetapkan kebutuhan dan batasan tugas, memilih arah desain, menentukan akun demo, serta melakukan review dan verifikasi hasil. |

Angka ini bersifat perkiraan berdasarkan volume pekerjaan dan file yang dihasilkan, bukan pengukuran formal. Seluruh hasil AI diverifikasi melalui `tsc`, ESLint, Jest, `next build`, dan pengujian endpoint dengan curl sebelum diserahkan.

### Area dan file yang dibantu AI

| Area | File / fungsi spesifik | Bentuk bantuan AI |
| --- | --- | --- |
| Tipe data | `src/types/index.ts` | Definisi `Segment`, `VisitStatus`, `User`, `Entity`, `Activity`, `ActivitySummary`, `EntityOption`. |
| Koneksi database | `src/lib/mongodb.ts` | `getDb()` dengan cache koneksi global dan `ensureIndexes()`. |
| Seed | `scripts/seed.ts` | Pembuatan 2 user, 6 entitas, 8 aktivitas, data duplikat nama, dan entitas riwayat. |
| Autentikasi | `src/lib/auth.ts` | `signToken()`, `verifyToken()`, `getSession()`, `toPublicUser()`, opsi cookie. |
| Route auth | `src/app/api/auth/login/route.ts`, `logout/route.ts`, `me/route.ts` | Login bcrypt, set/hapus cookie, pengambilan user aktif. |
| Middleware | `src/middleware.ts` | Proteksi halaman dan endpoint API. |
| Validasi | `src/lib/validators.ts` | `createActivitySchema`, `updateActivityStatusSchema`, `activityIdSchema`, schema query. |
| API aktivitas | `src/app/api/activities/route.ts` | `GET` dengan `$match`/`$facet`, filter, sorting, summary; `POST` dengan fallback entitas. |
| API status | `src/app/api/activities/[id]/route.ts` | `PATCH` status, validasi ID, `updatedAt`, respons 404/200. |
| API entitas | `src/app/api/entities/route.ts` | Prioritas master, fallback riwayat, deduplikasi, `source`. |
| Halaman login | `src/app/login/page.tsx`, `src/components/login-form.tsx` | Form login, tombol akun demo, error state. |
| Dashboard | `src/app/page.tsx`, `src/components/visit-flow-app.tsx` | Verifikasi sesi server, state filter, fetch, mutasi status, error/loading. |
| Komponen UI | `src/components/header.tsx`, `summary-cards.tsx`, `filter-bar.tsx`, `activity-table.tsx`, `create-activity-modal.tsx` | Header, kartu ringkasan, filter, tabel responsif, modal entitas. |
| Styling | `src/app/globals.css`, `src/app/layout.tsx` | Tema terang, font Geist/Geist Mono, metadata. |
| Client helper | `src/lib/api.ts` | `apiFetch()` dan `ApiError` untuk penanganan error konsisten. |
| Test | `__tests__/auth.test.ts`, `validators.test.ts`, `api-auth.test.ts`, `visit-flow.test.ts` | Unit test dan integration test aturan bisnis inti. |
| Dokumentasi | `README.md` | Instalasi, API, keputusan teknis, batasan, dan transparansi AI. |

### Catatan penggunaan AI

- AI digunakan sebagai pair programmer, bukan sebagai pengganti verifikasi.
- Requirement, nama aplikasi, segmentasi B2G/B2B, aturan fallback entitas, dan arah desain berasal dari brief manusia.
- Keputusan akhir mengenai cakupan, kredensial demo, dan penerimaan hasil tetap berada pada manusia.
- Tidak ada data produksi atau kredensial nyata yang diberikan ke AI; seluruh data adalah data demo.

---

## Troubleshooting

| Gejala | Penyebab umum | Solusi |
| --- | --- | --- |
| `MONGODB_URI is not set` | `.env.local` belum dibuat | Buat `.env.local` sesuai contoh di atas. |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB belum berjalan | Jalankan MongoDB, lalu coba lagi. |
| `JWT_SECRET is not set` | Secret belum diisi | Tambahkan `JWT_SECRET` di `.env.local`. |
| Login selalu `401` | Seed belum dijalankan atau kredensial salah | Jalankan `npm run seed`, gunakan akun demo. |
| Test integration gagal koneksi | MongoDB tidak aktif saat `npm test` | Jalankan MongoDB terlebih dahulu. |
| Peringatan `middleware` deprecated | Next.js 16 menyarankan `proxy.ts` | Dipertahankan sesuai kebutuhan tugas; migrasikan saat siap. |

---

## Lisensi

Proyek ini dibuat untuk keperluan prototipe dan demonstrasi internal. Lakukan hardening keamanan, audit akses, dan pengujian beban sebelum digunakan di lingkungan produksi.
