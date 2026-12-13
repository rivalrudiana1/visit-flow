# Visit Flow

Visit Flow adalah prototipe aplikasi internal untuk merencanakan dan memantau kunjungan sales pada dua segmen: **B2G** (pemerintah) dan **B2B** (bisnis). Aplikasi menyimpan master entitas, rencana kunjungan, dan status kunjungan di MongoDB, lalu menampilkan ringkasan, filter, dan aksi status dalam satu dashboard.

Dokumen ini menjelaskan aplikasi, keputusan teknis, cara menjalankan, akun demo, proteksi endpoint, batasan, dan transparansi penggunaan AI. Semua perilaku yang ditulis di sini mengacu pada kode di repositori ini.

## 1. Deskripsi Aplikasi

### 1.1 Masalah yang diselesaikan

Tim sales perlu mencatat rencana kunjungan ke instansi pemerintah dan perusahaan, lalu memperbarui statusnya setelah kunjungan dilakukan. Tanpa satu tempat penyimpanan, rencana kunjungan mudah tercecer, statusnya tidak konsisten, dan ringkasan kunjungan sulit dipercaya.

Visit Flow menyatukan pekerjaan tersebut:

- master entitas B2G dan B2B disimpan terpusat,
- rencana kunjungan dibuat dari entitas yang valid,
- status kunjungan dapat diubah dari dashboard,
- ringkasan total, sudah dikunjungi, dan belum dikunjungi mengikuti filter yang aktif.

### 1.2 Fitur yang tersedia

- Login email dan password dengan sesi JWT di cookie HttpOnly.
- Dashboard dengan tiga kartu ringkasan: total rencana, sudah dikunjungi, dan belum dikunjungi.
- Filter server-side yang bisa dikombinasikan:
  - pencarian nama entitas atau nama sales,
  - segmen B2G atau B2B,
  - status `VISITED` atau `NOT_VISITED`,
  - rentang tanggal kunjungan yang inklusif.
- Daftar kunjungan diurutkan dari tanggal terbaru, lalu waktu pembuatan terbaru.
- Tabel responsif untuk desktop dan kartu ringkas untuk layar kecil.
- Tambah rencana kunjungan melalui modal:
  - pilih segmen,
  - cari entitas dari master,
  - gunakan riwayat kunjungan jika entitas tidak ada di master,
  - isi tanggal dan nama sales.
- Badge **Riwayat** untuk entitas yang hanya ditemukan pada data kunjungan lama.
- Ubah status kunjungan langsung dari tabel.
- Toast untuk hasil tambah rencana, perubahan status, login, logout, dan error.
- Dialog konfirmasi sebelum logout.
- Loading skeleton, empty state, error banner dengan tombol coba lagi, dan penanganan sesi kedaluwarsa.
- Seluruh halaman dashboard dan endpoint data dilindungi sesi.

### 1.3 Alur penggunaan

1. Buka `/login`, isi akun demo atau masukkan email dan password, lalu klik **Masuk**.
2. Dashboard menampilkan ringkasan dan daftar kunjungan.
3. Gunakan filter untuk mempersempit data. Pencarian memiliki debounce 300 ms; filter lain langsung dikirim ke server.
4. Klik **Rencana Kunjungan** di header untuk menambah rencana baru.
5. Pilih segmen, cari dan pilih entitas, tentukan tanggal, lalu isi nama sales.
6. Gunakan tombol aksi pada baris kunjungan untuk mengubah status.
7. Klik **Keluar** di header, lalu konfirmasi pada dialog.

Status awal setiap rencana baru adalah `NOT_VISITED`. Aktivitas yang sudah ada hanya bisa diubah statusnya; belum ada fitur edit, hapus, atau reschedule.

### 1.4 Peran pengguna

Aplikasi mengenal dua role, `ADMIN` dan `SALES`. Keduanya saat ini memiliki hak akses yang sama: dapat melihat seluruh kunjungan, menambah rencana, dan mengubah status. Role disimpan di data user dan sesi, lalu ditampilkan di header. Otorisasi berbasis role belum diterapkan.

### 1.5 Cakupan prototipe

Visit Flow adalah prototipe internal, bukan aplikasi produksi. Data disimpan di MongoDB lokal, akun dibuat melalui seed, dan master entitas belum memiliki layar pengelolaan sendiri. Batasan lengkap ada di bagian 5.

## 2. Tech Stack dan Keputusan Teknis

| Lapisan | Teknologi | Alasan pemakaian |
| --- | --- | --- |
| Framework | Next.js 16.5.1 App Router | Server Component, Route Handler, middleware, dan client component berada dalam satu proyek. |
| UI | React 19.3.1 | Dipakai oleh Next.js untuk dashboard interaktif. |
| Bahasa | TypeScript 5 | Tipe data bersama untuk `User`, `Entity`, `Activity`, dan respons API. |
| Styling | Tailwind CSS 4.3.3 | Utility class menjaga tampilan konsisten tanpa file CSS komponen yang besar. |
| Database | MongoDB 7 dengan native driver 7.10.0 | Query eksplisit, aggregation untuk filter dan ringkasan, tanpa lapisan ODM. |
| Autentikasi | `jose` 6.3.1, JWT HS256, bcryptjs | Token dapat diverifikasi di middleware Edge dan route handler Node.js; password disimpan sebagai hash. |
| Validasi | Zod 4.6.7 | Satu schema untuk body, query, status, dan ID. |
| Testing | Jest 30 + ts-jest | Unit test dan integration test route handler langsung. |
| Ikon | `lucide-react` | Ikon garis untuk aksi tambah dan logout. |

### 2.1 Next.js App Router

Halaman `/` adalah Server Component. Sebelum dashboard dirender, halaman membaca cookie, memverifikasi token, lalu mengambil user aktif dari MongoDB. Jika sesi tidak valid, halaman mengarahkan pengguna ke `/login`. Pendekatan ini mencegah dashboard sempat tampil sebelum sesi diperiksa.

Interaksi dashboard, yaitu filter, daftar kunjungan, modal, dan perubahan status, berjalan di client component karena membutuhkan state dan fetch ulang tanpa reload. Data dinamis dibungkus `Suspense` dengan skeleton agar kompatibel dengan `cacheComponents` di `next.config.ts`.

Route Handler dipakai untuk API JSON. Middleware melindungi halaman dan endpoint sebelum request mencapai handler.

### 2.2 TypeScript

Tipe data utama berada di `src/types/index.ts`:

- `Segment`: `B2G` atau `B2B`.
- `VisitStatus`: `VISITED` atau `NOT_VISITED`.
- `UserRole`: `ADMIN` atau `SALES`.
- `User`, `Entity`, `Activity`, `ActivitySummary`, `EntityOption`, dan `PublicUser`.

Route handler, komponen, validator, dan seed memakai tipe yang sama. Respons API tidak mengirim `_id` MongoDB.

### 2.3 Tailwind CSS

Antarmuka memakai tema terang, border tipis, radius kecil, dan `font-mono` untuk angka serta tanggal. Tujuannya agar data operasional mudah dipindai. Layout memakai breakpoint Tailwind untuk tabel desktop dan kartu mobile. Fokus keyboard memakai `focus-visible`, dan kontrol utama dibuat lebih besar pada layar kecil.

### 2.4 MongoDB native driver, index, dan `$facet`

Koneksi MongoDB dibuat sekali per proses dan disimpan di `globalThis` melalui `getDb()`. Setelah koneksi tersedia, `ensureIndexes()` dijalankan satu kali. Index yang dibuat:

- `users.email`: unique.
- `entities.id`: unique.
- `entities(segment, name)`: mendukung filter segmen dan pengurutan nama entitas.
- `activities.id`: unique.
- `activities(segment, status, visitDate)`: mendukung filter yang paling sering dipakai.

`GET /api/activities` menjalankan satu aggregation:

```text
$match
  -> $facet
       data:    $sort { visitDate: -1, createdAt: -1 } -> $project { _id: 0 }
       summary: $group { total, visited, notVisited } -> $project { _id: 0 }
```

Karena `data` dan `summary` berasal dari `$match` yang sama, angka ringkasan selalu konsisten dengan daftar yang ditampilkan. Tidak ada dua query terpisah yang bisa menghasilkan angka berbeda.

`GET /api/entities` memakai query master terlebih dahulu. Jika hasil master kosong, barulah data riwayat dari koleksi `activities` dipakai. Riwayat dikelompokkan berdasarkan `entityName`, `entityType`, dan `segment`, lalu diberi `source: "HISTORY"`. Hasil master dideduplikasi dengan kunci `name + type + segment`, sehingga entitas dengan nama sama tetapi tipe atau segmen berbeda tetap tampil sebagai pilihan terpisah.

### 2.5 JWT, cookie HttpOnly, dan middleware

`signToken()` membuat JWT HS256 dengan payload `sub`, `name`, `email`, dan `role`. Token berlaku 7 hari. `verifyToken()` memeriksa tanda tangan, algoritma, masa berlaku, dan tipe setiap field. Jika payload tidak lengkap atau role tidak dikenal, hasilnya `null`.

Token disimpan di cookie `visitflow_token` dengan opsi:

| Opsi | Nilai | Tujuan |
| --- | --- | --- |
| `httpOnly` | `true` | Token tidak dapat dibaca JavaScript di browser. |
| `secure` | `true` saat production | Cookie hanya dikirim melalui HTTPS. |
| `sameSite` | `lax` | Mengurangi risiko CSRF lintas situs. |
| `path` | `/` | Cookie berlaku untuk seluruh aplikasi. |
| `maxAge` | 7 hari | Sama dengan masa berlaku token. |

`src/middleware.ts` melindungi halaman `/` serta endpoint `/api/activities/:path*` dan `/api/entities/:path*`. Route handler activities dan entities juga memanggil `getSession()` sendiri sebagai lapisan kedua. Dengan begitu, handler tetap menolak request tanpa sesi meskipun middleware dilewati atau konfigurasinya berubah.

`jose` dipilih karena bekerja di Edge Runtime, sehingga token bisa diverifikasi di middleware dan di route handler Node.js dengan kode yang sama.

### 2.6 Zod

Schema di `src/lib/validators.ts` dipakai oleh route handler:

- `createActivitySchema`: `entityId`, `segment`, `visitDate`, `salesName`.
- `updateActivityStatusSchema`: hanya `status`.
- `activityIdSchema`: pola `^act-[A-Za-z0-9_-]{1,64}$`.
- `activityQuerySchema`: `segment`, `status`, `from`, `to`, `search`, ditambah aturan `from <= to`.
- `entityQuerySchema`: `segment` dan `search`.

Tanggal tidak hanya dicek dengan regex `YYYY-MM-DD`. Nilainya juga diubah ke `Date` dan dibandingkan kembali untuk memastikan tanggal kalender benar-benar ada, sehingga `2026-02-30` ditolak. Pencarian dibatasi 100 karakter.

### 2.7 Jest

Jest memakai `ts-jest` dan alias `@/`, sehingga test dapat mengimpor route handler TypeScript secara langsung. Route handler dipanggil seperti fungsi biasa dengan `NextRequest`. Test integrasi benar-benar menjalankan MongoDB, bukan mock, sehingga aggregation dan index ikut teruji.

Script test memakai `--experimental-vm-modules` karena `jose` adalah paket ESM. Test integrasi memakai database terpisah `visit_flow_test`, membuat fixture sendiri, dan membersihkan koleksinya setelah selesai. Database utama `visit_flow` tidak disentuh.

### 2.8 Format tanggal kunjungan

`visitDate` disimpan sebagai string `YYYY-MM-DD`, bukan `Date`. Tujuannya agar tanggal kunjungan tidak bergeser akibat konversi timezone. Perbandingan rentang tanggal memakai urutan leksikografis yang aman untuk format ISO date. `createdAt` dan `updatedAt` tetap disimpan sebagai `Date`.

### 2.9 Helper fetch di client

`src/lib/api.ts` menyediakan `apiFetch()` dan `ApiError`. Helper ini menambahkan header JSON, memakai `cache: "no-store"`, membaca pesan error dari respons, dan melempar `ApiError` dengan status HTTP. Komponen memakai status tersebut untuk mengarahkan pengguna ke `/login` saat menerima `401`.

## 3. Cara Menjalankan

### 3.1 Prasyarat

- Node.js 20.9 atau lebih baru.
- npm.
- MongoDB 7.x yang berjalan, secara default di `127.0.0.1:27017`.
- Git, jika repositori ingin dikloning.

### 3.2 Install dependency

```bash
npm install
```

### 3.3 Siapkan `.env.local` dari `.env.example`

Repositori menyertakan `.env.example`. Salin file tersebut menjadi `.env.local`, lalu sesuaikan nilainya.

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS atau Linux:

```bash
cp .env.example .env.local
```

Isi `.env.example`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=visit_flow
JWT_SECRET=isi-dengan-kunci-rahasia-acak-anda
```

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `MONGODB_URI` | Ya | Alamat MongoDB. Jika kosong, `getDb()` melempar error. |
| `MONGODB_DB` | Tidak | Nama database. Jika variabel tidak didefinisikan, aplikasi memakai `visit_flow`. |
| `JWT_SECRET` | Ya | Kunci tanda tangan JWT. Jika kosong, `signToken()` melempar error dan `verifyToken()` mengembalikan `null`. |

Nilai `JWT_SECRET` di `.env.example` hanya untuk demo. Ganti dengan secret acak sebelum dipakai di luar lingkungan lokal. Salah satu cara membuatnya:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`.env.local` sudah masuk `.gitignore` dan tidak boleh di-commit.

### 3.4 Isi database dengan data demo

Pastikan MongoDB berjalan, lalu:

```bash
npm run seed
```

Perintah ini membaca `.env.local` secara eksplisit melalui `dotenv`, menghapus seluruh dokumen pada koleksi `users`, `entities`, dan `activities` di database yang ditunjuk `MONGODB_DB`, lalu mengisi data demo:

- 2 akun: **Admin** (role `ADMIN`) dan **Dimas Prakoso** (role `SALES`),
- 8 entitas master B2G dan B2B,
- 10 aktivitas kunjungan Maret 2026 dengan komposisi 5 `VISITED` dan 5 `NOT_VISITED`,
- 2 entitas yang hanya ada di riwayat: **Koperasi Produsen Susu Cikajang** dan **Kantor Kecamatan Coblong**.

Nama sales lain pada data kunjungan, yaitu `Nadia Kusuma`, `Reza Mahendra`, dan `Tari Wulandari`, hanya tercatat sebagai nama tim sales dan tidak memiliki akun login demo. Akun admin sengaja tidak dipakai sebagai `salesName` pada data kunjungan.

Ringkasan awal yang diharapkan: total 10, `visited` 5, dan `notVisited` 5.

Seed juga membuat dua entitas bernama **Graha Medika** dengan tipe dan segmen berbeda: satu instansi B2G di Cimahi, satu perusahaan B2B di Bandung. Data ini dipakai untuk menguji tampilan nama yang sama tanpa mencampur identitas entitas.

> **Peringatan:** `npm run seed` bersifat destruktif untuk tiga koleksi tersebut. Jangan jalankan terhadap database produksi atau database yang datanya ingin dipertahankan.

### 3.5 Jalankan development server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Pengguna tanpa sesi akan diarahkan ke `/login`.

### 3.6 Jalankan test

```bash
npm test
```

Test membutuhkan MongoDB yang berjalan. Konfigurasi test memakai `TEST_MONGODB_URI` jika tersedia; jika tidak, nilainya `mongodb://127.0.0.1:27017`. Database yang dipakai adalah `visit_flow_test`.

Cakupan saat ini: **4 suite, 36 test**.

- `__tests__/validators.test.ts`: validasi payload, tanggal mustahil, status, ID, dan rentang tanggal.
- `__tests__/auth.test.ts`: signing dan verifikasi JWT, redirect halaman, `401` API, serta lolosnya sesi valid.
- `__tests__/api-auth.test.ts`: penolakan endpoint tanpa token.
- `__tests__/visit-flow.test.ts`: integration test filter, `summary`, pencarian, escape regex, prioritas master, fallback riwayat, deduplikasi, pembuatan aktivitas, resolusi entitas, perubahan status, dan ID tidak valid.

Mode watch:

```bash
npm run test:watch
```

### 3.7 Pemeriksaan tambahan dan build produksi

```bash
npm run lint
npm run build
npm run start
```

`npm run build` juga menjalankan pemeriksaan tipe Next.js. Untuk production, isi environment variable melalui platform hosting, bukan `.env.local`, dan gunakan MongoDB terkelola dengan backup.

## 4. Akun Demo dan Keamanan Endpoint

### 4.1 Akun demo

| Role | Nama | Email | Password |
| --- | --- | --- | --- |
| Admin | Admin | `admin@visitflow.id` | `Admin123!` |
| Sales | Dimas Prakoso | `sales@visitflow.id` | `Sales123!` |

Halaman login menyediakan tombol **Isi Akun Demo Admin** dan **Isi Akun Demo Sales** untuk mengisi form secara otomatis.

Kedua akun memiliki hak akses yang sama. Role `ADMIN` dan `SALES` belum dipakai untuk membatasi aksi atau data. Nama sales pada form tambah kunjungan terisi otomatis dari nama user yang login dan masih dapat diubah sebelum disimpan. Ganti kredensial demo sebelum aplikasi dipakai di luar lingkungan demonstrasi.

### 4.2 Alur autentikasi

1. `POST /api/auth/login` menormalkan email menjadi huruf kecil dan memangkas spasi.
2. Password dibandingkan dengan `passwordHash` memakai `bcryptjs.compare()`.
3. Jika cocok, server menandatangani JWT HS256 berisi `sub`, `name`, `email`, dan `role`, dengan masa berlaku 7 hari.
4. Token dikirim sebagai cookie `visitflow_token` dengan flag HttpOnly, SameSite Lax, dan Secure saat production.
5. Setiap request ke halaman atau endpoint terlindungi memverifikasi token dan bentuk payload-nya.
6. `POST /api/auth/logout` mengosongkan cookie dengan `maxAge: 0`.

### 4.3 Proteksi halaman dan endpoint

`src/middleware.ts` memakai matcher:

```ts
["/", "/api/activities/:path*", "/api/entities/:path*"]
```

Perilakunya:

- Jika sesi valid, request diteruskan.
- Jika request menuju endpoint API yang tercakup matcher tanpa sesi valid, middleware mengembalikan `401` dengan JSON:

```json
{ "error": "Sesi tidak valid atau tidak ditemukan." }
```

- Jika request menuju halaman `/` tanpa sesi valid, middleware mengembalikan redirect `307` ke `/login`.

Halaman `/` juga memeriksa cookie dan mengambil user dari database sebelum merender dashboard. Jika token valid tetapi user sudah tidak ada, halaman tetap mengarahkan ke `/login`.

Route handler `/api/activities`, `/api/activities/[id]`, dan `/api/entities` memanggil `getSession()` lagi. Ini adalah pertahanan berlapis: middleware adalah lapisan pertama, handler adalah lapisan kedua. Request langsung tanpa cookie tidak akan lolos dari handler.

| Halaman atau endpoint | Akses | Perilaku tanpa sesi |
| --- | --- | --- |
| `/` | Perlu sesi | Redirect `307` ke `/login` |
| `/login` | Publik | Halaman login |
| `POST /api/auth/login` | Publik | Memproses kredensial |
| `POST /api/auth/logout` | Publik | Menghapus cookie |
| `GET /api/auth/me` | Perlu sesi | `401` |
| `GET /api/activities` | Perlu sesi | `401` |
| `POST /api/activities` | Perlu sesi | `401` |
| `PATCH /api/activities/:id` | Perlu sesi | `401` |
| `GET /api/entities` | Perlu sesi | `401` |

### 4.4 Pertahanan terhadap manipulasi request

- **Validasi body dan query.** Zod menolak tipe yang salah, field wajib yang kosong, segmen di luar `B2G`/`B2B`, status di luar `VISITED`/`NOT_VISITED`, tanggal mustahil, dan rentang tanggal terbalik. Field di luar schema diabaikan, sehingga client tidak bisa menyisipkan `status`, `entityName`, `entityType`, `entityRegion`, atau `updatedAt` melalui payload create.
- **Validasi ID.** `PATCH /api/activities/:id` hanya menerima pola `^act-[A-Za-z0-9_-]{1,64}$`. Nilai seperti `../../etc/passwd`, `$ne`, atau `not-valid` ditolak dengan `400`.
- **Escape regex.** Pencarian di-escape sebelum dijadikan `RegExp`, sehingga input seperti `.*` diperlakukan sebagai teks, bukan pola yang mencocokkan semua data.
- **Sumber data entitas ditentukan server.** `POST /api/activities` hanya menerima `entityId`, `segment`, `visitDate`, dan `salesName`. Nama, tipe, dan wilayah entitas diambil dari koleksi `entities` atau dari riwayat kunjungan di server. Client tidak bisa memalsukan nama entitas.
- **Konsistensi segmen.** Jika entitas master ditemukan tetapi segmennya berbeda dengan payload, server mengembalikan `400`. Jika entitas tidak ada di master, server mencari riwayat dengan `entityId` dan `segment` yang sama. Jika tetap tidak ada, hasilnya `404`.
- **Status hanya diubah lewat field status.** `PATCH` hanya membaca `status`, lalu melakukan `$set` pada `status` dan `updatedAt`. Field lain tidak bisa diubah melalui endpoint ini.
- **Ringkasan dihitung server.** `summary` dihitung dari aggregation yang sama dengan data, bukan dikirim atau dihitung oleh client.
- **`_id` tidak bocor.** Proyeksi `{ _id: 0 }` dipakai pada response activities dan entities.
- **Error tidak membocorkan detail internal.** Pesan error yang dikirim ke client memakai bahasa Indonesia yang umum; detail exception hanya dicatat di server melalui `console.error`.

### 4.5 Batas keamanan yang perlu diketahui

Cookie memakai `SameSite=Lax` dan API menerima JSON, tetapi belum ada token CSRF eksplisit. Login juga belum memiliki rate limiting atau lockout. JWT bersifat stateless, sehingga logout hanya menghapus cookie di browser; token yang sudah disalin tetap valid sampai kedaluwarsa. Rincian ada di bagian 5.

## 5. Batasan yang Diketahui

- **Penyimpanan MongoDB lokal.** Aplikasi diarahkan ke MongoDB lokal melalui `.env.local`, belum ada database terkelola, backup otomatis, atau kebijakan retensi data.
- **Belum ada CRUD master entitas terpisah.** Master `entities` hanya diisi melalui `scripts/seed.ts` atau proses di luar UI. Tidak ada halaman tambah, edit, atau hapus entitas master.
- **Belum ada pagination server-side untuk dataset besar.** `GET /api/activities` dan `GET /api/entities` mengembalikan seluruh hasil yang cocok. Untuk data besar, perlu `limit`, `page`, cursor, dan total yang terpisah.
- **Belum ada audit log perubahan status.** Perubahan status hanya memperbarui `status` dan `updatedAt`. Tidak ada catatan siapa mengubah, dari status apa, ke status apa, dan kapan.
- **Belum ada edit, hapus, atau reschedule kunjungan.** Aktivitas hanya bisa dibuat dan diubah statusnya.
- **Role belum membatasi aksi atau data.** `ADMIN` dan `SALES` dapat melihat semua kunjungan dan melakukan aksi yang sama. Belum ada kepemilikan data per sales.
- **Belum ada CSRF token eksplisit.** Mitigasi saat ini hanya `SameSite=Lax` dan body JSON. Hardening CSRF tetap diperlukan untuk production.
- **Belum ada rate limiting atau lockout login.** Percobaan login tidak dibatasi.
- **JWT stateless tanpa revocation.** Logout menghapus cookie, tetapi token yang sudah disalin tetap valid sampai masa berlakunya habis. Belum ada refresh token atau daftar token yang dicabut.
- **Halaman `/login` tidak mengarahkan ulang pengguna yang sudah punya sesi valid.** Pengguna harus membuka `/` untuk masuk ke dashboard.
- **Pencarian memakai regex.** Regex yang di-escape aman untuk input pengguna, tetapi belum memakai text index atau Atlas Search. Performanya belum diuji untuk dataset sangat besar.
- **Modal entitas belum dipaginasi.** Semua hasil master untuk segmen dan kata kunci dimuat sekaligus.
- **Test integrasi membutuhkan MongoDB lokal.** Tidak ada `mongodb-memory-server`; test sengaja memakai database nyata `visit_flow_test`.
- **Peringatan deprecation Next.js 16.** `middleware.ts` masih dipakai dan Next.js menyarankan migrasi ke `proxy.ts`. Peringatan ini tidak menghentikan build.
- **Tema terang saja.** Antarmuka belum menyediakan mode gelap.

## 6. Transparansi Penggunaan AI

### 6.1 Estimasi kontribusi

Pengerjaan prototipe ini dibantu AI dengan proporsi sekitar **75% AI-assisted** dan **25% manual**. Angka ini adalah perkiraan berdasarkan volume pekerjaan, bukan log commit atau pengukuran formal.

| Pihak | Estimasi | Kontribusi |
| --- | --- | --- |
| AI | **±75%** | Menyusun implementasi backend, frontend, test, seed, dan draf dokumentasi; melakukan iterasi perbaikan berdasarkan arahan manusia. |
| Manusia | **±25%** | Menetapkan kebutuhan dan batasan, memilih arah desain dan alur data, menentukan skenario demo, memeriksa keamanan dan perilaku aplikasi, menguji di browser, serta memverifikasi hasil akhir. |

Pembagian ini tidak berarti AI bekerja tanpa pengawasan. Manusia tetap menjadi pengambil keputusan untuk cakupan, data demo, keamanan, dan penerimaan hasil.

### 6.2 File dan fungsi yang diperiksa manual

Tabel berikut mencatat bagian kode yang dibaca, diuji, atau diverifikasi manusia sebelum dianggap selesai. Nama fungsi ditulis sesuai kode.

| File | Fungsi atau bagian | Pemeriksaan manual |
| --- | --- | --- |
| `src/types/index.ts` | `Segment`, `VisitStatus`, `UserRole`, `User`, `Entity`, `Activity`, `ActivitySummary`, `EntityOption` | Memeriksa kesesuaian tipe dengan dokumen MongoDB dan bentuk respons API. |
| `src/lib/mongodb.ts` | `getDb()`, `ensureIndexes()`, `getMongoUri()` | Memastikan koneksi di-cache, nama database fallback benar, dan index unique serta compound sesuai kebutuhan query. |
| `src/lib/auth.ts` | `signToken()`, `verifyToken()`, `getSession()`, `toPublicUser()`, `COOKIE_OPTIONS` | Memeriksa algoritma HS256, masa berlaku 7 hari, validasi payload, role yang diizinkan, dan flag cookie. |
| `src/middleware.ts` | `middleware()`, `config.matcher` | Menguji redirect halaman tanpa token, `401` JSON untuk API, dan lolosnya sesi valid. |
| `src/app/api/activities/route.ts` | `GET`, `POST`, `escapeRegex()` | Memeriksa filter, `$match`, `$facet`, konsistensi `summary`, sorting, proyeksi `_id`, escape regex, validasi, dan resolusi entitas master atau riwayat. |
| `src/app/api/activities/[id]/route.ts` | `PATCH` | Memeriksa pola ID, enum status, `$set` hanya pada `status` dan `updatedAt`, respons `400` dan `404`. |
| `src/app/api/entities/route.ts` | `GET`, `escapeRegex()` | Memeriksa prioritas master, fallback riwayat hanya saat master kosong, deduplikasi `name + type + segment`, dan nilai `source`. |
| `src/lib/validators.ts` | `dateOnly`, `createActivitySchema`, `updateActivityStatusSchema`, `activityIdSchema`, `activityQuerySchema`, `entityQuerySchema` | Memeriksa validasi tanggal kalender, `from <= to`, batas pencarian 100 karakter, dan penolakan ID yang dimanipulasi. |
| `src/app/api/auth/login/route.ts` | `POST` | Memeriksa normalisasi email, `bcrypt.compare()`, pembentukan token, dan pemasangan cookie. |
| `src/app/api/auth/logout/route.ts` | `POST` | Memeriksa penghapusan cookie dengan `maxAge: 0`. |
| `src/app/api/auth/me/route.ts` | `GET` | Memeriksa verifikasi sesi dan pengambilan user aktif. |
| `src/app/page.tsx` | `Dashboard`, `Page`, `DashboardFallback` | Memeriksa verifikasi sesi di server, pengambilan user, redirect, dan Suspense fallback. |
| `src/app/layout.tsx`, `src/app/login/page.tsx`, `src/app/globals.css` | `RootLayout`, `LoginPage`, tema Tailwind | Memeriksa metadata, provider toast, font, halaman login, dan gaya responsif. |
| `src/lib/api.ts` | `apiFetch()`, `ApiError`, `isAbortError()` | Memeriksa header JSON, `cache: "no-store"`, pembacaan error, status `401`, dan abort request. |
| `src/components/visit-flow-app.tsx` | `VisitFlowApp`, `toggleStatus`, `updateFilters`, `resetFilters` | Memeriksa state filter, fetch, penanganan sesi `401`, refresh setelah mutasi, dan toast. |
| `src/components/create-activity-modal.tsx` | `CreateActivityModal`, `todayISO`, `validate` | Memeriksa pencarian entitas, debounce, validasi form, pemilihan entitas riwayat, dan toast sukses atau gagal. |
| `src/components/activity-table.tsx` | `ActivityTable`, `SegmentBadge`, `StatusBadge`, `ToggleButton`, `SkeletonRows` | Memeriksa tampilan desktop dan mobile, status, tombol aksi, serta state loading. |
| `src/components/filter-bar.tsx` | `FilterBar` | Memeriksa kombinasi filter, reset, dan batas tanggal awal dan akhir. |
| `src/components/summary-cards.tsx` | `SummaryCards` | Memeriksa tiga angka ringkasan dan state loading. |
| `src/components/header.tsx` | `Header`, `LogoutDialog` | Memeriksa tombol tambah, identitas user, konfirmasi logout, dan penanganan error. |
| `src/components/login-form.tsx` | `LoginForm`, `fillDemo` | Memeriksa pengisian akun demo, state loading, error, dan toast setelah login. |
| `src/components/toast.tsx` | `ToastProvider`, `useToast`, `flashToast`, `consumeFlash` | Memeriksa antrean toast, durasi, pesan sukses dan error, serta flash setelah redirect. |
| `src/components/ui.tsx` | `Brand`, `BrandMark`, `Spinner` | Memeriksa tampilan brand dan indikator loading. |
| `scripts/seed.ts` | `seed()` | Memeriksa jumlah akun, entitas, aktivitas, nama yang sama dengan tipe berbeda, dan entitas riwayat. |
| `__tests__/` | 4 suite, 36 test | Menjalankan seluruh test dan memastikan tidak ada regresi pada validasi, auth, API, dan aturan bisnis. |
| `README.md` | Seluruh dokumen | Mencocokkan klaim dengan kode, perintah, kredensial, nama endpoint, dan data seed. |

### 6.3 Verifikasi yang dilakukan

- `npm test`: 36 test lulus.
- `npm run lint`: tidak ada error.
- `npm run build`: build produksi berhasil.
- `npm run seed`: menghasilkan 2 user, 8 entity, dan 10 activity.
- Pengujian browser: login, filter, tambah rencana, ubah status, toast, logout, tampilan responsif, entitas dengan nama sama, dan fallback riwayat.
- Pengujian endpoint tanpa sesi: halaman diarahkan ke `/login`, endpoint data mengembalikan `401`.
- Pemeriksaan manual terhadap ID yang dimanipulasi, status tidak dikenal, tanggal mustahil, dan payload yang tidak lengkap.

### 6.4 Catatan penggunaan AI

- AI dipakai sebagai alat bantu implementasi dan dokumentasi, bukan sumber kebenaran.
- Kebutuhan aplikasi, segmentasi B2G dan B2B, aturan fallback entitas, skenario demo, dan keputusan akhir ditentukan manusia.
- Tidak ada data produksi atau kredensial nyata yang diberikan ke AI. Seluruh data adalah data demo.
- Hasil AI diverifikasi melalui test, lint, build, dan pengujian manual sebelum diserahkan.
- Estimasi 75/25 berlaku untuk pengerjaan prototipe ini dan tidak dimaksudkan sebagai klaim universal tentang penggunaan AI.

## Lampiran A. Referensi API

Respons error dari endpoint API di aplikasi ini memakai bentuk:

```json
{ "error": "Pesan kesalahan dalam bahasa Indonesia." }
```

### `POST /api/auth/login`

Request:

```json
{
  "email": "admin@visitflow.id",
  "password": "Admin123!"
}
```

Respons:

- `200`: `{ "user": { ... } }` dan cookie sesi.
- `400`: email atau password kosong.
- `401`: kredensial salah.

### `POST /api/auth/logout`

- `200`: `{ "success": true }`, cookie dihapus.

### `GET /api/auth/me`

- `200`: `{ "user": { ... } }`.
- `401`: sesi tidak valid atau user tidak ditemukan.

### `GET /api/activities`

Query parameter opsional dan dapat dikombinasikan:

| Parameter | Nilai | Keterangan |
| --- | --- | --- |
| `segment` | `B2G`, `B2B` | Filter segmen. |
| `status` | `VISITED`, `NOT_VISITED` | Filter status. |
| `from` | `YYYY-MM-DD` | Batas awal, inklusif. |
| `to` | `YYYY-MM-DD` | Batas akhir, inklusif. |
| `search` | teks, maksimal 100 karakter | Regex case-insensitive pada `entityName` atau `salesName`; karakter khusus di-escape. |

Respons:

```json
{
  "data": [
    {
      "id": "act-003",
      "entityId": "ent-001",
      "entityName": "Graha Medika",
      "entityType": "Instansi",
      "entityRegion": "Cimahi",
      "segment": "B2G",
      "visitDate": "2026-03-06",
      "status": "VISITED",
      "salesName": "Reza Mahendra",
      "createdAt": "2026-03-06T03:30:00.000Z",
      "updatedAt": "2026-03-06T03:30:00.000Z"
    }
  ],
  "summary": { "total": 1, "visited": 1, "notVisited": 0 }
}
```

- `data` diurutkan `visitDate` menurun, lalu `createdAt` menurun.
- `summary` dihitung dari data yang sudah difilter.
- `_id` MongoDB tidak dikirim.
- Query memakai `$match` dan `$facet`.
- Segmen atau status tidak dikenal, tanggal tidak valid, atau `from > to` menghasilkan `400`.

### `POST /api/activities`

Request:

```json
{
  "entityId": "ent-001",
  "segment": "B2G",
  "visitDate": "2026-04-01",
  "salesName": "Dimas Prakoso"
}
```

Alur resolusi entitas:

1. Cari `entityId` di koleksi `entities`.
2. Jika ditemukan, segmen payload harus sama dengan segmen entitas. Jika berbeda, hasilnya `400`.
3. Jika tidak ditemukan di master, cari aktivitas sebelumnya dengan `entityId` dan `segment` yang sama.
4. Jika master dan riwayat tidak menemukan entitas, hasilnya `404`.

Respons sukses `201`:

```json
{
  "data": {
    "id": "act-...",
    "entityId": "ent-001",
    "entityName": "Graha Medika",
    "entityType": "Instansi",
    "entityRegion": "Cimahi",
    "segment": "B2G",
    "visitDate": "2026-04-01",
    "status": "NOT_VISITED",
    "salesName": "Dimas Prakoso",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

Validasi: `entityId` wajib, `segment` harus `B2G` atau `B2B`, `visitDate` harus tanggal nyata berformat `YYYY-MM-DD`, dan `salesName` minimal 2 karakter setelah dipangkas.

### `PATCH /api/activities/:id`

Request:

```json
{ "status": "VISITED" }
```

Respons:

- `200`: `{ "data": <dokumen terbaru> }`; `status` dan `updatedAt` diperbarui.
- `400`: ID tidak valid, body tidak valid, atau status tidak dikenal.
- `404`: aktivitas tidak ditemukan.

Pola ID yang diterima: `^act-[A-Za-z0-9_-]{1,64}$`.

### `GET /api/entities`

| Parameter | Nilai | Keterangan |
| --- | --- | --- |
| `segment` | `B2G`, `B2B` | Filter segmen. |
| `search` | teks, maksimal 100 karakter | Pencarian nama entitas, case-insensitive. |

Respons:

```json
{
  "data": [
    {
      "id": "ent-001",
      "name": "Graha Medika",
      "type": "Instansi",
      "segment": "B2G",
      "region": "Cimahi",
      "source": "MASTER"
    }
  ]
}
```

Aturan:

- Master `entities` dicari terlebih dahulu.
- Riwayat `activities` hanya dipakai jika hasil master kosong.
- Hasil master dideduplikasi berdasarkan `name + type + segment`.
- Hasil riwayat dikelompokkan berdasarkan `entityName + entityType + segment`.
- `source` bernilai `MASTER` atau `HISTORY`.
- Segmen di luar `B2G`/`B2B` menghasilkan `400`.

## Lampiran B. Struktur Proyek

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
│   │   ├── toast.tsx
│   │   ├── ui.tsx
│   │   └── visit-flow-app.tsx
│   ├── lib/
│   │   ├── api.ts                  # fetch wrapper dan ApiError
│   │   ├── auth.ts                 # JWT, cookie, getSession
│   │   ├── mongodb.ts              # koneksi global dan ensureIndexes
│   │   └── validators.ts           # schema Zod
│   ├── types/index.ts
│   └── middleware.ts
├── .env.example                    # contoh konfigurasi
├── .env.local                      # konfigurasi lokal, tidak di-commit
├── next.config.ts
├── jest.config.ts
├── package.json
└── README.md
```

Index MongoDB dibuat otomatis oleh `ensureIndexes()` saat koneksi pertama:

- `users.email`: unique.
- `entities.id`: unique.
- `entities(segment, name)`.
- `activities.id`: unique.
- `activities(segment, status, visitDate)`.

## Lampiran C. Troubleshooting

| Gejala | Penyebab umum | Solusi |
| --- | --- | --- |
| `MONGODB_URI is not set` | `.env.local` belum dibuat atau variabel kosong | Salin `.env.example` menjadi `.env.local`, lalu isi `MONGODB_URI`. |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB belum berjalan | Jalankan MongoDB, lalu coba lagi. |
| `JWT_SECRET is not set` | Secret belum diisi | Tambahkan `JWT_SECRET` di `.env.local`. |
| Login selalu `401` | Seed belum dijalankan atau kredensial salah | Jalankan `npm run seed`, lalu gunakan akun demo. |
| Test integrasi gagal koneksi | MongoDB tidak aktif saat `npm test` | Jalankan MongoDB terlebih dahulu. |
| Data lama masih muncul setelah seed | Aplikasi menunjuk database lain | Periksa `MONGODB_DB` di `.env.local` dan pastikan sama dengan database yang di-seed. |
| Peringatan `middleware` deprecated | Next.js 16 menyarankan `proxy.ts` | Dipertahankan untuk prototipe ini; migrasikan saat siap. |

---

Visit Flow dibuat untuk keperluan prototipe dan demonstrasi internal. Sebelum dipakai di lingkungan produksi, lakukan hardening keamanan, audit akses, pengujian beban, dan penyiapan backup database.
