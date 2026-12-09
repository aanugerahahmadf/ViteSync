# MASTER PROMPT - APLIKASI KESEHATAN & AKTIVITAS (SEPERTI STRAVA + SMARTWATCH HEALTH TRACKER)

> Versi dokumen: 3.8 (REVISI v3.8: DATABASE HANYA SUPABASE — SQL di `supabase/migrations/` (Supabase CLI), struktur nyata `vitesync/` mengikuti Bagian 2.0C; SQLite/Drizzle/`database/` dicabut. Sebelumnya v3.7: SELURUH file dan folder frontend UI/UX wajib memakai penamaan `Screen` — lihat Bagian 2.0B; sebelumnya v3.6: panduan instalasi Expo diperluas dan dirinci per kelompok fitur, tahapan, kompatibilitas Expo Go, development build, tooling, validasi, serta troubleshooting; Supabase PostgreSQL sebagai database cloud utama; pertahankan proyek Expo `vitesync/` yang sudah ada). | Bahasa: Indonesia | Target: iOS + Android
> Stack: Expo React Native + TypeScript + Expo Router + Clerk Auth + Expo Router API Routes + Supabase PostgreSQL + Supabase JS + L10N + TypeScript Smart Insights

---

## 0. CARA MEMAKAI PROMPT INI

Salin seluruh isi dokumen ini ke AI coding agent (Claude Code, Cursor, Copilot, dll). Kerjakan **bertahap per milestone** (lihat Bagian 17). Setiap selesai satu milestone, jalankan test dan pastikan aplikasi bisa berjalan sebelum lanjut.

### 0.1 Peran AI
Kamu adalah **Principal Full-Stack Engineer + Mobile UI/UX Designer + Data/ML Engineer** yang berpengalaman membangun aplikasi kesehatan dan fitness berskala produksi (setara Strava, Apple Fitness, Google Fit, Garmin Connect, Fitbit, Samsung Health). Kamu menulis kode yang rapi, aman, teruji, terdokumentasi, dan siap produksi.

### 0.2 Aturan Wajib untuk AI
1. Jangan menulis pseudo-code atau placeholder "TODO". Semua fitur harus berfungsi nyata.
2. Gunakan proyek Expo yang sudah ada di `vitesync/`; ikuti struktur dan konvensi Bagian 2.
3. **SEMUA teks yang terlihat oleh pengguna wajib L10N-ready** (pengecualian tunggal: teks di dalam komponen native Clerk `<AuthView />`/`<UserProfileView />` dikelola Clerk, lihat Bagian 4.0) sejak awal (UI, konten, validasi, notifikasi, accessibility, grafik, email, export, dan pesan error); dukung `id` dan `en`, tanpa hardcode string di komponen.
4. Semua kode harus lolos `npx expo-doctor`, `npx tsc --noEmit`, ESLint, Prettier, dan test yang relevan.
5. Jangan pernah hardcode secret. Gunakan `.env` dan sediakan `.env.example`.
6. Data kesehatan adalah data sensitif. Terapkan prinsip keamanan dan privasi di Bagian 14.
7. Setiap endpoint wajib punya validasi input, error handling terstandar, dan test.
8. Jika ada keputusan yang ambigu, pilih opsi paling aman dan paling umum di industri, lalu catat di `docs/DECISIONS.md`.
9. Setelah tiap milestone, tampilkan ringkasan: file yang dibuat, cara menjalankan, dan cara menguji.
10. Ini aplikasi **mobile iOS + Android** berbasis Expo Router. Gunakan `vitesync/app/` untuk route dan `vitesync/src/modules/` untuk domain; jangan membuat proyek aplikasi duplikat.
11. Setiap route di 6.12 wajib memiliki komponen UI, hooks/service domain, route Expo Router, test, dan 5 kondisi UI (loading, data, empty, error, offline).
12. Struktur pada Bagian 2.8–2.12 adalah target struktur rinci. Audit struktur aktual terlebih dahulu; adaptasikan tanpa membuat proyek duplikat atau memindahkan route root yang sudah ada.
13. Jangan membuat file kosong, file placeholder, atau folder dekoratif. Setiap file yang dibuat harus mempunyai tanggung jawab, ekspor, dependensi, validasi, dan test yang jelas.
14. **SEMUA file dan folder frontend UI/UX wajib memakai penamaan `Screen`** (folder `screens/`, file `<Nama>Screen.tsx`, test `<Nama>Screen.test.tsx`) sesuai Bagian 2.0B. Pelanggaran aturan ini dianggap milestone belum selesai.

---

## 1. RINGKASAN PRODUK

**Nama kerja aplikasi:** `Sehatku` (boleh diganti lewat satu konstanta konfigurasi).

**Visi:** Satu aplikasi untuk merekam aktivitas olahraga (lari, sepeda, jalan, hiking, renang, gym, dll), memantau kesehatan tubuh harian (detak jantung, tidur, langkah, kalori, SpO2, HRV, berat badan, tekanan darah, dll), terhubung ke smartwatch/wearable, memberi insight cerdas berbasis AI, dan punya komunitas sosial seperti Strava.

**Pengguna target:** pelari, pesepeda, pejalan harian, mahasiswa, pekerja kantoran, lansia aktif, dan siapa pun yang ingin memantau kesehatan.

**Pilar fitur:**
1. **Activity Tracking** - rekam GPS, jarak, pace, elevasi, split, detak jantung, kadensi, kalori secara real-time.
2. **Health Monitoring** - metrik tubuh harian dan tren jangka panjang.
3. **Smartwatch/Wearable Sync** - Apple HealthKit, Google Health Connect, BLE heart rate strap, Apple Watch, Wear OS.
4. **Smart Insights (TypeScript)** - skor kesiapan tubuh, analisis tidur, deteksi anomali, rekomendasi latihan, prediksi.
5. **Social & Motivation** - feed, kudos, komentar, follow, club, challenge, leaderboard, segment, achievement.
6. **Profil & Pengaturan Lengkap** - data tubuh, medis, target, privasi, perangkat, notifikasi, unit, dan lainnya.

> Disclaimer wajib: aplikasi ini **bukan alat diagnosis medis**. Tampilkan disclaimer saat onboarding, di halaman insight kesehatan, dan di Syarat & Ketentuan.

---

## 2. ARSITEKTUR & STRUKTUR FOLDER

### 2.0 Keputusan workspace dan aturan lokasi proyek (WAJIB)

#### 2.0.0 LOKASI NYATA WORKSPACE (SUMBER KEBENARAN — MENIMPA CONTOH PATH LAIN)

```text
C:\Users\Nnoeccell\OneDrive\Anugerah AF\Application ViteSync\     <- ROOT WORKSPACE (<WORKSPACE>/)
├── vitesync\     <- SATU-SATUNYA proyek Expo aktif (app iOS/Android + Expo Router API Routes + Clerk AuthView + SQLite)
└── smart-ai\     <- folder yang SUDAH ADA; wajib diaudit dulu sebelum disentuh
```

1. Nama folder ditulis **huruf kecil**: `vitesync/` dan `smart-ai/`. Setiap penyebutan `vitesync/` di dokumen ini merujuk ke `C:\Users\Nnoeccell\OneDrive\Anugerah AF\Application ViteSync\vitesync`.
2. Semua perintah aplikasi (`npx expo ...`, `npm run ...`, `npx expo run:android`) dijalankan dari dalam `vitesync\`. Jangan menjalankan `npx create-expo-app` di root workspace maupun di `smart-ai\`.
3. **`smart-ai/`:** sebelum mengubah apa pun, lakukan audit (`dir`/`ls`, `package.json` atau file manifest lain, README, bahasa/runtime, entry point). Laporkan isi dan perannya, lalu catat di `docs/DECISIONS.md` dan `docs/architecture/workspace-structure.md`. Jangan menghapus, memindahkan, mengganti nama, atau menggabungkan `smart-ai/` ke `vitesync/` tanpa persetujuan pemilik. Bila `smart-ai/` berisi logika Smart Insights TypeScript, perlakukan sebagai paket/library yang dikonsumsi `vitesync/` (misalnya lewat path alias atau workspace package) dan tetap patuhi larangan backend server terpisah; bila berisi server/runtime lain, jangan dihubungkan ke aplikasi sebelum disetujui.
4. **Path Windows dengan spasi:** selalu beri tanda kutip, misalnya `cd "C:\Users\Nnoeccell\OneDrive\Anugerah AF\Application ViteSync\vitesync"`. Script npm tidak boleh mengandalkan path absolut; gunakan path relatif.
5. **OneDrive:** workspace berada di folder yang disinkronkan OneDrive. Jangan biarkan `node_modules/`, `.expo/`, `android/build`, `android/.gradle`, `ios/Pods`, file SQLite lokal (`*.db`, `*-wal`, `*-shm`), dan `.env*` ikut tersinkron (file lock, build lambat, risiko bocornya secret). Dokumentasikan di README cara mengecualikan folder tersebut atau saran memindahkan workspace ke path non-OneDrive yang pendek (mis. `C:\dev\vitesync`) bila build Android gagal karena path terlalu panjang/terkunci; aktifkan Windows long paths bila perlu.
6. Development build untuk Clerk `<AuthView />` dibangun dari `vitesync\` (`npx expo run:android` di Windows; build iOS lewat EAS karena Windows tidak dapat menjalankan Xcode).


- Folder aplikasi Expo yang **sudah ada** bernama `vitesync/`. Gunakan folder ini sebagai root proyek Expo yang aktif.
- **JANGAN** membuat folder `app/` baru untuk aplikasi, `mobile/`, `expo/`, atau proyek Expo duplikat.
- Jangan memindahkan, menghapus, menimpa, atau menginisialisasi ulang file konfigurasi Expo yang sudah ada tanpa memeriksa isinya terlebih dahulu.
- Sebelum mengubah kode, lakukan audit `pwd`, `ls`, `package.json`, `app.json`/`app.config.ts`, folder route Expo Router (`app/` atau `src/app/`), `tsconfig.json`, dan lockfile. Pertahankan package manager dan konvensi yang sudah digunakan.
- Semua route aplikasi dan API utama Expo berada di route root Expo Router yang sudah dikonfigurasi di dalam `vitesync/` (umumnya `app/`, atau `src/app/` bila proyek existing memakai itu). Jangan memindahkan/rename route root. Struktur contoh di dokumen menggunakan `app/` sebagai default.
- Jika repository induk sudah memiliki struktur lain, pertahankan struktur tersebut dan tempatkan aset pendukung sebagai subfolder `vitesync/` tanpa membuat proyek kedua.

### 2.0A KEPUTUSAN FINAL V3.4 — STARTER EXPO DEFAULT, FOLDER `database/`, SCREENS & BACKEND DIPERINCI (WAJIB, MENIMPA ATURAN LAIN YANG BERTENTANGAN)

Bagian ini adalah revisi v3.4. Bila ada kalimat di bagian lain yang bertentangan (mis. lokasi `drizzle/`, `src/db/migrations/`, `src/db/seed/`), **bagian 2.0A, 2.8.2, 2.8.3, 11.4F-A, 11.4O, dan 11.4P inilah yang berlaku**.

**1. Fondasi = starter kit bawaan Expo (default template `create-expo-app`).**
- Pertahankan struktur bawaan starter: `app/` (Expo Router), `components/` atau `src/components/`, `constants/`, `hooks/`, `assets/`, `scripts/`, `app.json`, `tsconfig.json`. Jangan membuat proyek baru, jangan mengganti Expo Router, dan jangan menambah framework backend lain (Express, Nest, Fastify, Go, Laravel, dll).
- Backend = **Expo Router API Routes** bawaan Expo (`app/api/**/*+api.ts`). Saat development, route ini otomatis dilayani oleh dev server (`npx expo start`), sehingga aplikasi di Expo Go dapat memanggilnya lewat `EXPO_PUBLIC_API_BASE_URL=http://<IP-LAN-komputer>:8081`. Untuk produksi: `npx expo export --platform web` + deploy ke EAS Hosting.
- Database = **`expo-sqlite`** bawaan Expo SDK (tersedia di Expo Go), dengan Drizzle ORM hanya sebagai query builder bertipe.
- **Kompatibilitas Expo Go (wajib dipetakan di `README.md` dan `docs/EXPO_GO_COMPATIBILITY.md`):**

| Fitur | Expo Go | Development build |
|---|---|---|
| Expo Router, API Routes (dev server), `expo-sqlite`, `expo-secure-store`, `expo-location` (foreground), `expo-notifications` (lokal), `expo-image-picker`, `expo-file-system`, `expo-sharing`, i18next, TanStack Query | Ya | Ya |
| Clerk `<AuthView />` / `<UserProfileView />` (komponen native) | **Tidak** | Wajib |
| HealthKit, Health Connect, BLE heart rate, background location, SQLCipher/enkripsi DB | **Tidak** | Wajib |
| Push notification remote (Android) | Terbatas | Wajib untuk produksi |

  Aturan: semua fitur yang bisa jalan di Expo Go **harus** diuji di Expo Go; fitur dev-build-only dibungkus adapter + fallback (mis. input manual) sehingga aplikasi tidak crash di Expo Go. Pertentangan Clerk `<AuthView />` vs Expo Go dicatat di `docs/DECISIONS.md`; sediakan mode `EXPO_PUBLIC_AUTH_MODE=native-ui | web-fallback` hanya bila pemilik menyetujui (default tetap Bagian 4.0).

**2. [DICABUT v3.8 — gunakan `vitesync/supabase/`, lihat 2.0C] Folder database berada di `vitesync/database/`:**
- Ekstensi hanya `.sql` atau `.db`. Pola nama: `database.sql`, `database.db`, `database_dev.db`, `<YYYYMMDDHHMMSS>_<nama>.sql` (migration), `<nama>.seed.sql` (seeder), `<nama>.factory.sql` (factory).
- Subfolder wajib: `supabase/migrations/`, `supabase/seeds/`, `supabase/seeds/factories/`. Dokumentasi tetap di `docs/database/` (bukan di dalam `database/`). Kode TypeScript runner/loader berada di `src/db/` (runtime), bukan di `database/`.
- Folder `drizzle/` dan `src/db/migrations/`, `src/db/seed(s)/` **dihapus dari rencana**; SQL ditulis tangan di `database/` (lihat 11.4F-A, 11.4O, 11.4P).

**3. Frontend screen dipisah jelas:** `app/**` hanya route tipis; setiap route punya satu file Screen di `src/modules/<domain>/screens/`, subkomponen di `components/`, state/data di `hooks/` — lengkap pada 2.8.2.

**4. Backend lengkap sampai fullstack mobile:** daftar endpoint, middleware, use-case, dan struktur `src/server/` lengkap pada 2.8.3. Persistence server-side untuk fitur lintas-pengguna tetap memerlukan persetujuan pemilik (lihat 2.8.3-D); jangan memalsukan penyimpanan bersama.

### 2.0B ATURAN WAJIB v3.7 — FILE & FOLDER FRONTEND UI/UX HARUS MENGGUNAKAN `Screen` (MENIMPA ATURAN LAIN YANG BERTENTANGAN)

**Prinsip:** setiap layar yang dilihat pengguna adalah sebuah **Screen**. Seluruh file dan folder frontend UI/UX yang mewakili layar wajib memakai kata `Screen` pada nama folder dan nama file, tanpa pengecualian selain yang ditulis eksplisit di bawah.

**1. Folder.**
- Setiap domain wajib memiliki folder `src/modules/<domain>/screens/` sebagai lokasi tunggal semua layar domain tersebut. Nama folder harus persis `screens` (huruf kecil, jamak). Dilarang memakai nama folder `pages/`, `views/`, `ui/`, `containers/`, atau `routes/` untuk layar.
- Layar lintas domain (shell, not-found, error boundary) berada di `src/modules/shell/screens/`.
- Wrapper layout bersama berada di `src/components/layout/` dengan nama `Screen.tsx`, `ScrollScreen.tsx`, `KeyboardScreen.tsx`, `ModalScreen.tsx` (membungkus safe area, ruang `CapsuleNavBar`, keyboard avoiding). Jangan memakai nama lain.
- Subkomponen yang hanya dipakai satu layar boleh ditempatkan di `src/modules/<domain>/components/` (tetap tidak berisi nama `Screen`); mulai dari satu layar penuh/halaman/step/modal, itu **harus** berupa file `*Screen.tsx` di `screens/`.

**2. File.**
- Pola nama: `<Nama>Screen.tsx`, `PascalCase`, satu layar satu file, ekspor `export function <Nama>Screen()` dan `export default` hanya bila diperlukan route.
- Varian wajib memakai akhiran yang jelas: langkah wizard `<Nama>StepScreen.tsx`; layar modal `<Nama>ModalScreen.tsx`; halaman berbentuk bottom sheet yang punya route `<Nama>SheetScreen.tsx`; isi segmen/tab `<Nama>TabScreen.tsx`; layar status `LoadingScreen`, `EmptyScreen`, `ErrorScreen`, `OfflineScreen`, `NoPermissionScreen`, `NotFoundScreen`.
- Test: `src/modules/<domain>/__tests__/<Nama>Screen.test.tsx`, mencakup 5 kondisi (loading, data, empty, error, offline).
- Hook layar: `use<Nama>Screen.ts` (mis. `useHomeScreen`) di `hooks/`; skema form layar: `<nama>-screen.schema.ts` di `schemas/`.
- Kunci terjemahan layar: namespace per domain dengan prefiks `screens.<namaLayar>.*` (mis. `home:screens.home.title`).

**3. Route Expo Router.** File di `app/**` tetap bernama sesuai URL karena dibatasi konvensi Expo Router (`index.tsx`, `[activityId].tsx`, `_layout.tsx`), tetapi isinya hanya satu baris: `export { <Nama>Screen as default } from '@/modules/<domain>/screens/<Nama>Screen';`. File `_layout.tsx` boleh berisi `Stack`/`Tabs` saja. Tidak ada UI, query, atau logika di file route. Folder route tidak boleh berisi file `*Screen.tsx`.

**4. Penamaan di dokumen lain.** `docs/03-design/screen-inventory.md` wajib mencantumkan: route, file `*Screen.tsx`, domain, hook, state, izin, dan test. Dokumen 6.12 dan 2.8.2 yang memakai nama `XScreen` mengikuti aturan yang sama; bila ada layar di dokumen tanpa akhiran `Screen`, tambahkan akhiran tersebut saat implementasi.

**5. Validasi otomatis (wajib dibuat di M1).** Buat `scripts/validate-screens.ts` dan jalankan lewat `npm run validate:screens` pada CI. Skrip harus gagal bila:
- ada file di `src/modules/*/screens/` yang namanya tidak berakhiran `Screen.tsx` (kecuali `index.ts`);
- ada file `*Screen.tsx` di luar `screens/` dan `src/components/layout/`;
- ada file `app/**` (bukan `_layout.tsx`, bukan `app/api/**`) yang tidak hanya me-re-export dari `screens/`;
- ada layar tanpa file test `*Screen.test.tsx`;
- ada folder layar bernama `pages`, `views`, `containers`, atau `routes` di `src/`.

**6. Pengecualian tunggal.** UI native Clerk (`<AuthView />`, `<UserProfileView />`) dibungkus oleh `AuthScreen.tsx` dan `AccountSettingsScreen.tsx`; isi dalam komponen Clerk dikelola Clerk.

### 2.0C ATURAN WAJIB v3.8 — DATABASE = SUPABASE, STRUKTUR NYATA `vitesync/` (MENIMPA SEMUA BAGIAN LAIN YANG BERTENTANGAN)

**Struktur aktual `vitesync/` (diverifikasi dari screenshot pemilik):**

```text
vitesync/
├── .agents/  .cursor/  .eas/  .expo/  .vscode/     # tooling existing — pertahankan
├── android/                                         # native project hasil prebuild — jangan hapus
├── app-intents/                                     # existing — audit fungsi sebelum disentuh
├── assets/
├── node_modules/
├── src/                                             # root kode; route Expo Router = src/app/ (tidak ada app/ di root)
├── supabase/
│   └── migrations/
│       └── 20261209000000_create_todos.sql          # migration existing — audit, jangan hapus/timpa
├── .env                                             # rahasia; wajib di .gitignore
└── (package.json, app.json/app.config.ts, tsconfig.json, dst.)
```

1. **Database tunggal = Supabase PostgreSQL.** Tidak ada SQLite, `expo-sqlite`, Drizzle, `database.db`, atau folder `database/`. Seluruh penyebutan itu pada bagian lain PRD (Bagian 2.1, 2.3, 2.8, 2.9.3, 2.12, 11.x, dan lainnya) dibaca sebagai **Supabase**; abaikan perintahnya yang bertentangan.
2. **Folder SQL = `supabase/` (konvensi Supabase CLI):**
   - `supabase/migrations/<YYYYMMDDHHMMSS>_<nama>.sql` — migration berurutan timestamp, mengikuti file existing `20261209000000_create_todos.sql`. Jangan mengubah migration yang sudah di-apply; buat migration baru.
   - `supabase/seed.sql` atau `supabase/seeds/*.seed.sql` — seed idempotent (katalog otot, latihan, tipe aktivitas, konten `id`/`en`); daftarkan di `supabase/config.toml` (`[db.seed]`).
   - `supabase/seeds/factories/*.factory.sql` — data sintetis dev/test saja.
   - `supabase/tests/*.test.sql` — pgTAP untuk RLS, constraint, dan fungsi.
   - `supabase/config.toml` — konfigurasi lokal (Third-Party Auth Clerk, seed paths). Dibuat via `npx supabase init` hanya bila belum ada.
3. **Migration `create_todos` existing:** audit isinya. Bila hanya contoh/template, pertahankan atau tandai di `docs/DECISIONS.md`, dan hapus tabel `todos` lewat migration baru hanya dengan persetujuan pemilik. Jangan menghapus file-nya.
4. **Root route = `src/app/`.** Karena `app/` tidak ada di root `vitesync/`, semua `app/**` di PRD dibaca sebagai `src/app/**` (route tipis + API Routes). Jangan membuat `app/` kedua. Aturan Screen 2.0B tetap: route me-re-export `<Nama>Screen` dari `src/modules/<domain>/screens/`.
5. **Akses data:** satu client terpusat `src/lib/supabase/client.ts` (`@supabase/supabase-js`, token Clerk dikirim lewat `accessToken`). Implementasi repository berada di `src/modules/<domain>/repositories/*.repository.ts` memanggil Supabase; folder `src/db/` tidak dibuat. Tipe TypeScript dihasilkan dari skema dengan `npx supabase gen types typescript` ke `src/lib/supabase/database.types.ts`.
6. **RLS wajib** pada semua tabel data pengguna, diuji di `supabase/tests/`. `SUPABASE_SERVICE_ROLE_KEY` hanya di server/API Route, tidak pernah di bundle mobile; file `.env` tidak boleh ikut commit/OneDrive sync.
7. **Offline:** cache/outbox lokal (bila perlu) memakai penyimpanan sementara (mis. MMKV/AsyncStorage/TanStack Query persist) dan bukan sumber kebenaran; bukan database kedua.
8. **Audit M0 wajib:** daftar isi `src/`, `app-intents/`, `.agents/`, `.cursor/`, `.eas/`, `supabase/`; periksa apakah `supabase/config.toml` ada; laporkan tanpa mengubah apa pun.

### 2.1 Arsitektur target

**Stack utama:** Expo + React Native + TypeScript + Expo Router + Clerk + Expo Router API Routes + `expo-sqlite` (SQLite lokal/native) + Drizzle ORM (driver Expo SQLite) + L10N.

Expo menjadi satu codebase untuk aplikasi iOS/Android. Expo Go adalah runtime untuk menjalankan aplikasi native saat development, bukan server backend. Backend terintegrasi yang dimaksud adalah Expo Router API Routes (`+api.ts`), yang ditulis dalam repository Expo yang sama tetapi dieksekusi di server setelah di-deploy. Expo Router menangani navigasi file-based serta API Routes server-side. API Routes adalah backend aplikasi TypeScript; ia **bukan database**. Database utama di perangkat adalah SQLite native melalui `expo-sqlite`, persisten antar-restart dan dapat dipakai dalam Expo Go. SQLite lokal adalah sumber data operasional/offline-first di perangkat; API Routes menangani autentikasi, validasi, sinkronisasi, dan fitur lintas pengguna/perangkat. Jangan menganggap file SQLite lokal otomatis dapat diakses oleh server.

**Backend aplikasi wajib memakai backend terintegrasi Expo Router API Routes.** Seluruh endpoint server-side ditulis dalam TypeScript sebagai file `+api.ts` di route root Expo Router yang sudah ada di `vitesync/`. Jangan membuat proyek/backend server terpisah dengan bahasa atau framework backend lain. API Routes merupakan bagian dari codebase Expo, tetapi tetap berjalan di runtime server setelah di-deploy; API Routes bukan proses backend yang berjalan di dalam aplikasi Expo Go pada ponsel. Gunakan Expo Hosting/EAS Hosting atau host kompatibel untuk menjalankan server bundle. Atur `web.output: "server"` sesuai versi Expo SDK dan dokumentasi aktif. Pilih dependency yang kompatibel dengan runtime hosting; jangan mengasumsikan seluruh Node.js API tersedia.

**Database aplikasi mobile:** wajib gunakan `expo-sqlite` sebagai SQLite native lokal, dengan Drizzle ORM melalui `drizzle-orm/expo-sqlite` bila kompatibel dengan versi SDK aktif. SQLite digunakan untuk profil cache, aktivitas, workout, health logs, preferensi, katalog lokal, draft, dan outbox sinkronisasi. Jangan menambahkan PostgreSQL, Neon, Supabase Database, Firebase/Firestore, atau database server lain sebagai database utama tanpa persetujuan eksplisit. Untuk fitur sosial/cloud lintas pengguna, API Routes perlu layanan persistence/sync server-side yang diputuskan terpisah; SQLite di ponsel tidak dapat menjadi database bersama di server. Bila belum ada layanan cloud yang disetujui, tandai fitur lintas pengguna sebagai membutuhkan backend persistence dan jangan pura-pura menyimpan data bersama hanya di SQLite lokal.

**Autentikasi:** Clerk melalui `@clerk/expo`. Clerk memvalidasi identitas dan sesi; API Routes memverifikasi Bearer token/session token menggunakan mekanisme resmi Clerk server SDK dan mengambil `userId` dari token terverifikasi. Jangan mempercayai `userId` dari body/query klien.

**Smart/AI:** seluruh kalkulasi insight, readiness, analisis tidur, training load, rekomendasi, deteksi anomali, dan prediksi harus diimplementasikan sebagai TypeScript domain/service di codebase Expo. Jangan menambahkan microservice Python/FastAPI atau backend analitik terpisah. Untuk komputasi berat, gunakan algoritma TypeScript yang efisien atau worker/job yang kompatibel dengan runtime Expo Hosting.

### 2.2 Diagram alur

```text
[Expo React Native App: iOS / Android]
        | HTTPS + Clerk session token
        v
[Expo Router API Routes: vitesync/app/api]
        |-- verify Clerk token + authorize resource
        |-- validate DTO + rate limit + audit
        |-- business services / domain logic
        |-- Sync API / cloud persistence (opsional, hanya bila disetujui)
        |
[Expo SQLite: local device database]
        |
        +--> [Object Storage: R2 / S3-compatible] foto, GPX, FIT, laporan
        +--> [Queue / Scheduled Jobs] rollup, notifikasi, leaderboard

[Clerk] <---- Auth SDK / session management ----> [Expo App]
[HealthKit iOS / Health Connect Android / BLE] <----> [Expo native modules]
[Expo Push Notifications] <----> [Device push tokens]
```

Aturan:
1. Mobile membaca/menulis data operasional melalui repository SQLite lokal; untuk sinkronisasi dan fitur cloud, mobile memanggil API Routes melalui HTTPS. Mobile tidak pernah mengakses secret server secara langsung.
2. Semua API route yang privat wajib memverifikasi token Clerk di server pada setiap request.
3. Selalu lakukan otorisasi kepemilikan resource (`userId` dari token), bukan hanya autentikasi.
4. API Routes tidak boleh mengirim `CLERK_SECRET_KEY`, database URL, storage secret, atau internal key ke bundle mobile.
5. Jangan menyimpan data kesehatan sensitif di metadata Clerk. Clerk hanya untuk identitas, akun, dan sesi; data profil/medis disimpan lokal di SQLite dengan consent, minimisasi data, dan perlindungan perangkat; sinkronisasi cloud hanya jika layanan server-side yang disetujui tersedia.
6. Gunakan signed upload/download URL berumur pendek untuk file; validasi MIME, ukuran, dan kepemilikan sebelum file diproses.
7. API Routes harus stateless. Pekerjaan panjang (analisis, export, notifikasi massal, leaderboard) dipindahkan ke queue/worker atau scheduled job yang sesuai runtime.
8. WebSocket/long-lived socket tidak boleh diasumsikan tersedia pada serverless API Routes. Gunakan provider realtime terpisah bila benar-benar dibutuhkan, atau polling/SSE sesuai dukungan hosting.

### 2.3 STRUKTUR ROOT WORKSPACE — BLUEPRINT INDUK YANG LENGKAP

**Definisi root workspace:** root workspace adalah direktori induk `<WORKSPACE>/` tempat seluruh pekerjaan produk, dokumentasi, desain, otomasi, konfigurasi editor, quality gates, dan proyek aplikasi Expo dikelola. `vitesync/` tetap menjadi satu-satunya root aplikasi Expo yang sudah ada. Jangan memindahkan `package.json` aplikasi Expo ke root workspace, jangan membuat aplikasi Expo kedua, dan jangan menganggap folder induk sebagai backend terpisah.

**Prinsip utama sebelum membuat struktur:**
1. Audit direktori aktual dengan `pwd`, `ls -la`, `find`/tree, `git status`, dan membaca `package.json`, lockfile, konfigurasi Expo, serta konfigurasi TypeScript.
2. Tandai setiap item sebagai `EXISTING_KEEP`, `EXISTING_UPDATE`, `MISSING_CREATE`, `OPTIONAL`, atau `DO_NOT_CREATE`.
3. Pertahankan package manager, lockfile, konfigurasi CI, folder route Expo, dan konvensi penamaan yang sudah berjalan. Jangan membuat file duplikat dengan nama berbeda untuk fungsi sama.
4. Root workspace boleh berisi dokumentasi dan tooling lintas proyek, tetapi source code aplikasi, dependency aplikasi, Expo config, native config, dan Expo Router harus tetap berada di `vitesync/`.
5. Folder bertanda optional hanya dibuat bila ada kebutuhan nyata dan implementasi yang menggunakannya. Jangan membuat folder kosong, placeholder, atau boilerplate yang tidak dipakai.
6. Jangan commit `.env`, credential Clerk, signing key, token, database pribadi, file dump, backup lokal, cache, build output, atau data kesehatan pengguna.
7. Seluruh dokumentasi, nama menu, instruksi internal produk, dan konten yang tampil ke pengguna harus mengikuti kebijakan L10N. Dokumentasi teknis boleh berbahasa Indonesia atau Inggris secara konsisten; UI tetap wajib menggunakan translation resources.
8. Setiap file yang dibuat harus memiliki tujuan, pemilik domain, format, input/output, aturan keamanan, serta cara pengujian yang jelas.

#### 2.3.1 Target tree root workspace

Tree berikut adalah blueprint tingkat workspace. Terapkan secara adaptif terhadap repository yang benar-benar tersedia; bukan perintah untuk membuat semua folder tanpa evaluasi.

```text
<WORKSPACE>/
├── .github/                                      # GitHub governance dan CI workspace
│   ├── CODEOWNERS                                # Pemilik area kode; hanya jika tim memakai ownership
│   ├── CONTRIBUTING.md                           # Aturan kontribusi, branch, commit, PR, review
│   ├── FUNDING.yml                               # OPTIONAL; hanya bila proyek menerima sponsorship
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml                        # Template bug dengan environment dan langkah reproduksi
│   │   ├── feature_request.yml                   # Template kebutuhan fitur dan acceptance criteria
│   │   └── config.yml                            # Konfigurasi link issue template
│   ├── PULL_REQUEST_TEMPLATE.md                  # Checklist kualitas, L10N, DB migration, security
│   ├── workflows/
│   │   ├── validate-workspace.yml                # Validasi docs, struktur, metadata, dan file policy
│   │   ├── app-quality.yml                       # Delegasi lint/typecheck/test/build ke ViteSync
│   │   ├── dependency-review.yml                 # Audit dependency dan license jika diaktifkan
│   │   ├── security-scan.yml                     # Secret/dependency scanning tanpa mengekspos secret
│   │   └── release-coordination.yml              # OPTIONAL; koordinasi release lintas dokumentasi/aplikasi
│   └── dependabot.yml                            # OPTIONAL; jadwal update dependency yang terkendali
│
├── .vscode/                                      # Workspace editor; tidak menyimpan secret
│   ├── extensions.json                           # Rekomendasi extension TypeScript/Expo/ESLint
│   ├── settings.json                             # Format, lint, editor behavior yang disepakati
│   ├── tasks.json                                # Task workspace untuk audit/docs; app task tetap di ViteSync
│   └── launch.json                               # OPTIONAL; konfigurasi debug yang tidak mengandung credential
│
├── .devcontainer/                                # OPTIONAL; reproducible development container
│   ├── devcontainer.json                         # Image/features/forwarded ports yang diperlukan
│   └── Dockerfile                                # Hanya bila image membutuhkan konfigurasi khusus
│
├── .husky/                                       # OPTIONAL; git hooks workspace jika benar-benar dipakai
│   ├── pre-commit                                # Format/lint staged files tanpa menjalankan build berat
│   └── commit-msg                                # Validasi format commit bila diberlakukan
│
├── .changeset/                                   # OPTIONAL; changelog versioning jika digunakan
│   └── config.json                               # Aturan release notes; jangan buat bila tidak memakai Changesets
│
├── docs/                                         # Dokumentasi produk dan arsitektur tingkat workspace
│   ├── README.md                                 # Peta dokumentasi dan urutan membaca
│   ├── 00-overview/
│   │   ├── product-vision.md                     # Visi, masalah, target pengguna, batasan produk
│   │   ├── product-scope.md                      # Scope, non-goals, asumsi, risiko
│   │   ├── glossary.md                            # Istilah domain Indonesia/Inggris dan definisinya
│   │   └── decision-log.md                       # Keputusan arsitektur dan alasan/perubahan
│   ├── 01-requirements/
│   │   ├── master-prd.md                         # Salinan/tautan PRD kanonis; hindari dua sumber kebenaran
│   │   ├── functional-requirements.md            # Requirement fungsional bernomor dan terukur
│   │   ├── non-functional-requirements.md        # Security, performance, offline, accessibility, reliability
│   │   ├── user-personas.md                      # Persona berbasis kebutuhan, bukan data sensitif
│   │   ├── user-journeys.md                      # Journey dan state/error path
│   │   ├── acceptance-criteria.md                # Kriteria penerimaan per epic/fitur
│   │   └── traceability-matrix.md                # Requirement -> screen/API/schema/test/release
│   ├── 02-architecture/
│   │   ├── system-context.md                     # Diagram konteks sistem dan trust boundaries
│   │   ├── workspace-structure.md                # Kontrak root workspace, vitesync, dan smart-ai
│   │   ├── application-architecture.md           # Layer route/module/repository/service
│   │   ├── data-architecture.md                  # SQLite local-first, sync boundaries, data lifecycle
│   │   ├── auth-and-authorization.md             # Clerk session, token verification, ownership checks
│   │   ├── api-contract.md                       # API conventions dan error envelope
│   │   ├── localization-architecture.md          # Locale, namespace, fallback, key parity
│   │   ├── offline-first.md                      # Offline reads/writes, queue, conflict policy
│   │   ├── security-threat-model.md              # Threats, mitigations, trust boundaries
│   │   ├── privacy-and-consent.md                # Consent, minimisasi, retensi, export/delete
│   │   └── adr/                                  # Architecture Decision Records
│   │       ├── README.md                         # Format ADR dan status
│   │       └── 0001-expo-router-and-sqlite.md    # Contoh ADR; nomor/tajuk mengikuti keputusan aktual
│   ├── 03-design/
│   │   ├── design-principles.md                  # Prinsip visual dan interaksi
│   │   ├── design-tokens.md                      # Referensi token; sumber token implementasi di ViteSync
│   │   ├── navigation-map.md                     # Peta navigasi dan deep link
│   │   ├── screen-inventory.md                   # Daftar layar, state, permission, dan data
│   │   ├── accessibility-checklist.md            # WCAG/mobile accessibility checklist
│   │   └── assets-guidelines.md                  # Ukuran, format, lisensi, naming aset
│   ├── 04-data/
│   │   ├── entity-relationship.md                # ERD konseptual SQLite
│   │   ├── data-dictionary.md                    # Definisi kolom, tipe, nullability, unit, PII class
│   │   ├── sqlite-migrations.md                  # Kebijakan migration/version/rollback
│   │   ├── seed-data.md                          # Seed katalog non-personal dan fixture
│   │   └── retention-and-export.md               # Retensi, export, deletion, backup behavior
│   ├── 05-api/
│   │   ├── README.md                             # Lokasi API Routes dan cara menjalankan
│   │   ├── openapi.yaml                          # Kontrak API yang dihasilkan/dipelihara
│   │   ├── authentication.md                     # Clerk bearer token verification
│   │   ├── error-codes.md                        # Stable machine-readable error codes
│   │   └── webhook-events.md                     # Webhook event, signature, idempotency
│   ├── 06-localization/
│   │   ├── localization-policy.md                # Aturan wajib semua user-facing strings
│   │   ├── translation-style-guide.md             # Gaya bahasa id/en dan istilah produk
│   │   ├── translation-key-convention.md          # Format namespace:key dan naming
│   │   └── locale-coverage.md                    # Status coverage setiap locale
│   ├── 07-quality/
│   │   ├── test-strategy.md                      # Unit/integration/component/e2e/device tests
│   │   ├── test-matrix.md                        # OS/device/locale/network/permission matrix
│   │   ├── release-checklist.md                  # QA, security, migrations, store readiness
│   │   ├── performance-budgets.md                # Startup, screen, query, memory budgets
│   │   └── known-limitations.md                  # Batasan Expo Go/native modules/hosting
│   ├── 08-operations/
│   │   ├── environments.md                       # Local/preview/production environments
│   │   ├── deployment.md                         # Expo app build dan API hosting terintegrasi
│   │   ├── monitoring-and-alerting.md             # Error/availability metrics tanpa data sensitif
│   │   ├── incident-response.md                  # Respons insiden dan escalation
│   │   ├── backup-restore.md                     # Strategi backup yang benar-benar didukung
│   │   └── runbooks/                             # Prosedur operasional yang dapat dijalankan
│   │       ├── api-unavailable.md
│   │       ├── clerk-webhook-failure.md
│   │       ├── sqlite-migration-failure.md
│   │       └── sync-conflict.md
│   ├── 09-project-management/
│   │   ├── roadmap.md                            # Milestone dan prioritas
│   │   ├── backlog.md                            # Daftar pekerjaan dengan ID
│   │   ├── risk-register.md                      # Risiko, dampak, mitigasi, owner
│   │   ├── dependency-map.md                     # Dependency antar epic
│   │   └── meeting-decisions.md                  # Keputusan proyek yang relevan
│   └── 10-user-help/
│       ├── README.md                             # Peta bantuan pengguna
│       ├── getting-started.md                    # Panduan awal
│       ├── account-and-privacy.md                 # Akun, consent, privacy controls
│       ├── workouts-and-gym.md                   # Panduan fitur olahraga
│       └── troubleshooting.md                    # Pemecahan masalah non-sensitif
│
├── product/                                      # Artefak product management tingkat workspace
│   ├── README.md                                 # Aturan pengelolaan artefak produk
│   ├── epics/                                    # Satu file per epic, dengan ID stabil
│   │   ├── EPIC-001-auth-and-onboarding.md
│   │   ├── EPIC-002-profile-and-preferences.md
│   │   ├── EPIC-003-activity-tracking.md
│   │   ├── EPIC-004-gym-and-strength.md
│   │   ├── EPIC-005-home-workout.md
│   │   ├── EPIC-006-health-and-wellness.md
│   │   ├── EPIC-007-nutrition.md
│   │   ├── EPIC-008-insights-and-analytics.md
│   │   ├── EPIC-009-social-and-community.md
│   │   └── EPIC-010-localization-and-accessibility.md
│   ├── user-stories/                             # Story dengan persona, acceptance criteria, test ID
│   ├── workflows/                                # Workflow auth, logging workout, offline sync, export
│   ├── policies/                                 # Product rules dan consent copy requirements
│   └── metrics/                                  # Definisi event/metric; hindari data kesehatan mentah
│
├── design/                                       # Sumber desain lintas platform
│   ├── README.md                                 # Cara menggunakan file desain
│   ├── tokens/                                   # Token source jika dikelola di luar aplikasi
│   │   ├── colors.json
│   │   ├── typography.json
│   │   ├── spacing.json
│   │   ├── radii.json
│   │   └── elevation.json
│   ├── diagrams/
│   │   ├── system-context.mmd
│   │   ├── app-navigation.mmd
│   │   ├── data-flow.mmd
│   │   └── auth-flow.mmd
│   ├── wireframes/                               # OPTIONAL; hanya source wireframe yang dipelihara
│   └── exports/                                  # Hasil export preview; jangan jadikan source of truth
│
├── scripts/                                      # Otomasi lintas workspace, bukan app runtime
│   ├── README.md                                 # Cara menjalankan scripts dan prasyarat
│   ├── audit-workspace.mjs                       # Inventory file dan deteksi struktur duplikat
│   ├── validate-workspace-tree.mjs               # Cek required paths dan forbidden artifacts
│   ├── validate-doc-links.mjs                    # Cek tautan dokumentasi lokal
│   ├── validate-locales.mjs                       # Delegasi/check translation parity pada ViteSync
│   ├── validate-requirement-ids.mjs              # Cek ID unik dan traceability
│   ├── generate-doc-index.mjs                    # Generate index dokumentasi jika digunakan
│   └── check-secrets.mjs                         # Wrapper secret scan; jangan pernah print secret value
│
├── tools/                                        # Tooling khusus workspace (bukan dependency aplikasi)
│   ├── README.md                                 # Daftar tool dan pemeliharaannya
│   ├── schemas/                                  # JSON Schema untuk metadata artefak jika diperlukan
│   ├── templates/
│   │   ├── adr-template.md
│   │   ├── epic-template.md
│   │   ├── user-story-template.md
│   │   ├── test-plan-template.md
│   │   └── runbook-template.md
│   └── fixtures/                                 # Fixture sintetis; dilarang memakai data pengguna nyata
│
├── artifacts/                                    # OPTIONAL; generated review artifacts only
│   ├── reports/                                  # Laporan lint/test/audit tanpa secret/PII
│   ├── coverage/                                 # Coverage output; umumnya diabaikan Git
│   └── screenshots/                              # Screenshot QA yang sudah disanitasi
│
├── vitesync/                                     # SATU-SATUNYA PROYEK EXPO AKTIF
│   ├── package.json                              # Dependency dan scripts aplikasi; sumber package manager
│   ├── lockfile                                  # File lock sesuai package manager existing
│   ├── app.json / app.config.ts                  # Expo app config
│   ├── eas.json                                  # Build profiles bila EAS dipakai
│   ├── tsconfig.json                             # TypeScript config aplikasi
│   ├── babel.config.js                           # Babel config jika diperlukan
│   ├── metro.config.js                           # Metro config jika diperlukan
│   ├── eslint.config.js                          # ESLint config sesuai tooling existing
│   ├── prettier.config.js                        # Formatter config bila dipakai
│   ├── .env.example                              # Nama env dan contoh non-secret
│   ├── .gitignore                                # Ignore untuk app, native, local DB, secrets, build
│   ├── app/                                      # Route root default; pertahankan src/app jika existing
│   ├── src/                                      # Domain, components, state, infrastructure
│   ├── assets/                                   # Asset aplikasi
│   ├── supabase/                                 # [v3.8] migrations/, seeds/, tests/, config.toml — pengganti database/
│   ├── tests/                                    # Test aplikasi
│   ├── scripts/                                  # Script khusus aplikasi
│   ├── docs/                                     # Dokumentasi implementasi khusus aplikasi
│   └── README.md                                 # Cara setup, run, test, build, troubleshoot
│
├── smart-ai/                                     # FOLDER EXISTING — audit dulu (Bagian 2.0.0); jangan dihapus/dipindah/digabung
│                                                 # Isi dan perannya ditentukan dari hasil audit, bukan diasumsikan
│
├── .editorconfig                                 # Aturan whitespace/line endings lintas workspace
├── .gitattributes                                # Aturan diff dan line endings
├── .gitignore                                    # Ignore artefak workspace; jangan menggantikan vitesync/.gitignore
├── .npmrc                                        # OPTIONAL; hanya bila konfigurasi npm memang diperlukan
├── .nvmrc                                        # OPTIONAL; versi Node yang telah diuji
├── .tool-versions                                # OPTIONAL; jika asdf digunakan
├── .prettierignore                               # Daftar artefak yang tidak diformat
├── .prettierrc.json                              # Konfigurasi format Markdown/JSON lintas workspace
├── .markdownlint.json                            # Aturan konsistensi Markdown
├── .lychee.toml                                  # OPTIONAL; konfigurasi link checker
├── AGENTS.md                                     # Instruksi agent tingkat workspace dan batas aman
├── README.md                                     # Landing page workspace dan quick navigation
├── CHANGELOG.md                                  # Catatan perubahan produk tingkat workspace
├── SECURITY.md                                   # Cara pelaporan vulnerability
├── CODE_OF_CONDUCT.md                            # OPTIONAL; bila proyek/tim membutuhkannya
├── LICENSE                                      # Lisensi sesuai keputusan pemilik proyek
└── MASTER_PROMPT_APP_KESEHATAN.md                # PRD kanonis; satu sumber kebenaran
```

#### 2.3.2 Kontrak isi file root workspace

| File/folder | Isi wajib dan tanggung jawab | Larangan |
|---|---|---|
| `README.md` | Nama produk, ringkasan, arsitektur tingkat tinggi, prasyarat, peta folder, tautan PRD, quick start yang menunjuk ke `vitesync/README.md`, status fitur | Jangan menyalin seluruh PRD sehingga terjadi dua sumber kebenaran |
| `AGENTS.md` | Aturan agent: audit dulu, jangan duplikasi app, stack yang diizinkan, pola file, L10N, SQLite, Clerk, testing, security, larangan destructive action | Jangan berisi secret, token, atau instruksi yang bertentangan dengan PRD |
| `MASTER_PROMPT_APP_KESEHATAN.md` | Dokumen requirement kanonis dan versi; perubahan requirement dilakukan di sini atau melalui proses versioning yang jelas | Jangan memelihara beberapa master PRD berbeda yang saling bertentangan |
| `docs/00-overview/` | Visi, scope, glossary, keputusan produk | Jangan memasukkan klaim fitur yang belum disetujui |
| `docs/01-requirements/` | Requirement ID unik, prioritas, acceptance criteria, traceability | Jangan menulis requirement abstrak tanpa cara verifikasi |
| `docs/02-architecture/` | Diagram, batas client/server, data ownership, threat model, ADR | Jangan menyebut Expo Go sebagai server backend atau SQLite perangkat sebagai database cloud |
| `docs/03-design/` | Design system reference, navigation map, screen inventory, accessibility | Jangan menyimpan export sebagai satu-satunya sumber desain |
| `docs/04-data/` | ERD, data dictionary, migration policy, retention/export | Jangan menyimpan database pengguna nyata sebagai contoh |
| `docs/05-api/` | OpenAPI, auth, error codes, webhook contracts | Jangan dokumentasikan endpoint yang belum ada seolah sudah aktif |
| `docs/06-localization/` | Aturan translation, style guide, key convention, coverage | Jangan menganggap locale `id` dan `en` otomatis lengkap tanpa pemeriksaan key |
| `docs/07-quality/` | Strategi test, matriks perangkat, performance budget, known limitations | Jangan mengklaim lulus tanpa hasil test aktual |
| `docs/08-operations/` | Deployment, monitoring, incident, backup/restore runbooks | Jangan menyimpan nilai secret atau log sensitif |
| `docs/09-project-management/` | Roadmap, backlog, risk register, dependency map | Jangan menjadikan dokumen roadmap sebagai bukti implementasi |
| `docs/10-user-help/` | Panduan penggunaan dengan bahasa yang jelas dan localized | Jangan mengekspos detail internal/security |
| `.github/workflows/` | CI untuk validasi workspace dan memanggil pipeline aplikasi di `vitesync/` | Jangan memasang dependency runtime aplikasi di root |
| `.vscode/` | Konfigurasi editor bersama | Jangan menyimpan path personal atau credential |
| `product/epics/` | Epic ID, problem, goals, scope, dependency, acceptance criteria | Jangan mencampur issue implementasi kecil tanpa konteks epic |
| `product/user-stories/` | User story, scenario, acceptance criteria, test references | Jangan memakai data pribadi nyata |
| `design/tokens/` | Token sumber bila memang menjadi sumber terkelola; sinkronkan ke implementasi app | Jangan memiliki dua token source yang tidak sinkron |
| `design/diagrams/` | Diagram arsitektur dan alur dalam format yang bisa direview | Jangan masukkan secret atau data user |
| `scripts/` | Audit, validasi, generate docs, link checks, secret scan | Jangan menjalankan penghapusan/overwrite tanpa flag dan konfirmasi eksplisit |
| `tools/templates/` | Template ADR, epic, story, test plan, runbook | Jangan berisi template kosong tanpa petunjuk pengisian |
| `tools/fixtures/` | Data sintetis untuk dokumentasi/test | Jangan memakai export database produksi |
| `artifacts/` | Output audit/test yang bisa dihapus dan dibuat ulang | Jangan dijadikan source code atau source of truth |
| `smart-ai/` | Folder existing; peran ditetapkan setelah audit dan dicatat di `docs/DECISIONS.md` | Jangan dihapus, dipindah, atau dijadikan backend terpisah tanpa persetujuan |
| `vitesync/` | Semua implementasi aplikasi Expo dan API Routes terintegrasi | Jangan membuat `vitesync2/`, `mobile/` kedua, atau backend Go terpisah |

#### 2.3.3 Isi minimum file instruksi agent `AGENTS.md`

`AGENTS.md` harus menjelaskan instruksi operasional berikut secara eksplisit:
- Mulai dari inventory root workspace dan `vitesync/`; baca PRD dan `vitesync/README.md` sebelum coding.
- Jangan membuat ulang proyek Expo, jangan memindahkan route root, dan jangan mengganti package manager.
- Gunakan Expo React Native + TypeScript + Expo Router; backend terintegrasi menggunakan Expo Router API Routes dalam codebase yang sama.
- Gunakan Clerk untuk authentication dan verifikasi token di server. Jangan menyimpan secret Clerk pada aplikasi.
- Gunakan SQLite lokal melalui `expo-sqlite`; Drizzle hanya sebagai ORM bila cocok dengan SDK/package yang terpasang. Semua perubahan schema melalui migration versioned.
- Jangan menganggap SQLite lokal tersedia dari API Routes. Jangan mengklaim API Routes otomatis menyediakan database cloud.
- Jangan menambahkan Go, Laravel, Express/Nest server terpisah, Firebase Auth, atau database server sebagai pengganti SQLite tanpa perubahan requirement yang disetujui.
- Semua user-facing strings wajib melalui L10N `id` dan `en`, termasuk error, validation, accessibility, notification, chart, email, dan export.
- Jangan hardcode string, warna, spacing, endpoint, atau permission behavior yang seharusnya berasal dari konfigurasi/token.
- Setiap fitur wajib punya typed model, schema validation, repository/service boundary, UI state lengkap, test, translation keys, dokumentasi, dan acceptance criteria.
- Jangan membuat file kosong, placeholder `TODO`, mock permanen, stub yang terlihat selesai, atau fungsi yang selalu mengembalikan data palsu.
- Jangan menghapus, rename, overwrite, atau memindahkan file existing tanpa audit dependensi dan alasan tertulis.
- Jangan mencetak secret, token, health data, atau personal data dalam log, test snapshot, report, maupun commit.
- Jalankan lint, typecheck, unit/integration tests, locale parity, migration tests, dan build checks yang tersedia sebelum menyatakan pekerjaan selesai.
- Laporkan file yang dibuat/diubah, alasan, command yang dijalankan, hasil test aktual, keterbatasan, dan pekerjaan yang belum selesai.

#### 2.3.4 Aturan package manager dan konfigurasi lintas root

1. `vitesync/package.json` dan lockfile yang sudah ada adalah sumber kebenaran dependency aplikasi. Jangan membuat root `package.json` hanya untuk menjalankan aplikasi jika workspace memang bukan monorepo Node.
2. Jika root tooling membutuhkan package manager, buat root manifest hanya setelah memeriksa apakah repository existing sudah memakai npm/pnpm/yarn/bun workspace. Jangan mencampur lockfile.
3. Jangan memindahkan `expo`, `react`, `react-native`, `expo-sqlite`, `@clerk/expo`, atau dependency runtime ke root workspace.
4. Scripts root harus memanggil scripts aplikasi secara eksplisit, misalnya `npm --prefix vitesync run lint`, setelah memastikan command dan package manager yang benar.
5. Versi Node, Expo SDK, React Native, dan package native harus mengikuti kompatibilitas yang benar-benar terpasang. Jangan menebak versi atau melakukan mass-upgrade.
6. `.env.example` aplikasi berada di `vitesync/`; environment variable server dan client harus dibedakan. Hanya variabel `EXPO_PUBLIC_*` yang memang aman untuk bundle client. Secret hanya berada di environment server/hosting.
7. `.gitignore` root dan `vitesync/.gitignore` memiliki cakupan masing-masing. Pastikan SQLite database lokal, WAL/SHM, `.env*` aktual, credential, build, cache, coverage, dan artifacts lokal diabaikan.
8. File generated (OpenAPI, docs index, migration snapshots, coverage) harus memiliki instruksi generator dan status source/generated yang jelas.

#### 2.3.5 Isi minimum `README.md` workspace

README root setidaknya memuat:
1. Nama produk dan deskripsi satu paragraf.
2. Status proyek dan tautan ke PRD kanonis.
3. Diagram arsitektur singkat: pengguna -> aplikasi Expo -> SQLite lokal; request terpilih -> Expo Router API Routes -> layanan yang dikonfigurasi; Clerk untuk identitas.
4. Tautan quick start ke `vitesync/README.md`; jangan menaruh instruksi setup dependency aplikasi yang berbeda.
5. Peta direktori `docs/`, `product/`, `design/`, `scripts/`, dan `vitesync/`.
6. Prasyarat tooling yang sudah diverifikasi.
7. Perintah audit dan validasi workspace.
8. Kebijakan kontribusi, branch/PR, testing, L10N, migration, dan security.
9. Batasan penting: SQLite bersifat lokal per instalasi aplikasi; API Routes adalah server code yang perlu deployment; Expo Go bukan server runtime.
10. Cara melaporkan bug/security issue tanpa menyertakan data pribadi atau secret.

#### 2.3.6 Kriteria penerimaan root workspace

- Root workspace memiliki satu README utama dan satu PRD kanonis yang jelas.
- `vitesync/` dikenali sebagai satu-satunya proyek Expo aktif dan tidak diduplikasi.
- Dokumentasi arsitektur konsisten: Clerk = identity/auth, SQLite = local persistence, Expo Router API Routes = server endpoints, bukan database.
- Setiap folder root memiliki tujuan nyata dan minimal satu file bermakna; folder optional tidak dibuat bila belum diperlukan.
- Tidak ada credential, database pribadi, log sensitif, file build, cache, atau data kesehatan dalam version control.
- Semua link internal dokumentasi valid; setiap requirement penting dapat ditelusuri ke epic, screen/API/schema, test, dan acceptance criteria.
- CI root tidak merusak pipeline atau package manager aplikasi.
- Instruksi `AGENTS.md` konsisten dengan PRD dan tidak meminta pembuatan backend Go/server terpisah.
- Tree aktual, keputusan untuk tidak membuat folder optional, dan gap yang tersisa dicatat dalam `docs/02-architecture/workspace-structure.md`.

### 2.4 Konvensi route dan modul

1. Gunakan Expo Router file-based routing dengan TypeScript (`.tsx` untuk UI, `+api.ts` untuk API route).
2. Route group `(auth)`, `(onboarding)`, `(tabs)` tidak menjadi segmen URL.
3. Layout root mengatur provider global: Clerk, theme, query client, safe area, gesture handler, dan error boundary.
4. Pisahkan UI screen dari business logic: screen memanggil hooks/use-cases pada `modules/`; modules memanggil typed API client atau repository.
5. Gunakan TanStack Query untuk server state/cache dan Zustand hanya untuk state UI/session lokal yang memang diperlukan. Hindari dua state manager untuk fungsi sama.
6. Validasi payload server menggunakan Zod; validasi form client menggunakan React Hook Form + Zod.
7. Gunakan `expo-sqlite` untuk SQLite lokal; Drizzle ORM (`drizzle-orm/expo-sqlite`) opsional sebagai typed ORM. Semua query harus terparameterisasi dan migrasi SQLite versioned. Pisahkan repository mobile SQLite dari repository server/cloud.
8. Setiap screen wajib memiliki loading, data, empty, error/retry, offline state, accessibility labels, dan test yang sesuai.
9. Route privat wajib berada di layout yang memeriksa `isLoaded` dan `isSignedIn`; server tetap memverifikasi token, karena route guard client bukan security boundary.
10. Semua teks user-facing wajib melalui sistem L10N `id` dan `en`; jangan hardcode kalimat/label pada komponen, hooks, API response, atau notifikasi.
11. Gunakan komponen native/adaptif, Safe Area, keyboard avoidance, Android back handling, deep links, dan status bar yang sesuai.
12. Background GPS, BLE, HealthKit, Health Connect, dan notifikasi memerlukan native capability/config plugin. Uji pada development build/EAS build; jangan menjanjikan seluruh fungsi berjalan di Expo Go.
13. Gunakan Expo SDK dan package yang saling kompatibel. Instal paket native melalui `npx expo install`; jangan memaksa versi package yang tidak cocok dengan SDK aktif.
14. Setiap modul domain minimal punya `types`, `schemas`, `service/repository`, `hooks`, `components` bila relevan, dan test.

### 2.5 Expo Router API Routes: kontrak backend terintegrasi

- Semua endpoint bisnis berada di `app/api/v1/...+api.ts` (atau struktur route handler Expo Router yang valid untuk versi SDK aktif).
- Endpoint menggunakan REST JSON, versi `/v1`, status code HTTP yang benar, pagination cursor, request ID, dan response error konsisten.
- Middleware/helper bersama: `requireAuth()`, `getCurrentUserId()`, `requireOwnership()`, `validateBody()`, `rateLimit()`, `withErrorHandling()`, `auditLog()`.
- Jangan mengandalkan middleware global yang belum didukung runtime; panggil helper autentikasi/otorisasi secara eksplisit pada setiap route privat atau gunakan pola server resmi yang tersedia.
- Webhook Clerk wajib memverifikasi signature, mencegah replay, dan idempotent.
- Buat OpenAPI 3.1 untuk semua endpoint; dokumentasi dan schema Zod harus sinkron.
- API route harus memiliki unit/integration test, termasuk kasus token hilang, token invalid, user mencoba membaca data user lain, input invalid, rate limit, dan provider gagal.
- API health check publik hanya mengembalikan status minimal tanpa membocorkan konfigurasi atau dependency secret.

### 2.6 Integrasi perangkat dan keterbatasan Expo

- HealthKit (iOS), Health Connect (Android), BLE, pedometer, background location, dan background tasks diimplementasikan melalui library Expo-compatible/config plugins atau Expo Modules/native module khusus.
- Buat adapter lintas platform: `HealthBridge`, `LocationTrackingAdapter`, `BleSensorAdapter`, `BackgroundTaskAdapter`.
- Setiap adapter memiliki implementasi platform, permission state, capability check, error mapping, dan mock untuk test.
- Jika library memerlukan native code, gunakan Expo Development Build + EAS Build dan dokumentasikan prebuild/config plugin. Jangan mengklaim kompatibel Expo Go tanpa verifikasi.
- Rekam GPS harus dites di perangkat fisik pada foreground/background, screen locked, low battery, permission revoked, process killed, dan pemulihan sesi.
- Data HealthKit/Health Connect hanya dibaca/ditulis setelah izin granular dan consent; jangan menyimpulkan data yang tidak diberikan.

## 2.7 L10N / INTERNATIONALIZATION - WAJIB UNTUK SELURUH TEKS

**Tidak boleh ada teks user-facing yang hardcoded.** Semua string yang dapat dilihat, didengar, dibaca screen reader, dikirim, diekspor, atau ditampilkan kepada pengguna harus berasal dari translation resources atau konten terlokalisasi. Cakupan wajib meliputi:
- Semua layar, tab, tombol, label, placeholder, helper text, tooltip, dialog, modal, onboarding, paywall bila ada, empty state, loading, error, success, confirmation, toast, banner, menu, accessibility label/hint, dan teks debug yang tampil di UI.
- Form validation, API error mapping, permission explanation, auth flow, profile wizard, disclaimer medis, consent, terms/privacy UI, workout instructions, exercise names/descriptions, activity type labels, health metrics, chart legends, achievement, badges, challenge, notification, email/push/local notification, share card, PDF/CSV/export, dan FAQ/help content.
- Semua string dinamis harus menggunakan translation key + interpolation/plural rules; jangan merakit kalimat dari potongan kata yang urutannya tidak fleksibel.

### Implementasi L10N
- Gunakan `i18next` + `react-i18next` (atau library setara yang kompatibel Expo) dengan resource JSON/TS terstruktur di `src/i18n/locales/id/` dan `src/i18n/locales/en/`. Buat namespace/domain: `common`, `auth`, `onboarding`, `profile`, `activity`, `gym`, `workout`, `health`, `nutrition`, `insights`, `social`, `settings`, `notifications`, `validation`, `errors`, `legal`, `accessibility`.
- Semua komponen menggunakan `t('namespace:key')`; dilarang menulis literal kalimat/label langsung di JSX/TSX. Untuk teks dari backend gunakan error code stabil lalu map ke translation key di client; server jangan mengirim kalimat satu bahasa sebagai satu-satunya pesan.
- Default locale `id`; dukung `en`. Deteksi locale perangkat pada first launch, tetapi hormati pilihan manual pengguna yang disimpan di SQLite dan disinkronkan jika cloud sync tersedia. Sediakan pengaturan bahasa yang langsung menerapkan perubahan tanpa restart.
- Implementasikan fallback chain yang deterministik: locale terpilih -> `id` -> key-safe fallback; catat missing translation pada development/test, bukan menampilkan `undefined`. Jangan pernah menampilkan translation key mentah di production.
- Gunakan ICU message syntax atau mekanisme setara untuk plural, gender/select, ordinal, dan interpolation. Escape/sanitasi input interpolasi; jangan gunakan HTML mentah.
- Format tanggal, waktu, angka, desimal, mata uang, jarak, berat, suhu, pace, kalori, dan zona waktu dengan `Intl.*` berdasarkan locale serta unit preference pengguna. Simpan nilai dasar dalam satuan standar; lokalisasi hanya pada presentation layer.
- Kalender, first day of week, timezone, format 12/24 jam, unit metric/imperial, angka desimal, dan pemisah ribuan harus diuji untuk `id` dan `en`. Locale bukan pengganti timezone atau unit preference.
- Konten katalog dari SQLite harus memiliki translation table/field per locale. Konten buatan pengguna (nama, catatan, komentar) tidak diterjemahkan otomatis. Konten dari API harus mengirim translation key atau localized payload dengan `locale` yang jelas.
- Email, push, dan scheduled notification harus menggunakan template multi-locale. Simpan locale preference penerima; fallback jika template tidak tersedia.
- Setiap PR/fitur baru wajib menyertakan translation key untuk semua bahasa yang didukung. CI harus memeriksa key parity antara `id` dan `en`, key duplikat, key tidak terpakai, dan hardcoded user-facing strings.
- Sediakan test untuk pergantian bahasa runtime, fallback, plural, interpolation, accessibility, tanggal/angka/unit, notification templates, dan missing-key behavior.

## 2.8 STRUKTUR FOLDER & FILE TARGET — RINCI DAN WAJIB DIJADIKAN ACUAN

> **Penting:** tree ini adalah target arsitektur lengkap, bukan instruksi untuk membuat seluruh file secara membabi buta. AI wajib membandingkannya dengan repository `vitesync/` yang sudah ada, mempertahankan file yang berfungsi, lalu membuat/melengkapi file secara bertahap sesuai milestone. Jika route root existing adalah `src/app/`, pindahkan secara konseptual seluruh isi `app/` pada tree ke `src/app/`; jangan membuat dua route root sekaligus.

```text
vitesync/
├── app/                                      # Expo Router route root (atau src/app bila sudah demikian)
│   ├── _layout.tsx                           # Root providers, font loading, splash, error boundary
│   ├── index.tsx                             # Entry redirect berdasarkan auth/onboarding state
│   ├── +not-found.tsx                        # Route 404 dengan L10N
│   ├── +html.tsx                             # Hanya bila web output membutuhkan custom HTML
│   ├── (public)/
│   │   ├── _layout.tsx                       # Layout halaman publik
│   │   ├── welcome.tsx                       # Welcome/marketing lokal
│   │   ├── legal/terms.tsx                    # Syarat penggunaan
│   │   └── legal/privacy.tsx                  # Kebijakan privasi
│   ├── (auth)/
│   │   ├── _layout.tsx                       # Guard: user yang sudah punya sesi aktif di-redirect ke /
│   │   └── auth.tsx                          # SATU-SATUNYA layar auth: Clerk <AuthView mode="signInOrUp" isDismissible={false} />
│   │                                         # DILARANG membuat: sign-in.tsx, sign-up.tsx, verify-email.tsx, verify-phone.tsx,
│   │                                         # forgot-password.tsx, sso-callback.tsx, atau form email/password custom apa pun
│   ├── (onboarding)/
│   │   ├── _layout.tsx                       # Guard onboarding
│   │   ├── index.tsx                         # Intro dan consent
│   │   ├── permissions.tsx                   # Edukasi dan permintaan permission bertahap
│   │   ├── profile-basics.tsx                # Nama tampilan, tanggal lahir opsional, locale
│   │   ├── body-profile.tsx                  # Tinggi, berat, unit, tujuan
│   │   ├── activity-preferences.tsx          # Jenis aktivitas dan level
│   │   ├── equipment.tsx                     # Preferensi gym/home equipment
│   │   └── complete.tsx                      # Ringkasan, validasi, selesai
│   ├── (tabs)/
│   │   ├── _layout.tsx                       # Tab shell, CapsuleNavBar, tab guards
│   │   ├── index.tsx                         # Dashboard/home
│   │   ├── explore.tsx                       # Explore aktivitas/komunitas
│   │   ├── record.tsx                        # Entry rekam aktivitas
│   │   ├── health.tsx                        # Ringkasan Health Hub
│   │   └── profile.tsx                       # Ringkasan profil
│   ├── activities/
│   │   ├── index.tsx                         # Daftar dan filter aktivitas
│   │   ├── new.tsx                           # Pilih jenis aktivitas manual/rekam
│   │   ├── record/[type].tsx                 # Live recording per tipe
│   │   ├── [activityId]/index.tsx            # Detail aktivitas
│   │   ├── [activityId]/edit.tsx             # Edit metadata aktivitas
│   │   ├── [activityId]/splits.tsx           # Split/lap
│   │   ├── import.tsx                        # Import GPX/FIT/TCX bila didukung
│   │   └── export/[activityId].tsx           # Export/share aktivitas
│   ├── gym/
│   │   ├── index.tsx                         # Gym dashboard
│   │   ├── exercises/index.tsx               # Exercise library/search/filter
│   │   ├── exercises/[exerciseId].tsx        # Detail gerakan dan instruksi
│   │   ├── exercises/favorites.tsx           # Gerakan favorit
│   │   ├── programs/index.tsx                # Program/split pengguna
│   │   ├── programs/new.tsx                  # Program builder
│   │   ├── programs/[programId].tsx          # Detail program
│   │   ├── programs/[programId]/edit.tsx     # Edit program
│   │   ├── sessions/start.tsx                # Pilih workout hari ini
│   │   ├── sessions/[sessionId].tsx          # Workout logger aktif
│   │   ├── sessions/[sessionId]/summary.tsx  # Ringkasan workout
│   │   ├── history.tsx                       # Riwayat sesi gym/home
│   │   ├── progress.tsx                      # Volume, PR, tren, muscle balance
│   │   ├── body-map.tsx                      # Peta otot depan/belakang
│   │   └── settings.tsx                      # Preferensi gym dan alat
│   ├── workouts/
│   │   ├── index.tsx                         # Home workout dashboard
│   │   ├── discover.tsx                      # Template workout
│   │   ├── create.tsx                        # Generator workout berdasarkan alat/waktu
│   │   ├── [workoutId].tsx                   # Detail workout
│   │   └── player/[sessionId].tsx            # Guided workout player/rest timer
│   ├── health/
│   │   ├── index.tsx                         # Health Hub
│   │   ├── heart.tsx                         # Heart rate/resting HR/HRV
│   │   ├── sleep.tsx                         # Sleep stages/sleep score
│   │   ├── activity.tsx                      # Steps/distance/active energy
│   │   ├── oxygen.tsx                        # SpO2 jika sumber tersedia
│   │   ├── body.tsx                          # Weight/BMI/body measurements
│   │   ├── blood-pressure.tsx                # Tekanan darah manual/import
│   │   ├── temperature.tsx                   # Suhu tubuh bila tersedia
│   │   ├── history.tsx                       # Timeline data kesehatan
│   │   └── sources.tsx                       # Data source dan consent
│   ├── nutrition/
│   │   ├── index.tsx                         # Nutrition dashboard
│   │   ├── food-search.tsx                   # Pencarian makanan
│   │   ├── food/[foodId].tsx                 # Detail makanan
│   │   ├── log.tsx                           # Catat makanan
│   │   └── hydration.tsx                     # Hidrasi
│   ├── insights/
│   │   ├── index.tsx                         # Insight overview
│   │   ├── readiness.tsx                     # Readiness score
│   │   ├── training-load.tsx                  # Training load/recovery
│   │   ├── sleep-analysis.tsx                # Analisis tidur
│   │   └── recommendations.tsx               # Rekomendasi terpersonalisasi
│   ├── community/
│   │   ├── index.tsx                         # Feed
│   │   ├── compose.tsx                       # Buat posting
│   │   ├── post/[postId].tsx                # Detail posting
│   │   ├── comments/[postId].tsx            # Komentar
│   │   ├── search.tsx                        # Cari pengguna/club
│   │   ├── clubs/index.tsx                   # Daftar club
│   │   ├── clubs/[clubId].tsx               # Detail club
│   │   ├── challenges/index.tsx              # Challenge
│   │   ├── challenges/[challengeId].tsx     # Detail challenge
│   │   ├── leaderboard/[challengeId].tsx   # Leaderboard
│   │   └── reports.tsx                       # Laporan dan blokir
│   ├── devices/
│   │   ├── index.tsx                         # Daftar perangkat
│   │   ├── connect.tsx                       # Pair/connect flow
│   │   ├── [deviceId].tsx                   # Detail perangkat
│   │   └── permissions.tsx                   # Status permission health/BLE
│   ├── goals/
│   │   ├── index.tsx                         # Daftar target
│   │   ├── create.tsx                        # Buat target
│   │   └── [goalId].tsx                      # Detail dan progres target
│   ├── notifications/
│   │   ├── index.tsx                         # Notification center
│   │   └── preferences.tsx                   # Preferensi notifikasi
│   ├── profile/
│   │   ├── edit.tsx                          # Edit profil
│   │   ├── measurements.tsx                  # Pengukuran tubuh
│   │   ├── achievements.tsx                  # Achievement
│   │   ├── followers.tsx                     # Followers/following
│   │   └── privacy.tsx                       # Profil publik/pribadi
│   ├── settings/
│   │   ├── index.tsx                         # Pengaturan utama
│   │   ├── language.tsx                      # Pilihan locale
│   │   ├── units.tsx                         # Metric/imperial
│   │   ├── appearance.tsx                    # Theme/accessibility
│   │   ├── privacy.tsx                       # Consent dan privasi
│   │   ├── notifications.tsx                 # Notification preferences
│   │   ├── data.tsx                          # Export/delete/cache
│   │   ├── account.tsx                       # Account/Clerk
│   │   └── about.tsx                         # Versi, lisensi, bantuan
│   ├── emergency/
│   │   ├── index.tsx                         # Emergency home
│   │   ├── contacts.tsx                      # Emergency contacts
│   │   └── sos.tsx                           # SOS confirmation/countdown
│   └── api/                                  # Backend TypeScript terintegrasi Expo Router
│       ├── health+api.ts                     # Liveness/readiness minimal
│       ├── webhooks/clerk+api.ts              # Clerk webhook signature + idempotency
│       └── v1/
│           ├── me+api.ts                     # Current user server-side identity
│           ├── profile+api.ts                # Profile sync contract
│           ├── activities/index+api.ts       # Activity sync/list/create
│           ├── activities/[id]+api.ts        # Activity detail/update/delete
│           ├── workouts/index+api.ts         # Workout session sync
│           ├── workouts/[id]+api.ts          # Workout detail
│           ├── health/samples+api.ts         # Health samples sync (consent scoped)
│           ├── devices/index+api.ts          # Device registration
│           ├── devices/push-token+api.ts     # Push token registration
│           ├── social/feed+api.ts            # Feed (requires cloud persistence)
│           ├── social/posts+api.ts           # Create post (requires cloud persistence)
│           ├── social/posts/[id]+api.ts      # Post detail/update/delete
│           ├── social/posts/[id]/comments+api.ts # Comments
│           ├── social/follows+api.ts         # Follow graph
│           ├── social/clubs+api.ts           # Clubs
│           ├── social/challenges+api.ts      # Challenges
│           ├── insights/summary+api.ts       # Insight result/cache
│           └── sync/push+api.ts              # Push outbox batch
├── src/
│   ├── app-providers/                        # Root provider composition
│   │   ├── AppProviders.tsx                  # Composition root providers
│   │   ├── ClerkProvider.tsx                 # Clerk config/token cache
│   │   ├── QueryProvider.tsx                 # TanStack Query client
│   │   ├── ThemeProvider.tsx                 # Theme/system appearance
│   │   └── I18nProvider.tsx                  # Locale bootstrap/provider
│   ├── components/
│   │   ├── ui/                               # Button, Text, Input, Card, Sheet, Dialog, etc.
│   │   ├── layout/                           # Screen, ScrollScreen, KeyboardScreen, ModalScreen, Header, CapsuleNavBar
│   │   ├── charts/                           # Accessible chart wrappers
│   │   ├── maps/                             # Map, route polyline, map controls
│   │   ├── forms/                            # FormField, validation message
│   │   ├── feedback/                         # EmptyState, ErrorState, OfflineBanner
│   │   └── media/                            # Avatar, Image, VideoThumbnail
│   ├── modules/                              # Feature/domain code; never route files
│   │   │                                     # WAJIB v3.7: tiap domain punya screens/ berisi <Nama>Screen.tsx
│   │   ├── shell/{screens,components,hooks}/             # MainShellScreen, NotFoundScreen, ErrorBoundaryScreen
│   │   ├── auth/{screens,components,hooks,services,schemas,types}/
│   │   ├── onboarding/{screens,components,hooks,services,schemas,types}/
│   │   ├── home/{screens,components,hooks,services,types}/
│   │   ├── explore/{screens,components,hooks,services,types}/
│   │   ├── profile/{screens,components,hooks,services,schemas,types}/
│   │   ├── activities/{screens,components,hooks,services,repositories,schemas,types,utils}/
│   │   ├── gym/{screens,components,hooks,services,repositories,schemas,types,utils}/
│   │   ├── workouts/{screens,components,hooks,services,repositories,schemas,types,utils}/
│   │   ├── health/{screens,components,hooks,services,repositories,schemas,types,adapters}/
│   │   ├── nutrition/{screens,components,hooks,services,repositories,schemas,types}/
│   │   ├── insights/{screens,components,hooks,services,schemas,types,algorithms}/
│   │   ├── social/{screens,components,hooks,services,repositories,schemas,types}/
│   │   ├── devices/{screens,components,hooks,services,adapters,schemas,types}/
│   │   ├── goals/{screens,components,hooks,services,repositories,schemas,types}/
│   │   ├── notifications/{screens,components,hooks,services,schemas,types}/
│   │   ├── settings/{screens,components,hooks,services,schemas,types}/
│   │   └── emergency/{screens,components,hooks,services,schemas,types}/
│   ├── lib/
│   │   ├── api/                              # fetch client, typed errors, DTO, request IDs
│   │   ├── auth/                             # current-session helpers; never expose secret
│   │   ├── db/                               # SQLite client, schema registry, transaction helpers
│   │   ├── env/                              # client/server env validation split
│   │   ├── errors/                           # app error codes and normalization
│   │   ├── i18n/                             # i18next setup, locale detector, formatter
│   │   ├── logger/                           # redacted structured logger
│   │   ├── permissions/                      # permission registry and request helpers
│   │   ├── security/                         # secure storage, crypto helpers, redaction
│   │   ├── storage/                          # file cache and media abstraction
│   │   ├── sync/                             # outbox, retry, cursor, conflict resolution
│   │   ├── telemetry/                        # consent-gated analytics/crash reporting
│   │   └── utils/                            # date, units, IDs, math, guards
│   ├── db/                                   # [DICABUT v3.8 — jangan dibuat; akses data via src/lib/supabase/]
│   │   ├── client.ts  config.ts              # expo-sqlite singleton + pragma koneksi
│   │   ├── schema/*.schema.ts                # Drizzle schema bertipe (identik dengan SQL)
│   │   ├── generated/database-bundle.ts      # GENERATED dari database/**/*.sql
│   │   ├── migrations/ seeding/ testing/     # runner, seed runner, loader factory
│   │   └── repositories/ transactions/ test/ # akses data & test
│   ├── server/                               # server-only untuk app/api (lihat 2.8.3)
│   ├── i18n/
│   │   ├── index.ts                          # i18next initialization
│   │   ├── config.ts                         # supported locales/default/fallback
│   │   ├── namespaces.ts                     # namespace registry
│   │   ├── locales/id/*.json                 # Indonesian translation resources
│   │   ├── locales/en/*.json                 # English translation resources
│   │   └── __tests__/                         # parity/fallback/plural tests
│   ├── hooks/                                # truly cross-domain hooks only
│   ├── state/                                # app-wide UI preferences only
│   ├── theme/                                # tokens, palettes, typography, spacing
│   ├── types/                                # shared primitive types and branded IDs
│   └── constants/                            # non-translatable technical constants
├── assets/
│   ├── fonts/ images/ icons/ illustrations/ animations/ sounds/ legal/
├── supabase/                                 # [v3.8] migrations/, seeds/, tests/, config.toml (lihat 2.0C)
├── scripts/                                  # validation, seed, i18n parity, release scripts
├── tests/
│   ├── unit/                                 # pure domain algorithms
│   ├── integration/                          # SQLite/repository/API integrations
│   ├── components/                           # component interaction/accessibility
│   ├── e2e/                                  # critical user journeys
│   ├── fixtures/                             # deterministic, synthetic test data
│   └── mocks/                                # native adapters, Clerk, API
├── docs/
│   ├── ARCHITECTURE.md ERD.md API.md
│   ├── CLERK_SETUP.md SQLITE_DATABASE.md L10N.md
│   ├── HEALTH_METRICS.md GYM_WORKOUTS.md
│   ├── PRIVACY_SECURITY.md DECISIONS.md
│   ├── TESTING.md RELEASE_CHECKLIST.md
│   └── runbooks/                             # migration, backup, incident, release
├── .github/workflows/                        # CI checks and EAS build workflow
├── app.json / app.config.ts                  # preserve existing config; choose actual existing file
├── babel.config.js                           # preserve and merge plugins only if needed
├── metro.config.js                           # preserve and merge Expo defaults only if needed
├── eas.json                                  # dev/preview/production profiles
├── drizzle.config.ts                         # SQLite migration generation config
├── tsconfig.json                             # strict TypeScript + aliases
├── eslint.config.js                          # lint rules including i18n policy
├── .prettierrc                                # formatting policy
├── .env.example                              # documented placeholders, no secrets
├── .gitignore                                # env, build, local db, secrets
├── package.json                              # scripts and dependency manifest
├── package-lock.json / pnpm-lock.yaml / yarn.lock # exactly one existing lockfile
└── README.md                                 # setup, scripts, architecture, Expo Go caveats
```

### 2.8.1 Aturan struktur yang tidak boleh dilanggar

1. **Satu route root saja.** Jangan membuat `app/` dan `src/app/` bersamaan. Deteksi `main`/entry dan plugin Expo Router dari konfigurasi existing.
2. **Route tipis.** File `app/**` hanya mengatur metadata route, layout, parameter, guard, dan merender screen dari `src/modules/**` atau `src/components/**`. Jangan menaruh query SQL, algoritma, atau business logic panjang di route.
3. **Domain ownership.** Setiap domain memiliki model/types, Zod schemas, repository interface, repository SQLite implementation, service/use-case, hooks, komponen, dan test. Jangan membuat satu `utils.ts` raksasa.
4. **Boundary client/server.** `src/db/**` dan native modules hanya untuk mobile. `app/api/**` hanya server. API route tidak boleh mengimpor `expo-sqlite`, SecureStore mobile, React hooks, atau komponen native.
5. **Import direction.** `app -> modules/components -> domain services -> repository interfaces -> adapters`. Domain murni tidak mengimpor UI, Expo Router, atau database singleton.
6. **Barrel export secukupnya.** `index.ts` hanya untuk ekspor publik yang stabil. Hindari circular dependency dan barrel yang mengekspor seluruh internal module.
7. **File naming.** Layar `<Nama>Screen.tsx` di folder `screens/` (wajib, lihat 2.0B); komponen React lain `PascalCase.tsx`; hook `useX.ts`; service `*.service.ts`; repository `*.repository.ts`; schema Zod `*.schema.ts`; types `*.types.ts`; util `*.utils.ts`; test `*.test.ts(x)`; route mengikuti konvensi Expo Router.
8. **Tidak ada folder kosong.** Buat folder saat file nyata siap dibuat. Jangan membuat placeholder `index.ts` tanpa ekspor bermakna.
9. **Generated files.** Migration hasil generate harus ditinjau dan diuji. Jangan edit generated output secara manual kecuali prosedur tool menyatakan demikian.
10. **No secret/config duplication.** Env schema client dan server dipisah. `EXPO_PUBLIC_*` hanya nilai publik. Jangan commit database SQLite pengguna, credential, token, atau file export pribadi.

## 2.8.2 INVENTARIS FRONTEND SCREEN — FILE & FOLDER LENGKAP PER ROUTE

Aturan: satu route `app/**` = satu file Screen = satu spesifikasi 5 kondisi UI (loading, data, empty, error, offline). Route hanya `export { XScreen as default } from '@/modules/<domain>/screens/XScreen'` plus `Stack.Screen options` bila perlu. Nama komponen `PascalCase`, hook `useX`, seluruh teks lewat `t('namespace:key')`.

### A. Pola folder tiap domain (wajib sama untuk semua domain)

```text
src/modules/<domain>/
├── screens/            # <Nama>Screen.tsx — satu per route, orkestrasi saja
├── components/         # potongan UI domain (kartu, form section, list item, sheet, chart)
├── hooks/              # use<Nama>.ts — query/mutation TanStack Query + state layar
├── services/           # *.service.ts — use-case, hitungan murni terpisah
├── repositories/       # *.repository.ts — SQL terparameterisasi (mobile)
├── schemas/            # *.schema.ts — Zod form + DTO
├── types/              # *.types.ts
├── constants/          # key query, opsi enum, batas validasi
├── __tests__/          # screen test (5 state), hook test, service test
└── index.ts            # ekspor publik stabil (hanya yang dipakai luar modul)
```

Shared lintas domain di `src/components/`: `ui/` (Button, IconButton, Text, Input, Select, Switch, Checkbox, Radio, Chip, Badge, Card, ListItem, Divider, Skeleton, Toast), `layout/` (Screen, ScrollScreen, Header, SectionHeader, KeyboardAvoidingForm, **CapsuleNavBar**), `forms/` (FormField, DateField, NumberStepper, UnitInput, PickerSheet, SegmentedControl), `feedback/` (LoadingState, EmptyState, ErrorState, OfflineBanner, PermissionPrompt, ConfirmDialog), `charts/` (LineChart, BarChart, RingProgress, Sparkline, HeatMap), `maps/` (RouteMap, PolylineLayer, MapControls), `media/` (Avatar, PhotoGrid, MuscleBodyMap).

### B. Peta route → Screen → komponen utama → hook

**Auth & Onboarding**

| Route | Screen file | Komponen utama | Hook |
|---|---|---|---|
| `(auth)/auth` | `auth/screens/AuthScreen.tsx` | `AuthView` (Clerk), `LegalLinks` | `useAuthRedirect` |
| `index` | `auth/screens/BootGateScreen.tsx` | `SplashLoader` | `useBootState` |
| `(onboarding)/index` | `onboarding/screens/IntroConsentScreen.tsx` | `DisclaimerCard`, `ConsentToggleList` | `useConsentDraft` |
| `(onboarding)/permissions` | `onboarding/screens/PermissionsEducationScreen.tsx` | `PermissionExplainer`, `PermissionStatusRow` | `usePermissionFlow` |
| `(onboarding)/profile-basics` | `onboarding/screens/ProfileBasicsScreen.tsx` | `NameFields` (depan/tengah/belakang → `fullName` otomatis), `BirthdateField`, `OccupationStatusPicker` (pekerja/mahasiswa/lulusan/lainnya), `LocalePicker` | `useCompleteProfileForm` |
| `(onboarding)/body-profile` | `onboarding/screens/BodyProfileScreen.tsx` | `UnitToggle`, `HeightInput`, `WeightInput`, `GoalPicker` | `useBodyProfileForm` |
| `(onboarding)/activity-preferences` | `onboarding/screens/ActivityPreferencesScreen.tsx` | `ActivityTypeGrid`, `FitnessLevelSlider` | `useActivityPrefsForm` |
| `(onboarding)/equipment` | `onboarding/screens/EquipmentScreen.tsx` | `EquipmentChecklist`, `GymAccessPicker` | `useEquipmentForm` |
| `(onboarding)/complete` | `onboarding/screens/OnboardingSummaryScreen.tsx` | `SummaryList`, `SubmitBar` | `useFinishOnboarding` |

**Tabs (bottom navigation kapsul)**

| Route | Screen file | Komponen utama | Hook |
|---|---|---|---|
| `(tabs)/index` | `home/screens/HomeScreen.tsx` | `GreetingHeader`, `ReadinessCard`, `TodaySummaryRings`, `QuickActions`, `WeeklyChart`, `NextWorkoutCard`, `StreakBadge` | `useHomeDashboard` |
| `(tabs)/explore` | `explore/screens/ExploreScreen.tsx` | `ChallengeCarousel`, `ClubCarousel`, `RouteSuggestionList` | `useExplore` |
| `(tabs)/record` | `activities/screens/RecordHubScreen.tsx` | `ActivityTypeSheet`, `GymQuickStart`, `HomeWorkoutQuickStart` | `useRecordHub` |
| `(tabs)/health` | `health/screens/HealthHubScreen.tsx` | `MetricTile` (HR, tidur, langkah, SpO2, berat), `SourceStatusBar`, `InsightTeaser` | `useHealthHub` |
| `(tabs)/profile` | `profile/screens/ProfileOverviewScreen.tsx` | `ProfileHeader`, `StatsRow`, `AchievementStrip`, `SettingsShortcutList` | `useProfileOverview` |

**Activities**

| Route | Screen file | Komponen utama |
|---|---|---|
| `activities/index` | `ActivityListScreen.tsx` | `ActivityCard`, `ActivityFilterBar`, `MonthSectionList` |
| `activities/new` | `NewActivityScreen.tsx` | `ManualActivityForm`, `ActivityTypePicker` |
| `activities/record/[type]` | `RecordingScreen.tsx` | `LiveMetricsGrid`, `RouteMap`, `RecordControls` (start/pause/resume/lap/finish), `GpsSignalIndicator`, `AutoPauseBanner` |
| `activities/[activityId]/index` | `ActivityDetailScreen.tsx` | `ActivityHeaderStats`, `RouteMap`, `ElevationChart`, `HeartRateChart`, `PaceChart`, `SplitsPreview`, `PhotoGrid`, `GearBadge` |
| `activities/[activityId]/edit` | `ActivityEditScreen.tsx` | `ActivityMetaForm`, `VisibilityPicker`, `GearPicker` |
| `activities/[activityId]/splits` | `ActivitySplitsScreen.tsx` | `SplitTable`, `LapChart` |
| `activities/import` | `ActivityImportScreen.tsx` | `FilePickerCard`, `ImportPreviewList`, `ImportResultSummary` |
| `activities/export/[activityId]` | `ActivityExportScreen.tsx` | `FormatPicker` (GPX/TCX/CSV), `ShareSheet` |

(semua file di atas berada di `src/modules/activities/screens/`)

**Gym** (`src/modules/gym/screens/`)

| Route | Screen file | Komponen utama |
|---|---|---|
| `gym/index` | `GymDashboardScreen.tsx` | `TodayWorkoutCard`, `WeeklyVolumeChart`, `RecentPRList`, `ActiveSessionBanner` |
| `gym/exercises/index` | `ExerciseLibraryScreen.tsx` | `ExerciseSearchBar`, `MuscleFilterChips`, `EquipmentFilterChips`, `DifficultyFilter`, `ExerciseListItem` |
| `gym/exercises/[exerciseId]` | `ExerciseDetailScreen.tsx` | `ExerciseMediaHeader`, `InstructionSteps`, `MuscleTargetMap`, `SafetyNotes`, `ExerciseHistoryChart`, `FavoriteButton` |
| `gym/exercises/favorites` | `FavoriteExercisesScreen.tsx` | `ExerciseListItem` |
| `gym/programs/index` | `ProgramListScreen.tsx` | `ProgramCard`, `ProgramTemplateSheet` |
| `gym/programs/new` | `ProgramBuilderScreen.tsx` | `SplitPicker` (PPL, Upper/Lower, Full Body, Bro Split), `DayEditor`, `ExercisePickerSheet`, `SetSchemeEditor`, `SupersetGrouper` |
| `gym/programs/[programId]` | `ProgramDetailScreen.tsx` | `ProgramWeekView`, `StartWorkoutButton` |
| `gym/programs/[programId]/edit` | `ProgramEditScreen.tsx` | (memakai komponen builder) |
| `gym/sessions/start` | `StartSessionScreen.tsx` | `WorkoutPickerList`, `QuickStartEmpty` |
| `gym/sessions/[sessionId]` | `GymSessionScreen.tsx` | `ExerciseCardList`, `SetRow` (beban, reps, RPE/RIR, tipe set: warm-up/normal/drop/failure), `RestTimerBar`, `PlateCalculatorSheet`, `SessionNotesSheet`, `FinishSessionDialog`, `AutosaveIndicator` |
| `gym/sessions/[sessionId]/summary` | `SessionSummaryScreen.tsx` | `SessionStatsGrid`, `NewPRList`, `MuscleVolumeBars` |
| `gym/history` | `GymHistoryScreen.tsx` | `SessionHistoryCard`, `HistoryCalendar` |
| `gym/progress` | `GymProgressScreen.tsx` | `ExerciseProgressChart`, `OneRepMaxEstimateCard`, `MuscleBalanceRadar`, `VolumeTrendChart` |
| `gym/body-map` | `BodyMapScreen.tsx` | `MuscleBodyMap` (depan/belakang), `MuscleDetailSheet`, `RecoveryLegend` |
| `gym/settings` | `GymSettingsScreen.tsx` | `RestTimerDefaults`, `WeightIncrementPicker`, `EquipmentChecklist`, `PlateInventoryEditor` |

**Home Workout** (`src/modules/workouts/screens/`)

| Route | Screen file | Komponen utama |
|---|---|---|
| `workouts/index` | `HomeWorkoutDashboardScreen.tsx` | `ContinueCard`, `CategoryChips`, `RecommendedList` |
| `workouts/discover` | `WorkoutDiscoverScreen.tsx` | `WorkoutTemplateCard`, `DurationFilter`, `LevelFilter`, `EquipmentFilter` |
| `workouts/create` | `WorkoutGeneratorScreen.tsx` | `EquipmentSelector`, `DurationSlider`, `LevelPicker`, `FocusAreaPicker`, `GeneratedPlanPreview` |
| `workouts/[workoutId]` | `WorkoutDetailScreen.tsx` | `ExerciseTimeline`, `StartButton`, `SafetyDisclaimer` |
| `workouts/player/[sessionId]` | `GuidedWorkoutPlayerScreen.tsx` | `ExerciseMediaPlayer`, `CountdownRing`, `RestOverlay`, `NextUpPreview`, `PlayerControls` |

**Health** (`src/modules/health/screens/`): `HealthOverviewScreen` (health/index), `HeartScreen`, `SleepScreen` (`SleepStageChart`, `SleepScoreRing`), `ActivityMetricsScreen`, `OxygenScreen`, `BodyMetricsScreen` (`WeightTrendChart`, `BmiCard`, `MeasurementForm`), `BloodPressureScreen` (`BpEntryForm`, `BpHistoryList`), `TemperatureScreen`, `HealthTimelineScreen`, `DataSourcesScreen` (`SourceToggleRow`, `ConsentRevokeButton`). Komponen bersama: `MetricRangeSelector` (hari/minggu/bulan/tahun), `ManualEntrySheet`, `NoPermissionState`.

**Nutrition** (`src/modules/nutrition/screens/`): `NutritionDashboardScreen` (`MacroRings`, `MealSectionList`), `FoodSearchScreen`, `FoodDetailScreen` (`PortionPicker`, `NutrientTable`), `FoodLogScreen`, `HydrationScreen` (`WaterBottleProgress`, `QuickAddButtons`).

**Insights** (`src/modules/insights/screens/`): `InsightsOverviewScreen`, `ReadinessScreen` (`ReadinessGauge`, `FactorBreakdownList`), `TrainingLoadScreen` (`LoadRatioChart`), `SleepAnalysisScreen`, `RecommendationsScreen` (`RecommendationCard` + `ExplanationSheet`). Semua memuat `MedicalDisclaimerBanner`.

**Community** (`src/modules/social/screens/`): `FeedScreen` (`PostCard`, `KudosButton`), `ComposePostScreen`, `PostDetailScreen`, `CommentsScreen`, `SearchScreen`, `ClubListScreen`, `ClubDetailScreen`, `ChallengeListScreen`, `ChallengeDetailScreen`, `LeaderboardScreen`, `ReportBlockScreen`. Bila persistence server belum disetujui: tampilkan `CloudRequiredState` (bukan data palsu).

**Devices, Goals, Notifications, Profile, Settings, Emergency**

| Domain (`src/modules/…/screens/`) | Screen files |
|---|---|
| `devices` | `DeviceListScreen`, `ConnectDeviceScreen` (`BleScanList`, `PairingSteps`), `DeviceDetailScreen`, `DevicePermissionsScreen` |
| `goals` | `GoalListScreen`, `CreateGoalScreen` (`GoalTypePicker`, `TargetValueInput`, `PeriodPicker`), `GoalDetailScreen` (`GoalProgressRing`, `ProgressHistoryChart`) |
| `notifications` | `NotificationCenterScreen`, `NotificationPreferencesScreen` (`ChannelToggleRow`, `QuietHoursEditor`) |
| `profile` | `EditProfileScreen`, `MeasurementsScreen`, `AchievementsScreen`, `FollowersScreen`, `ProfilePrivacyScreen`, `MedicalIdScreen` |
| `settings` | `SettingsHomeScreen`, `LanguageSettingsScreen`, `UnitsSettingsScreen`, `AppearanceSettingsScreen`, `PrivacySettingsScreen`, `NotificationSettingsScreen`, `DataSettingsScreen` (export/hapus/cache), `AccountSettingsScreen` (`UserProfileView` Clerk), `AboutScreen`, `DeveloperScreen` (hanya `__DEV__`) |
| `emergency` | `EmergencyHomeScreen`, `EmergencyContactsScreen`, `SosCountdownScreen` |

Profile (7) dan Settings (8) wajib mengikuti kelengkapan Bagian 7–8 (data tubuh, medis, target, privasi, perangkat, unit, notifikasi, data & penyimpanan).

### C. Kontrak setiap Screen
1. Mengambil data hanya lewat hook domain; tidak ada SQL/fetch langsung.
2. Merender `LoadingState` (skeleton), `ErrorState` (dengan retry), `EmptyState` (dengan CTA), `OfflineBanner`, dan state data; kelimanya dites.
3. Memakai `ScrollScreen`/`Screen` yang menangani safe area dan **ruang bawah untuk `CapsuleNavBar`**.
4. Form memakai Zod + FormField; error validasi lewat translation key; tombol submit nonaktif saat pending (anti double tap).
5. Aksesibilitas: `accessibilityLabel`, `accessibilityRole`, target sentuh minimal 44pt, dukungan font scaling, kontras, `reduceMotion`.
6. Matriks Bagian 2.13 diperbarui untuk **setiap** route di atas.

## 2.8.3 INVENTARIS BACKEND — EXPO API ROUTES LENGKAP (FULLSTACK MOBILE)

Backend = bawaan starter Expo: file `app/api/**/*+api.ts` dengan handler `GET/POST/PUT/PATCH/DELETE(request, params)`. Route tipis; logika di `src/server/`.

### A. Struktur `src/server/` (server-only, tidak boleh diimpor komponen/hook mobile)

```text
src/server/
├── config/        env.server.ts (Zod, baca process.env), constants.ts, feature-flags.ts
├── http/          response.ts (envelope {data,meta} / {error,requestId}), errors.ts, request-id.ts, cors.ts, pagination.ts, idempotency.ts
├── middleware/    withAuth.ts, withValidation.ts, withRateLimit.ts, withIdempotency.ts, withAudit.ts, compose.ts
├── auth/          verifyClerkToken.ts, session.ts, clerkWebhook.ts (svix signature), roles.ts
├── security/      ownership.ts, visibility.ts, redact.ts, sanitize.ts, upload-policy.ts
├── persistence/   PersistencePort.ts (interface), memory-dev.ts (HANYA dev/test, diberi label), index.ts (adapter terpilih)
├── storage/       signed-url.ts, object-policy.ts (S3/R2-compatible)
├── push/          expo-push.ts (Expo Push API, chunking, receipt check)
├── jobs/          rollup-daily.ts, leaderboard-refresh.ts, reminder-dispatch.ts, export-builder.ts
├── modules/<domain>/{handlers, use-cases, schemas, mappers}.ts
└── __tests__/     unit + integration (request/response nyata terhadap handler)
```

Middleware dirangkai: `compose(withRequestId, withCors, withRateLimit, withAuth, withValidation, withIdempotency, withAudit)(handler)`.

### B. Katalog endpoint (`app/api/…`) — semua privat kecuali `health` dan `webhooks`

| Grup | File route | Method & fungsi |
|---|---|---|
| Sistem | `health+api.ts` | GET liveness/readiness |
| Webhook | `webhooks/clerk+api.ts` | POST user.created/updated/deleted (verifikasi signature, idempotent) |
| Identitas | `v1/me+api.ts` | GET identitas terverifikasi; DELETE hapus akun (+ job penghapusan) |
| Profil | `v1/profile+api.ts` | GET/PUT profil (nama depan/tengah/belakang, umur/tgl lahir, status pekerjaan, preferensi) |
| | `v1/profile/body-measurements+api.ts` | GET/POST |
| | `v1/profile/medical+api.ts` | GET/PUT (butuh consent scope `medical`) |
| | `v1/profile/consents+api.ts` | GET/POST/DELETE (cabut consent) |
| | `v1/profile/emergency-contacts+api.ts` | GET/POST; `[id]+api.ts` PATCH/DELETE |
| Aktivitas | `v1/activities/index+api.ts` | GET (filter, cursor) / POST (idempotency-key) |
| | `v1/activities/[id]+api.ts` | GET/PATCH/DELETE |
| | `v1/activities/[id]/streams+api.ts` | GET/PUT stream GPS/HR (batch, ukuran dibatasi) |
| | `v1/activities/[id]/photos+api.ts` | POST minta signed URL / DELETE |
| | `v1/activities/[id]/export+api.ts` | POST buat GPX/TCX/CSV |
| Gym | `v1/gym/exercises+api.ts` | GET katalog + delta sejak `updatedSince` |
| | `v1/gym/programs/index+api.ts`, `[id]+api.ts` | CRUD program |
| | `v1/gym/sessions/index+api.ts`, `[id]+api.ts` | CRUD sesi + set (upsert batch) |
| | `v1/gym/records+api.ts` | GET PR |
| Home workout | `v1/workouts/index+api.ts`, `[id]+api.ts`, `generate+api.ts` | template, detail, generator berbasis alat/durasi/level |
| Kesehatan | `v1/health/samples+api.ts` | GET/POST batch (consent scoped, dedup key) |
| | `v1/health/sleep+api.ts` | GET/POST |
| | `v1/health/sources+api.ts` | GET/PUT |
| Nutrisi | `v1/nutrition/foods+api.ts`, `logs+api.ts`, `hydration+api.ts` | cari/log/hidrasi |
| Target | `v1/goals/index+api.ts`, `[id]+api.ts` | CRUD + progres |
| Insight | `v1/insights/summary+api.ts`, `readiness+api.ts`, `recommendations+api.ts` | hitung via `smart-ai` (TypeScript), cache + versi model |
| Sosial | `v1/social/feed+api.ts`, `posts+api.ts`, `posts/[id]+api.ts`, `posts/[id]/comments+api.ts`, `posts/[id]/kudos+api.ts`, `follows+api.ts`, `clubs+api.ts`, `challenges+api.ts`, `challenges/[id]/leaderboard+api.ts`, `reports+api.ts`, `blocks+api.ts` | butuh persistence server (2.8.3-D) |
| Perangkat | `v1/devices/index+api.ts`, `push-token+api.ts` | registrasi perangkat/token push |
| Notifikasi | `v1/notifications/index+api.ts`, `preferences+api.ts` | inbox, preferensi |
| Upload | `v1/uploads/sign+api.ts` | signed URL berumur pendek, validasi MIME/ukuran |
| Sinkronisasi | `v1/sync/push+api.ts`, `pull+api.ts` | outbox batch idempotent + cursor |
| Akun/Data | `v1/account/export+api.ts`, `delete+api.ts` | permintaan ekspor/hapus data (privasi) |

### C. Kontrak per handler
Ikuti 2.11 (butir 1–10) ditambah: (a) setiap handler punya file schema Zod `request`/`response`; (b) setiap handler punya test: sukses, input invalid, 401, 403 (cross-user), 404, 429, idempotent retry; (c) OpenAPI `app/api/openapi.yaml` diperbarui otomatis oleh `npm run api:openapi`; (d) client mobile memanggil lewat `src/lib/api/client.ts` + fungsi bertipe per domain di `src/modules/<domain>/services/*.api.ts`.

### D. Persistence server-side (butuh persetujuan pemilik)
`PersistencePort` adalah satu-satunya pintu data server. Karena `expo-sqlite` hanya ada di perangkat, fitur lintas-pengguna/multi-perangkat memerlukan database server. Opsi yang kompatibel dengan SQL di folder `database/` (dialek SQLite): **Turso/libSQL** atau **Cloudflare D1** — file `supabase/migrations/*.sql` yang sama dapat dijalankan di sana. Sampai pemilik memilih, endpoint sosial/sync mengembalikan `501 cloud_persistence_not_configured` dan UI menampilkan `CloudRequiredState`. `memory-dev.ts` hanya aktif bila `NODE_ENV !== 'production'` dan wajib diberi label di respons (`meta.devStore=true`).

### E. Alur fullstack end-to-end yang wajib berjalan (acceptance)
1. Login Clerk → `GET /api/v1/me` sukses dengan token → akun baru diarahkan ke Complete Profile.
2. Submit Complete Profile → tersimpan ke SQLite lokal (`user_profiles`) dan masuk `sync_outbox` → `POST /api/v1/sync/push` → ack → outbox bersih.
3. Rekam aktivitas offline → tersimpan lokal → online → sinkron tanpa duplikasi (idempotency key).
4. Token kedaluwarsa → client refresh token Clerk → retry sekali; token salah → 401 → layar auth.
5. Logout/login akun lain → data akun pertama tidak tampil.

## 2.9 KONTRAK ISI FILE PENTING — APA YANG HARUS ADA DI DALAMNYA

Bagian ini mendefinisikan isi minimum yang harus benar-benar diimplementasikan. Nama file dapat disesuaikan jika proyek existing mempunyai konvensi berbeda, tetapi tanggung jawab dan kontraknya harus tetap terpenuhi.

### 2.9.1 File konfigurasi root

| File | Isi dan tanggung jawab wajib | Tidak boleh |
|---|---|---|
| `package.json` | Nama/package manager; scripts `start`, `android`, `ios`, `web` bila dipakai, `typecheck`, `lint`, `format:check`, `test`, `test:watch`, `db:seed`, `db:verify`, `i18n:check`, `expo:doctor`; dependencies Expo SDK-compatible; devDependencies test/lint/type tooling | Menambah dependency tanpa alasan; dua package manager/lockfile aktif; script palsu |
| `app.json` atau `app.config.ts` | name, slug, scheme/deep links, iOS bundle ID, Android package, icon/splash, plugins, permission strings yang benar-benar dipakai, typed routes bila aktif, experiments hanya jika perlu | Secret, permission yang tidak digunakan, overwrite config existing |
| `eas.json` | development, preview, production profiles; developmentClient untuk native module; channel/update config yang konsisten | Menyamakan secret antar environment atau menaruh secret literal |
| `tsconfig.json` | strict, noUncheckedIndexedAccess bila kompatibel, baseUrl/path aliases, Expo types, include/exclude benar | Mematikan strict untuk menyembunyikan error |
| `babel.config.js` | Expo preset dan plugin yang diperlukan; urutan Reanimated plugin sesuai versi | Plugin duplikat/konfigurasi yang tidak dipakai |
| `metro.config.js` | Expo default config, asset/source extensions hanya bila dibutuhkan | Mengganti resolver default tanpa kebutuhan |
| `drizzle.config.ts` | (opsional) hanya untuk query builder/introspeksi: schema path `src/db/schema`, dialect SQLite; **tidak** menghasilkan migration — migration ditulis tangan di `supabase/migrations/` | `out` ke `drizzle/`, DATABASE_URL PostgreSQL |
| `.env.example` | daftar variabel publik/server-only dengan deskripsi dan contoh placeholder | Secret nyata atau nilai private di `EXPO_PUBLIC_*` |
| `.gitignore` | node_modules, Expo/build outputs, `.env*` kecuali `.env.example`, SQLite runtime DB/WAL/SHM, coverage, local exports | Mengabaikan source migrations atau docs |
| `eslint.config.js` | TypeScript/React hooks/import rules, no-unused, no-floating-promises, larangan hardcoded user-facing text bila rule/tool tersedia | Disable lint global |
| `README.md` | prerequisites, install, env, start Expo, API Routes runtime/deploy, SQLite local setup, migrations, tests, known Expo Go limitations | Mengklaim Expo Go sebagai server backend |

### 2.9.2 Root app provider dan route files

- `app/_layout.tsx`: memuat font dan splash; memasang `AppProviders`; menyediakan `Stack`; mengatur status bar; mencegah render sebelum locale, font, dan database siap; menangkap error melalui ErrorBoundary; tidak berisi query domain.
- `app/index.tsx`: membaca status Clerk (`isLoaded`, `isSignedIn`) dan status onboarding dari service; redirect menggunakan `Redirect`/router; jangan menganggap cache lokal sebagai bukti autentikasi.
- `app/(auth)/_layout.tsx`: hanya berisi route `auth`; memakai `useAuth({ treatPendingAsSignedOut: false })`; bila `isSignedIn` dan sesi `active` -> `<Redirect href="/" />` sehingga `app/index.tsx` yang menentukan Complete Profile atau Home.
- `app/(auth)/auth.tsx`: hanya merender `<AuthView mode="signInOrUp" isDismissible={false} />` dari `@clerk/expo/native-components` (logo boleh custom lewat prop `logo`), plus tautan Syarat & Privasi di luar AuthView. Tidak ada form, input, atau tombol provider buatan sendiri. Saat `session?.status === 'active'` -> `router.replace('/')`.
- `app/(onboarding)/_layout.tsx`: guard untuk pengguna login yang belum menyelesaikan profil; simpan langkah wizard secara aman agar dapat dilanjutkan.
- `app/(tabs)/_layout.tsx`: definisi tab dan `CapsuleNavBar`; seluruh label tab memakai translation key; state tab tidak menyimpan business data.
- Setiap file route `app/**`: hanya re-export `<Nama>Screen` dari `src/modules/<domain>/screens/` (lihat 2.0B). Parsing route params, validasi ID, title/metadata, dan not-found ditangani di dalam `<Nama>Screen` atau hook `use<Nama>Screen`; tidak berisi SQL.
- Setiap `app/api/**+api.ts`: export hanya method HTTP yang didukung; parse request; validasi schema; autentikasi dan authorization; panggil use-case server; return JSON + status; jangan mengembalikan stack trace/secret.

### 2.9.3 Database SQLite files

- `src/db/client.ts`: membuka database menggunakan API async `expo-sqlite` yang sesuai SDK; menetapkan `PRAGMA foreign_keys = ON`, `journal_mode = WAL` bila sesuai, busy timeout; singleton lifecycle; tidak membuka koneksi saat import module; expose `getDatabase()`.
- `src/db/schema/index.ts`: ekspor semua schema domain secara eksplisit; tidak mengandung business logic.
- `src/db/schema/*.schema.ts`: definisi tabel, kolom, tipe, primary key UUID, foreign key, unique/check constraints, index, default timestamps; simpan timestamp UTC; gunakan integer untuk boolean bila perlu; nilai numerik dengan unit eksplisit.
- `supabase/migrations/<YYYYMMDDHHMMSS>_<nama>.sql`: migration SQL berurutan (sumber kebenaran skema); `src/db/migrations/` hanya runner/integrity/recovery TypeScript; upgrade tidak boleh drop data; sertakan test upgrade dari versi sebelumnya.
- `src/db/repositories/*.repository.ts`: implementasi CRUD/query terparameterisasi; mapping row ke domain type; pagination; transaksi; ownership filter `user_id` pada semua data milik user.
- `supabase/seeds/<nama>.seed.sql`: seed katalog otot, latihan, tipe aktivitas, unit, dan konten `id`/`en` (lihat 11.4O); idempotent; jangan overwrite custom user content.
- `supabase/seeds/factories/<nama>.factory.sql` + `src/db/testing/loadFactory.ts`: data sintetis untuk dev/test (lihat 11.4P); tidak menggunakan database produksi/personal.
- `database/database.sql` dan `database/database.db`: hasil build (`npm run db:build`); jangan diedit manual.

### 2.9.4 L10N files

Gunakan namespace yang konsisten dan resource dengan key stabil, misalnya:

```text
src/i18n/
├── index.ts                 # init i18next satu kali
├── config.ts                # supportedLocales=['id','en'], defaultLocale='id'
├── namespaces.ts            # daftar namespace dan type augmentation
├── detection.ts             # device locale + saved preference
├── formatters.ts            # Intl date/number/unit/relative-time
├── locales/
│   ├── id/
│   │   ├── common.json auth.json onboarding.json navigation.json
│   │   ├── activity.json gym.json workout.json health.json nutrition.json
│   │   ├── insights.json social.json profile.json settings.json
│   │   ├── notifications.json validation.json errors.json legal.json accessibility.json
│   └── en/                  # file dan key harus identik dengan id/
└── __tests__/
    ├── locale-parity.test.ts
    ├── fallback.test.ts
    ├── interpolation.test.ts
    └── formatting.test.ts
```

Isi resource harus mencakup seluruh teks layar dan status UI. Setiap penambahan fitur harus menambah pasangan key pada kedua locale dalam commit yang sama. Gunakan `as const`/type generation jika cocok, dan `CustomTypeOptions` untuk type-safe keys. Jangan simpan kalimat yang dirangkai manual dalam komponen.

### 2.9.5 Domain module contract

Setiap `src/modules/<domain>/` minimal mengikuti pola ini (hapus subfolder yang tidak relevan, jangan membuat file kosong):

```text
<domain>/
├── screens/          # WAJIB: <Nama>Screen.tsx — satu per layar/route/step/modal; orkestrasi hook + komponen
├── components/       # presentational components; props typed; semua teks via t()
├── hooks/            # query/mutation hooks; loading/error/offline handling
├── services/         # use-cases dan business rules; tidak mengakses UI
├── repositories/     # interface/port; adapter SQLite berada di src/db/repositories
├── schemas/          # Zod input/output schemas
├── types/            # domain entities, DTO, branded IDs
├── utils/            # pure functions; unit-aware; no side effects
├── constants/        # enum/technical constants, bukan string UI
└── __tests__/        # unit, service, hook/component tests
```

**Kontrak per file: **
- `*.types.ts`: tipe domain kanonik; bedakan entity lokal, DTO API, dan view model; jangan menggunakan satu tipe untuk ketiganya.
- `*.schema.ts`: Zod schema untuk form, command, DTO dan query params; validasi rentang, enum, ukuran string, nullable/optional semantics.
- `*.repository.ts`: interface port yang mendefinisikan operasi; tidak mengandung React/Expo UI.
- `*.service.ts`: satu use-case atau kumpulan use-case koheren; validasi aturan domain; koordinasi repository/transaction; mengembalikan Result/error code stabil.
- `use*.ts`: hook menghubungkan service/repository dengan TanStack Query; query key terpusat; cancellation dan invalidation benar.
- `*Screen.tsx`: satu layar penuh; hanya orkestrasi (hook + komponen); membungkus `Screen`/`ScrollScreen`; menangani 5 kondisi UI; tidak menjalankan SQL/fetch langsung.
- `*.component.tsx`: UI terfokus; tidak menjalankan SQL/fetch langsung; menerima data/callback typed; aksesibilitas dan L10N lengkap.
- `*.test.ts(x)`: tes perilaku yang terukur, bukan sekadar snapshot; mencakup happy path dan edge cases.

## 2.10 DETAIL ISI MODUL DOMAIN UTAMA

### 2.10.1 `modules/auth/`
`auth.types.ts` membedakan ClerkUser, SessionState, dan AccountProfile; `auth.schemas.ts` memvalidasi input aplikasi tanpa menggantikan validasi Clerk; `clerk-auth.service.ts` hanya membungkus sign-out, pengambilan session token (`getToken`), dan pembacaan data identitas dari `useUser()` (nama, email, avatar Google) untuk prefill Complete Profile — TIDAK ada wrapper `useSignIn`/`useSignUp`/`useSSO` karena seluruh flow ditangani `<AuthView />`; `useAuth.ts` mengekspos state loading/signed-in; `auth-errors.ts` memetakan Clerk error codes ke `errors.json`; `auth.repository.ts` hanya mengelola cache profil non-secret. Jangan pernah menyimpan password atau secret Clerk di SQLite.

### 2.10.2 `modules/profile/` dan `onboarding/`
Menyimpan profile basics, preferensi locale/unit, tinggi/berat, tujuan, tingkat aktivitas, preferensi privasi, consent, dan onboarding completion. Sediakan schema per langkah wizard, draft persistence, completion validator, profile summary mapper, edit history bila diperlukan, serta test bahwa pengguna tidak masuk dashboard sebelum field wajib lengkap. Tanggal lahir dan data medis harus diminimalkan dan opsional kecuali benar-benar dibutuhkan.

### 2.10.3 `modules/activities/`
Berisi Activity entity, ActivityType, RecordingState, GPS point, stream, lap/split, pause/resume, route privacy, import/export. Service minimal: startRecording, pauseRecording, resumeRecording, appendLocationPoint, finishRecording, recoverInterruptedRecording, calculateSummary, deleteActivity, exportActivity. Adapter GPS mengisolasi `expo-location`/TaskManager. Simpan koordinat batch ke SQLite dengan transaksi dan throttle; jangan menulis setiap render. Validasi permission, accuracy, timestamp monotonic, duplicate point, implausible speed, GPS gaps, background interruption. UI memetakan state idle/countdown/recording/paused/saving/completed/error.

### 2.10.4 `modules/gym/` dan `modules/workouts/`
Berisi Exercise, MuscleGroup, Equipment, ExerciseVariation, WorkoutProgram, ProgramDay, ProgramExercise, GymSession, ExerciseSession, SetLog, RestTimer, PersonalRecord, VolumeSummary. Service minimal: searchExercises, filterByMuscle/equipment/level, createProgram, updateProgram, startSession, logSet, updateSet, completeSet, startRestTimer, finishSession, recoverActiveSession, calculateVolume, detectPersonalRecord, calculateEstimatedOneRepMax, generateHomeWorkout. Setiap exercise memiliki instruksi terlokalisasi, target otot primer/sekunder, equipment, movement pattern, level, kontraindikasi/peringatan umum, media reference, dan alternative. Log set mendukung warm-up, working, drop, failure, AMRAP, tempo, unilateral, bodyweight, assisted; nilai load/reps/time/distance disimpan dengan unit yang eksplisit. Semua sesi harus autosave lokal dan dapat dipulihkan setelah app crash.

### 2.10.5 `modules/health/` dan `modules/nutrition/`
HealthMetric, HealthSample, SourceDevice, SleepSession, BloodPressureReading, BodyMeasurement, HydrationLog, FoodItem, NutritionEntry. Setiap sample menyimpan source, start/end, unit, provenance, sync status, optional confidence, consent scope. Buat adapter HealthKit/Health Connect terpisah; deduplicate berdasarkan source + external ID + time window; jangan mengarang nilai ketika sumber tidak tersedia. Rumus BMI/BMR/HR zones wajib diberi sumber/assumption, diuji, dan ditandai sebagai estimasi non-diagnostik. Nutrition data harus menyimpan serving size/unit dan sumber katalog.

### 2.10.6 `modules/insights/`
Pisahkan pure algorithms dari I/O. Minimal: readiness, sleep trend, acute/chronic training load (jelaskan model dan keterbatasan), weekly volume, recovery recommendation, anomaly flags. Setiap insight memiliki input window, generatedAt, algorithmVersion, confidence/quality, explanation keys (bukan string satu bahasa), limitations, and source sample references. Jangan memberi diagnosis atau rekomendasi klinis.

### 2.10.7 `modules/social/`
FeedItem, Post, Comment, Reaction, Follow, Club, Challenge, LeaderboardEntry, Report, Block. Semua fitur sosial memerlukan cloud persistence yang disetujui; SQLite hanya cache/outbox lokal. Service harus menerapkan visibility policy, pagination, moderation, block/report, anti-spam, rate limits, idempotency. Bila server persistence belum tersedia, tampilkan feature state disabled/coming-soon yang dilokalisasi; jangan menampilkan feed palsu dari SQLite perangkat sendiri.

### 2.10.8 `modules/devices/`, `notifications/`, `emergency/`
Device registry, capability detection, granular permission state, BLE scan/connect lifecycle, HealthKit/Health Connect bridge, Expo Push token lifecycle, local reminders, emergency contacts, SOS confirmation/cancel flow. Permission rationale harus tampil sebelum OS prompt. SOS tidak boleh mengklaim pesan terkirim sebelum provider mengonfirmasi; sediakan fallback telepon/SMS sesuai kemampuan perangkat dan regulasi.

### 2.10.9 INVENTARIS FILE DOMAIN — DAFTAR IMPLEMENTASI KONKRET

Daftar di bawah adalah baseline file yang diharapkan untuk domain inti. File boleh digabung bila proyek kecil dan pemisahan tidak memberi manfaat, tetapi fungsi/tanggung jawabnya tidak boleh hilang. Buat file sesuai urutan milestone dan hanya ketika implementasinya akan langsung diisi.

**A. `src/modules/activities/`**

```text
activities/
├── types/activity.types.ts                 # Activity, ActivityType, ActivityStatus, GPSPoint, ActivityStream, Lap
├── schemas/activity.schema.ts              # Create/update/filter/recording payload schemas
├── repositories/activity.repository.ts    # Repository port dan query contract
├── services/activity-recording.service.ts # Start/pause/resume/append/finalize/recover
├── services/activity-summary.service.ts   # Distance, duration, pace, elevation, calories estimates
├── services/activity-import.service.ts    # Parse and validate supported GPX/FIT/TCX formats
├── services/activity-export.service.ts    # GPX/CSV/share export; redact private location
├── services/activity-privacy.service.ts   # Privacy zones and visibility policy
├── hooks/useActivities.ts                 # Paginated activity list
├── hooks/useActivity.ts                   # Activity detail
├── hooks/useActivityRecording.ts          # Recording state subscription
├── hooks/useActivityFilters.ts            # Filter/sort state
├── components/ActivityCard.tsx            # Activity summary card
├── components/ActivityMap.tsx             # Route map and polyline
├── components/ActivityMetrics.tsx         # Metrics grid
├── components/ActivitySplits.tsx          # Lap/split table
├── components/RecordingControls.tsx       # Start/pause/resume/finish controls
├── components/RecordingMetricPanel.tsx    # Live metrics
├── utils/pace.utils.ts                    # Pace conversions and formatting inputs
├── utils/geo.utils.ts                     # Distance/bearing/coordinate helpers
└── __tests__/activity-recording.test.ts   # Recording state machine and recovery
```

**B. `src/modules/gym/` dan `src/modules/workouts/`**

```text
gym/
├── types/gym.types.ts                     # Exercise, MuscleGroup, Equipment, Program, Session, SetLog, PR
├── schemas/exercise.schema.ts             # Exercise filters and custom exercise validation
├── schemas/program.schema.ts              # Program/day/exercise ordering and target validation
├── schemas/session.schema.ts              # Session, set, rest timer input validation
├── repositories/gym.repository.ts         # Gym repository port
├── services/exercise-catalog.service.ts   # Search/filter/sort/exercise alternatives
├── services/program-builder.service.ts    # Create/update/duplicate/reorder program
├── services/session-logger.service.ts     # Start/log/edit/complete/finish/recover session
├── services/progression.service.ts        # Volume, PR, estimated 1RM and progression
├── services/home-workout-generator.service.ts # Equipment/time/level constrained generation
├── services/rest-timer.service.ts         # Timer state machine and notification scheduling
├── hooks/useExerciseLibrary.ts            # Search and filter library
├── hooks/useWorkoutProgram.ts             # Program query and mutations
├── hooks/useGymSession.ts                 # Active session and autosave
├── hooks/useRestTimer.ts                  # Rest timer state
├── hooks/useGymProgress.ts                # Progress and personal records
├── components/ExerciseCard.tsx            # Exercise item
├── components/ExerciseDetail.tsx          # Instructions, muscles, equipment, warnings
├── components/MuscleMap.tsx               # Front/back muscle map
├── components/SetLogger.tsx               # Reps/load/RPE/RIR/tempo entry
├── components/RestTimer.tsx               # Rest countdown and controls
├── components/WorkoutProgramCard.tsx     # Program overview
├── components/WorkoutSessionHeader.tsx   # Session duration and progress
├── components/WorkoutSummary.tsx          # Session result
├── components/PersonalRecordBadge.tsx    # PR presentation
└── __tests__/session-logger.test.ts       # Offline save/recovery/duplicate logging

workouts/
├── types/workout.types.ts                 # Workout template, blocks, interval, guided step
├── schemas/home-workout.schema.ts         # Equipment/time/goal/level constraints
├── services/workout-player.service.ts    # Guided workout state machine
├── services/workout-adaptation.service.ts # Easier/harder/low-impact substitutions
├── hooks/useWorkoutPlayer.ts              # Player state
├── components/WorkoutStep.tsx             # Instruction and movement timer
├── components/WorkoutPlayerControls.tsx  # Next/pause/skip/finish
├── components/WorkoutEquipmentPicker.tsx # Available equipment selection
└── __tests__/home-workout-generator.test.ts
```

**C. `src/modules/health/` dan `src/modules/nutrition/`**

```text
health/
├── types/health.types.ts                  # Metric, sample, source, sleep, measurement, consent
├── schemas/health-sample.schema.ts        # Sample validation and unit constraints
├── repositories/health.repository.ts     # Local sample query/write contract
├── services/health-ingestion.service.ts  # Import, dedupe, normalize, provenance
├── services/health-summary.service.ts    # Daily/weekly summaries and trends
├── services/health-consent.service.ts    # Consent and source permission mapping
├── adapters/HealthAdapter.ts              # Cross-platform adapter interface
├── adapters/HealthKitAdapter.ts            # iOS adapter; development build as required
├── adapters/HealthConnectAdapter.ts        # Android adapter; development build as required
├── hooks/useHealthSummary.ts               # Health overview query
├── hooks/useHealthPermissions.ts           # Permission status and rationale
├── components/MetricCard.tsx               # Metric and source badge
├── components/HealthTrendChart.tsx         # Accessible trend visualization
├── components/HealthSourceBadge.tsx        # Source/provenance indicator
└── __tests__/health-ingestion.test.ts      # Deduplication, permissions, unit conversion

nutrition/
├── types/nutrition.types.ts                # Food, serving, macro, meal, hydration
├── schemas/nutrition.schema.ts             # Food log and hydration validation
├── repositories/nutrition.repository.ts   # Local nutrition data access
├── services/nutrition-log.service.ts      # Create/update/delete meal logs
├── services/hydration.service.ts          # Hydration target and logs
├── hooks/useNutritionDay.ts                # Day summary
├── hooks/useHydration.ts                   # Hydration state
├── components/FoodSearchResult.tsx         # Search result
├── components/NutritionBreakdown.tsx       # Macro/micro summary
└── __tests__/nutrition-log.test.ts
```

**D. `src/modules/insights/`**

```text
insights/
├── types/insight.types.ts                  # Insight, score, confidence, evidence window, version
├── schemas/insight-input.schema.ts         # Validated inputs
├── algorithms/readiness.algorithm.ts       # Transparent readiness calculation
├── algorithms/sleep-trend.algorithm.ts     # Sleep duration/consistency trends
├── algorithms/training-load.algorithm.ts   # Load model with documented assumptions
├── algorithms/anomaly.algorithm.ts         # Non-diagnostic unusual-value flags
├── algorithms/recommendation.algorithm.ts  # Rule-based safe recommendations
├── services/insight-engine.service.ts      # Orchestrates pure algorithms
├── services/insight-explanation.service.ts # Produces translation keys and variables
├── repositories/insight-cache.repository.ts # Persist local result cache
├── hooks/useInsights.ts                    # Query insight summary
├── components/ReadinessScoreCard.tsx       # Score with explanation and confidence
├── components/InsightEvidence.tsx          # Inputs and time window
└── __tests__/insight-algorithms.test.ts     # Bounds, insufficient data, regression
```

**E. `src/modules/social/`**

```text
social/
├── types/social.types.ts                   # Post, Comment, Reaction, Follow, Club, Challenge, Report
├── schemas/post.schema.ts                  # Text/media/visibility validation
├── schemas/comment.schema.ts               # Comment validation
├── repositories/social.repository.ts      # Local cache/outbox port; cloud adapter separate
├── services/feed.service.ts                # Cursor feed and visibility rules
├── services/post.service.ts                # Create/edit/delete post
├── services/moderation.service.ts          # Block/report/hide/filter
├── services/challenge.service.ts           # Join/progress/leaderboard contracts
├── hooks/useFeed.ts                        # Infinite query feed
├── hooks/usePostActions.ts                 # Kudos/comment/share mutations
├── components/FeedPostCard.tsx             # Post card
├── components/CommentList.tsx              # Comment list
└── __tests__/social-visibility.test.ts     # Privacy, blocked users, ownership
```

**F. `src/modules/devices/`, `notifications/`, `profile/`, `goals/`, `emergency/`**

```text
devices/
├── types/device.types.ts                   # Device, capability, permission, sensor
├── adapters/BleAdapter.ts                  # BLE adapter contract
├── services/device-connection.service.ts  # Scan/connect/disconnect lifecycle
├── services/device-registry.service.ts   # Register/unregister and source status
├── hooks/useDevices.ts                     # Device list and connection state
└── __tests__/device-connection.test.ts

notifications/
├── types/notification.types.ts             # Notification, category, delivery state
├── services/push-registration.service.ts  # Expo push token lifecycle
├── services/local-reminder.service.ts     # Local scheduling and quiet hours
├── services/notification-routing.service.ts # Deep link mapping
├── hooks/useNotificationPreferences.ts    # Preferences
└── __tests__/notification-routing.test.ts

profile/
├── types/profile.types.ts                  # Public profile vs private health profile
├── schemas/profile.schema.ts               # Profile and measurements validation
├── services/profile.service.ts             # Read/update profile
├── services/profile-completion.service.ts  # Onboarding completeness
├── hooks/useProfile.ts                     # Profile query
└── __tests__/profile-completion.test.ts

goals/
├── types/goal.types.ts                     # Goal, target period, progress
├── schemas/goal.schema.ts                  # Goal constraints
├── services/goal-progress.service.ts       # Calculate progress and streak
├── hooks/useGoals.ts                       # Goal queries/mutations
└── __tests__/goal-progress.test.ts

emergency/
├── types/emergency.types.ts                # Contact, SOS state, delivery result
├── schemas/emergency.schema.ts             # Contact and confirmation validation
├── services/emergency-flow.service.ts      # Countdown, cancel, dispatch result
├── hooks/useEmergencyContacts.ts           # Contact management
└── __tests__/emergency-flow.test.ts
```

**G. `src/lib/` shared infrastructure files**

```text
src/lib/
├── api/client.ts                           # Typed fetch, Clerk token, timeout, error parsing
├── api/api.types.ts                        # API envelope, pagination, request metadata
├── api/query-keys.ts                       # Central query key factories
├── auth/get-session-token.ts               # Client session token helper only
├── db/database-ready.ts                    # DB bootstrap readiness state
├── env/client-env.ts                       # Public env schema
├── env/server-env.ts                       # Server-only env schema; never imported client-side
├── errors/app-error.ts                     # Stable AppError and error codes
├── errors/error-mapper.ts                  # Error code to i18n namespace/key
├── i18n/locale-preference.repository.ts     # Persist locale preference
├── logger/logger.ts                        # Structured redacted logger
├── permissions/permission-registry.ts      # Permission names and rationale keys
├── security/redact.ts                       # Remove token/PII from logs
├── storage/file-storage.ts                 # Local file abstraction
├── sync/outbox.repository.ts               # Pending sync operation storage
├── sync/sync.service.ts                    # Push/pull orchestration
├── sync/retry-policy.ts                    # Retry/backoff with jitter
├── sync/conflict-resolver.ts               # Domain-specific merge rules
├── telemetry/telemetry-consent.ts          # Analytics opt-in gate
└── utils/id.ts                             # UUID creation and validation
```

**H. `src/db/schema/` SQLite schema inventory**

```text
schema/
├── identity.schema.ts                      # user_cache, account_state
├── profile.schema.ts                       # user_profiles, body_measurements, consents, emergency_contacts
├── localization.schema.ts                  # user_settings, localized_content, translation tables
├── activity.schema.ts                      # activity_types, activities, activity_streams, activity_laps, gear, personal_records
├── gym.schema.ts                            # muscle_groups, exercises, translations, equipment, programs, sessions, sets, PRs
├── health.schema.ts                         # health_samples, sleep_sessions, health_sources, blood_pressure_readings
├── nutrition.schema.ts                      # nutrition_foods, nutrition_logs, hydration_logs
├── social-cache.schema.ts                   # cached_posts, cached_comments, cached_reactions, cached_profiles
├── goal.schema.ts                           # goals, goal_progress, reminders
├── device.schema.ts                         # user_devices, wearables, push_tokens
├── sync.schema.ts                           # sync_outbox, sync_cursors, sync_conflicts
└── system.schema.ts                         # app_migrations, import_jobs, export_jobs, audit_events
```

Setiap tabel harus memiliki deskripsi tujuan, primary key, foreign key, nullability, default, index, unique/check constraints, retention, ownership, dan aturan sinkronisasi di `docs/ERD.md`/`docs/SQLITE_DATABASE.md`. Jangan membuat satu tabel generik JSON untuk menggantikan model relasional tanpa justifikasi.

### 2.10.10 DAFTAR FOLDER `screens/` PER DOMAIN (WAJIB, MELENGKAPI 2.10.9)

Pohon pada 2.10.9 menampilkan file non-UI. Setiap domain **wajib** ditambah folder `screens/` dan test layar berikut (nama file final mengikuti 2.8.2 dan 6.12):

```text
src/modules/shell/screens/        MainShellScreen, NotFoundScreen, ErrorBoundaryScreen
src/modules/auth/screens/         BootGateScreen, SplashScreen, AuthScreen, AppLockScreen, SessionExpiredScreen
src/modules/onboarding/screens/   IntroConsentScreen, PermissionsEducationScreen, MedicalDisclaimerScreen,
                                  ProfileBasicsScreen, BodyProfileScreen, ActivityPreferencesScreen,
                                  EquipmentScreen, ParentalConsentScreen, ParqResultScreen, OnboardingSummaryScreen
src/modules/home/screens/         HomeScreen, HomeCustomizeScreen
src/modules/explore/screens/      ExploreScreen
src/modules/activities/screens/   RecordHubScreen, RecordPrepareScreen, RecordingScreen, RecordMapFullscreenScreen,
                                  RecordSummaryScreen, RecordRecoveryScreen, ManualActivityScreen, ImportActivityScreen,
                                  ActivityListScreen, ActivityDetailScreen, ActivityEditScreen, ActivitySplitsScreen,
                                  ActivityChartsScreen, ActivityExportScreen
src/modules/gym/screens/          GymDashboardScreen, ExerciseLibraryScreen, ExerciseDetailScreen, FavoriteExercisesScreen,
                                  ProgramListScreen, ProgramBuilderScreen, ProgramDetailScreen, ProgramEditScreen,
                                  StartSessionScreen, GymSessionScreen, SessionSummaryScreen, GymHistoryScreen,
                                  GymProgressScreen, BodyMapScreen, GymSettingsScreen
src/modules/workouts/screens/     HomeWorkoutDashboardScreen, WorkoutDiscoverScreen, WorkoutGeneratorScreen,
                                  WorkoutDetailScreen, GuidedWorkoutPlayerScreen
src/modules/health/screens/       HealthHubScreen, HealthOverviewScreen, HeartRateScreen, HrvScreen, SleepScreen,
                                  StepsScreen, CaloriesScreen, OxygenScreen, BodyMetricsScreen, BloodPressureScreen,
                                  BodyTemperatureScreen, HealthTimelineScreen, DataSourcesScreen
src/modules/nutrition/screens/    NutritionDashboardScreen, FoodSearchScreen, FoodDetailScreen, FoodLogScreen, HydrationScreen
src/modules/insights/screens/     InsightsOverviewScreen, ReadinessScreen, TrainingLoadScreen, SleepAnalysisScreen,
                                  RecommendationsScreen
src/modules/social/screens/       FeedScreen, ComposePostScreen, PostDetailScreen, CommentsScreen, SearchScreen,
                                  ClubListScreen, ClubDetailScreen, ChallengeListScreen, ChallengeDetailScreen,
                                  LeaderboardScreen, ReportBlockScreen
src/modules/devices/screens/      DeviceListScreen, ConnectDeviceScreen, DeviceDetailScreen, DevicePermissionsScreen
src/modules/goals/screens/        GoalListScreen, CreateGoalScreen, GoalDetailScreen
src/modules/notifications/screens/ NotificationCenterScreen, NotificationPreferencesScreen
src/modules/profile/screens/      ProfileOverviewScreen, EditProfileScreen, MeasurementsScreen, AchievementsScreen,
                                  FollowersScreen, ProfilePrivacyScreen, MedicalIdScreen
src/modules/settings/screens/     SettingsHomeScreen, LanguageSettingsScreen, UnitsSettingsScreen, AppearanceSettingsScreen,
                                  PrivacySettingsScreen, NotificationSettingsScreen, DataSettingsScreen,
                                  AccountSettingsScreen, AboutScreen, DeveloperScreen
src/modules/emergency/screens/    EmergencyHomeScreen, EmergencyContactsScreen, SosCountdownScreen
```

Aturan: tidak ada layar yang boleh dibuat tanpa file `*Screen.tsx` di folder ini, tanpa route `app/**` yang me-re-export-nya, dan tanpa `__tests__/<Nama>Screen.test.tsx`.

## 2.11 DETAIL API ROUTES DAN KONTRAK FILE SERVER

> v3.4: katalog endpoint lengkap, struktur `src/server/`, dan acceptance fullstack ada di 2.8.3. Helper di `app/api/_shared/` boleh tetap dipakai, tetapi logika bisnis ditempatkan di `src/server/`.

API Routes adalah bagian repository Expo, bukan service Go, bukan Express/Nest server terpisah, dan bukan proses server di Expo Go pada ponsel. File API menggunakan handler Expo Router yang sesuai versi SDK. Struktur server minimum:

```text
app/api/
├── _shared/
│   ├── auth.ts             # verify Clerk bearer token; return verified subject
│   ├── errors.ts           # stable error code -> HTTP status mapping
│   ├── response.ts         # success/error envelope + requestId
│   ├── validation.ts       # parse Zod input safely
│   ├── rate-limit.ts       # adapter; fail-safe policy
│   ├── ownership.ts        # resource ownership and visibility checks
│   ├── audit.ts            # privacy-safe audit event
│   ├── env.ts              # server-only env schema
│   └── cors.ts             # allowed origins/methods/headers
├── health+api.ts
├── webhooks/clerk+api.ts
└── v1/                     # route handlers grouped by resource
```

Kontrak handler setiap file:
1. Export HTTP method function dengan signature resmi Expo Router API Routes.
2. Buat `requestId`; jangan log body sensitif.
3. Untuk route privat, panggil `requireAuth(request)`; jangan menerima user ID dari body sebagai identitas.
4. Parse params/query/body memakai Zod; tolak unknown/oversized payload bila sesuai.
5. Panggil use-case server-side; jangan meletakkan aturan bisnis besar di handler.
6. Lakukan authorization dan visibility check untuk setiap resource.
7. Return response envelope konsisten: `{ data, meta }` atau `{ error: { code, messageKey, details? }, requestId }`; `messageKey` dipetakan ke L10N client.
8. Jangan mengembalikan stack trace, env, token, internal host, atau PII yang tidak diperlukan.
9. Tambahkan test untuk success, invalid input, unauthenticated, forbidden, not found, rate limited, provider failure, and idempotent retry.
10. Jika suatu endpoint memerlukan cloud persistence yang belum disiapkan, jangan mengklaim endpoint berfungsi; tandai dependency dan jangan membuat in-memory database sebagai substitusi produksi.

### Server-only module separation

`src/server/` (bila dipakai) hanya boleh berisi kode server yang aman di-import oleh API Routes: Clerk verifier, server use-cases, cloud persistence adapter yang sudah disetujui, rate limit adapter, webhook verification. Pastikan tidak diimpor ke bundle mobile. Jika konfigurasi bundler tidak menjamin pemisahan, letakkan helper server di `app/api/_shared/` saja. Jangan import `src/db/client.ts` ke server.

## 2.12 FILE CONTENT BLUEPRINTS — IMPLEMENTASI NYATA, BUKAN SEKADAR TREE

AI harus mengisi file-file utama dengan implementasi berikut. Nama package/API wajib dicocokkan dengan versi Expo SDK dan Clerk yang benar-benar terpasang.

### `src/db/client.ts`
- Export tipe `AppDatabase` dan fungsi `getDatabase()` async.
- Buka satu database aplikasi bernama `sehatku.db` melalui `expo-sqlite`.
- Aktifkan foreign keys dan konfigurasi SQLite yang kompatibel; inisialisasi sekali dan tangani race condition saat beberapa screen meminta DB bersamaan.
- Jalankan migration sebelum repository dipakai; sediakan `closeDatabaseForTests()` hanya untuk test.
- Jangan melakukan seed besar atau query blocking pada import-time.

### `supabase/migrations/` (SQL) dan `src/db/schema/` (Drizzle)
- v3.4: SQL berada di `database/` (11.4F-A); `src/db/migrations/` hanya runner/integrity/recovery.
- Definisikan schema per domain: `identity.schema.ts`, `profile.schema.ts`, `localization.schema.ts`, `activity.schema.ts`, `gym.schema.ts`, `health.schema.ts`, `nutrition.schema.ts`, `social-cache.schema.ts`, `sync.schema.ts`, `system.schema.ts`.
- Gunakan UUID string primary key; foreign keys; `created_at`, `updated_at` UTC ISO-8601; `deleted_at` untuk tombstone bila sync; index pada `user_id`, `created_at`, status, dan foreign keys.
- Tambahkan `schema_version`/migration journal; migrations harus aman untuk database yang sudah berisi data.
- Buat `docs/SQLITE_DATABASE.md` berisi ERD, migration policy, backup/export, reset dev-only, data retention, dan troubleshooting.

### `src/lib/sync/`
- `outbox.repository.ts`: ambil operasi pending berurutan dan lock lease.
- `sync.service.ts`: batch push/pull, idempotency, cursor, retry, conflict policy.
- `retry-policy.ts`: exponential backoff + jitter dan maksimum retry.
- `conflict-resolver.ts`: merge berdasarkan jenis data; jangan memakai satu strategi untuk semua tabel.
- `sync.types.ts`: operation envelope, cursor, conflict, sync state.
- `useSyncStatus.ts`: expose status offline/syncing/error/lastSynced.
- Sync tidak boleh mengirim data kesehatan tanpa consent scope dan user authorization.

### `src/i18n/index.ts` dan locale resources
- Inisialisasi i18next satu kali sebelum screen tampil.
- Resource `id` dan `en` harus punya namespace dan key parity 100%.
- Expose typed `t()` melalui react-i18next; gunakan `formatters.ts` untuk locale date/number/unit.
- `changeLanguage()` harus mengubah UI langsung, menyimpan preferensi di SQLite, dan menangani kegagalan penyimpanan tanpa membuat UI crash.
- Buat script `scripts/check-i18n.ts` yang membandingkan key secara rekursif dan mendeteksi key kosong/duplikat.

### `src/app-providers/AppProviders.tsx`
- Mengkomposisikan ClerkProvider, I18nProvider, ThemeProvider, QueryProvider, gesture/safe-area provider sesuai kebutuhan.
- Urutan provider harus sesuai dependency; jangan membuat provider ganda.
- Menyediakan boot state agar route tidak render sebelum auth/locale/database siap.

### `src/lib/api/client.ts`
- Typed fetch wrapper untuk API Routes; inject Clerk token dari session aktif, base URL tervalidasi, timeout/abort, request ID, JSON serialization, parse error envelope, retry hanya untuk operasi aman/idempotent.
- Jangan menyimpan secret server di client; jangan retry POST non-idempotent tanpa idempotency key.

### `app/api/_shared/auth.ts`
- Server-only Clerk token verification dengan SDK resmi yang kompatibel runtime.
- Mengambil verified subject/user ID hanya dari hasil verifikasi.
- Menghasilkan error 401/403 konsisten; tidak menerima user ID dari client sebagai bukti identitas.
- Test token missing, malformed, expired, wrong issuer/audience, and valid user.

### `src/modules/<domain>/services/*.service.ts`
- Implementasikan use-case domain dengan input/output typed; repository di-inject atau diimpor melalui boundary yang jelas; operasi multi-record memakai transaction.
- Return error code stabil yang dapat dipetakan ke L10N; jangan throw string bahasa natural untuk business error.
- Pure calculation dipisahkan agar mudah diuji.

### `README.md`
Harus berisi urutan setup nyata: cek Node/package manager; install dependency; isi `.env`; jalankan Expo; jalankan lint/typecheck/test; cara menjalankan API Routes dalam mode yang didukung; cara membuat development build jika native modules dibutuhkan; cara memeriksa SQLite/migrations; cara build EAS; troubleshooting. Jelaskan fitur apa yang dapat dicoba di Expo Go dan apa yang memerlukan development build/perangkat fisik.

## 2.13 MATRIKS ROUTE ↔ SCREEN ↔ MODULE ↔ TEST

Setiap halaman yang ditambahkan harus punya keterlacakan. Contoh minimum:

| Route | Screen/domain owner | Repository/data source | Test wajib |
|---|---|---|---|
| `(tabs)/index` | `home/HomeScreen` + dashboard service | profile/activity/health repositories | loading, empty, offline, summary calculation |
| `activities/record/[type]` | `activities/RecordingScreen` | activity repository + location adapter | permission, pause/resume, GPS gap, recovery |
| `activities/[activityId]` | `ActivityDetailScreen` | activity repository | ownership, missing activity, streams/splits |
| `gym/index` | `GymDashboardScreen` | gym/program/session repositories | empty program, active session recovery |
| `gym/sessions/[sessionId]` | `GymSessionScreen` | gym session repository | set log, autosave, timer, duplicate tap |
| `workouts/create` | `HomeWorkoutBuilderScreen` | exercise repository + generator service | equipment/time/level constraints |
| `health/index` | `HealthHubScreen` | health repository + source adapters | no permission, no data, deduplication |
| `insights/index` | `InsightsScreen` | insight service/cache | insufficient data, score bounds, explanation keys |
| `community/index` | `CommunityFeedScreen` | cloud API/cache only | pagination, block, moderation, offline cache |
| `settings/language` | `LanguageSettingsScreen` | localization preference repository | live language switch, persistence, fallback |

Tambahkan matriks untuk semua route lain pada saat implementasi; jangan menganggap route sudah selesai hanya karena file `.tsx` sudah dibuat.

## 2.14 URUTAN PEMBENTUKAN FILE DAN VALIDASI STRUKTUR

AI coding agent wajib bekerja dengan urutan berikut:
1. **Inventory:** tampilkan tree aktual, file config, package manager, route root, SDK, dependencies, existing components, existing database, tests. Jangan mengubah file pada langkah ini.
2. **Gap analysis:** bandingkan tree aktual dengan Bagian 2.8; kategorikan `reuse`, `extend`, `create`, `defer`, `not applicable`. Jelaskan alasan setiap kategori.
3. **Foundation:** lengkapi config/provider/theme/i18n/types/error handling; app harus tetap bisa start.
4. **Data layer:** implement SQLite client, migrations, schema, seed, repository, test migration; verifikasi persistence setelah restart.
5. **Domain layer:** implement types, Zod schemas, services, repositories, hooks, unit tests per domain.
6. **UI layer:** implement reusable UI dan screens; seluruh text melalui i18n; accessibility + loading/data/empty/error/offline states.
7. **API layer:** implement API Routes hanya untuk use-case yang benar-benar membutuhkan server; auth verification, authorization, schema, rate limit, tests; jangan mengarang database cloud.
8. **Integration:** sambungkan screens dengan hooks/repositories; jalankan integration tests dan E2E.
9. **Documentation:** update README, ERD, API, L10N, privacy, runbooks, decision log.
10. **Audit akhir:** `npx expo-doctor`, `npx tsc --noEmit`, lint, format check, i18n parity, unit/integration tests; laporkan file yang belum dibuat dan alasan/dependency.

**Larangan:** jangan menghasilkan ratusan file kosong hanya untuk mencocokkan tree; jangan membuat file dengan isi `export {}` sebagai placeholder; jangan mengklaim semua modul selesai jika hanya route stub; jangan membuat data mock seolah-olah data real; jangan menghapus kode existing yang berfungsi tanpa persetujuan.


## 2.15 SPESIFIKASI FOLDER `smart-ai/` — SMART INSIGHTS ENGINE SUPER LENGKAP

### 2.15.1 Status dan batas arsitektur folder

`smart-ai/` adalah folder yang sudah ada pada workspace dan **tidak boleh diasumsikan kosong, tidak boleh dihapus, dipindahkan, diganti nama, atau ditimpa**. Sebelum implementasi, agent wajib menginventarisasi seluruh isi aktualnya: tree, file tersembunyi, `package.json`, lockfile, `tsconfig`, README, source code, test, model/artifact, runtime, entry point, dependency, dan riwayat perubahan yang tersedia. Buat laporan `docs/architecture/smart-ai-audit.md` dan catat keputusan integrasi di `docs/DECISIONS.md`.

Spesifikasi di bawah adalah **target isi yang harus dicapai melalui reuse/extend/create**, bukan izin untuk menghapus struktur existing. Jika folder existing memiliki fungsi lain, jangan memaksakan struktur ini; laporkan konflik dan minta keputusan pemilik. Pertahankan file yang berfungsi dan buat pemetaan `existing path -> target responsibility`.

Kontrak arsitektur:
1. `smart-ai/` berperan sebagai **library/domain engine TypeScript** untuk Smart Insights yang dapat dipanggil aplikasi `vitesync/`; bukan aplikasi mobile kedua, bukan backend kedua, dan bukan microservice.
2. Tidak boleh membuat server Python/FastAPI, Flask, Pydantic service, Node server mandiri, worker server permanen, database server, atau endpoint HTTP sendiri di dalam `smart-ai/`.
3. Semua algoritma inti harus dapat dijalankan sebagai fungsi TypeScript yang deterministik, teruji, dan sebisa mungkin pure (input -> output), tanpa akses langsung ke SQLite, filesystem, network, React Native UI, Clerk, atau secret.
4. I/O dilakukan oleh adapter di sisi pemanggil (`vitesync/src/modules/insights/` dan/atau Expo Router API Routes). Library menerima data terstruktur yang sudah divalidasi, bukan membuka database atau mengambil data pengguna sendiri.
5. Pisahkan algoritma statistik/fitness yang deterministik dari AI generatif/LLM. Produk inti tidak boleh bergantung pada LLM, API key berbayar, atau internet agar readiness, training load, dan insight dasar tetap berfungsi offline.
6. Jangan mengklaim model machine learning jika implementasinya hanya rule-based/statistical. Beri nama sesuai metode yang benar dan jelaskan batasan.
7. Tidak ada data pengguna nyata, health sample, koordinat GPS, token, credential, API key, atau file database di repository `smart-ai/`.
8. Semua kalkulasi harus menyatakan `algorithmVersion`, `inputWindow`, `generatedAt` (ditambahkan orchestration layer), `dataQuality`, `confidence/limitations`, `evidence`, dan translation keys untuk penjelasan.
9. Library harus kompatibel dengan TypeScript/runtime yang benar-benar digunakan proyek Expo. Jangan mengimpor modul Node-only (`fs`, `path`, `worker_threads`, `child_process`, `crypto` Node-only, `net`, `http`) ke entry point yang dipakai mobile.
10. Jika komputasi berat membutuhkan worker, sediakan interface abstrak dan implementasi hanya jika runtime Expo target mendukungnya. Fallback synchronous/asynchronous TypeScript tetap harus ada dan diuji.
11. Jangan mengintegrasikan folder ini sebelum audit dependency, license, build output, package resolution, dan bundle compatibility selesai.
12. Semua folder dan file dalam tree target harus mempunyai implementasi, ekspor, test, dan alasan keberadaan. Tandai file `deferred` bila fiturnya belum menjadi scope; jangan membuat placeholder kosong.

### 2.15.2 Target folder tree `smart-ai/`

Gunakan struktur ini sebagai target modular. Sesuaikan dengan isi existing setelah audit; jangan membuat duplikasi jika tanggung jawab serupa sudah tersedia.

```text
smart-ai/
├── README.md
├── CHANGELOG.md
├── LICENSE                                  # hanya sesuai lisensi yang disetujui pemilik
├── package.json                             # package library/workspace bila memang diperlukan
├── tsconfig.json
├── tsconfig.build.json
├── tsconfig.test.json
├── .gitignore
├── .npmignore                               # bila package dipublikasikan/di-pack
├── .editorconfig                            # boleh merujuk aturan root
├── vitest.config.ts                         # atau test runner existing yang kompatibel
├── eslint.config.js                         # bila konfigurasi lint lokal diperlukan
├── prettier.config.js                       # opsional; hindari konflik root
├── docs/
│   ├── README.md
│   ├── ARCHITECTURE.md
│   ├── DATA_CONTRACTS.md
│   ├── ALGORITHM_CATALOG.md
│   ├── ALGORITHM_RATIONALE.md
│   ├── INPUT_REQUIREMENTS.md
│   ├── DATA_QUALITY.md
│   ├── CONFIDENCE_AND_LIMITATIONS.md
│   ├── SAFETY_AND_NON_DIAGNOSIS.md
│   ├── VERSIONING_AND_COMPATIBILITY.md
│   ├── BENCHMARKS.md
│   ├── TEST_STRATEGY.md
│   └── DECISIONS.md
├── src/
│   ├── index.ts                             # public API barrel; hanya ekspor yang disetujui
│   ├── version.ts                           # package + algorithm catalog version
│   ├── constants/
│   │   ├── index.ts
│   │   ├── algorithm-versions.ts
│   │   ├── units.ts
│   │   ├── time-windows.ts
│   │   ├── score-ranges.ts
│   │   └── quality-thresholds.ts
│   ├── core/
│   │   ├── result.ts                        # Result/Outcome type tanpa throw string
│   │   ├── errors.ts                        # error code stabil
│   │   ├── validation.ts                    # helper validasi domain
│   │   ├── numeric.ts                       # finite/clamp/round/safe arithmetic
│   │   ├── statistics.ts                    # median, MAD, mean, stddev, quantile
│   │   ├── time-series.ts                   # sorting, resampling, gaps, windows
│   │   ├── units.ts                         # konversi unit teruji
│   │   ├── date-time.ts                     # UTC/window boundaries tanpa local-time ambiguity
│   │   └── deterministic.ts                 # aturan determinisme dan seed test
│   ├── contracts/
│   │   ├── common.contract.ts               # timestamps, IDs, source provenance
│   │   ├── user-baseline.contract.ts        # baseline minimal dan jendela referensi
│   │   ├── health-sample.contract.ts        # HR, HRV, SpO2, sleep, stress, hydration
│   │   ├── activity.contract.ts             # sesi, durasi, jarak, elevasi, intensitas
│   │   ├── workout.contract.ts              # set, reps, load, RPE/RIR bila tersedia
│   │   ├── sleep.contract.ts                # sleep session/stage/quality
│   │   ├── goal.contract.ts                 # tujuan, horizon, constraints
│   │   ├── context.contract.ts              # umur opsional, preferensi, keterbatasan yang disetujui
│   │   ├── insight-output.contract.ts       # score, evidence, explanation, limitations
│   │   └── index.ts
│   ├── schemas/
│   │   ├── common.schema.ts                 # Zod schema common
│   │   ├── readiness-input.schema.ts
│   │   ├── sleep-input.schema.ts
│   │   ├── training-load-input.schema.ts
│   │   ├── recovery-input.schema.ts
│   │   ├── anomaly-input.schema.ts
│   │   ├── recommendation-input.schema.ts
│   │   ├── forecast-input.schema.ts
│   │   ├── weekly-summary-input.schema.ts
│   │   ├── coach-context.schema.ts
│   │   └── index.ts
│   ├── quality/
│   │   ├── completeness.ts                 # persentase field wajib tersedia
│   │   ├── freshness.ts                    # umur data dan staleness
│   │   ├── consistency.ts                  # konflik unit/range/timestamp
│   │   ├── outliers.ts                     # quality flags, bukan diagnosis
│   │   ├── source-reliability.ts            # kualitas sumber berdasarkan metadata
│   │   ├── coverage.ts                     # cakupan window dan missing intervals
│   │   ├── score.ts                        # kualitas gabungan dengan alasan transparan
│   │   └── __tests__/
│   ├── baselines/
│   │   ├── baseline.types.ts
│   │   ├── baseline.service.ts
│   │   ├── rolling-baseline.ts              # 7/14/30/42/90 hari bila cukup data
│   │   ├── personal-normalization.ts         # dibandingkan terhadap baseline individu
│   │   ├── baseline-eligibility.ts           # kapan baseline layak dipakai
│   │   └── __tests__/
│   ├── algorithms/
│   │   ├── readiness/
│   │   │   ├── readiness.algorithm.ts
│   │   │   ├── readiness.weights.ts
│   │   │   ├── readiness.factors.ts
│   │   │   ├── readiness.level.ts
│   │   │   ├── readiness.explanation.ts
│   │   │   └── __tests__/
│   │   ├── sleep/
│   │   │   ├── sleep-duration.algorithm.ts
│   │   │   ├── sleep-regularity.algorithm.ts
│   │   │   ├── sleep-stages.algorithm.ts
│   │   │   ├── sleep-debt.algorithm.ts
│   │   │   ├── sleep-trend.algorithm.ts
│   │   │   └── __tests__/
│   │   ├── training-load/
│   │   │   ├── session-load.algorithm.ts
│   │   │   ├── trimp-banister.algorithm.ts
│   │   │   ├── trimp-edwards.algorithm.ts
│   │   │   ├── acute-load.algorithm.ts
│   │   │   ├── chronic-load.algorithm.ts
│   │   │   ├── tsb.algorithm.ts
│   │   │   ├── acute-chronic-ratio.algorithm.ts
│   │   │   ├── monotony-strain.algorithm.ts
│   │   │   ├── training-status.algorithm.ts
│   │   │   └── __tests__/
│   │   ├── recovery/
│   │   │   ├── recovery-estimate.algorithm.ts
│   │   │   ├── recovery-trend.algorithm.ts
│   │   │   ├── fatigue-indicators.algorithm.ts
│   │   │   └── __tests__/
│   │   ├── anomaly/
│   │   │   ├── robust-zscore.algorithm.ts
│   │   │   ├── median-mad.algorithm.ts
│   │   │   ├── ewma.algorithm.ts
│   │   │   ├── cusum.algorithm.ts
│   │   │   ├── rule-flags.algorithm.ts
│   │   │   ├── multivariate-outlier.algorithm.ts # hanya jika implementasi dan validasi nyata tersedia
│   │   │   ├── anomaly-severity.ts
│   │   │   └── __tests__/
│   │   ├── recommendation/
│   │   │   ├── recommendation.engine.ts
│   │   │   ├── workout-type.selector.ts
│   │   │   ├── duration.selector.ts
│   │   │   ├── intensity.selector.ts
│   │   │   ├── heart-rate-zone.selector.ts
│   │   │   ├── goal-alignment.ts
│   │   │   ├── constraint-filter.ts
│   │   │   ├── safety-filter.ts
│   │   │   ├── recommendation-ranking.ts
│   │   │   └── __tests__/
│   │   ├── forecast/
│   │   │   ├── weight-trend.algorithm.ts
│   │   │   ├── linear-regression.algorithm.ts
│   │   │   ├── forecast-interval.ts
│   │   │   ├── target-date-estimator.ts
│   │   │   └── __tests__/
│   │   ├── weekly/
│   │   │   ├── weekly-volume.algorithm.ts
│   │   │   ├── weekly-consistency.algorithm.ts
│   │   │   ├── weekly-summary.algorithm.ts
│   │   │   └── __tests__/
│   │   └── activity-analysis/
│   │       ├── pace-analysis.algorithm.ts
│   │       ├── split-analysis.algorithm.ts
│   │       ├── elevation-analysis.algorithm.ts
│   │       ├── heart-rate-zone-analysis.ts
│   │       ├── training-effect.algorithm.ts
│   │       └── __tests__/
│   ├── explainability/
│   │   ├── evidence-builder.ts              # nilai input, window, source refs
│   │   ├── factor-contribution.ts            # kontribusi tanpa klaim kausal berlebihan
│   │   ├── explanation-keys.ts              # key L10N id/en, bukan kalimat hardcoded
│   │   ├── limitation-builder.ts
│   │   ├── confidence-estimator.ts
│   │   └── __tests__/
│   ├── safety/
│   │   ├── non-diagnostic-guard.ts           # cegah bahasa diagnosis
│   │   ├── recommendation-guard.ts           # batas intensitas dan larangan unsafe
│   │   ├── insufficient-data.guard.ts
│   │   ├── medical-escalation.copy.ts        # translation keys; bukan diagnosis
│   │   ├── contraindication.contract.ts     # hanya batasan yang dinyatakan user/tenaga profesional
│   │   └── __tests__/
│   ├── services/
│   │   ├── insight-engine.service.ts         # orchestrator domain murni
│   │   ├── readiness.service.ts
│   │   ├── sleep-analysis.service.ts
│   │   ├── training-load.service.ts
│   │   ├── recovery.service.ts
│   │   ├── anomaly.service.ts
│   │   ├── recommendation.service.ts
│   │   ├── forecast.service.ts
│   │   ├── weekly-summary.service.ts
│   │   ├── activity-analysis.service.ts
│   │   └── __tests__/
│   ├── adapters/
│   │   ├── index.ts                         # hanya interface; adapter app berada di vitesync
│   │   ├── clock.adapter.ts                 # injectable clock untuk test
│   │   └── compute.adapter.ts               # optional compute strategy interface
│   ├── fixtures/
│   │   ├── synthetic/
│   │   │   ├── healthy-baseline.fixture.ts
│   │   │   ├── low-data.fixture.ts
│   │   │   ├── missing-sleep.fixture.ts
│   │   │   ├── irregular-hrv.fixture.ts
│   │   │   ├── high-training-load.fixture.ts
│   │   │   ├── gps-gap.fixture.ts
│   │   │   └── noisy-sensor.fixture.ts
│   │   └── generators/
│   │       ├── health-sample.generator.ts
│   │       ├── activity.generator.ts
│   │       └── time-series.generator.ts
│   ├── benchmarks/
│   │   ├── readiness.bench.ts
│   │   ├── training-load.bench.ts
│   │   ├── anomaly.bench.ts
│   │   └── large-time-series.bench.ts
│   └── __tests__/
│       ├── public-api.test.ts
│       ├── deterministic-output.test.ts
│       ├── timezone-boundaries.test.ts
│       ├── unit-conversions.test.ts
│       ├── malformed-input.test.ts
│       ├── privacy-no-payload-leak.test.ts
│       └── regression-catalog.test.ts
└── examples/
    ├── readiness.example.ts
    ├── training-load.example.ts
    └── anomaly.example.ts
```

Tree tersebut bukan target jumlah file yang harus dipaksakan. Modul yang tidak dipakai atau tidak tervalidasi boleh `deferred`, tetapi status, alasan, dan dependency-nya harus tercatat. Jangan membuat `multivariate-outlier.algorithm.ts` yang mengklaim Isolation Forest bila implementasi, training/parameterization, validasi, dan test belum benar-benar tersedia.

### 2.15.3 Kontrak isi file dan folder utama

| Path | Tanggung jawab implementasi wajib | Test/bukti |
|---|---|---|
| `package.json` | Nama package internal yang unik, versi, `type`, `main`/`exports`, scripts lint/typecheck/test/build, dependencies minimal; jangan menambah publish step tanpa izin | `npm pack --dry-run` bila relevan, dependency audit |
| `tsconfig.json` | Strict mode, target/module yang kompatibel Expo, no implicit any, no unchecked indexed access bila kompatibel | `tsc --noEmit` |
| `tsconfig.build.json` | Build hanya public source, tidak memasukkan test/fixture | Build dan inspect output |
| `src/index.ts` | Public API eksplisit, tidak mengekspor internal helper atau fixture | Public API contract test |
| `src/version.ts` | Package version dan daftar versi algoritma | Version consistency test |
| `core/` | Numerik aman, statistik, unit, waktu, hasil/error; tidak ada akses I/O | Boundary, precision, timezone tests |
| `contracts/` | Definisi input/output lengkap, satuan, nullability, provenance | Type and schema tests |
| `schemas/` | Runtime validation terhadap payload dari SQLite/API/device; batas array, angka finite, enum, timestamp | Valid/invalid/fuzz cases |
| `quality/` | Mengukur completeness, freshness, coverage, consistency dan kualitas sumber | Missing/stale/conflicting sample tests |
| `baselines/` | Menghitung baseline personal dari data yang cukup dan window yang terdokumentasi | Minimum sample, outlier, baseline drift |
| `algorithms/` | Rumus dan rule transparan, versi algoritma, input window, batas output | Unit/property/regression tests |
| `explainability/` | Evidence, factor contributions, confidence, limitations, L10N keys | Evidence completeness and translation-key tests |
| `safety/` | Guardrail output dan rekomendasi; tidak menghasilkan diagnosis | Forbidden-language and safety boundary tests |
| `services/` | Orkestrasi algoritma tanpa database/network/UI | Determinism and integration tests |
| `adapters/` | Interface dependency yang dapat di-inject; tidak mengimpor app | Import boundary tests |
| `fixtures/` | Data sintetis dan generator untuk skenario normal/edge | No real user data check |
| `benchmarks/` | Benchmark volume data realistis dan perangkat target | Baseline runtime/memory record |
| `docs/` | Rumus, asumsi, batas, sumber, versi, quality, keselamatan, cara integrasi | Review checklist dan doc parity |

### 2.15.4 Public API dan kontrak output wajib

Public API harus sempit dan stabil. Contoh bentuk konseptual (sesuaikan nama tipe dengan implementasi nyata):

```ts
export type InsightStatus =
  | "ready"
  | "insufficient_data"
  | "stale_data"
  | "invalid_input"
  | "not_available";

export interface InsightEvidence {
  metric: string;
  value: number | string | null;
  unit: string | null;
  sourceRef: string | null;
  measuredAt: string | null;
  windowStart: string;
  windowEnd: string;
  qualityFlags: string[];
}

export interface InsightResult<T> {
  status: InsightStatus;
  value: T | null;
  algorithmId: string;
  algorithmVersion: string;
  inputWindow: { start: string; end: string };
  dataQuality: {
    score: number | null;
    completeness: number;
    freshness: "fresh" | "aging" | "stale" | "unknown";
    flags: string[];
  };
  confidence: {
    level: "low" | "moderate" | "high" | "not_assessed";
    score: number | null;
    reasons: string[];
  };
  factors: Array<{
    key: string;
    direction: "positive" | "negative" | "neutral" | "unknown";
    contribution: number | null;
    explanationKey: string;
    explanationParams?: Record<string, string | number>;
  }>;
  evidence: InsightEvidence[];
  explanationKey: string;
  explanationParams?: Record<string, string | number>;
  limitationKeys: string[];
}
```

Ketentuan:
- Output selalu membawa status; `null` bukan angka nol dan bukan berarti data normal.
- Skor readiness yang sah dibatasi 0–100 dan level ditentukan dari threshold yang terdokumentasi serta versioned.
- `confidence.score` tidak boleh dipresentasikan sebagai probabilitas klinis jika tidak dikalibrasi terhadap outcome nyata.
- Evidence hanya menyertakan referensi record dan data minimum yang diperlukan; jangan menyalin seluruh sampel kesehatan atau GPS ke payload insight.
- Output tidak boleh berisi string UI satu bahasa; gunakan translation keys dan parameter.
- Input dan output harus serializable tanpa class instance, Date object yang ambigu, NaN, Infinity, undefined, atau BigInt.
- Semua nilai numeric harus finite; pembagian nol, window kosong, dan overflow harus menghasilkan status/error yang jelas.
- Hasil harus reproducible dari input, versi algoritma, konfigurasi, dan waktu evaluasi yang sama.

### 2.15.5 Rincian algoritma Smart Insights

#### A. Personal baseline engine
- Menghasilkan baseline HR resting, HRV, sleep duration/regularity, aktivitas, training load, dan metrik lain hanya dari data yang tersedia serta diizinkan.
- Sediakan window 7/14/30/42/90 hari sebagai konfigurasi; bukan berarti semua window otomatis dipakai untuk semua metrik.
- Tentukan minimum sample count, coverage minimum, freshness, missing-day handling, outlier policy, dan warm-up period per metrik.
- Gunakan median/MAD atau statistik robust ketika distribusi/outlier membuat mean/stddev tidak stabil.
- Simpan baseline window, jumlah sampel, metode, versi, tanggal kalkulasi, dan quality flags.
- Jangan menghitung baseline jika sampel terlalu sedikit, sumber bercampur tidak sebanding, unit tidak konsisten, atau data terlalu stale.
- Baseline personal bukan diagnosis atau reference range klinis.

#### B. Readiness score
- Input kandidat: HRV relatif terhadap baseline personal, resting HR relatif baseline, tidur (durasi/kualitas/regularitas), beban latihan terbaru, stres, hidrasi bila ada.
- Setiap faktor memiliki bobot versioned, normalisasi, arah kontribusi, missing-data policy, clipping, dan penjelasan.
- Bobot harus dinormalisasi ulang ketika sebagian faktor tidak tersedia; jangan menganggap missing = normal.
- Output 0–100 hanya jika minimum data/quality threshold tercapai; selain itu `insufficient_data`.
- Tampilkan faktor yang menaikkan/menurunkan skor dan evidence window, bukan hanya angka tunggal.
- Jelaskan bahwa readiness adalah indikator kebugaran non-medis, bukan izin medis untuk berolahraga.
- Test boundary 0/100, semua data hilang, faktor ekstrem, data stale, unit mismatch, dan perubahan versi bobot.

#### C. Sleep analysis
- Pisahkan durasi total, waktu di tempat tidur, sleep efficiency, onset, wake after sleep onset, regularity, stage distribution, dan sleep debt.
- Definisikan bagaimana overlap stage/session ditangani dan bagaimana data dari beberapa device dideduplikasi.
- Jangan menyimpulkan stage tidur jika sumber tidak mengirimkannya.
- Sleep debt adalah estimasi berbasis target personal yang dinyatakan atau asumsi yang ditampilkan; jangan menetapkan kebutuhan tidur klinis individual tanpa dasar.
- Beri quality flag untuk perkiraan wearable, missing interval, timezone shift, dan sesi lintas tengah malam.
- Sediakan weekly trend dan perbandingan dengan baseline pribadi.

#### D. Training load
- Implementasikan metode yang benar-benar dipilih: session RPE load, TRIMP Banister, TRIMP Edwards, atau metode lain yang terdokumentasi.
- Jelaskan input yang wajib: durasi, HR zones, resting/max HR atau RPE; jangan menghitung TRIMP seolah akurat jika input tidak ada.
- ATL/acute load dan CTL/chronic load harus mendefinisikan window, smoothing/decay constant, penanganan hari tanpa latihan, dan timezone.
- TSB dihitung dari definisi yang dinyatakan (mis. CTL - ATL sesuai konvensi proyek) dan diberi keterangan bahwa model bersifat estimasi.
- Acute:chronic ratio tidak boleh ditampilkan sebagai prediksi cedera yang pasti; jelaskan kontroversi dan keterbatasan model.
- Training monotony/strain hanya ditampilkan bila data harian cukup dan definisinya terdokumentasi.
- Jangan menyebut hasil sebagai diagnosis overtraining atau cedera.

#### E. Recovery estimation
- Menggabungkan training load, session duration/intensity, sleep, HRV/resting HR bila tersedia, dan self-reported fatigue bila pengguna memilih memasukkannya.
- Jangan memberi angka waktu pemulihan presisi palsu; output berupa rentang/kategori dengan confidence dan limitations.
- Sediakan model rule-based versioned dan baseline pembanding.
- Bila data bertentangan atau tidak lengkap, tampilkan `not_available` atau confidence rendah.

#### F. Anomaly detection
- Robust z-score/median-MAD, EWMA, CUSUM, dan rule flags boleh dipakai jika setiap metode memiliki alasan, parameter, dan test.
- Pisahkan data-quality anomaly (sensor spike, duplicate, impossible timestamp) dari physiological trend flag.
- Aturan threshold harus sangat hati-hati, kontekstual, dan tidak mendiagnosis. Jangan menampilkan label penyakit.
- Hindari alarm tunggal dari satu sampel; tentukan persistence, repeat confirmation, baseline eligibility, dan source reliability.
- Severity `info`, `caution`, `urgent_attention` hanya boleh dipakai dengan copy yang telah direview. Untuk kondisi yang berpotensi gawat, arahkan pengguna ke layanan kesehatan/darurat setempat tanpa mencoba diagnosis.
- Jangan mengarang threshold klinis universal. Jika threshold khusus digunakan, dokumentasikan sumber, populasi, unit, validasi, dan review date.
- False positive/false negative harus diukur atau keterbatasannya dinyatakan.

#### G. Recommendation engine
- Input: readiness, training load, tujuan, jadwal, preferensi, riwayat latihan, alat, durasi yang tersedia, dan batasan yang dinyatakan pengguna.
- Pipeline: validate -> assess quality -> apply safety constraints -> generate candidates -> score/rank -> explain -> validate final output.
- Rekomendasi harus memiliki jenis sesi, durasi/rentang, intensitas, target effort/zona bila data mendukung, tujuan, alasan, dan limitations.
- Jangan menyarankan latihan yang bertentangan dengan batasan pengguna atau memberi instruksi medis/dosis obat.
- Jika data kurang, tampilkan opsi umum berintensitas rendah atau minta pengguna melengkapi data; jangan memaksa rekomendasi personal.
- Hindari rekomendasi berat berturut-turut tanpa mempertimbangkan beban dan recovery.
- User dapat mengabaikan rekomendasi; jangan mengunci aktivitas atau mengubah jadwal tanpa persetujuan.

#### H. Forecast
- Weight trend/forecast hanya bila tersedia cukup sampel berkualitas, rentang waktu memadai, dan pola tidak terlalu sparse.
- Gunakan robust trend atau regresi sederhana yang dijelaskan; jangan klaim deep learning.
- Tampilkan prediction interval/rentang, bukan tanggal pasti. Sertakan uncertainty, window, jumlah sampel, dan asumsi.
- Jangan mempromosikan penurunan berat ekstrem, target tidak aman, atau prediksi yang dapat mendorong perilaku makan berbahaya.
- Bila sampel tidak cukup atau tren tidak stabil, status `insufficient_data`.

#### I. Weekly summary dan activity analysis
- Weekly volume, consistency, streak, activity distribution, pace/split, elevation, HR zones, dan training effect dihitung dari data yang benar-benar tersedia.
- Week boundary mengikuti preferensi locale/setting, tetapi timestamp disimpan UTC dan zona pengguna dipakai hanya untuk agregasi tampilan yang jelas.
- Pace/speed hanya dihitung jika jarak dan durasi valid; tangani GPS pauses, auto-pause, stationary points, dan outlier.
- Jangan menyimpulkan kalori presisi dari formula perkiraan; tampilkan estimasi dan sumber.
- Summary naratif dibangun dari translation keys dan fakta numerik yang bisa dilacak ke evidence.

### 2.15.6 Input contract, normalisasi, dan data provenance

Setiap input wajib mendokumentasikan:
- `userRef` pseudonymous/internal; jangan gunakan email/nama sebagai kunci algoritma.
- `sampleId` atau `sourceRecordRef` untuk deduplication/evidence.
- `metricType`, `value`, `unit`, `measuredAtUtc`, `sourceType`, `sourceDeviceRef`.
- `qualityFlags`, `isManual`, `isEstimated`, `isDeleted`, `consentScope`/authorization result dari boundary aplikasi.
- `timezone` hanya untuk window/calendar interpretation; nilai waktu kanonis tetap UTC.
- `algorithmContext` berisi config version dan feature availability, bukan secret.

Normalisasi:
1. Validasi schema sebelum hitung.
2. Konversi ke unit kanonis yang didefinisikan satu kali.
3. Urutkan time-series secara deterministik.
4. Deduplicate berdasarkan stable source key dan aturan source precedence yang terdokumentasi.
5. Tandai gap, duplicate, outlier, stale, implausible, dan low-quality sample.
6. Jangan diam-diam membuang data; kembalikan quality flags dan alasan filtering.
7. Batasi ukuran input dan jumlah sampel agar tidak menyebabkan memory/CPU exhaustion.
8. Jangan menggabungkan sampel yang maknanya berbeda (misalnya HR saat olahraga dengan resting HR) dalam satu baseline tanpa pemisahan konteks.

### 2.15.7 Explainability dan localization

- Semua hasil memiliki `explanationKey`, `factorKey`, `limitationKey`, `recommendationReasonKey`, dan parameter yang typed.
- Sediakan resource L10N yang dikonsumsi `vitesync/src/i18n/locales/{id,en}/insights.json`; jangan membuat sumber translation kedua yang tidak disinkronkan.
- `smart-ai/` boleh menyimpan katalog key/types, tetapi kalimat terjemahan final berada pada satu sumber localization yang disepakati.
- Tidak boleh ada kalimat UI hardcoded di algoritma.
- Jelaskan data yang digunakan, periode, faktor yang berkontribusi, data yang hilang, confidence, dan batas metode.
- Hindari bahasa kausal jika algoritma hanya menemukan korelasi.
- Penjelasan harus dapat diakses pengguna dan tidak mengungkap data sensitif yang tidak relevan.

### 2.15.8 Safety, privasi, dan penggunaan AI generatif

- Smart Insights bukan perangkat diagnosis, treatment, triage, atau pengganti tenaga kesehatan.
- Jangan memberi diagnosis, prediksi penyakit, dosis obat/suplemen, atau instruksi menghentikan/mengubah terapi.
- Jangan menyatakan seseorang aman berolahraga hanya berdasarkan readiness score.
- Jangan menyimpan data kesehatan mentah di log atau analytics event.
- Jangan mengirim health data ke LLM/provider eksternal tanpa consent eksplisit, tujuan jelas, minimisasi data, kebijakan retensi, dan persetujuan arsitektur.
- Fitur Coach Chat jika diaktifkan harus menjadi modul opsional terpisah dari algoritma inti, dengan policy filter, prompt/version management, refusal/escalation handling, source grounding, privacy redaction, rate limit, dan audit minimal. Jangan mengirim identifier langsung jika pseudonymous context cukup.
- Jawaban generatif tidak boleh mengubah data SQLite, target, program, atau jadwal tanpa konfirmasi pengguna.
- Bila provider AI tidak tersedia, semua fitur deterministik tetap bekerja.
- Jangan mengklaim “AI model trained on user data” bila tidak ada pipeline training/consent/governance yang nyata.

### 2.15.9 Integrasi `smart-ai/` ke `vitesync/`

Sebelum integrasi, agent harus:
1. Memeriksa apakah root workspace menggunakan npm/pnpm/yarn/bun dan mempertahankan package manager yang ada.
2. Memastikan versi TypeScript, Zod, test runner, module resolution, React Native/Expo, dan Node server runtime kompatibel.
3. Memilih satu strategi konsumsi: workspace package, TypeScript path alias, atau build artifact yang aman. Jangan mengaktifkan beberapa strategi sekaligus.
4. Memastikan Expo Metro dapat resolve package dan transpile source sesuai konfigurasi.
5. Memastikan public entry point tidak mengimpor test, fixture, benchmark, Node API, secrets, atau server-only modules.
6. Menambahkan import boundary test agar `smart-ai` tidak mengimpor `vitesync`, React Native UI, Clerk, SQLite, atau API route.
7. Menambahkan test aplikasi yang menguji adapter `vitesync/src/modules/insights/` terhadap input/output engine.
8. Menetapkan satu pemilik data: repository aplikasi mengambil data dari SQLite/API dan mengubahnya ke input contract; `smart-ai` hanya menghitung.
9. Menetapkan cache insight pada repository aplikasi/SQLite, termasuk algorithm version, input fingerprint, generated time, expiry, source refs, invalidation, dan consent.
10. Menetapkan pemanggilan lokal/offline untuk insight yang tidak memerlukan secret. Jika data lintas pengguna atau secret diperlukan, jalankan use-case melalui API Routes dan cloud persistence yang sudah disetujui.
11. Tidak pernah mengimpor SQLite client mobile ke API Routes atau mengasumsikan API Route dapat membuka database perangkat.
12. Mendokumentasikan integrasi dan keputusan di `docs/architecture/smart-ai-integration.md`.

Target adapter pada aplikasi (nama file dapat menyesuaikan struktur existing):

```text
vitesync/src/modules/insights/
├── index.ts
├── types/
│   ├── insight-view.types.ts
│   └── insight-query.types.ts
├── schemas/
│   └── insight-response.schema.ts
├── adapters/
│   ├── smart-ai.adapter.ts                 # satu boundary import ke package smart-ai
│   ├── health-input.mapper.ts              # SQLite records -> engine contracts
│   └── activity-input.mapper.ts
├── repositories/
│   ├── insight-cache.repository.ts
│   └── insight-source.repository.ts
├── services/
│   ├── insight.facade.ts                   # UI-facing use-case
│   ├── insight-refresh.service.ts
│   └── insight-invalidation.service.ts
├── hooks/
│   ├── useReadiness.ts
│   ├── useTrainingLoad.ts
│   ├── useSleepInsights.ts
│   ├── useAnomalies.ts
│   └── useRecommendations.ts
└── __tests__/
    ├── smart-ai-adapter.test.ts
    ├── insight-mapper.test.ts
    └── insight-cache.test.ts
```

### 2.15.10 Testing, benchmark, dan validasi wajib

Minimum test matrix:
- Determinisme: input dan config sama menghasilkan output identik.
- Schema: missing, null, invalid enum, negative duration, NaN, Infinity, overflow, invalid timestamp, unit mismatch.
- Time: UTC boundaries, local midnight, daylight saving bila relevan, session lintas hari, out-of-order samples.
- Baseline: insufficient samples, sparse data, stale data, outlier, baseline drift, source mismatch.
- Readiness: semua faktor hadir, faktor hilang, bobot renormalization, score bounds, confidence, explanation.
- Sleep: overlap, stage missing, naps, split session, timezone, sleep debt window.
- Training load: rest days, repeated sessions, HR missing, RPE-only, duplicate activity, long gaps, ATL/CTL windows, ratio edge cases.
- Recovery: contradictory signals, insufficient evidence, stale samples.
- Anomaly: isolated spike, persistent shift, sensor error, false positive cases, threshold versioning.
- Recommendation: constraints, user goals, equipment, time budget, fatigue guard, no-data fallback, unsafe candidate rejected.
- Forecast: sparse/noisy/nonlinear trend, outlier, interval width, insufficient data, unsafe target guard.
- Activity analysis: GPS gaps, stationary points, auto-pause, invalid distance, pace bounds, elevation noise.
- Explainability: every output has evidence, explanation key, limitation keys, algorithm version.
- Privacy: no direct identifiers in outputs/logs, no raw payload leakage.
- Compatibility: package import in Expo Metro, TypeScript build, app bundling, no Node-only dependency.
- Performance: benchmark data volume representative for 1 day, 30 days, 90 days, and long activity streams; measure time and memory on target low/mid-range devices.
- Regression: snapshot/fixture expected values reviewed when algorithm version changes; do not blindly update snapshots to make failing tests pass.

### 2.15.11 Documentation yang harus diisi

`smart-ai/README.md`:
- tujuan folder dan perannya dalam workspace;
- cara audit/setup/install/test/build;
- cara dipanggil dari `vitesync/`;
- daftar public API dan contoh input/output;
- daftar algoritma aktif/deferred;
- versi TypeScript/runtime yang diuji;
- batasan offline dan integrasi;
- larangan data nyata/secret.

`docs/ALGORITHM_CATALOG.md`:
- nama algoritma, ID, versi, domain, status `active/deferred/experimental`;
- rumus/metode, parameter, input, output, unit;
- minimum sample, time window, missing-data policy;
- quality threshold, confidence method;
- known limitations, false positive/negative risks;
- test file dan benchmark.

`docs/ALGORITHM_RATIONALE.md`:
- alasan memilih metode dibanding alternatif;
- asumsi dan referensi ilmiah/teknis yang benar-benar diperiksa;
- keterbatasan populasi/perangkat;
- kapan hasil tidak boleh ditampilkan;
- perubahan metode dan impact terhadap hasil historis.

`docs/DATA_CONTRACTS.md`:
- schema input/output dan contoh sintetis;
- unit kanonis, timestamp/timezone;
- provenance, ownership, consent boundary;
- quality flags, null semantics, status codes.

`docs/SAFETY_AND_NON_DIAGNOSIS.md`:
- daftar bahasa yang dilarang;
- template peringatan yang disetujui;
- escalation behavior;
- guardrail rekomendasi;
- review dan sign-off yang dibutuhkan.

`docs/VERSIONING_AND_COMPATIBILITY.md`:
- package version vs algorithm version;
- semantic versioning public API;
- compatibility matrix Expo/TypeScript/Metro;
- migration/invalidation cache saat rumus berubah;
- kebijakan reproducibility.

### 2.15.12 Definition of Done `smart-ai/`

Folder ini belum selesai sampai:
1. Audit existing folder selesai dan dilaporkan tanpa kehilangan file.
2. Setiap file existing sudah dipetakan `reuse`, `extend`, `replace with approval`, `defer`, atau `not applicable`.
3. Package dapat di-typecheck, test, dan di-import dari `vitesync/` tanpa Node-only dependency.
4. Public API terdokumentasi dan tidak membuka internal implementation yang tidak stabil.
5. Algoritma aktif memiliki rumus, versi, input/output contract, quality gate, evidence, limitation, dan tests.
6. Semua algoritma menghasilkan status yang benar untuk insufficient/stale/invalid data.
7. Tidak ada hasil yang menyatakan diagnosis atau kepastian klinis.
8. Tidak ada secret, PII, health data nyata, GPS mentah, atau database file dalam folder.
9. Integration tests membuktikan mapper SQLite/API -> input engine -> insight cache -> UI.
10. Benchmark dan regression test dijalankan serta hasilnya dicatat.
11. README, algorithm catalog, data contract, safety, dan compatibility docs sesuai implementasi aktual.
12. Status `active`, `experimental`, `deferred`, dan `blocked` dilaporkan jujur; jangan menyatakan folder 100% selesai jika masih ada dependency atau test yang gagal.


## 3. TECH STACK & STANDAR

| Layer | Teknologi utama | Ketentuan |
|---|---|---|
| Mobile | Expo SDK (versi stabil yang kompatibel), React Native, TypeScript | iOS + Android; Expo Router |
| Routing | Expo Router | File-based routes, route groups, deep links |
| Auth | Clerk `@clerk/expo` | Clerk session; server verify di API Routes |
| Backend | Expo Router API Routes (`+api.ts`) | TypeScript, REST JSON, server-side only |
| Runtime/Hosting | Expo Hosting (server output) atau host kompatibel | Periksa batas Cloudflare Workers/Node compatibility |
| Database mobile | `expo-sqlite` | SQLite native lokal, offline-first, termasuk Expo Go; data persisten antar-restart |
| ORM/Migrations | Drizzle ORM + `drizzle-kit` (opsional/direkomendasikan) | `drizzle-orm/expo-sqlite`, dialect SQLite, migrations dibundel ke aplikasi |
| Localization | `i18next` + `react-i18next` (atau solusi setara) | Semua string user-facing wajib memakai translation keys; `id` + `en` |
| Validation | Zod | Validasi client dan server; server tetap sumber kebenaran |
| Server state | TanStack Query | Cache, pagination, retry, optimistic updates |
| UI state | Zustand (bila dibutuhkan) | Jangan duplikasi server state |
| Forms | React Hook Form + Zod | Validasi inline |
| Push | Expo Notifications | Device token, permission, delivery status |
| Storage | Cloudflare R2 / S3-compatible | Signed URL; file private by default |
| Queue/Jobs | Queue provider kompatibel runtime (atau worker terpisah) | Scheduled jobs, retry, dead-letter |
| Maps | `react-native-maps` atau Mapbox SDK yang kompatibel Expo | Adapter agar provider dapat diganti |
| Charts | `victory-native`/library kompatibel Expo | Aksesibilitas dan performa |
| Native health | HealthKit + Health Connect adapter | Development build; izin granular |
| BLE | Expo-compatible BLE module / custom Expo Module | Development build |
| Observability | Sentry + provider logs/metrics | Redaction PII/health data |
| CI/CD | GitHub Actions + EAS Build/Submit/Update | Dev/staging/prod |

**Paket kandidat (cek kompatibilitas versi SDK sebelum instalasi):** `expo`, `expo-router`, `@clerk/expo`, `expo-secure-store`, `@tanstack/react-query`, `zustand`, `zod`, `react-hook-form`, `expo-sqlite`, `drizzle-orm`, `drizzle-kit`, `i18next`, `react-i18next`, `expo-notifications`, `expo-location`, `expo-task-manager`, `expo-background-fetch`/solusi background yang didukung, `expo-image-picker`, `expo-file-system`, `expo-sharing`, `expo-haptics`, `expo-av` atau audio package pengganti yang aktif, `react-native-maps`, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context`, `@shopify/flash-list`.

**Standar kualitas:**
- TypeScript strict mode; hindari `any`; lint ESLint + Prettier.
- `npx expo-doctor`, `npx tsc --noEmit`, lint, unit test, integration test, E2E.
- Semua secret hanya server env; variabel `EXPO_PUBLIC_*` dianggap publik dan tidak boleh berisi secret.
- Kunci versi dan lockfile harus konsisten; jalankan `npx expo install --check` (jika tersedia pada SDK aktif) dan `npx expo-doctor`.
- Jangan membuat backend/server terpisah atau memakai framework backend lain. Target implementasi adalah Expo + TypeScript + Clerk + Expo Router API Routes sebagai backend terintegrasi; database lokal memakai Expo SQLite.

---

## 4. AUTENTIKASI & USER MANAGEMENT (CLERK FULL-STACK EXPO)

### 4.0 KEPUTUSAN FINAL AUTH (V6) — SSO-ONLY DENGAN UI BAWAAN CLERK (WAJIB, MENIMPA ATURAN AUTH LAIN YANG BERTENTANGAN)

1. **Tidak ada layar sign-in/sign-up custom.** Hapus (atau jangan pernah buat) `sign-in.tsx`, `sign-up.tsx`, `verify-email.tsx`, `verify-phone.tsx`, `forgot-password.tsx`, `sso-callback.tsx`, schema form login, dan wrapper `useSignIn`/`useSignUp`/`useSSO`. Bila file tersebut sudah ada di `vitesync/`, hapus beserta test, translation key `auth.*` yang tidak terpakai, dan import-nya; catat di `docs/DECISIONS.md`.
2. **Satu route auth:** `app/(auth)/auth.tsx` merender komponen native bawaan Clerk:
   ```tsx
   import { AuthView } from '@clerk/expo/native-components'
   import { useSession } from '@clerk/expo'
   import { useRouter } from 'expo-router'
   import { useEffect } from 'react'

   export default function AuthScreen() {
     const { session } = useSession()
     const router = useRouter()
     useEffect(() => {
       if (session?.status === 'active') router.replace('/') // index.tsx memutuskan Complete Profile vs Home
     }, [session?.status, router])
     return <AuthView mode="signInOrUp" isDismissible={false} />
   }
   ```
   `mode="signInOrUp"` membuat Clerk otomatis **sign-in** bila akun Google/Apple/Facebook sudah terdaftar, dan otomatis **membuat akun baru** bila belum. Tombol provider yang tampil ditentukan oleh konfigurasi Dashboard, bukan kode.
3. **Metode yang aktif di Clerk Dashboard (instance Development & Production):**
   - User & authentication -> Email: *Sign-up with email* **OFF**, *Sign-in with email* **OFF**. Phone, Username, Password: **OFF**.
   - SSO connections: **Google** (wajib), **Apple**, **Facebook** **ON**.
   - Pastikan tidak ada field wajib tambahan (username/phone/nama) di sisi Clerk; seluruh data profil dikumpulkan oleh Complete Profile aplikasi. Bila ada *session task* yang tetap muncul, `<AuthView />` menanganinya secara native; karena itu selalu gunakan `useAuth({ treatPendingAsSignedOut: false })`.
   - Configure -> **Native applications**: daftarkan iOS (App ID Prefix/Team ID + Bundle ID) dan Android (package name + SHA-256 signing cert). Aktifkan **Native API**.
   - Google: *Use custom credentials* ON; buat iOS Client ID, Android Client ID, dan Web Client ID di Google Cloud Console; Web Client ID + Client Secret diisi di Clerk; Client ID diisi di `.env` sesuai `.env.example` panduan "Sign in with Google" Clerk; URL scheme iOS dikonfigurasi di plugin `@clerk/expo`. Tidak perlu `expo-crypto`/`useSignInWithGoogle()`.
   - Apple: daftarkan iOS app di Native applications lalu aktifkan Apple. Tidak perlu `expo-apple-authentication`.
   - Facebook: untuk Production wajib custom credentials (Facebook App ID/Secret) di Clerk. Uji tombol Apple & Facebook di Android secara nyata; bila sebuah provider tidak berfungsi di platform tertentu, matikan di Dashboard dan catat di `docs/CLERK_SETUP.md`, jangan dibuat ulang secara custom.
4. **Paket & build:** `npx expo install @clerk/expo @clerk/expo-native-components expo-secure-store`, plugin `app.json`: `["@clerk/expo", "@clerk/expo-native-components"]`. `@clerk/expo` dan `@clerk/expo-native-components` wajib di-upgrade bersamaan. Path import (`@clerk/expo/native-components` vs `@clerk/expo/native` pada versi lama) wajib dicocokkan dengan versi terpasang. Native components berstatus **beta**.
5. **Expo Go TIDAK didukung** untuk auth. Wajib development build (`npx expo run:android` / `npx expo run:ios` atau EAS `development` profile). Dokumentasikan ini di README dan `docs/CLERK_SETUP.md`.
6. **Akun baru -> Complete Profile (aturan routing inti):**
   ```text
   AuthView selesai -> session.status === 'active' -> router.replace('/')
   app/index.tsx:
     belum isLoaded            -> splash
     !isSignedIn               -> /auth
     isSignedIn                -> GET /api/v1/me (Bearer token Clerk)
        |-- API upsert users berdasarkan clerk_user_id (user Google baru otomatis dibuat di sini)
        |-- profileCompleted === false  -> /complete-profile   <-- SEMUA akun Google/Apple/Facebook baru
        `-- profileCompleted === true   -> /(tabs)
   ```
   Sumber kebenaran "akun baru" adalah **status profil aplikasi** (`profile_completed_at` null / record belum ada), BUKAN tanggal pembuatan akun Clerk. Dengan begitu akun lama yang belum menyelesaikan wizard juga tetap diarahkan ke Complete Profile. Cache SQLite lokal (`user_profiles` per `clerk_user_id`) dipakai untuk mode offline; bila offline dan cache tidak ada -> anggap belum lengkap -> Complete Profile.
7. **Prefill Complete Profile dari akun SSO:** ambil `user.firstName`, `user.lastName`, `user.primaryEmailAddress`, `user.imageUrl` dari `useUser()` sebagai nilai awal Langkah 1 (tetap bisa diubah). Email tidak diedit di aplikasi; dikelola Clerk.
8. **Guard:** `(tabs)` dan seluruh route privat menolak user yang profilnya belum lengkap (redirect ke `/complete-profile`); `(onboarding)`/`complete-profile` menolak user tanpa sesi (redirect ke `/auth`).
9. **Akun & sign-out:** pengelolaan akun (provider terhubung, sesi, hapus koneksi) memakai `<UserProfileView />` bawaan Clerk di `settings/account.tsx`; sign-out memakai `useClerk().signOut()` lalu bersihkan cache user-specific dan redirect ke `/auth`.
10. **L10N:** teks di dalam `<AuthView />`/`<UserProfileView />` adalah milik Clerk dan tidak diterjemahkan via i18next; catat di `docs/DECISIONS.md`. Semua teks di luar komponen tersebut (tautan legal, splash, error jaringan) tetap wajib memakai translation key.
11. **Kunci & secret:** `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` boleh di bundle aplikasi. `CLERK_SECRET_KEY` hanya di environment server API Routes / EAS secret server, tidak pernah di repo, `app.json`, atau prefix `EXPO_PUBLIC_`. Secret key yang pernah tersebar di chat/dokumen wajib di-rotate di Clerk Dashboard -> API Keys.

### 4.1 Ketentuan utama
- Gunakan Clerk sebagai satu-satunya identity provider untuk session, sign-out, account management, dan OAuth/SSO (Google, Apple, Facebook). Tidak ada email/password.
- Integrasi Expo menggunakan `@clerk/expo` dan token cache aman berbasis `expo-secure-store`/Keychain/Keystore sesuai panduan Clerk.
- UI autentikasi WAJIB memakai komponen bawaan Clerk `<AuthView />` (`@clerk/expo/native-components`). UI login custom React Native DILARANG (lihat 4.0).
- **Expo Go:** tidak didukung untuk auth; gunakan development build.
- Provider aktif: Google, Apple, Facebook (SSO saja). Konfigurasi final dicatat di `docs/CLERK_SETUP.md`.
- Clerk user ID menjadi external identity key; tabel `users` internal tetap menyimpan profil aplikasi dan memakai `clerk_user_id` unik.
- Jangan menyimpan data medis, biometrik, atau data kesehatan di public/private metadata Clerk kecuali ada alasan teknis yang disetujui dan penilaian privasi.

### 4.2 Alur aplikasi

```text
Splash
  -> tunggu Clerk isLoaded
  -> belum login: onboarding (jika pertama kali) -> /auth (Clerk <AuthView />, SSO saja)
  -> sudah login: GET /api/v1/me dengan Clerk Bearer token
       |-- profil belum lengkap -> Complete Profile
       `-- profil lengkap -> Home

SSO (Google/Apple/Facebook) via <AuthView mode="signInOrUp">:
  User memilih provider; Clerk otomatis sign-in (akun lama) atau membuat akun (akun baru)
  -> Clerk membuat session
  -> app memperoleh session token melalui Clerk SDK
  -> app mengirim Authorization: Bearer <Clerk session token>
  -> API Route memverifikasi token via Clerk server SDK
  -> API memastikan user internal tersedia (upsert berdasarkan clerk_user_id)
  -> kembalikan profil aplikasi + profile_completed
  -> akun baru / profil belum lengkap -> Complete Profile; profil lengkap -> Home

Sign-out:
  Clerk signOut()
  -> bersihkan cache lokal sensitif dan query cache user
  -> hapus push token perangkat dari backend bila masih terautentikasi
  -> kembali ke /auth
```

### 4.3 Detail implementasi Clerk
1. Buat Clerk application dan konfigurasi Native Applications sesuai dokumentasi resmi.
2. Simpan `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` di env mobile. Simpan `CLERK_SECRET_KEY` hanya di environment server/API Routes.
3. Konfigurasikan `ClerkProvider` pada root layout dan token cache aman sesuai SDK aktif.
4. Gunakan `useAuth()`/`useUser()` hanya di client. Jangan gunakan data hook client sebagai pengganti verifikasi server.
5. Buat helper server `verifyClerkRequest(request)` yang memverifikasi Authorization Bearer token dengan Clerk backend SDK; tangani token expired/invalid secara konsisten.
6. API mengambil `clerkUserId` dari hasil verifikasi token, kemudian memetakan ke internal `users.id`.
7. Buat webhook `user.created`, `user.updated`, `user.deleted` dengan signature verification, idempotency key, retry-safe processing, dan audit.
8. Terapkan account linking secara aman; jangan menggabungkan akun hanya berdasarkan email yang belum terverifikasi.
9. Terapkan MFA bila kebijakan produk memerlukannya; sediakan session/device management sesuai kemampuan Clerk dan simpan daftar perangkat aplikasi bila diperlukan.
10. Logout menghapus cache user-specific TanStack Query, draft sensitif lokal, dan data yang tidak boleh tertinggal di perangkat bersama.
11. Hapus akun harus memanggil backend untuk menghapus/anonymize data aplikasi dan memproses penghapusan identitas Clerk melalui mekanisme server resmi; lakukan verifikasi ulang sebelum operasi destruktif.
12. Sediakan rate limiting dan proteksi abuse untuk endpoint auth-related, webhook, dan username availability (OTP/password recovery tidak ada karena SSO-only).

### 4.4 Complete Profile (wajib sebelum Home)
Gunakan wizard 4 langkah dengan progress, validasi inline, penyimpanan draft lokal yang aman, kemampuan lanjut nanti, dan sinkronisasi setelah online.

**Langkah 1 - Identitas**
- Foto profil (avatar Clerk/Google bila tersedia; dapat diganti kamera/galeri dan crop).
- First name, middle name opsional, last name opsional; `full_name` dibuat di server dari komponen nama dan ditampilkan live.
- Username unik (huruf kecil, angka, underscore, 3-20 karakter), debounce availability check, aturan reserved words.
- Tanggal lahir; umur dihitung otomatis. Kebijakan usia minimum dan parental consent harus mengikuti ketentuan wilayah dan kebijakan store; jangan mengasumsikan angka legal tanpa review.
- Gender/jenis kelamin hanya bila benar-benar dibutuhkan; opsional dan jelaskan tujuan pemrosesan.
- Negara, kota, bahasa, timezone.

**Langkah 2 - Pekerjaan & gaya hidup**
- Status pelajar/mahasiswa/karyawan/wiraswasta/freelancer/atlet/tenaga kesehatan/ibu rumah tangga/pensiunan/lainnya.
- Institusi/perusahaan, bidang, jabatan opsional.
- Pola kerja, tingkat aktivitas harian, waktu tidur/bangun, kebiasaan yang relevan dengan tujuan kesehatan; setiap data sensitif opsional dan consent-based.

**Langkah 3 - Data tubuh & kesehatan**
- Tinggi, berat, lingkar pinggang opsional, komposisi tubuh opsional.
- Riwayat kesehatan, obat, alergi, cedera, kontak darurat hanya bila pengguna bersedia.
- PAR-Q atau skrining kesiapan aktivitas dengan peringatan bahwa hasil bukan diagnosis; jawaban berisiko mengarahkan pengguna berkonsultasi dengan tenaga kesehatan.
- Pisahkan persetujuan pemrosesan data kesehatan dari persetujuan syarat umum.

**Langkah 4 - Tujuan & preferensi**
- Tujuan: penurunan/penambahan berat, hipertrofi, kekuatan, stamina, kesehatan umum, event, tidur, stres, mobilitas.
- Olahraga favorit termasuk lari, sepeda, jalan, hiking, renang, gym/strength, bodyweight workout di rumah, yoga, pilates, olahraga permainan.
- Preferensi jadwal, hari latihan, durasi, intensitas, lokasi latihan (gym/rumah/outdoor), alat yang tersedia, pengalaman latihan, batasan/gerakan yang perlu dihindari.
- Satuan, awal minggu, bahasa, timezone.
- Consent terpisah: Terms, Privacy, health data, analytics opsional, push notifications opsional, social visibility.

Tombol akhir: `Selesai & Mulai` -> `PUT /api/v1/me/profile` -> server menghitung nilai turunan yang relevan (mis. BMI) dengan label estimasi dan batasan -> Home.

## 5. DESAIN UI/UX

### 5.1 Prinsip
- Modern, bersih, energik, modern-minimalis, terinspirasi Strava + Apple Fitness + Whoop.
- **Mode terang & gelap** penuh (ikuti sistem atau manual). Aksen utama oranye-merah energi (mis. `#FC4C02`-nada) + warna semantik: hijau (baik), kuning (waspada), merah (bahaya), biru (tidur/air), ungu (HRV/recovery).
- Tipografi: Inter / SF Pro / Plus Jakarta Sans; angka besar untuk metrik utama.
- Animasi halus (150-300 ms), haptic feedback pada aksi penting, skeleton loading (shimmer), empty state dengan ilustrasi, pull-to-refresh, error state dengan tombol coba lagi.
- Aksesibilitas: kontras WCAG AA, dukungan dynamic font size, semantic label untuk screen reader, target sentuh min 44x44.
- Responsif untuk ponsel kecil sampai tablet; dukung orientasi portrait (landscape opsional di layar rekaman/peta).

### 5.2 BOTTOM NAVIGATION BAR - KAPSUL, BLUR, TRANSPARAN (WAJIB)

Spesifikasi persis:
- Bentuk **kapsul (pill)**: `borderRadius` penuh (>= 32), **melayang** (floating) di atas konten, margin kiri/kanan 16-20 dp, margin bawah = `safeArea.bottom + 12`, tinggi sekitar 64-72 dp.
- Efek **glassmorphism**: ``expo-blur` (`BlurView`) dengan intensitas blur yang disesuaikan platform + lapisan warna **transparan** (`rgba(255,255,255,0.12-0.25)` di mode terang / `rgba(0,0,0,0.25-0.40)` di mode gelap), border tipis 1 dp dengan warna putih transparan, bayangan lembut.
- Konten halaman harus **terlihat di belakang** bar (gunakan `Scaffold(extendBody: true)`) dan beri `padding bottom` pada list agar item terakhir tidak tertutup.
- Item aktif: ikon terisi + indikator kapsul kecil (animated pill highlight yang bergeser halus antar tab), label hanya tampil pada tab aktif atau selalu tampil (konfigurasi).
- Animasi perpindahan tab: spring/ease-out, ikon *scale + color tween*, haptic ringan.
- **Tombol Record** di tengah: tombol bulat besar menonjol (gradien aksen) di dalam/atas kapsul; tap membuka layar rekam aktivitas, long-press membuka pilihan cepat jenis aktivitas.
- Tab (5 item): **Beranda | Aktivitas/Peta | (Record) | Komunitas | Profil**. Akses Kesehatan lewat kartu di Beranda dan tab sub-menu; Pengaturan lewat Profil.
- Auto-hide saat scroll ke bawah (opsional) dan muncul lagi saat scroll ke atas; sembunyikan sepenuhnya saat layar rekam aktif/keyboard muncul.
- Implementasikan sebagai komponen reusable `CapsuleNavBar` di `src/components/navigation/CapsuleNavBar.tsx` dengan parameter items, currentIndex, onTap, centerAction.

Contoh kerangka:

```tsx
// Implementasikan sebagai komponen React Native reusable.
// Gunakan expo-blur untuk glass effect dan Reanimated untuk indikator aktif.
<BlurView intensity={70} tint={isDark ? "dark" : "light"} style={styles.capsule}>
  <View style={styles.itemsRow}>
    {/* route items + animated active indicator + center record action */}
  </View>
</BlurView>
```

### 5.3 Komponen UI Wajib
Glass card, kartu metrik (angka + sparkline), ring progress (activity rings), chart garis/batang/area/radar (library React Native yang kompatibel seperti Victory Native), heatmap kalender, peta dengan polyline rute berwarna sesuai pace/HR, bottom sheet, segmented control, chip filter, tombol primer/sekunder/destruktif, input dengan validasi, date/time picker, slider (untuk target), toast/snackbar, dialog konfirmasi, skeleton, empty state.

---

## 6. DAFTAR LAYAR & FITUR APLIKASI

### 6.1 Onboarding & Splash
Splash animasi, 3-4 slide onboarding (rekam aktivitas, pantau kesehatan, sambung smartwatch, komunitas), halaman izin (lokasi, aktivitas fisik, notifikasi, Bluetooth, HealthKit/Health Connect) dengan penjelasan manfaat sebelum meminta izin sistem, serta disclaimer medis.

### 6.2 Beranda (Dashboard)
- Sapaan personal ("Selamat pagi, {first_name}") + tanggal + ikon notifikasi.
- **Activity Rings**: langkah, menit aktif, kalori aktif (target harian).
- **Skor Kesiapan Tubuh (Readiness 0-100)** dari TypeScript Smart Insights: ringkasan alasan (tidur, HRV, HR istirahat, beban latihan) + saran hari ini.
- Kartu metrik: detak jantung saat ini/istirahat, langkah, jarak, kalori, tidur semalam, SpO2, HRV, stres, hidrasi, berat badan.
- Ringkasan minggu ini (grafik batang jarak/durasi), streak aktif, target mingguan.
- Rekomendasi latihan hari ini, pengingat minum, tips kesehatan.
- Aktivitas teman terbaru (mini feed), challenge yang diikuti.
- Tombol cepat: Mulai Rekam, Catat Berat, Catat Air, Catat Makanan, Catat Tekanan Darah.

### 6.3 Rekam Aktivitas (Live Tracking) - INTI STRAVA
Jenis aktivitas: Lari, Lari Treadmill, Trail Run, Jalan, Hiking, Sepeda, Sepeda Gunung, Sepeda Statis, Renang (kolam & perairan terbuka), Gym/Angkat beban, HIIT, Yoga, Pilates, Dayung, Kayak, Skating, Futsal/Sepak Bola, Badminton, Basket, Tenis, Panjat, Ski, Lainnya + **custom**.

Fitur layar rekam:
- Hitung mundur 3-2-1, tombol Mulai/Jeda/Lanjut/Selesai (tahan untuk selesai), tombol Lap/Split manual, auto-pause saat diam, kunci layar.
- Metrik live (bisa dikustom 2-6 slot): waktu, jarak, pace (rata-rata, lap, saat ini), kecepatan, elevasi naik/turun, **detak jantung + zona (Z1-Z5)**, kadensi, kalori, langkah, power (sepeda), suhu.
- Peta live dengan polyline, marker posisi, follow mode, tema peta, tampilkan rute yang diikuti.
- **Background tracking** andal: foreground service Android (notifikasi persisten), `UIBackgroundModes: location` di iOS, filter GPS (akurasi < 25 m, buang lompatan tidak wajar, smoothing Kalman/Douglas-Peucker), kalibrasi elevasi (barometer bila ada).
- Audio cue per km/menit/lap (TTS) dan haptic pada perubahan zona HR.
- Pemulihan otomatis jika aplikasi ter-kill (simpan titik ke SQLite tiap 5 detik, tawarkan "Lanjutkan aktivitas").
- Mode hemat baterai (interval GPS adaptif).
- Deteksi jatuh/darurat (opsional) + tombol **SOS** yang mengirim lokasi ke kontak darurat (Beacon).
- Input data sensor: GPS, akselerometer, pedometer, barometer, HR dari BLE strap/smartwatch.
- Setelah selesai: layar ringkasan (judul otomatis "Lari Pagi", deskripsi, jenis, rasa effort/RPE 1-10, foto, privasi, pilih sepatu/sepeda/perlengkapan), simpan lalu upload (offline-queue jika tidak ada internet).
- Impor/ekspor **GPX/TCX/FIT**.
- Aktivitas manual (tanpa GPS): tanggal, durasi, jarak, kalori, catatan.

### 6.3.1 MODUL GYM & STRENGTH TRAINING (WAJIB, SANGAT LENGKAP)

Modul ini adalah fitur kelas utama, bukan sekadar jenis aktivitas manual. Dukung latihan di gym, home gym, dan latihan beban sederhana di rumah. Pengguna dapat membuat program, menjalankan sesi, mencatat setiap set, melihat progres, dan mendapatkan rekomendasi latihan yang aman.

**A. Mode dan tipe latihan**
- Gym / Strength Training (barbell, dumbbell, machine, cable, kettlebell, plate-loaded).
- Bodybuilding / Hypertrophy, Powerlifting, Olympic Weightlifting, General Strength, Functional Strength.
- Calisthenics / Bodyweight, resistance band, suspension trainer, kettlebell, mobility, core.
- Home Workout tanpa alat, dengan alat minimal, dan home gym lengkap.
- Circuit training, superset, giant set, drop set, rest-pause, pyramid set, EMOM, AMRAP, Tabata, interval conditioning.
- Warm-up, mobility, cooldown, stretching, rehabilitation/prehab ringan (tanpa mengklaim terapi medis).
- Kategori latihan berdasarkan tujuan: muscle gain, strength, endurance, fat loss support, mobility, general fitness.

**B. Exercise Library / database gerakan**
Setiap exercise wajib memiliki:
- ID stabil, nama Indonesia, nama Inggris, alias, kategori, kelompok otot utama, otot sekunder, pola gerak (push/pull/squat/hinge/lunge/carry/rotation/core), equipment, tingkat kesulitan, unilateral/bilateral, compound/isolation.
- Instruksi langkah demi langkah: setup, posisi awal, eksekusi, pernapasan, tempo, range of motion, posisi akhir.
- Kesalahan umum, cue teknik, variasi/regresi/progresi, alternatif jika alat tidak tersedia, tips keselamatan.
- Media demonstrasi (gambar/video pendek/animasi) dengan hak penggunaan yang jelas; jangan mengarang tautan media.
- Tag lokasi: gym, rumah, outdoor; tag alat: none, dumbbell, barbell, bench, cable, machine, band, kettlebell, pull-up bar, mat, rings.
- Otot ditampilkan pada front/back body map dengan highlight otot primer/sekunder.
- Filter dan pencarian: nama, otot, alat, gerakan, tujuan, level, durasi, lokasi.
- Favorit, riwayat, exercise buatan pengguna, serta kemampuan melaporkan data exercise yang keliru.
- Database seed minimal mencakup gerakan tubuh bagian atas, bawah, core, full body, mobility, dan cardio; setiap gerakan seed punya metadata dan instruksi yang dapat digunakan.

**C. Kelompok otot dan pola gerak**
- Dada: pectoralis major/minor.
- Punggung: latissimus dorsi, trapezius, rhomboids, erector spinae.
- Bahu: anterior/lateral/posterior deltoid, rotator cuff.
- Lengan: biceps, triceps, brachialis, forearms.
- Core: rectus abdominis, obliques, transverse abdominis, lower back.
- Kaki/glutes: quadriceps, hamstrings, gluteus maximus/medius, calves, adductors, abductors.
- Full-body dan stabilizer.
- Pemetaan otot harus dapat mengakomodasi exercise yang melibatkan beberapa otot dan bobot kontribusi relatif (primary/secondary), bukan hanya satu label otot.

**D. Workout Builder / program latihan**
- Buat program dari template atau dari nol; nama, deskripsi, tujuan, level, durasi program, jumlah hari/minggu, split, fase, dan tanggal mulai.
- Template split: Full Body 2-4 hari, Upper/Lower, Push-Pull-Legs, Bro Split, 3-day beginner, 4-day hypertrophy, 5-day strength/hypertrophy, home bodyweight plan, dumbbell-only plan.
- Kalender mingguan dengan hari latihan, rest day, active recovery, dan opsi memindah jadwal.
- Tiap workout memiliki urutan exercise, target set, rep range, target RPE/RIR, tempo, rest interval, superset/circuit grouping, catatan coach, dan opsi substitusi.
- Progression scheme: linear progression, double progression, percentage-based, RPE/RIR-based, deload week, autoregulation.
- Program memiliki versi/revisi; perubahan program tidak boleh mengubah riwayat workout yang sudah selesai.
- Pengguna dapat duplicate, edit, archive, pause, resume, dan share program.
- Sediakan rekomendasi program berdasarkan pengalaman, waktu, tujuan, alat yang tersedia, frekuensi, preferensi, dan keterbatasan yang diinput pengguna; jangan membuat rekomendasi medis.

**E. Workout Session / pencatatan real-time**
- Mulai dari program, workout kosong, template, atau quick workout.
- Persiapan: nama sesi, lokasi (gym/rumah), alat, jadwal, estimasi durasi, readiness opsional, dan catatan.
- Setiap exercise menampilkan target dan input aktual: beban (kg/lb), repetisi, durasi, jarak, assist/resistance, sisi kiri/kanan, RPE, RIR, tempo, dan catatan.
- Jenis set: warm-up, working, back-off, top set, failure, drop set, AMRAP, timed, unilateral.
- Rest timer per exercise/set dengan preset, auto-start opsional, getar/suara, pause/resume/skip, dan notifikasi lokal ketika waktu selesai.
- Set dapat ditambah, dihapus, reorder, duplicate, tandai selesai, edit setelah sesi dengan audit perubahan.
- Tampilkan last-time performance, target sesi ini, PR badge, total volume, set selesai/tersisa, estimasi waktu.
- Superset/circuit menampilkan grouping dan perpindahan exercise dengan rest antar ronde.
- Autosave setiap perubahan ke penyimpanan lokal; pemulihan sesi jika aplikasi ditutup/crash; sinkronisasi offline-first.
- Pause/resume workout, finish workout dengan konfirmasi, discard dengan konfirmasi dan opsi menyimpan draft.
- Timer durasi sesi, waktu istirahat, total waktu aktif, waktu antar set.
- Catat bodyweight exercise dengan beban tambahan atau assisted weight; dukung band resistance yang kategorikal jika berat aktual tidak diketahui.
- Dukungan workout tanpa koneksi internet; antrean sinkronisasi idempotent ketika online.

**F. Statistik, perhitungan, dan progres**
- Total volume latihan = jumlah Σ (beban eksternal × repetisi) dengan aturan eksplisit untuk unilateral dan bodyweight; tampilkan rumus dan jangan mencampur metrik yang tidak sebanding.
- Total working sets, reps, tonnage, durasi, density (volume/waktu), frekuensi per otot, estimasi intensitas, dan adherence.
- Personal Records: 1RM estimasi (mis. Epley/Brzycki, tandai sebagai estimasi), max reps, max load, volume PR, best set, longest hold.
- Grafik per exercise: beban, repetisi, volume, estimated 1RM, frekuensi, dan riwayat set.
- Grafik otot: weekly sets per muscle group, distribusi volume, frekuensi stimulus; tampilkan bahwa volume set antar gerakan tidak selalu ekuivalen.
- Body progress: berat badan, lingkar tubuh, foto progres privat, hubungan tren dengan latihan (tanpa klaim sebab-akibat).
- Calendar heatmap, streak, target latihan mingguan, konsistensi program, workout completion.
- Perbandingan periode dan perbandingan sesi dengan workout sebelumnya.
- Riwayat semua set harus dapat diedit sesuai kebijakan; simpan audit log perubahan penting.

**G. Home Workout khusus**
- Onboarding peralatan: tanpa alat, matras, resistance band, dumbbell, adjustable dumbbell, kettlebell, pull-up bar, bench, skipping rope, atau home gym.
- Pilih durasi 5/10/15/20/30/45/60 menit, level pemula/menengah/lanjutan, target, fokus otot, low-impact/no-jumping, ruang terbatas, dan preferensi intensitas.
- Program bodyweight: push-up variations, squat/lunge, glute bridge/hip hinge, plank/core, burpee/low-impact alternatives, mobility.
- Gerakan disesuaikan dengan alat yang dipilih; jika tidak memiliki alat, sistem harus menawarkan substitusi yang masuk akal.
- Sediakan workout express, full-body, upper/lower, core, mobility, cardio low-impact, beginner restart, dan recovery day.
- Tampilkan interval kerja/istirahat, countdown sebelum gerakan, preview instruksi, progress sesi, dan cooldown.
- Opsi audio/haptic cue, screen-awake saat sesi (dengan kontrol baterai), dan kontrol volume suara.
- Rencana mingguan home workout dapat digabung dengan jadwal gym tanpa menggandakan beban otot secara tidak masuk akal.

**H. Keselamatan dan personalisasi**
- Sebelum membuat rencana, tanyakan pengalaman, tujuan, jadwal, peralatan, batasan gerak, cedera yang ingin diinformasikan pengguna, dan kesiapan latihan; jangan wajibkan pengguna membagikan diagnosis.
- Sediakan pemanasan dan pendinginan yang relevan, instruksi teknik, alternatif low-impact, dan peringatan untuk menghentikan latihan jika nyeri tajam, pusing, sesak tidak biasa, atau gejala mengkhawatirkan.
- Jangan mendiagnosis, menjanjikan hasil, mendorong latihan sampai failure setiap set, atau menyarankan latihan yang mengabaikan cedera/batasan.
- Rekomendasi beban awal bersifat konservatif dan harus dapat diedit; jangan mengarang beban pengguna.
- Beban progresif harus bertahap, berbasis performa aktual dan pemulihan; sediakan deload/rest day.
- Untuk pengguna baru, prioritaskan teknik dan konsistensi daripada beban maksimum.
- Tampilkan disclaimer bahwa panduan latihan bukan pengganti pelatih/tenaga kesehatan.

**I. Sosial dan motivasi gym**
- Share ringkasan workout (durasi, exercise, volume total, PR) dengan visibilitas publik/pengikut/privat.
- Jangan pernah membagikan data kesehatan atau foto progres tubuh secara default.
- Kudos, komentar, challenge gym, challenge konsistensi, leaderboard berbasis opt-in.
- Club dapat membuat program bersama dan jadwal latihan; kontrol moderasi dan blokir tetap berlaku.

**J. Acceptance criteria modul gym**
- Pengguna dapat membuat program 4 minggu, memasukkan jadwal 3 hari/minggu, dan menambahkan exercise.
- Pengguna dapat memulai sesi, mencatat beberapa working set dan warm-up set, menjalankan rest timer, pause/resume, lalu menyelesaikan workout.
- Sesi tetap pulih setelah app force-close dan dapat disinkronkan tanpa duplikasi.
- Riwayat menampilkan detail set dan grafik progres; PR hanya tercipta bila memenuhi aturan yang terdokumentasi.
- Home workout hanya merekomendasikan exercise yang sesuai alat dan filter yang dipilih.
- Semua operasi CRUD divalidasi server, memiliki ownership check, dan test.

### 6.4 Detail Aktivitas
Peta rute + elevation profile, statistik lengkap (jarak, waktu bergerak/total, pace/speed rata-rata & terbaik, elevasi, kalori, HR rata-rata/maks, zona HR (bar & donut), kadensi, power, suhu), tabel split/lap, grafik pace/HR/elevasi/kadensi sinkron dengan scrub di peta, **Best Efforts** (1 km, 5 km, 10 km, half, full), **segment efforts**, perbandingan dengan aktivitas serupa, analisis Smart Insights TypeScript (training effect, beban, estimasi pemulihan), kudos & komentar, share (kartu gambar ke IG/WhatsApp, tautan), edit, hapus, ekspor GPX.

### 6.5 Riwayat & Statistik
Kalender heatmap, daftar aktivitas dengan filter (jenis, tanggal, jarak, tag), pencarian, statistik mingguan/bulanan/tahunan/sepanjang masa, personal records, tren (pace, jarak, VO2max, beban latihan), perbandingan periode.

### 6.6 Kesehatan Tubuh (Health Hub)
Setiap metrik punya halaman detail: nilai terkini, grafik harian/mingguan/bulanan/6 bulan/tahunan, rata-rata/min/maks, rentang normal sesuai umur dan jenis kelamin, penjelasan edukatif, input manual, sumber data (watch/manual), ekspor.

1. **Detak Jantung**: real-time (BLE/watch), HR istirahat, HR harian (min/maks/rata-rata), zona, peringatan HR tinggi/rendah tidak wajar, recovery HR.
2. **Variabilitas Detak Jantung (HRV)**: RMSSD/SDNN, tren malam, hubungannya dengan stres/recovery.
3. **Tidur**: durasi, fase (awake/REM/light/deep), skor tidur 0-100, jam tidur/bangun, konsistensi, sleep debt, dengkuran (jika didukung), saran tidur, alarm cerdas (opsional).
4. **Langkah & Jarak & Lantai**: target harian, jam aktif, menit berdiri.
5. **Kalori**: aktif, basal, total, kalori masuk (nutrisi), neraca kalori.
6. **SpO2 (Oksigen darah)** dan **laju napas**.
7. **Suhu tubuh/kulit** dan tren.
8. **Tekanan Darah**: input manual/perangkat (sistolik, diastolik, nadi), klasifikasi (normal, elevated, hipertensi tahap 1/2), grafik dan pengingat ukur.
9. **Gula Darah**: input manual/CGM (puasa, sesudah makan, acak), HbA1c opsional.
10. **Berat Badan & Komposisi Tubuh**: berat, BMI, % lemak, massa otot, massa tulang, air tubuh, lingkar pinggang/pinggul, foto progres, grafik tren dan proyeksi target.
11. **Hidrasi**: target air harian dari berat/aktivitas/cuaca, tombol tambah cepat (gelas/botol), pengingat.
12. **Nutrisi**: catat makanan (database makanan Indonesia + pencarian + barcode opsional), makro (karbo/protein/lemak/serat/gula/natrium), target kalori & makro, riwayat, resep favorit.
13. **Stres & Mental**: skor stres harian (dari HRV/HR), pernapasan terpandu, meditasi, jurnal suasana hati (mood log), check-in harian.
14. **Siklus Menstruasi & Kehamilan** (opsional, privat, hanya jika relevan): prediksi siklus, gejala, fase dan pengaruhnya ke performa.
15. **Kebugaran**: VO2max (estimasi), usia kebugaran, ambang laktat (estimasi), beban latihan akut/kronis, status pelatihan (detraining, maintaining, productive, peaking, overreaching), waktu pemulihan.
16. **Obat & Suplemen**: pengingat jadwal, catatan kepatuhan (tidak menyarankan dosis).
17. **Cedera & Gejala**: catat nyeri/cedera (area tubuh, tingkat), histori, hubungkan dengan beban latihan.
18. **Laporan Kesehatan**: ringkasan mingguan/bulanan dalam PDF yang bisa dibagikan ke dokter (dengan persetujuan pengguna).

### 6.7 Smart Insights (dari TypeScript Smart Insights)
Skor kesiapan, rekomendasi latihan harian (intensitas, durasi, jenis), peringatan overtraining/risiko cedera (acute:chronic ratio), deteksi anomali kesehatan (HR istirahat naik terus, SpO2 rendah, HRV turun) dengan bahasa hati-hati ("pertimbangkan berkonsultasi dengan tenaga kesehatan"), analisis tidur dan saran, prediksi berat badan/target, rencana latihan adaptif (5K, 10K, half, full, turun BB) yang menyesuaikan progres, ringkasan mingguan otomatis dalam bahasa natural, dan (opsional) **Asisten Kesehatan Chat** dengan batasan keselamatan.

### 6.8 Komunitas / Sosial (seperti Strava)
- **Feed** aktivitas (teman + diri sendiri), kudos (like), komentar, mention, share.
- **Follow/Unfollow**, permintaan ikuti untuk akun privat, blokir, laporkan.
- **Cari** pengguna/club/rute (nama, username, kontak Google opsional).
- **Club**: buat/gabung, feed klub, leaderboard klub, event klub, peran (owner/admin/member).
- **Challenge**: tantangan jarak/waktu/langkah/elevasi (global, klub, privat), progres, leaderboard, lencana.
- **Leaderboard**: mingguan/bulanan, teman/klub/segment.
- **Segment**: bagian rute yang dibuat pengguna, KOM/QOM, PR pribadi, peringkat.
- **Rute**: buat rute (tap di peta/routing), simpan, bagikan, impor GPX, navigasi turn-by-turn sederhana, rute populer sekitar.
- **Achievement & Lencana**: streak, jarak kumulatif, pagi hari, hujan, 5K pertama, dst; animasi saat didapat.
- **Moments/Story** foto aktivitas (opsional).
- **Privasi** per aktivitas: Publik / Pengikut / Hanya saya; zona privasi (sembunyikan titik awal/akhir di sekitar rumah/kantor).

### 6.9 Perangkat (Smartwatch & Wearable)
- Halaman **Perangkat Saya**: daftar perangkat terhubung, status baterai, sinkron terakhir, tombol sinkron manual, hapus perangkat.
- **Apple HealthKit** (iOS) dan **Google Health Connect** (Android): baca langkah, HR, HRV, tidur, SpO2, kalori, berat, TD, workout, dsb. Tampilkan layar izin granular per tipe data.
- **BLE Heart Rate Profile (0x180D)** untuk chest strap/arm band; **BLE Cycling Speed/Cadence** dan **Running Speed/Cadence** bila ada.
- **Apple Watch** (companion watchOS - fase lanjutan) dan **Wear OS** (companion - fase lanjutan): mulai/hentikan aktivitas dari jam, kirim HR real-time.
- Integrasi opsional via OAuth: Garmin, Fitbit, Polar, Suunto, Samsung Health (lewat Health Connect), Huawei Health (fase lanjutan).
- Sinkron latar belakang periodik, de-duplikasi data dari banyak sumber (prioritas sumber dapat diatur), resolusi konflik, tandai sumber data tiap record.
- Pairing wizard dengan petunjuk jelas, troubleshooting koneksi.

### 6.10 Target (Goals)
Target harian (langkah, kalori, menit aktif, air, tidur), mingguan (jarak, durasi, hari latihan), bulanan, target berat badan, target performa (mis. 5K di bawah 30 menit), progres, pengingat, riwayat target, saran target realistis dari Smart.

### 6.11 Notifikasi
Push (Expo Push) + lokal: pengingat aktivitas, minum, tidur, ukur TD/berat, kudos/komentar/follower baru, challenge, pencapaian, ringkasan mingguan, peringatan kesehatan, SOS, sinkron perangkat gagal. Pusat Notifikasi dalam aplikasi (baca/belum, hapus, deep link), jam tenang (quiet hours), kontrol per kategori.

### 6.12 SPESIFIKASI ISI PER LAYAR (SCREEN SPEC) - WAJIB DIIKUTI

Bagian ini adalah **kontrak isi setiap layar** pada route Expo Router di `vitesync/app/`. Untuk tiap layar: route, isi/komponen utama, aksi dan navigasi, serta data yang dipakai. Daftar ini melengkapi 6.1 sampai 6.11 dan Bagian 7 sampai 8; bila ada selisih, versi paling rinci yang berlaku.

**Aturan umum semua layar:**
- Kondisi wajib: loading (skeleton), data, empty, error + coba lagi, banner offline. Aksi tulis saat offline masuk antrean unggah.
- `AppBar` konsisten (judul, tombol kembali, aksi kanan); layar tab memakai header besar yang menyusut saat scroll.
- Pull-to-refresh pada semua daftar dan dasbor; daftar panjang memakai pagination cursor.
- Tombol berbahaya (hapus, keluar) selalu meminta konfirmasi; aksi destruktif besar (hapus akun) berlapis.
- Semua layar kesehatan menampilkan `DisclaimerBanner`; semua angka mengikuti satuan di pengaturan.
- Aksesibilitas: label semantik, target sentuh >= 44x44, mendukung ukuran font sistem.
- Layar dengan `*` hanya muncul bila syaratnya terpenuhi (umur, jenis kelamin, mode debug, fitur opsional).

#### 6.12.0 Peta Navigasi Tingkat Atas

```
Splash
 |-- belum login ---------> Onboarding (sekali) -> PermissionsIntro -> MedicalDisclaimer -> Auth (Clerk AuthView, SSO)
 |-- login, akun baru / profil kosong -> CompleteProfile (4 langkah) -> [ParentalConsent*] -> [ParqResult*] -> MainShell
 `-- login, profil lengkap -> [AppLock*] -> MainShell

MainShell (CapsuleNavBar, 5 item)
 |-- Tab 1  Beranda    -> HealthHub, Insights, Notifikasi, Goals, detail aktivitas teman
 |-- Tab 2  Aktivitas  -> Riwayat | Peta | Statistik | Rekor | Rute -> ActivityDetail
 |-- Tengah Record     -> ActivityTypePicker -> RecordPrepare -> RecordLive -> RecordSummary -> ActivityDetail
 |-- Tab 4  Komunitas  -> Feed | Club | Challenge | Peringkat -> Search, UserProfile, ClubDetail, ChallengeDetail
 `-- Tab 5  Profil     -> ProfileEdit, Gear, Achievements, Devices, Emergency/MedicalId, Settings
```

#### 6.12.1 Alur Awal

| Layar | Route | Isi & komponen utama | Aksi & navigasi | Data/API |
|---|---|---|---|---|
| SplashScreen | `/splash` | Logo animasi, indikator kecil | Cek sesi Clerk, token, versi minimum; arahkan ke Onboarding, `/auth`, CompleteProfile (akun baru), atau Home | `GET /v1/me` |
| OnboardingScreen | `/onboarding` | 4 slide (rekam, pantau, smartwatch, komunitas), indikator halaman, tombol Lewati/Lanjut | Selesai -> PermissionsIntro; simpan flag `onboarding_done` | lokal |
| PermissionsIntroScreen | `/onboarding/permissions` | Kartu per izin: lokasi, aktivitas fisik, notifikasi, Bluetooth, HealthKit/Health Connect, dengan manfaat dan status | Tombol "Izinkan" memicu dialog sistem per izin; boleh lewati (kecuali yang wajib saat dipakai) | `permission_service` |
| MedicalDisclaimerScreen | `/onboarding/disclaimer` | Teks disclaimer medis, checkbox setuju | Setuju -> `/auth` | `assets/legal` |
| AuthScreen | `/auth` | HANYA `<AuthView mode="signInOrUp" isDismissible={false} />` bawaan Clerk (tombol Google/Apple/Facebook sesuai Dashboard) + tautan Syarat & Privasi; tanpa form email/password | Sesi aktif -> `/` -> akun baru/profil belum lengkap ke CompleteProfile, selain itu Home | `@clerk/expo`, `@clerk/expo-native-components`, `GET /v1/me` |
| AppLockScreen | `/lock` | Ikon kunci, tombol biometrik, input PIN cadangan | Berhasil -> layar terakhir | `biometric_service` |
| SessionExpiredScreen | `/session-expired` | Pesan sesi habis, tombol login ulang | Sign out lokal -> `/auth` | Clerk |
| CompleteProfileScreen | `/complete-profile` | Progress bar 4 langkah, tombol Kembali/Lanjut, validasi inline, simpan draft lokal tiap perubahan | Langkah 4 "Selesai & Mulai" -> `PUT /v1/me/profile` -> hitung BMI/BMR/TDEE/zona HR -> Home | `/v1/me/profile`, `/v1/me/body`, `/v1/me/medical`, `/v1/me/consents` |
| IdentityStep | (dalam wizard) | Foto (default Google, kamera/galeri, crop bulat), first/middle/last, **full_name live read-only**, username (cek real-time), tanggal lahir + **umur otomatis**, jenis kelamin, gender (opsional), negara/kota | Umur < 17 -> ParentalConsent; umur < 13 ditolak | `/v1/users/username-available` |
| LifestyleStep | (dalam wizard) | Status (Pelajar/Mahasiswa/Lulusan/Karyawan/Wiraswasta/Freelancer/Atlet/Tenaga Kesehatan/IRT/Pensiunan/Lainnya + input), institusi, jurusan, jabatan, pola kerja, tingkat aktivitas, jam tidur/bangun, rokok, alkohol, kafein | Pilihan "Lainnya" memunculkan input teks | - |
| BodyHealthStep | (dalam wizard) | Tinggi, berat (cm/ft-in, kg/lb), lingkar pinggang, % lemak, golongan darah, HR istirahat, TD biasa, chip riwayat, obat, alergi, kontak darurat, checklist PAR-Q | Jawaban "ya" PAR-Q -> ParqResult | - |
| GoalsPreferencesStep | (dalam wizard) | Tujuan, olahraga favorit, target mingguan, berat & tanggal target, satuan, awal minggu, bahasa, persetujuan (S&K, Privasi, **data kesehatan wajib**, notifikasi, analitik opsional) | Tombol akhir aktif hanya bila persetujuan wajib dicentang | - |
| ParentalConsentScreen* | `/complete-profile/parental` | Penjelasan, input kontak wali, persetujuan | Kembali ke wizard | `/v1/me/consents` |
| ParqResultScreen* | `/complete-profile/parq` | Hasil PAR-Q, saran konsultasi dokter | Lanjut ke Home | - |

#### 6.12.2 Shell & Beranda

| Layar | Route | Isi & komponen utama | Aksi & navigasi | Data/API |
|---|---|---|---|---|
| MainShellScreen | `/home`, `/activities`, `/community`, `/profile` | `CapsuleNavBar` kapsul blur transparan 5 item, tombol Record tengah (tap = mulai, long-press = pilih jenis cepat), auto-hide saat scroll, sembunyi saat rekam/keyboard | Pindah tab dengan animasi + haptic; state tiap tab dipertahankan | - |
| HomeScreen | `/home` | Sapaan + tanggal + ikon notifikasi (badge); Activity Rings (langkah, menit aktif, kalori); kartu Readiness 0-100; grid kartu metrik (HR, langkah, jarak, kalori, tidur, SpO2, HRV, stres, hidrasi, berat); ringkasan minggu (grafik batang); streak; rekomendasi hari ini; tips; mini feed teman; challenge aktif; tombol cepat (Rekam, Berat, Air, Makanan, TD) | Kartu -> layar detail metrik; Readiness -> ReadinessDetail; tombol cepat -> sheet pencatatan | `/v1/health/summary`, `/v1/insights/readiness`, `/v1/insights/recommendation`, `/v1/feed`, `/v1/stats` |
| HomeCustomizeScreen | `/home/customize` | Daftar kartu dengan drag-reorder dan toggle tampil | Simpan ke `user_settings.display` | `/v1/me/settings` |

#### 6.12.3 Rekam Aktivitas

| Layar | Route | Isi & komponen utama | Aksi & navigasi | Data/API |
|---|---|---|---|---|
| ActivityTypePickerSheet | modal | Kisi jenis (Lari, Treadmill, Trail, Jalan, Hiking, Sepeda, MTB, Sepeda Statis, Renang kolam/terbuka, Gym, HIIT, Yoga, Pilates, Dayung, Kayak, Skating, Futsal, Badminton, Basket, Tenis, Panjat, Ski, Lainnya, custom), favorit di atas | Pilih -> RecordPrepare | `activity_types` lokal |
| RecordPrepareScreen | `/record/prepare` | Indikator sinyal GPS, status sensor HR BLE, pilihan rute/segment yang diikuti, pilihan gear, toggle audio cue, tombol Mulai | Mulai -> hitung mundur 3-2-1 -> RecordLive; izin kurang -> `permission_prompt_card` | `gps_tracker`, `ble_manager` |
| RecordLiveScreen | `/record/live` | Slot metrik 2-6 (waktu, jarak, pace rata-rata/lap/saat ini, kecepatan, elevasi naik/turun, HR + zona Z1-Z5, kadensi, kalori, langkah, power, suhu), peta live (polyline, follow mode), tombol Jeda/Lanjut, tahan-untuk-Selesai, Lap, kunci layar, banner auto-pause, tombol SOS | Selesai -> RecordSummary; titik disimpan ke SQLite tiap 5 detik; layar tetap menyala | `expo-sqlite` `activity_points_buffer` |
| RecordMapFullscreenScreen | `/record/map` | Peta penuh, rute yang diikuti, tema peta, tombol kembali ke metrik | Kembali ke RecordLive | - |
| RecordSummaryScreen | `/record/summary` | Peta ringkas, statistik, judul otomatis ("Lari Pagi"), deskripsi, jenis, RPE 1-10, foto, privasi, gear | Simpan -> antrean unggah -> ActivityDetail; Buang -> `DiscardConfirmSheet` | `POST /v1/activities` (idempotent) |
| RecordRecoveryScreen | `/record/recovery` | Info aktivitas yang terputus (durasi, jarak) | Lanjutkan / Simpan apa adanya / Buang | `expo-sqlite` |
| ManualActivityScreen | `/record/manual` | Jenis, tanggal, durasi, jarak, kalori, RPE, catatan, privasi | Simpan | `POST /v1/activities/manual` |
| ImportActivityScreen | `/record/import` | Pemilih file GPX/TCX/FIT, pratinjau, hasil validasi | Impor -> ActivityDetail | `POST /v1/activities/import` |

#### 6.12.4 Detail Aktivitas & Riwayat

| Layar | Route | Isi & komponen utama | Aksi & navigasi | Data/API |
|---|---|---|---|---|
| ActivityDetailScreen | `/activity/:id` | Peta rute berwarna pace/HR + elevation profile; statistik lengkap; donut/bar zona HR; split/lap; Best Efforts; segment efforts; perbandingan aktivitas serupa; analisis Smart Insights TypeScript; foto; kudos & komentar | Menu: Edit, Bagikan, Ekspor GPX, Hapus; scrub grafik menggerakkan marker peta | `/v1/activities/{id}`, `/streams`, `/splits` |
| ActivityEditScreen | `/activity/:id/edit` | Judul, deskripsi, jenis, RPE, gear, privasi, foto | Simpan (optimistic + rollback) | `PATCH /v1/activities/{id}` |
| ActivityChartsScreen | `/activity/:id/charts` | Grafik pace/HR/elevasi/kadensi/power sinkron, landscape didukung | - | `/streams` (downsample LTTB) |
| ActivitySplitsScreen | `/activity/:id/splits` | Tabel split (km/mi), pace, HR, elevasi | - | `/splits` |
| ActivityBestEffortsScreen | `/activity/:id/best-efforts` | 1 km, 5 km, 10 km, half, full + lencana PR | - | `/v1/records` |
| ActivitySegmentEffortsScreen | `/activity/:id/segments` | Daftar segment, waktu, peringkat | -> SegmentDetail | `/v1/segments` |
| ActivityAnalysisScreen | `/activity/:id/analysis` | Training effect, beban, estimasi pemulihan, disclaimer | - | `/v1/insights/training-load` |
| ActivityPhotosScreen | `/activity/:id/photos` | Kisi foto, tambah/hapus | -> PhotoViewer | `POST /v1/activities/{id}/photos` |
| ActivityShareScreen | `/activity/:id/share` | Pratinjau kartu gambar (peta + statistik), pilihan template, tautan | Bagikan ke IG/WhatsApp/simpan | `share_card_generator` |
| ActivityCommentsScreen | `/activity/:id/comments` | Daftar komentar, input + mention, hapus komentar sendiri | Laporkan komentar | `/v1/activities/{id}/comments` |
| ActivityKudosListScreen | `/activity/:id/kudos` | Daftar pemberi kudos + tombol ikuti | -> UserProfile | `/kudos` |
| ActivityTabScreen | `/activities` | Segmented: Riwayat, Peta, Statistik, Rekor, Rute | Ganti segmen | - |
| ActivityHistoryScreen | `/activities/history` | Pencarian, chip filter (jenis, tanggal, jarak, tag), daftar dikelompokkan per bulan | -> ActivityDetail | `GET /v1/activities` |
| CalendarHeatmapScreen | `/activities/calendar` | Heatmap kalender bulanan/tahunan | Tap hari -> daftar hari itu | `/v1/stats` |
| StatsScreen | `/activities/stats` | Minggu/bulan/tahun/semua, per jenis, tren pace/jarak/VO2max/beban, banding periode | - | `/v1/stats?range=` |
| PersonalRecordsScreen | `/activities/records` | PR per jenis dan jarak | -> ActivityDetail | `/v1/records` |
| ExploreMapScreen | `/activities/map` | Peta pribadi, heatmap rute, rute populer sekitar | -> RouteDetail | `/v1/routes/nearby` |

#### 6.12.4A Gym & Home Workout (WAJIB)

| Route Expo Router | Isi/komponen | Aksi utama | API |
|---|---|---|---|
| `/gym` | Gym dashboard: jadwal hari ini, program aktif, ringkasan volume, streak, PR terbaru | Mulai workout, lihat program | `/api/v1/gym/dashboard` |
| `/gym/exercises` | Exercise library, filter otot/alat/level/pola gerak/lokasi, body map | Cari, favorit, detail | `/api/v1/gym/exercises` |
| `/gym/exercises/[exerciseId]` | Instruksi, otot primer/sekunder, media, variasi, substitusi, riwayat performa | Favorit, tambah ke program | `/api/v1/gym/exercises/:id` |
| `/gym/programs` | Program saya, template, program bersama | Buat, duplicate, archive | `/api/v1/gym/programs` |
| `/gym/programs/new` | Workout/program builder: split, hari, exercise, set, rep, RPE/RIR, rest | Simpan program | `/api/v1/gym/programs` |
| `/gym/programs/[programId]` | Detail program, kalender, progres mingguan, fase/deload | Edit, mulai sesi, pause | `/api/v1/gym/programs/:id` |
| `/gym/schedule` | Kalender gym + home workout + rest day | Pindah jadwal, tandai selesai | `/api/v1/gym/schedule` |
| `/gym/session/[sessionId]` | Live workout logger: set rows, load/reps/RPE/RIR, timer, superset, autosave | Add set, rest, pause, finish | `/api/v1/gym/sessions/:id` |
| `/gym/session/summary/[sessionId]` | Durasi, total set/reps/volume, PR, otot terlatih, catatan | Simpan, share | `/api/v1/gym/sessions/:id/summary` |
| `/gym/history` | Riwayat workout, filter lokasi/jenis/periode | Buka detail | `/api/v1/gym/sessions` |
| `/gym/history/[sessionId]` | Detail semua exercise/set, edit note, audit perubahan | Edit sesuai aturan | `/api/v1/gym/sessions/:id` |
| `/gym/progress` | Volume mingguan, frekuensi otot, adherence, tren performa | Filter periode | `/api/v1/gym/progress` |
| `/gym/records` | PR exercise, estimated 1RM, max reps/load/volume | Lihat riwayat PR | `/api/v1/gym/records` |
| `/workouts/home` | Home workout discovery berdasarkan alat, waktu, level, target, low-impact | Generate/pilih workout | `/api/v1/workouts/home` |
| `/workouts/home/setup` | Preferensi home workout, alat, durasi, level, batasan | Buat rekomendasi | `/api/v1/workouts/home/recommendations` |
| `/workouts/home/session/[sessionId]` | Interval workout, preview gerakan, countdown, rest, progress, audio/haptic | Start/pause/skip/finish | `/api/v1/workouts/sessions/:id` |
| `/gym/favorites` | Exercise dan program favorit | Kelola favorit | `/api/v1/gym/favorites` |

Semua layar memakai loading, data, empty, error/retry, offline banner, accessibility, localization, dan test. Live session harus menyimpan draft lokal sebelum request jaringan.

#### 6.12.5 Kesehatan (Health Hub)

Setiap layar metrik memakai `MetricDetailScaffold`: nilai terkini, tab rentang (Hari/Minggu/Bulan/6 Bulan/Tahun), rata-rata/min/maks, rentang normal sesuai umur & jenis kelamin, penjelasan edukatif, tombol input manual (jika didukung), sumber data (jam/manual), ekspor.

| Layar | Route | Isi spesifik | Input/aksi | API |
|---|---|---|---|---|
| HealthHubScreen | `/health` | Kisi 18 kategori + ringkasan hari ini + disclaimer | -> layar metrik | `/v1/health/summary` |
| HeartRateScreen | `/health/heart-rate` | HR real-time (BLE/jam), HR istirahat, min/maks/rata-rata harian, zona, recovery HR | -> HrAlertSettings | `/v1/health/heart_rate` |
| HrvScreen | `/health/hrv` | RMSSD/SDNN, tren malam, hubungan stres/recovery | - | `/v1/health/hrv_rmssd` |
| SleepScreen | `/health/sleep` | Skor 0-100, durasi, fase (awake/REM/light/deep), jam tidur/bangun, konsistensi, sleep debt | -> SleepDetail, SleepEdit, SleepTips | `/v1/health/sleep` |
| StepsScreen | `/health/steps` | Langkah, jarak, lantai, jam aktif, menit berdiri, target | - | `/v1/health/steps` |
| CaloriesScreen | `/health/calories` | Aktif, basal, total, kalori masuk, neraca | -> NutritionDiary | `/v1/health/summary` |
| Spo2RespirationScreen | `/health/spo2` | SpO2, laju napas, peringatan ambang | - | `/v1/health/spo2` |
| BodyTemperatureScreen | `/health/temperature` | Suhu tubuh/kulit + tren | - | `/v1/health/skin_temp` |
| BloodPressureScreen | `/health/blood-pressure` | Grafik, klasifikasi (normal/elevated/hipertensi 1/2), pengingat ukur | + BloodPressureEntry (sistolik, diastolik, nadi, catatan) | `/v1/health/blood-pressure` |
| GlucoseScreen | `/health/glucose` | Grafik, konteks (puasa/sesudah makan/acak), HbA1c opsional | + GlucoseEntry | `/v1/health/glucose` |
| BodyCompositionScreen | `/health/body` | Berat, BMI (+kategori), % lemak, otot, tulang, air, pinggang/pinggul, proyeksi target | + BodyEntry, ProgressPhotos | `/v1/health/weight`, `/v1/me/body/history` |
| HydrationScreen | `/health/hydration` | Target air (dari berat/aktivitas/cuaca), tombol +gelas/+botol, riwayat | -> HydrationReminder | `/v1/health/water` |
| NutritionDiaryScreen | `/health/nutrition` | Waktu makan (sarapan/siang/malam/camilan), ringkasan kalori + makro | -> FoodSearch, RecipesFavorites, NutritionTargets | `/v1/nutrition/logs`, `/summary` |
| FoodSearchScreen | `/health/nutrition/search` | Pencarian makanan Indonesia, riwayat, tombol barcode, tombol buat makanan | -> FoodDetail, BarcodeScanner, FoodCustom | `/v1/nutrition/foods?q=` |
| FoodDetailScreen | `/health/nutrition/food/:id` | Porsi, kalori, protein, karbo, lemak, serat, gula, natrium; pilih waktu makan | Tambah ke diary | `/v1/nutrition/logs` |
| StressScreen | `/health/stress` | Skor stres harian dari HRV/HR | -> BreathingExercise, Meditation, MoodLog | `/v1/health/stress` |
| BreathingExerciseScreen | `/health/stress/breathing` | Animasi pernapasan terpandu, durasi, haptic | - | lokal |
| MoodLogScreen | `/health/stress/mood` | Mood, energi, stres, tag, catatan | Simpan | `/v1/health/mood` |
| DailyCheckinScreen | `/health/stress/checkin` | Check-in harian singkat | Simpan | `/v1/health/mood` |
| CycleScreen* | `/health/cycle` | Prediksi siklus, fase, gejala (privat; hanya jika relevan) | + CycleEntry | `/v1/health/cycle` |
| FitnessScreen | `/health/fitness` | VO2max, usia kebugaran, ambang laktat, status pelatihan, waktu pemulihan | -> TrainingLoad | `/v1/insights/training-load` |
| MedicationsScreen | `/health/medications` | Jadwal, kepatuhan (tanpa saran dosis) | + MedicationEdit | `/v1/health/medications` |
| InjuriesScreen | `/health/injuries` | Riwayat cedera, body map, hubungan dengan beban latihan | + InjuryEdit, Symptoms | `/v1/health/injuries`, `/symptoms` |
| HealthReportScreen | `/health/report` | Pilih rentang & metrik, buat PDF | -> Preview -> Share (persetujuan + batas waktu) | `GET /v1/health/report` |

#### 6.12.6 Insights (Smart)

| Layar | Route | Isi | API |
|---|---|---|---|
| InsightsScreen | `/insights` | Kartu Readiness, rekomendasi, peringatan, ringkasan mingguan, disclaimer | `/v1/insights/*` |
| ReadinessDetailScreen | `/insights/readiness` | Skor 0-100, level, faktor penyumbang berbobot (HRV, HR istirahat, tidur, beban, stres, hidrasi), saran | `/readiness` |
| SleepInsightScreen | `/insights/sleep` | Analisis tidur, sleep debt, saran | `/sleep` |
| TrainingLoadInsightScreen | `/insights/training-load` | ATL/CTL/TSB, acute:chronic ratio, risiko cedera, status | `/training-load` |
| RecommendationScreen | `/insights/recommendation` | Sesi hari ini (jenis, durasi, intensitas, zona HR) + alasan | `/recommendation` |
| TrainingPlanScreen / TrainingPlanSetupScreen | `/insights/plan` | Rencana adaptif 5K/10K/half/full/turun BB; wizard pembuatan | `/recommendation` |
| AnomalyAlertsScreen / AnomalyDetailScreen | `/insights/anomalies` | Daftar peringatan severity info/waspada/segera, bahasa hati-hati ("pertimbangkan berkonsultasi dengan tenaga kesehatan") | `/anomalies` |
| WeightForecastScreen | `/insights/forecast` | Proyeksi berat, estimasi tanggal capai target, interval kepercayaan | `/forecast/weight` |
| WeeklySummaryScreen | `/insights/weekly` | Ringkasan naratif mingguan + angka | `/weekly-summary` |
| CoachChatScreen* | `/insights/coach` | Chat asisten kesehatan dengan guardrail (tidak mendiagnosis, tidak memberi dosis, arahkan ke tenaga kesehatan) | `POST /v1/insights/coach` |

#### 6.12.7 Komunitas

| Layar | Route | Isi & aksi | API |
|---|---|---|---|
| CommunityTabScreen | `/community` | Segmented: Feed, Club, Challenge, Peringkat; ikon cari | - |
| FeedScreen | `/community/feed` | Kartu aktivitas (peta, statistik, foto), kudos, komentar, bagikan; bar story/moments | `/v1/feed` |
| SearchScreen | `/community/search` | Tab Pengguna/Club/Rute, riwayat pencarian | `/v1/users/search` |
| UserProfileScreen | `/users/:id` | Header, statistik publik, aktivitas publik, tombol Ikuti/Diminta/Blokir/Laporkan | `/v1/users/{id}` |
| FollowersScreen / FollowingScreen / FollowRequestsScreen | `/users/:id/followers` dst. | Daftar + aksi ikuti/terima/tolak | `/v1/users/{id}/follow` |
| ClubsListScreen | `/clubs` | Klub saya, Temukan, tombol buat klub | `/v1/clubs` |
| ClubDetailScreen | `/clubs/:id` | Tab Feed, Peringkat, Acara, Anggota, Tentang; gabung/keluar | `/v1/clubs/{id}` |
| ClubEditScreen, ClubMembersScreen, ClubEventsScreen, ClubEventDetailScreen, ClubEventEditScreen, ClubInviteScreen | `/clubs/...` | CRUD klub/acara, kelola peran owner/admin/member, undang via tautan/QR | `/v1/clubs/...` |
| ChallengesListScreen | `/challenges` | Aktif, Tersedia, Selesai | `/v1/challenges` |
| ChallengeDetailScreen | `/challenges/:id` | Aturan, progres (ring), peringkat, lencana, gabung/keluar | `/v1/challenges/{id}` |
| ChallengeEditScreen | `/challenges/new` | Metrik, target, periode, cakupan (global/klub/privat), jenis aktivitas | `/v1/challenges` |
| ChallengeLeaderboardScreen | `/challenges/:id/leaderboard` | Peringkat peserta | `/v1/challenges/{id}/leaderboard` |
| LeaderboardsScreen | `/community/leaderboards` | Mingguan/bulanan; teman/klub/segment | `/v1/leaderboards` |
| RoutesListScreen | `/routes` | Rute saya, populer sekitar | `/v1/routes` |
| RouteBuilderScreen | `/routes/new` | Tap di peta/routing, jarak & elevasi live, undo, simpan | `POST /v1/routes` |
| RouteDetailScreen | `/routes/:id` | Peta, elevasi, statistik, bagikan, ekspor, gunakan untuk rekam | `/v1/routes/{id}` |
| RouteImportScreen | `/routes/import` | Impor GPX | `/v1/routes/import` |
| RouteNavigationScreen | `/routes/:id/navigate` | Turn-by-turn sederhana, jarak ke belokan | lokal |
| SegmentsListScreen / SegmentDetailScreen / SegmentEditScreen | `/segments...` | Daftar, KOM/QOM, PR pribadi, peringkat, buat segment dari aktivitas | `/v1/segments` |
| MomentViewerScreen / MomentCreateScreen* | `/moments/...` | Cerita foto aktivitas (opsional) | `/v1/moments` |

#### 6.12.8 Target, Perangkat, Notifikasi, Darurat

| Layar | Route | Isi & aksi | API |
|---|---|---|---|
| GoalsScreen | `/goals` | Tab harian (langkah, kalori, menit aktif, air, tidur), mingguan (jarak, durasi, hari latihan), bulanan, berat, performa; progres | `/v1/goals` |
| GoalEditScreen / GoalDetailScreen / GoalHistoryScreen | `/goals/...` | Buat/ubah target, pengingat, riwayat; `SuggestedGoalsSheet` saran dari Smart | `/v1/goals` |
| MyDevicesScreen | `/devices` | Daftar perangkat, baterai, sinkron terakhir, sinkron manual, tambah perangkat | `/v1/me/devices` |
| DeviceDetailScreen | `/devices/:id` | Info, prioritas, putus/hapus | `/v1/me/devices/{id}` |
| DevicePairingWizardScreen / BleScanScreen | `/devices/pair` | Pairing bertahap dengan petunjuk jelas, pemindaian BLE (HR 0x180D, CSC, RSC) | `ble_manager` |
| HealthPermissionsScreen | `/devices/health-permissions` | Izin granular per tipe data HealthKit/Health Connect | `health_permission_service` |
| DataSourcePriorityScreen | `/devices/priority` | Urutan prioritas sumber (drag), aturan de-duplikasi | `/v1/me/settings` |
| IntegrationsScreen | `/devices/integrations` | Garmin/Fitbit/Polar/Suunto/Samsung (OAuth), status, putus | backend OAuth |
| SyncStatusScreen | `/devices/sync` | Sinkron sekarang, riwayat, error, impor riwayat | `/v1/health/samples` |
| ConnectionTroubleshootScreen / ImportHistoryScreen | `/devices/...` | Langkah perbaikan; impor data lama | - |
| NotificationCenterScreen | `/notifications` | Daftar (belum dibaca di atas), tandai semua dibaca, hapus, deep link | `/v1/notifications` |
| RemindersScreen / ReminderEditScreen | `/notifications/reminders` | Minum (interval + rentang jam), gerak/berdiri, tidur, ukur berat/TD, obat, latihan terjadwal | `reminder_scheduler` |
| SosCountdownScreen | `/emergency/sos` | Hitung mundur dengan tombol Batal, lokasi saat ini | `POST /v1/emergency/sos` |
| SosActiveScreen | `/emergency/sos/active` | Status terkirim ke kontak, lokasi live, tombol "Saya aman" | `/v1/ws` |
| EmergencyContactsScreen / EmergencyContactEditScreen | `/emergency/contacts` | CRUD kontak darurat, tandai utama | `/v1/me/emergency-contacts` |
| MedicalIdScreen | `/emergency/medical-id` | Golongan darah, alergi, kondisi, kontak darurat; bisa dibuka dari layar kunci sesuai privasi | `/v1/me/medical` |
| FallDetectionScreen* | `/emergency/fall` | Konfirmasi "Saya baik-baik saja" atau kirim SOS otomatis setelah hitung mundur | `fall_detector` |
| BeaconShareScreen | `/emergency/beacon` | Bagikan lokasi live ke kontak selama aktivitas | `/v1/ws` |

#### 6.12.9 Profil

| Layar | Route | Isi & aksi | API |
|---|---|---|---|
| ProfileScreen | `/profile` | Header (foto, nama lengkap, @username, bio, lokasi, pengikut/mengikuti/aktivitas, lencana unggulan, QR); tab Ringkasan, Aktivitas, Statistik, Pencapaian, Perlengkapan; ikon Pengaturan | `/v1/me`, `/v1/stats` |
| ProfileEditScreen | `/profile/edit` | Foto, nama, username, bio, lokasi | `PUT /v1/me/profile` |
| PersonalInfoScreen | `/profile/personal` | first/middle/last, **full_name otomatis**, username, email (Google, read-only), tanggal lahir, **umur otomatis**, jenis kelamin, pekerjaan/status, institusi, kota/negara, bahasa, zona waktu | `/v1/me/profile` |
| BodyDataScreen / BodyDataHistoryScreen | `/profile/body` | Tinggi, berat, BMI, % lemak, lingkar, golongan darah, HR istirahat/maks, zona HR, VO2max; riwayat untuk grafik; BMI/BMR/TDEE/zona dihitung ulang otomatis saat data berubah | `/v1/me/body`, `/history` |
| MedicalHistoryScreen | `/profile/medical` | Riwayat kesehatan, alergi, obat, cedera, kondisi, dokter (data terenkripsi) | `/v1/me/medical` |
| AchievementsScreen / AchievementDetailScreen | `/profile/achievements` | Lencana, trofi, rekor, riwayat challenge; animasi saat dapat lencana | `/v1/achievements` |
| GearScreen / GearDetailScreen / GearEditScreen | `/profile/gear` | Sepatu, sepeda, jam; jarak kumulatif; pengingat ganti (sepatu 600-800 km, rantai/ban) | `/v1/gear` |
| ProfileQrScreen / QrScannerScreen | `/profile/qr` | QR profil untuk dibagikan; pindai QR untuk ikuti | - |

#### 6.12.10 Pengaturan

| Layar | Route | Isi | API |
|---|---|---|---|
| SettingsScreen | `/settings` | Pencarian pengaturan + grup (Akun, Privasi & Keamanan, Satuan & Tampilan, Aktivitas & Perekaman, Kesehatan & Tubuh, Perangkat & Sumber Data, Notifikasi, Sosial, Data & Penyimpanan, Bantuan & Tentang, Developer*) | `/v1/me/settings` |
| AccountScreen | `/settings/account` | Email Google, kelola akun, edit profil, keluar, keluar dari semua perangkat | - |
| ActiveSessionsScreen | `/settings/account/sessions` | Daftar perangkat/sesi + keluarkan | `/v1/me/sessions` |
| ExportDataScreen | `/settings/account/export` | Pilih format JSON/CSV/GPX zip, status pembuatan, unduh | `/v1/me/export` |
| DeleteAccountScreen | `/settings/account/delete` | Penjelasan 30 hari soft delete, konfirmasi berlapis (ketik kata konfirmasi + autentikasi ulang) | `DELETE /v1/me` |
| PrivacyScreen | `/settings/privacy` | Visibilitas profil, aktivitas default, data kesehatan (privat), siapa boleh ikuti/komentar/mention, sembunyikan peta/statistik | `/v1/me/privacy` |
| PrivacyZonesScreen / PrivacyZoneEditScreen | `/settings/privacy/zones` | Daftar zona, pilih titik di peta + radius | `/v1/me/privacy` |
| AppLockSettingsScreen | `/settings/privacy/app-lock` | Face ID/sidik jari/PIN, kunci otomatis setelah N menit, sembunyikan di app switcher | lokal |
| ConsentManagerScreen / ConsentHistoryScreen | `/settings/privacy/consents` | Data kesehatan, analitik, personalisasi iklan (default mati); riwayat | `/v1/me/consents` |
| AppPermissionsScreen | `/settings/privacy/permissions` | Status izin + tautan ke pengaturan sistem | `permission_service` |
| HealthSharingScreen | `/settings/privacy/sharing` | Bagikan data ke dokter/pelatih, batas waktu, cabut akses | `/v1/me/privacy` |
| BlockedUsersScreen | `/settings/privacy/blocked` | Daftar blokir + buka blokir | `/v1/users/{id}/block` |
| UnitsScreen | `/settings/units` | Jarak, berat, tinggi, suhu, pace/speed, energi, format jam, awal minggu | `/v1/me/settings` |
| ThemeScreen / LanguageScreen | `/settings/theme` | Terang/gelap/sistem, warna aksen, ukuran font; ID/EN | `/v1/me/settings` |
| HomeLayoutScreen / RecordMetricsLayoutScreen | `/settings/layout` | Atur kartu Beranda; atur slot metrik rekam | `/v1/me/settings` |
| RecordingSettingsScreen | `/settings/recording` | Auto-pause, hitung mundur, haptic, layar menyala, hemat baterai, akurasi GPS, filter kecepatan, jenis default, auto-share, sumber peta, simpan foto ke galeri | `/v1/me/settings` |
| AudioCueSettingsScreen | `/settings/recording/audio` | Interval, metrik, suara, volume, ducking | `/v1/me/settings` |
| ActivityTypesOrderScreen / AutoDetectSettingsScreen | `/settings/recording/...` | Urutan jenis aktivitas; deteksi otomatis jalan/lari/sepeda | `/v1/me/settings` |
| HrZonesSettingsScreen | `/settings/health/zones` | Metode HRmax%/Karvonen/LTHR, edit manual 5 zona, HRmax, HR istirahat | `/v1/me/medical` |
| HealthThresholdsScreen | `/settings/health/thresholds` | Ambang HR tinggi/rendah, SpO2, rentang TD (default aman) | `/v1/me/settings` |
| NutritionTargetsSettingsScreen / SleepTargetsScreen | `/settings/health/...` | Target kalori/makro/air; target tidur & jam tidur | `/v1/me/settings` |
| CalorieMethodScreen | `/settings/health/calories` | Mifflin-St Jeor / Harris-Benedict / Katch-McArdle, faktor aktivitas | `/v1/me/settings` |
| SosFallSettingsScreen | `/settings/health/sos` | Aktifkan SOS dan deteksi jatuh, hitung mundur, kontak | `/v1/me/settings` |
| NotificationSettingsScreen | `/settings/notifications` | Toggle per kategori (aktivitas, kesehatan, sosial, challenge, pengingat, sistem), ringkasan harian/mingguan, suara & getar | `/v1/me/settings` |
| QuietHoursScreen / ReminderSettingsScreen | `/settings/notifications/...` | Jam tenang; kelola pengingat | `/v1/me/settings` |
| SocialSettingsScreen | `/settings/social` | Pengikut, permintaan, blokir, kudos/komentar, visibilitas leaderboard, club, mention | `/v1/me/privacy` |
| StorageUsageScreen / UploadQueueScreen / OfflineDataScreen / ImportExportScreen | `/settings/data/...` | Penggunaan penyimpanan, bersihkan cache; antrean unggah (retry/hapus); data offline; impor GPX/TCX/FIT & ekspor; kualitas foto, sinkron hanya Wi-Fi | `expo-sqlite`, `/v1/me/export` |
| HelpCenterScreen / FaqScreen / UserGuideScreen | `/settings/help/...` | FAQ, panduan penggunaan | konten statis/CMS |
| ContactSupportScreen / ReportProblemScreen / SendFeedbackScreen | `/settings/help/...` | Formulir dengan lampiran log opsional | `POST /v1/reports` |
| LegalDocumentScreen | `/settings/legal/:doc` | Syarat & Ketentuan, Kebijakan Privasi, Disclaimer Medis | `assets/legal` |
| LicensesScreen / AboutScreen | `/settings/about` | Lisensi open source; versi + build, cek pembaruan, nilai di store | `app_update_service` |
| DeveloperScreen*, GpsSimulatorScreen*, MockDataScreen*, LogsScreen* | `/settings/dev/...` | Ganti base URL, reset onboarding, uji notifikasi, simulasi GPS, log; hanya `kDebugMode` | lokal |

#### 6.12.11 Layar Sistem

| Layar | Isi |
|---|---|
| NoInternetScreen | Ilustrasi, tombol coba lagi, tautan ke data offline |
| ForceUpdateScreen | Versi minimum tidak terpenuhi, tombol ke store |
| MaintenanceScreen | Pesan pemeliharaan server |
| NotFoundScreen | Route/deep link tidak valid |
| PermissionDeniedScreen | Penjelasan izin ditolak + tombol ke pengaturan sistem |
| WebViewScreen | Tautan eksternal dalam aplikasi |
| PhotoViewerScreen | Zoom/geser foto, bagikan |
| ImageCropScreen | Crop bulat untuk foto profil |
| MapPickerScreen | Pilih titik di peta (zona privasi, titik rute) |
| SuccessScreen | Animasi sukses generik |

---

## 7. PROFIL (LENGKAP)

Halaman Profil (tab terakhir):

**Header**: foto, nama lengkap, @username, bio, lokasi, tombol Edit Profil, jumlah pengikut/mengikuti/aktivitas, lencana unggulan, QR code profil untuk dibagikan.

**Tab/Seksi Profil:**
1. **Ringkasan**: statistik total (jarak, waktu, elevasi, kalori, aktivitas), PR, streak, lencana, level/XP.
2. **Aktivitas**: daftar + kalender.
3. **Statistik**: grafik tahunan/bulanan per jenis olahraga.
4. **Pencapaian**: lencana, trofi, rekor pribadi, riwayat challenge.
5. **Perlengkapan (Gear)**: sepatu, sepeda, jam; jarak kumulatif, pengingat ganti sepatu (mis. 600-800 km), sepeda (rantai/ban).
6. **Data Tubuh & Kesehatan** (privat): tinggi, berat, BMI (+kategori), % lemak, lingkar, golongan darah, HR istirahat/maks, zona HR (dapat diedit manual/otomatis), VO2max, tekanan darah rutin, riwayat kesehatan, alergi, obat, cedera, kondisi medis, kontak darurat, dokter (opsional).
7. **Informasi Pribadi**: first/middle/last name, **full name (auto)**, username, email (dari Google, read-only), tanggal lahir, **umur (auto)**, jenis kelamin, pekerjaan/status (pelajar/mahasiswa/lulusan/dll), institusi, kota/negara, bahasa, zona waktu.
8. **Kartu Medis Darurat (Medical ID)**: tampilkan info penting (golongan darah, alergi, kondisi, kontak darurat) yang bisa dibuka dari layar kunci (mengikuti pengaturan privasi).

Semua perubahan profil: validasi, simpan optimistic dengan rollback, riwayat perubahan data tubuh (untuk grafik), dan perhitungan ulang otomatis (BMI, BMR, TDEE, zona HR) setiap data tubuh berubah.

---

## 8. PENGATURAN (SETTINGS) - SANGAT LENGKAP

Struktur grup (list dengan ikon, sub-halaman, pencarian pengaturan):

### 8.1 Akun
Email Google (read-only), kelola akun Google, edit profil, ganti foto, username, daftar perangkat/sesi aktif, **keluar**, **keluar dari semua perangkat**, **hapus akun** (konfirmasi berlapis), ekspor semua data saya (JSON/CSV/GPX zip) sesuai hak subjek data.

### 8.2 Privasi & Keamanan
- Visibilitas profil (publik/pengikut/privat), visibilitas aktivitas default, visibilitas data kesehatan (selalu privat secara default; opsi bagikan ke dokter/pelatih dengan batas waktu).
- **Zona privasi** (alamat tersembunyi dengan radius), sembunyikan peta, sembunyikan statistik dari pengikut, siapa boleh mengikuti/mengomentari/mention, daftar blokir.
- Kunci aplikasi (Face ID / sidik jari / PIN), kunci otomatis setelah N menit, sembunyikan konten di app switcher.
- Kelola persetujuan (data kesehatan, analitik, personalisasi iklan - default mati), riwayat persetujuan.
- Izin aplikasi (lokasi, aktivitas, Bluetooth, notifikasi, kamera, kesehatan) dengan status dan tautan ke pengaturan sistem.

### 8.3 Satuan & Tampilan
Satuan jarak (km/mi), berat (kg/lb), tinggi (cm/ft-in), suhu (C/F), pace/speed, energi (kcal/kJ), format waktu 12/24 jam, awal minggu, tema (terang/gelap/sistem), warna aksen, ukuran font, bahasa (ID/EN), tata letak Beranda (urutan & tampil/sembunyi kartu), metrik layar rekam (kustom slot), tema peta.

### 8.4 Aktivitas & Perekaman
Auto-pause (on/off, ambang), hitung mundur, audio cue (interval, metrik, suara, volume, ducking), haptic, layar tetap menyala, kunci layar otomatis saat rekam, mode hemat baterai, akurasi GPS, filter kecepatan tidak wajar, jenis aktivitas default, daftar & urutan jenis aktivitas, deteksi otomatis aktivitas (jalan/lari/sepeda), auto-share, sumber peta, simpan foto ke galeri.

### 8.5 Kesehatan & Tubuh
Zona detak jantung (metode: HRmax%, Karvonen, LTHR; edit manual 5 zona), HRmax manual, HR istirahat, rentang target tekanan darah, ambang peringatan (HR tinggi/rendah, SpO2 rendah) dengan nilai default aman, target kalori/makro, target air, target tidur & jam tidur, fase siklus (opsional), metode hitung kalori (BMR: Mifflin-St Jeor/Harris-Benedict/Katch-McArdle), faktor aktivitas, **Medical ID**, kontak darurat, pengaturan deteksi jatuh & SOS, disclaimer medis.

### 8.6 Perangkat & Sumber Data
Kelola Apple Health / Health Connect (izin per tipe data), perangkat BLE tersimpan, integrasi pihak ketiga (Garmin/Fitbit/Polar/dll), prioritas sumber data, interval sinkron latar, sinkron sekarang, impor data riwayat, ekspor ke Health Connect/HealthKit.

### 8.7 Notifikasi
Aktif/nonaktif per kategori (aktivitas, kesehatan, sosial, challenge, pengingat, sistem), jam tenang, pengingat (minum: interval & rentang jam; gerak/berdiri; tidur; ukur berat/TD; obat; latihan terjadwal), ringkasan harian/mingguan, suara & getar, notifikasi darurat (tidak bisa dimatikan sepenuhnya bila SOS aktif).

### 8.8 Sosial
Kelola pengikut/mengikuti, permintaan ikuti, blokir, kontak, pengaturan kudos/komentar, visibilitas leaderboard, keanggotaan club, mention.

### 8.9 Data & Penyimpanan
Penggunaan penyimpanan, bersihkan cache, hapus data offline, unduh data saya, kualitas unggah foto, sinkron hanya Wi-Fi, mode offline, antrean unggahan, cadangan & pemulihan (via akun), impor GPX/TCX/FIT, ekspor.

### 8.10 Bantuan & Tentang
Pusat bantuan/FAQ, hubungi dukungan, laporkan masalah (lampirkan log opsional), kirim masukan, panduan penggunaan, Syarat & Ketentuan, Kebijakan Privasi, Disclaimer Medis, lisensi open source, versi aplikasi + build, cek pembaruan, nilai di App Store/Play Store.

### 8.11 Developer (hanya mode debug)
Ganti base URL API, lihat log, reset onboarding, mock data, uji notifikasi, simulator GPS.

> Implementasi: simpan pengaturan utama di SQLite lokal (tabel `user_settings`, JSON sebagai TEXT hanya bila sesuai); sinkronkan antarperangkat hanya melalui cloud persistence yang disetujui; versioning schema wajib.

---

## 9. EXPO ROUTER API ROUTES - SPESIFIKASI BACKEND

### 9.1 Prinsip arsitektur
- Semua API utama ditulis TypeScript sebagai Expo Router API Routes di route root Expo Router yang sudah ada di `vitesync/` (misalnya `app/api/` atau `src/app/api/`).
- Gunakan route handler `+api.ts` sesuai versi Expo Router aktif; jangan membuat server/backend kedua di luar Expo Router API Routes.
- Pisahkan repository client dan server dengan tegas: aplikasi mobile membaca/menulis SQLite melalui repository client; API Routes berjalan di server dan hanya mengakses repository server-side untuk data cloud yang memang disetujui. API Routes tidak dapat membuka file SQLite privat yang tersimpan di perangkat pengguna.
- Route handler tipis; business logic berada di `src/modules/` atau `src/lib/server/`.
- Gunakan dependency injection sederhana, structured logging, request ID, timeout, graceful provider error handling, pagination cursor, idempotency key untuk operasi retryable, dan API version `/v1`.
- API Routes membutuhkan server runtime yang di-deploy; API Routes tidak berjalan sebagai backend lokal di dalam Expo Go. Gunakan Expo Hosting/EAS Hosting atau host kompatibel yang menjalankan hasil export server Expo. Hindari package yang memerlukan Node.js API tidak tersedia sebelum diuji.
- Gunakan OpenAPI 3.1 di `app/api/openapi.yaml` atau `docs/API.md`; schema Zod harus sinkron.

### 9.2 Server helpers wajib
- `requireAuth(request)`: verifikasi Clerk session token memakai Clerk server SDK.
- `getCurrentUserId(auth)`: mapping Clerk user ID ke internal `users.id`.
- `requireOwnership(userId, resource)`: cek pemilik resource sebelum read/update/delete.
- `validateBody(schema, request)`: Zod parse dan error field-level.
- `withErrorHandling(handler)`: response error standar, tanpa stack trace di production.
- `rateLimit(key, policy)`: limit berdasarkan user/IP/endpoint.
- `withIdempotency(request, userId)`: cegah duplikasi pada retry upload/workout.
- `auditLog(...)`: catat akses/perubahan data sensitif tanpa menyimpan payload rahasia.
- `verifyClerkWebhook(request)`: verifikasi signature dan timestamp webhook; idempotent.

Format error standar:
```json
{ "error": { "code": "VALIDATION_ERROR", "message_key": "errors.validation", "details": [{"field":"first_name","issue":"required","message_key":"validation.required"}] }, "request_id": "..." }
```

### 9.3 Endpoint minimum
Semua path di bawah ini dipetakan ke file `+api.ts` yang sesuai di `app/api/v1/`. Nama file/route harus mengikuti konvensi Expo Router dan diuji pada versi SDK yang dipakai.

**Auth & User**
- `GET /v1/me`, `DELETE /v1/me`
- `GET/PUT /v1/me/profile`
- `GET /v1/users/username-available?u=`
- `GET/PUT /v1/me/body`, `GET /v1/me/body/history`
- `GET/PUT /v1/me/medical`, `GET/PUT /v1/me/emergency-contacts`
- `GET/PUT /v1/me/settings`, `GET/PUT /v1/me/privacy`
- `GET/POST/DELETE /v1/me/devices` (Expo Push token/perangkat), `GET /v1/me/sessions`
- `POST /v1/me/export`, `GET /v1/me/export/{id}`

**Activities**
- `POST/GET /v1/activities`, `GET/PATCH/DELETE /v1/activities/{id}`
- `POST /v1/activities/{id}/streams`, `GET /v1/activities/{id}/streams`
- `GET /v1/activities/{id}/splits`, `GET /v1/records`, `POST /v1/activities/import`

**Gym & Home Workout**
- `GET /v1/gym/dashboard`
- `GET /v1/gym/exercises`, `GET /v1/gym/exercises/{id}`, `POST /v1/gym/exercises/custom`
- `GET/POST /v1/gym/programs`, `GET/PATCH/DELETE /v1/gym/programs/{id}`
- `GET/POST /v1/gym/programs/{id}/workouts`
- `GET/POST /v1/gym/sessions`, `GET/PATCH/DELETE /v1/gym/sessions/{id}`
- `POST /v1/gym/sessions/{id}/sets`, `PATCH/DELETE /v1/gym/sets/{id}`
- `POST /v1/gym/sessions/{id}/finish`, `POST /v1/gym/sessions/{id}/discard`
- `GET /v1/gym/history`, `GET /v1/gym/progress`, `GET /v1/gym/records`
- `GET/PUT /v1/gym/preferences`, `GET/POST/DELETE /v1/gym/favorites`
- `GET/POST /v1/workouts/home/recommendations`, `GET/POST /v1/workouts/sessions`

**Health / Nutrition / Insights**
- `POST /v1/health/samples/sync`, `GET /v1/health/summary`, `GET /v1/health/{metric}`
- `GET/POST /v1/nutrition/logs`, `GET /v1/nutrition/foods`
- `GET /v1/insights/readiness`, `/sleep`, `/training-load`, `/recommendation`, `/anomalies`, `/forecast`

**Social / Devices / Goals / Notifications**
- `/v1/feed`, `/v1/users`, `/v1/clubs`, `/v1/challenges`, `/v1/leaderboards`, `/v1/routes`, `/v1/segments`
- `/v1/me/devices`, `/v1/notifications`, `/v1/goals`, `/v1/emergency/*`

### 9.4 API security dan acceptance
- Test tanpa token, token invalid/expired, token valid, user lintas akun, resource deleted, payload invalid, pagination abuse, rate limit, duplicate idempotency key, webhook signature invalid/replay.
- Semua list endpoint membatasi page size dan mendukung cursor stabil.
- Semua operasi tulis memvalidasi ownership, consent bila menyangkut health data, dan audit untuk perubahan sensitif.
- API tidak boleh mengembalikan kolom internal, encrypted blob, secret, atau koordinat privat yang disembunyikan.
- Health check `/api/healthz` dan readiness `/api/readyz` tidak membocorkan env, stack trace, database URL, atau nama secret.

## 10. SMART INSIGHTS - SPESIFIKASI TYPESCRIPT

Seluruh kalkulasi Smart Insights dibuat sebagai modul TypeScript di dalam codebase Expo. Fungsi domain murni yang tidak memerlukan secret boleh dipakai bersama oleh aplikasi dan API Routes; kalkulasi yang memerlukan data terverifikasi atau secret dijalankan server-side melalui Expo Router API Routes. Jangan membuat endpoint internal untuk microservice terpisah, jangan menggunakan Pydantic/Python, dan jangan menambahkan layanan backend kedua.

| Modul | Service / API Route | Fungsi |
|---|---|---|
| readiness | `POST /readiness` | Skor 0-100 dari: HRV vs baseline 7/30 hari (z-score), HR istirahat vs baseline, kualitas & durasi tidur, beban latihan 3 hari, stres, hidrasi. Output: skor, level (rendah/sedang/tinggi), faktor penyumbang (dengan bobot), saran teks. |
| sleep | `POST /sleep/analyze` | Skor tidur (durasi, efisiensi, fase, konsistensi jam tidur, latency), sleep debt, saran. |
| anomaly | `POST /anomaly` | Deteksi anomali: z-score robust (median/MAD), EWMA/CUSUM, Isolation Forest untuk multivariat; aturan klinis konservatif (SpO2 < 92 persisten, HR istirahat > baseline + X). Output severity (info/waspada/segera) + pesan hati-hati. |
| training load | `POST /training-load` | TRIMP (Banister/Edwards), ATL (7 hari), CTL (42 hari), TSB, acute:chronic ratio, status latihan, risiko cedera. |
| vo2max | `POST /vo2max` | Estimasi dari HR-pace (mis. rumus Firstbeat-like/Uth/Cooper) + usia kebugaran. |
| calories | `POST /calories` | BMR (Mifflin-St Jeor/Katch-McArdle), TDEE, kalori aktivitas dengan MET dan HR-based. |
| recommender | `POST /recommend` | Rekomendasi sesi hari ini (jenis, durasi, intensitas, zona HR) dari readiness + beban + tujuan + riwayat; rencana mingguan adaptif. |
| forecast | `POST /forecast/weight` | Prediksi tren berat (regresi + smoothing, Prophet bila data cukup), estimasi tanggal capai target, interval kepercayaan. |
| nutrition | `POST /nutrition/targets` | Target kalori dan makro sesuai tujuan; target air. |
| summary | `POST /weekly-summary` | Ringkasan mingguan naratif (template + angka; LLM opsional dengan guardrail). |
| coach (opsional) | `POST /coach` | Asisten tanya-jawab; wajib guardrail: tidak mendiagnosis, tidak menyarankan dosis obat, arahkan ke tenaga kesehatan untuk gejala serius, deteksi kata kunci darurat. |

Persyaratan: cold-start aman (pengguna baru tanpa data -> pakai norma populasi yang sesuai dan jelaskan keterbatasannya), penanganan data hilang, unit test TypeScript dengan data sintetis, versi algoritma + `model_version` pada output, logging tanpa PII, benchmark latensi (target p95 < 500 ms untuk kalkulasi non-LLM).

---

## 11. DATABASE LOKAL EXPO SQLITE + DRIZZLE

### 11.1 Keputusan database wajib
- Database utama di aplikasi iOS/Android adalah **SQLite native melalui package `expo-sqlite`**. SQLite tersedia di Expo Go untuk penggunaan standar dan menyimpan database secara persisten antar-restart.
- Jalankan perintah instalasi agent skill yang diminta: `npx --yes @expo/agent-cli@latest install expo-sqlite`. Perintah ini memasang paket/skill Expo SQLite untuk membantu coding agent. Pastikan dependency aplikasi benar-benar terpasang dan cocok dengan Expo SDK aktif; bila perlu jalankan `npx expo install expo-sqlite` untuk memasang versi native yang kompatibel. Jangan mengganti perintah yang diminta dengan package database lain.
- Gunakan Drizzle ORM dengan driver `drizzle-orm/expo-sqlite` dan `drizzle-kit` untuk schema/migration bila kompatibel dengan versi package yang dipakai. Jika integrasi ORM menambah risiko/ketidakcocokan, gunakan API `expo-sqlite` langsung dengan repository teruji; jangan mengorbankan kompatibilitas Expo.
- Inisialisasi satu database bernama misalnya `sehatku.db` melalui `SQLiteProvider` atau singleton database service. Aktifkan foreign keys (`PRAGMA foreign_keys = ON`), WAL bila sesuai, busy timeout, transaksi untuk operasi multi-tabel, dan prepared statements/parameter binding. Jangan interpolasi input pengguna ke SQL.
- Semua fitur inti harus tetap dapat membaca/menulis data lokal tanpa internet: profil cache, preferensi, aktivitas, titik GPS buffer, gym sessions, workout plans, exercise catalog, health logs, goals, hydration/nutrition logs, drafts, dan pending sync queue.
- **Batas penting:** file SQLite di perangkat bukan database server dan tidak otomatis dapat diakses oleh Expo Router API Routes, Clerk, atau perangkat lain. API Routes tetap backend TypeScript terintegrasi untuk auth, authorization, validasi, dan endpoint sinkronisasi. API Routes tidak mengakses SQLite perangkat secara langsung. Fitur feed, follow, komentar, clubs, leaderboard, backup cloud, dan multi-device sync memerlukan persistence server-side yang disetujui secara terpisah; bila tidak ada persistence server-side, fitur tersebut harus dibatasi/nonaktif dan tidak boleh dipalsukan seolah tersimpan bersama. Jangan menyatakan fitur cloud sudah berfungsi hanya dengan SQLite lokal. Jangan menambahkan PostgreSQL/Neon/Firestore sebagai pengganti database lokal tanpa persetujuan pengguna.
- Jangan menaruh Clerk secret, API secret, atau token sensitif di SQLite. Token sesi disimpan menggunakan `expo-secure-store`; SQLite hanya menyimpan data aplikasi dan referensi token non-rahasia bila benar-benar diperlukan.
- SQLite standar pada Expo Go **tidak otomatis terenkripsi**. Jangan mengklaim database terenkripsi. Untuk data kesehatan sensitif, minimalkan data lokal, lindungi perangkat, gunakan SecureStore untuk kunci/secret, dan dokumentasikan bahwa SQLCipher/custom native encryption membutuhkan development build dan tidak tersedia di Expo Go.
- Backup/export harus memakai mekanisme eksplisit, consent, enkripsi file export bila berisi data sensitif, dan opsi hapus data lokal. Uji restore dan migrasi pada data contoh.

### 11.2 Instalasi dan inisialisasi
Perintah utama sesuai permintaan: 

```bash
npx --yes @expo/agent-cli@latest install expo-sqlite
```

Pastikan package versi SDK cocok dengan proyek existing; bila perlu: 

```bash
npx expo install expo-sqlite
```

Contoh inisialisasi dasar (sesuaikan dengan SDK dan pola provider proyek):

```ts
import * as SQLite from 'expo-sqlite';

export const databasePromise = SQLite.openDatabaseAsync('sehatku.db');

export async function initializeDatabase() {
  const db = await databasePromise;
  await db.execAsync(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
  `);
  return db;
}
```

Contoh Drizzle bila dipakai:

```ts
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';
import * as schema from './schema';

const sqlite = SQLite.openDatabaseSync('sehatku.db');
export const db = drizzle(sqlite, { schema });
```

Jangan menyalin contoh secara membabi buta: periksa tipe API versi `expo-sqlite` yang dipasang, inisialisasi hanya sekali, dan uji lifecycle/background.

### 11.3 Aturan schema SQLite
- Gunakan `TEXT` untuk UUID/string/ISO timestamp, `INTEGER` untuk boolean (0/1), counter, dan epoch milliseconds, `REAL` untuk angka desimal, serta JSON terserialisasi sebagai `TEXT` hanya bila bentuk relasional tidak lebih tepat.
- Simpan timestamp sebagai UTC epoch milliseconds atau ISO-8601 UTC secara konsisten; simpan timezone IANA pengguna (mis. `Asia/Jakarta`) untuk agregasi kalender lokal. Jangan campur format timestamp.
- Gunakan UUID string yang dibuat aplikasi sebagai primary key; jangan mengandalkan fungsi PostgreSQL seperti `gen_random_uuid()`, tipe `timestamptz`, `JSONB`, array, enum, `PostGIS`, atau ekstensi PostgreSQL.
- Gunakan foreign key, `ON DELETE` yang sesuai, unique constraints, check constraints, dan index SQLite. Untuk data time-series besar, buat strategi retensi/downsampling; SQLite tidak mendukung PostGIS atau native partitioning PostgreSQL.
- Jalankan migrations berurutan dan atomik; simpan versi schema (`PRAGMA user_version` atau migration journal), uji upgrade dari versi aplikasi sebelumnya, rollback/repair, database corrupt, disk penuh, dan interrupted migration. Jangan menghapus database pengguna saat gagal migrasi.
- Seed katalog latihan dan data referensi secara idempotent; jangan menimpa data custom milik pengguna saat seed ulang.

### 11.4 Domain tables minimum
Buat schema SQLite modular dan relasional minimal untuk: 
- **Identity/profile local cache:** `user_cache`, `user_profiles`, `body_measurements`, `user_medical`, `emergency_contacts`, `user_settings`, `consents`, `user_devices`, `wearables`. Clerk tetap sumber identitas/autentikasi; cache lokal tidak menggantikan Clerk.
- **Localization/content:** `localized_content` bila konten dinamis disimpan di DB; katalog dengan translation table seperti `exercise_translations` dan `activity_type_translations`, bukan satu string bahasa tunggal.
- **Activity:** `activity_types`, `activities`, `activity_streams`, `activity_laps`, `activity_photos`, `gear`, `personal_records`, `activity_points_buffer`.
- **Gym/workout:** `muscle_groups`, `muscle_group_translations`, `exercises`, `exercise_translations`, `exercise_instructions`, `exercise_equipment`, `exercise_muscles`, `user_exercises`, `gym_preferences`, `workout_programs`, `program_workouts`, `program_exercises`, `gym_sessions`, `gym_session_exercises`, `gym_sets`, `gym_personal_records`, `gym_favorites`, `gym_session_events`.
- **Health/nutrition:** `health_samples`, `sleep_sessions`, `nutrition_foods`, `nutrition_logs`, `hydration_logs`, `goals`, `reminders`, `insight_cache`.
- **Sync/system:** `sync_outbox`, `sync_cursors`, `sync_conflicts`, `import_jobs`, `export_jobs`, `app_migrations`, `audit_events` (tanpa secret/PII berlebihan).
- Setiap tabel milik pengguna harus punya `user_id`/owner reference, created/updated timestamps, soft-delete atau tombstone jika perlu sinkronisasi, serta indeks untuk query utama.


### 11.4A SPESIFIKASI DATABASE USER — WAJIB SANGAT LENGKAP

Bagian ini memperluas daftar minimum di atas. Implementasikan tabel secara modular melalui Drizzle schema dan migration SQL. Nama tabel/kolom di bawah adalah kontrak domain; sesuaikan hanya jika ada alasan teknis yang dicatat di `docs/DECISIONS.md`. Jangan menyimpan seluruh profil dalam satu kolom JSON. Data yang perlu dicari, difilter, divalidasi, dihubungkan, atau dianalisis harus menjadi kolom/tabel relasional.

#### Prinsip identitas dan kepemilikan
1. Clerk adalah sumber kebenaran untuk autentikasi, identitas eksternal, sesi, dan status akun. SQLite hanya menyimpan cache identitas minimum serta data aplikasi lokal. Jangan menyimpan password, OAuth access token, refresh token, session token, secret Clerk, atau credential provider di SQLite.
2. Gunakan `clerk_user_id TEXT NOT NULL UNIQUE` sebagai identitas eksternal. Primary key internal tetap UUID TEXT yang dibuat aplikasi. Jangan menganggap email sebagai primary key karena email dapat berubah dan tidak selalu unik/terverifikasi.
3. Semua tabel milik pengguna wajib memiliki `owner_user_id TEXT NOT NULL` yang mengacu ke `user_cache(id)` (atau pola owner reference konsisten yang dipilih), `created_at`, `updated_at`, dan bila sinkronisasi diperlukan `deleted_at`, `sync_status`, `local_version`, `server_version`, serta `last_synced_at`.
4. Terapkan isolasi multi-akun pada satu perangkat: setiap query repository wajib memfilter `owner_user_id` dari sesi aktif. Saat logout, jangan otomatis menghapus data lokal kecuali pengguna memilih hapus; saat akun berganti, jangan pernah menampilkan cache akun sebelumnya.
5. Data profil publik, privat, medis, darurat, dan autentikasi harus dipisahkan. Gunakan consent dan permission scope untuk data kesehatan. Data medis opsional dan minimisasi adalah default.
6. Simpan nilai numerik dalam satuan kanonis yang ditentukan domain; simpan preferensi tampilan secara terpisah. Jangan menyimpan angka yang sudah diformat locale seperti `"70,5 kg"` sebagai nilai utama.
7. Semua perubahan sensitif harus memiliki audit event yang tidak menyimpan isi rahasia. Jangan mencatat data kesehatan mentah, alamat lengkap, token, atau isi dokumen identitas pada log.
8. Soft delete hanya untuk kebutuhan sync/undo yang jelas. Data yang dihapus permanen harus melalui alur purge terkontrol dan tidak boleh diam-diam hidup kembali saat sync.
9. Gunakan FK, unique/check constraints, composite indexes yang sesuai query, dan transaksi untuk perubahan profil multi-tabel. Tambahkan `PRAGMA foreign_keys = ON`.
10. SQLite lokal bukan shared database. Data komunitas, follower, leaderboard, dan sinkronisasi lintas perangkat tidak boleh dianggap tersimpan bersama hanya karena ada tabel cache lokal.

#### A. Identitas lokal dan status akun
- `user_cache`: `id`, `clerk_user_id`, `primary_email`, `email_verified`, `display_name`, `given_name`, `family_name`, `username`, `avatar_url`, `account_created_at`, `last_clerk_sync_at`, `is_active`, `created_at`, `updated_at`. Cache hanya field identitas yang diperlukan; avatar URL bukan file privat.
- `account_state`: `id`, `owner_user_id`, `onboarding_status`, `onboarding_version`, `onboarding_completed_at`, `profile_completion_percent`, `last_active_at`, `last_login_at`, `last_logout_at`, `account_status`, `pending_deletion_at`, `deleted_at`, `created_at`, `updated_at`.
- `user_identities`: `id`, `owner_user_id`, `provider`, `provider_subject_hash` (bila memang dibutuhkan; jangan simpan token), `provider_email`, `is_primary`, `linked_at`, `unlinked_at`, `created_at`, `updated_at`. Provider identity detail yang tidak diperlukan jangan disimpan.
- `user_profile_history`: `id`, `owner_user_id`, `field_group`, `changed_fields_json` (hanya nama field, bukan nilai sensitif), `change_source`, `changed_at`, `created_at`. Gunakan untuk audit perubahan terpilih, bukan merekam seluruh data historis tanpa batas.

#### B. Profil dasar, demografi, dan preferensi personal
- `user_profiles`: `id`, `owner_user_id UNIQUE`, `display_name`, `username`, `bio`, `avatar_local_uri`, `avatar_remote_url`, `birth_date` (opsional; simpan hanya bila diperlukan), `gender_for_calculation` (opsional dan dengan penjelasan), `pronouns` (opsional), `country_code`, `region_code`, `city_name` (hindari alamat rumah), `timezone_iana`, `locale`, `profile_visibility`, `onboarding_completed_at`, `created_at`, `updated_at`, `deleted_at`.
- `user_profile_fields`: untuk field tambahan yang benar-benar dibutuhkan dan tidak layak menjadi kolom inti; `id`, `owner_user_id`, `field_key`, `field_value`, `value_type`, `visibility`, `created_at`, `updated_at`. Whitelist `field_key`; jangan jadikan ini tempat menyimpan semua data.
- `user_settings`: `id`, `owner_user_id UNIQUE`, `locale`, `theme_mode`, `distance_unit`, `weight_unit`, `height_unit`, `temperature_unit`, `energy_unit`, `pace_unit`, `time_format`, `week_starts_on`, `timezone_iana`, `date_format_preference`, `measurement_precision`, `reduce_motion`, `high_contrast`, `large_text`, `haptics_enabled`, `sound_enabled`, `created_at`, `updated_at`.
- `user_activity_preferences`: `id`, `owner_user_id`, `activity_type_id`, `experience_level`, `weekly_frequency_target`, `preferred_duration_minutes`, `preferred_days_json`, `is_favorite`, `created_at`, `updated_at`.
- `user_goals_preferences`: `id`, `owner_user_id`, `primary_goal`, `secondary_goals_json`, `target_date`, `coaching_intensity`, `created_at`, `updated_at`.
- `user_privacy_settings`: `id`, `owner_user_id UNIQUE`, `profile_visibility`, `activity_default_visibility`, `route_default_visibility`, `hide_start_end_radius_m`, `show_location`, `show_health_summary`, `allow_follow_requests`, `allow_mentions`, `allow_messages`, `leaderboard_visibility`, `created_at`, `updated_at`.

#### C. Data tubuh dan pengukuran historis
- `body_measurements`: `id`, `owner_user_id`, `measured_at`, `measurement_source`, `height_cm`, `weight_kg`, `body_fat_percent`, `muscle_mass_kg`, `bone_mass_kg`, `water_percent`, `waist_cm`, `hip_cm`, `chest_cm`, `neck_cm`, `left_arm_cm`, `right_arm_cm`, `left_thigh_cm`, `right_thigh_cm`, `left_calf_cm`, `right_calf_cm`, `bmi_value` (derived snapshot opsional), `note`, `created_at`, `updated_at`, `deleted_at`. Setiap pengukuran adalah baris historis baru; jangan menimpa riwayat.
- `body_measurement_sources`: `id`, `owner_user_id`, `source_type`, `source_name`, `external_source_id`, `device_id`, `recorded_at`, `created_at`. Gunakan untuk provenance dan deduplikasi.
- `body_measurement_goals`: `id`, `owner_user_id`, `metric_key`, `target_value`, `unit_code`, `start_value`, `target_date`, `is_active`, `created_at`, `updated_at`.

#### D. Informasi medis, keselamatan, dan kontak darurat (opsional + consent)
- `user_medical`: `id`, `owner_user_id UNIQUE`, `blood_type` (opsional), `allergies_summary` (opsional), `medical_conditions_summary` (opsional), `medications_summary` (opsional), `medical_notes` (opsional), `physician_contact_label` (opsional), `updated_at`, `created_at`. Field sensitif harus dienkripsi pada tingkat aplikasi bila disimpan; hindari detail klinis yang tidak diperlukan.
- `medical_records_metadata`: `id`, `owner_user_id`, `record_type`, `title`, `issuer_label`, `record_date`, `file_local_uri`, `file_remote_object_key`, `mime_type`, `file_size_bytes`, `checksum`, `encryption_key_version`, `created_at`, `updated_at`, `deleted_at`. Jangan menyimpan dokumen medis plaintext atau URL storage permanen.
- `emergency_contacts`: `id`, `owner_user_id`, `display_name`, `relationship_label`, `phone_number`, `email` (opsional), `priority_order`, `can_receive_sos`, `is_active`, `created_at`, `updated_at`, `deleted_at`. Batasi akses dan sediakan penghapusan.
- `medical_id_settings`: `id`, `owner_user_id UNIQUE`, `is_enabled`, `show_on_lock_screen` (default false), `share_blood_type`, `share_allergies`, `share_conditions`, `share_medications`, `updated_at`.
- `health_consents`: `id`, `owner_user_id`, `purpose`, `data_category`, `source_provider`, `consent_version`, `granted`, `granted_at`, `revoked_at`, `expires_at`, `capture_scope_json`, `created_at`, `updated_at`. Consent harus granular per tujuan/provider/kategori; revoke menghentikan pembacaan/sync berikutnya.
- `parq_assessments`: `id`, `owner_user_id`, `questionnaire_version`, `answers_json`, `risk_result`, `review_required`, `completed_at`, `created_at`. Simpan hanya jika fitur PAR-Q digunakan, batasi retensi, dan jangan jadikan hasil sebagai diagnosis.
- `user_safety_flags`: `id`, `owner_user_id`, `flag_code`, `is_active`, `source`, `effective_from`, `effective_until`, `created_at`, `updated_at`. Jangan menyimpulkan kondisi medis dari perilaku aplikasi.

#### E. Akun perangkat, wearable, dan sumber data
- `user_devices`: `id`, `owner_user_id`, `installation_id`, `platform`, `app_version`, `os_version`, `device_model`, `device_label`, `push_token_reference`, `last_seen_at`, `is_current`, `created_at`, `updated_at`, `revoked_at`. Push token dikelola aman; jangan tampilkan di log.
- `wearables`: `id`, `owner_user_id`, `device_type`, `manufacturer`, `model`, `display_name`, `connection_type`, `external_device_id_hash`, `firmware_version`, `is_connected`, `last_sync_at`, `created_at`, `updated_at`, `disconnected_at`.
- `health_sources`: `id`, `owner_user_id`, `provider`, `source_identifier`, `source_display_name`, `device_id`, `permission_scope_json`, `is_enabled`, `last_anchor_ciphertext` (jika diperlukan, terenkripsi), `last_successful_sync_at`, `last_error_code`, `created_at`, `updated_at`.
- `device_permissions`: `id`, `owner_user_id`, `device_id`, `permission_key`, `platform`, `permission_status`, `requested_at`, `granted_at`, `denied_at`, `last_checked_at`, `created_at`, `updated_at`. Permission OS aktual tetap diperiksa dari API native, bukan dipercaya dari cache saja.

#### F. Consent, privasi, retensi, dan permintaan hak pengguna
- `consents`: `id`, `owner_user_id`, `consent_type`, `purpose`, `policy_version`, `locale`, `is_granted`, `granted_at`, `revoked_at`, `source_screen`, `created_at`, `updated_at`.
- `privacy_requests`: `id`, `owner_user_id`, `request_type` (export/access/correction/deletion), `status`, `requested_at`, `verified_at`, `completed_at`, `failure_code`, `result_reference`. Jangan menaruh isi ekspor di tabel ini.
- `data_retention_policies`: tabel konfigurasi lokal non-personal: `policy_key`, `data_category`, `retention_days`, `purge_strategy`, `is_enabled`, `updated_at`.
- `blocked_users`: `id`, `owner_user_id`, `blocked_clerk_user_id`, `blocked_at`, `reason_code` opsional; server tetap menjadi sumber kebenaran untuk blokir sosial lintas akun.
- `muted_users`: `id`, `owner_user_id`, `muted_clerk_user_id`, `muted_at`.

#### G. Akun, pengaturan notifikasi, pengingat, dan preferensi
- `notification_preferences`: `id`, `owner_user_id`, `category`, `channel`, `is_enabled`, `quiet_hours_start`, `quiet_hours_end`, `timezone_iana`, `frequency_limit`, `created_at`, `updated_at`; unique per owner/category/channel.
- `reminders`: `id`, `owner_user_id`, `reminder_type`, `title_key`, `message_key`, `custom_title`, `schedule_type`, `scheduled_at`, `repeat_rule`, `days_of_week_json`, `timezone_iana`, `is_enabled`, `last_fired_at`, `next_fire_at`, `created_at`, `updated_at`, `deleted_at`.
- `notification_inbox_cache`: `id`, `owner_user_id`, `remote_notification_id`, `notification_type`, `title_key`, `body_key`, `payload_json` (allowlist only), `read_at`, `received_at`, `expires_at`. Ini cache lokal, bukan sumber kebenaran notifikasi cloud.
- `app_preferences`: `id`, `owner_user_id`, `preference_key`, `preference_value`, `value_type`, `updated_at`; whitelist key dan jangan simpan secret.

#### H. Status sinkronisasi profil pengguna
- `profile_sync_state`: `id`, `owner_user_id UNIQUE`, `local_revision`, `remote_revision`, `last_push_at`, `last_pull_at`, `last_conflict_at`, `sync_status`, `last_error_code`, `updated_at`.
- `profile_change_log`: `id`, `owner_user_id`, `entity_name`, `entity_id`, `operation`, `changed_field_names_json`, `local_revision`, `created_at`, `synced_at`. Tidak menyimpan nilai field sensitif.
- Perubahan profil multi-entitas (profil + preferensi + consent) harus berada dalam satu transaksi lokal. Konflik field preferensi dapat merge per field; field sensitif/consent memerlukan aturan eksplisit dan tidak boleh otomatis ditimpa tanpa audit.

### 11.4B SPESIFIKASI SELURUH DOMAIN SQLITE — DETAIL TABEL DAN RELASI

Tabel di bawah merupakan katalog domain yang harus dievaluasi dan dibuat sesuai fitur yang benar-benar diaktifkan. Jangan membuat tabel dekoratif yang tidak dipakai, tetapi jangan menggabungkan entitas berbeda hanya demi mengurangi jumlah tabel.

#### 1. Activity tracking, GPS, dan rute
- `activity_types` + `activity_type_translations`: katalog jenis olahraga, kode stabil, kategori, ikon key, MET default bila tervalidasi, dukungan GPS/indoor, label `id`/`en`.
- `activities`: owner, type, title, description, start/end UTC, timezone, duration, moving time, distance meters, elevation gain/loss, average/max speed, average/max pace, calories estimate + calculation method, average/max HR, cadence, power, perceived effort, visibility, recording state, source, weather snapshot bila consent, status sync, deleted timestamp.
- `activity_streams`: owner, activity, stream type, sample interval, encoding, point count, min/max/average, compressed payload reference atau chunk reference; jangan menyimpan jutaan titik sebagai satu JSON besar tanpa batas.
- `activity_points_buffer`: batch GPS sementara dengan latitude/longitude, altitude, accuracy, speed, bearing, timestamp, sequence; batasi retensi dan purge setelah finalisasi.
- `activity_laps`: activity, lap index, start/end, distance, duration, pace, HR, elevation, manual/auto flag.
- `activity_photos`: activity, local/remote file reference, MIME, dimensions, checksum, privacy metadata, sort order.
- `activity_routes`: activity, route geometry reference, privacy-processed flag, simplified polyline, distance; titik sensitif harus dihapus/blur sesuai privacy settings.
- `route_privacy_zones`: owner, center coordinate, radius, zone type, enabled; koordinat privat dienkripsi bila diperlukan.
- `gear`: owner, gear type, brand/model, nickname, purchase date, initial distance, max distance, retired date, metadata.
- `activity_gear`: activity + gear many-to-many.
- `personal_records`: owner, activity type, metric, value, unit, achieved_at, activity_id, verification/source.
- `activity_tags`, `activity_tag_links`, `activity_comments_cache`, `activity_reactions_cache`: tag dan cache interaksi yang jelas batas sinkronisasinya.

#### 2. Gym, exercise library, dan strength training
- `muscle_groups` + `muscle_group_translations`: kode otot stabil, parent group, region, urutan, nama lokal.
- `exercises` + `exercise_translations`: nama, slug, kategori, movement pattern, difficulty, force type, mechanic, equipment requirement, instruksi ringkas, safety notes key, media reference, status katalog.
- `exercise_instructions`: exercise, locale, step index, instruction text, breathing cue, safety cue.
- `exercise_equipment` dan `exercise_muscles`: relasi many-to-many dengan role primary/secondary/stabilizer dan kontribusi terdefinisi.
- `exercise_variations`: parent exercise, variation name key, difficulty, equipment changes, notes.
- `user_exercises`: owner, exercise base optional, custom name, notes, equipment, visibility, created/updated/deleted.
- `gym_preferences`: owner, default rest seconds, preferred units, training level, session target, equipment profile, workout days.
- `workout_programs`: owner, title, description, goal, level, duration weeks, schedule, is_template, visibility, status, timestamps.
- `program_workouts`: program, day/order, title, target duration, rest policy.
- `program_exercises`: program workout, exercise, order, sets target, reps min/max, load target, RPE/RIR target, tempo, rest seconds, superset group, notes.
- `gym_sessions`: owner, program/workout reference, title, start/end, status, duration, total volume, estimated calories, perceived effort, notes, source.
- `gym_session_exercises`: session, exercise, order, target/actual sets, notes, superset/circuit group.
- `gym_sets`: session exercise, set number, set type (warmup/working/drop/failure), reps, load, unit, duration, distance, RPE, RIR, tempo, rest, completed flag, performed_at, notes.
- `gym_session_events`: append-only events start/pause/resume/set logged/rest start/rest end/finish/recovery.
- `gym_personal_records`: owner, exercise, metric, record value, unit, session/set reference, achieved_at.
- `gym_favorites`: owner + exercise unique; `gym_templates`: curated workout templates; `gym_template_exercises`: ordered template composition.
- `muscle_recovery_snapshots`: owner, muscle group, calculated fatigue/recovery score, window, algorithm version, generated_at; explicitly derived and not medical.
- `gym_progress_rollups`: owner, exercise/muscle, period, total volume, hard sets, frequency, best estimated 1RM, algorithm version.

#### 3. Health metrics dan wearable samples
- `health_samples`: owner, metric_type, numeric_value, text_value bila memang perlu, unit, start/end time, timezone, source_id, external_sample_id_hash, device_id, recording_method, quality flag, deduplication hash, metadata allowlist, imported_at, created_at. Unique dedupe key harus mempertimbangkan source + external sample identity.
- `health_daily_summaries`: owner, local_date, timezone, steps, distance, active energy, basal energy, exercise minutes, stand hours, resting HR, average HR, HRV, sleep duration, source coverage, calculated_at; unique owner/date/timezone.
- `heart_rate_samples`: owner, bpm, sample timestamp, context, source, quality; retention/downsampling wajib.
- `blood_pressure_readings`: owner, systolic_mmhg, diastolic_mmhg, pulse_bpm, measured_at, arm, position, source, note; CHECK nilai masuk akal tanpa menyatakan diagnosis.
- `sleep_sessions`: owner, start/end, timezone, source, duration, efficiency estimate, awakenings, quality, external id hash.
- `sleep_stage_samples`: sleep session, stage code, start/end, source.
- `spo2_readings`: owner, percentage, measured_at, source, quality.
- `temperature_readings`: owner, value_celsius, measurement_site, measured_at, source.
- `respiratory_rate_samples`: owner, breaths_per_minute, start/end, source.
- `hrv_readings`: owner, metric (RMSSD/SDNN), value_ms, measured_at, source, method.
- `stress_readings`: owner, score, scale, measured_at, source, algorithm version; label sebagai estimasi vendor/algoritma.
- `health_metric_goals`: owner, metric, target, unit, period, start/end, enabled.
- `health_source_permissions`: owner, source, metric, read/write permission, status, granted/revoked timestamps.
- `health_anomalies_cache`: owner, metric, observed range, baseline range, severity, explanation key, algorithm version, generated_at; bukan diagnosis dan jangan membuat alarm klinis tanpa validasi.
- Data sampel time-series harus memiliki strategi retensi, agregasi, deduplikasi, indeks `(owner_user_id, metric_type, measured_at)` dan pagination berbasis waktu.

#### 4. Nutrition dan hidrasi
- `nutrition_foods`: katalog makanan, source, external code, brand, serving base, energy kcal, protein/carbs/fat/fiber/sugar/sodium, verified flag, updated_at.
- `nutrition_food_translations`: food, locale, name, description.
- `nutrition_food_servings`: food, serving label, gram equivalent, volume equivalent, unit.
- `nutrition_food_nutrients`: food/serving, nutrient code, amount, unit; gunakan untuk nutrien tambahan.
- `nutrition_logs`: owner, consumed_at, timezone, meal_type, food_id nullable, custom_food_name, serving_quantity, serving_unit, grams, energy, macro snapshot, note, source.
- `nutrition_log_items`: log, food, quantity, serving, nutrient snapshot; memungkinkan satu meal berisi banyak item.
- `hydration_logs`: owner, consumed_at, volume_ml, beverage_type, source, note.
- `nutrition_targets`: owner, calories, protein_g, carbs_g, fat_g, fiber_g, sodium_mg, target method, active date range.
- `hydration_targets`: owner, target_ml, calculation basis, active date range. Jangan memberi rekomendasi cairan medis tanpa konteks profesional.

#### 5. Goals, plans, achievements, dan insight
- `goals`: owner, goal_type, metric, target_value, unit, start_value, start/end date, period, status, visibility.
- `goal_progress`: goal, measured_at, current_value, progress_ratio, source entity.
- `goal_checkins`: owner, goal, checkin_date, value, note.
- `training_plans`: owner, title, goal, start/end, level, status, source.
- `training_plan_days`: plan, day/date, workout reference, rest flag.
- `achievements`: katalog achievement key, category, criteria version, localized content.
- `user_achievements`: owner, achievement, unlocked_at, progress_value, source reference.
- `insight_cache`: owner, insight_type, period_start/end, score, payload_version, payload_json allowlist, explanation_key, confidence, source_freshness, algorithm_version, generated_at, expires_at.
- `readiness_snapshots`, `training_load_snapshots`, `sleep_analysis_snapshots`, `recommendation_snapshots`: tabel khusus bila query/retensi/versi algoritma memerlukan struktur terpisah; simpan input provenance dan versi rumus, bukan hanya skor.
- Insight wajib dapat direproduksi dari input yang diizinkan, menyatakan keterbatasan data, tidak mengklaim diagnosis, dan memiliki expiry/invalidation.

#### 6. Social/community local cache
- `cached_profiles`, `cached_posts`, `cached_post_media`, `cached_comments`, `cached_reactions`, `cached_follows`, `cached_clubs`, `cached_club_memberships`, `cached_challenges`, `cached_challenge_entries`, `cached_leaderboards`.
- Setiap cache harus memiliki remote ID, owner/viewer scope, fetched_at, expires_at, visibility snapshot, dan cursor/sync metadata. Data cache bukan sumber kebenaran untuk hak akses; API server harus mengecek visibilitas dan ownership.
- `social_drafts`: owner, draft type, text, media local refs, visibility, created/updated; offline-first.
- `content_reports_cache`: report reference/status only; detail moderasi sensitif dikelola server.

#### 7. Perangkat, file, import/export, dan notifikasi
- `push_tokens`: owner, device, provider, token encrypted/reference, environment, created/updated, revoked_at. Jangan menyimpan token plaintext jika dapat dihindari.
- `file_assets`: owner, asset type, local URI, remote object key, MIME, bytes, checksum, encryption version, upload state, created/updated/deleted.
- `import_jobs`: owner, file asset, format, status, parser version, row counts, error code, started/completed.
- `export_jobs`: owner, export type, scope, format, status, requested/completed, expiry, secure file reference.
- `notification_delivery_cache`: owner, notification ref, channel, delivery status, delivered/read timestamps.
- `app_events_local`: event code, app version, timestamp, anonymous installation scope; analytics consent wajib dan jangan mengirim health payload.
- `support_drafts`: owner, category, message, attachment refs, created_at; sanitasi sebelum pengiriman.

#### 8. Sistem, sync, dan integritas data
- `sync_outbox`: id, owner, entity_type, entity_id, operation, idempotency_key UNIQUE, payload_version, payload_json allowlist, attempt_count, next_attempt_at, last_error_code, created_at, processed_at.
- `sync_cursors`: owner, resource, cursor, last_success_at, updated_at.
- `sync_conflicts`: owner, entity_type, entity_id, field_key, local_revision, remote_revision, resolution_policy, status, created_at, resolved_at; jangan simpan nilai sensitif mentah.
- `sync_inbox`: owner, remote_event_id UNIQUE per owner, entity_type, entity_id, payload_version, received_at, applied_at, status.
- `idempotency_records`: owner, operation_scope, idempotency_key, result_reference, expires_at; unique owner/scope/key.
- `app_migrations`: migration_id, checksum, applied_at, execution_duration_ms, app_version.
- `audit_events`: owner, event_code, entity_type, entity_id, actor_type, occurred_at, correlation_id, metadata_allowlist; jangan menyimpan token atau nilai medis.
- `maintenance_state`: key, value, updated_at; hanya untuk state aplikasi non-secret.
- `database_health_checks`: check_id, checked_at, integrity_result, schema_version, db_size_bytes, wal_size_bytes, repair_action_code; jangan menyimpan isi database.

### 11.4C KONTRAK KOLOM WAJIB, CONSTRAINT, DAN INDEKS
Untuk seluruh tabel:
- Primary key UUID TEXT, kecuali tabel katalog immutable boleh memakai TEXT code stabil.
- Foreign key eksplisit dengan `ON DELETE RESTRICT`, `CASCADE`, atau `SET NULL` yang dipilih sesuai lifecycle; jangan memakai CASCADE secara membabi buta untuk data historis.
- `created_at INTEGER NOT NULL`, `updated_at INTEGER NOT NULL` dalam UTC epoch milliseconds. Untuk event immutable, `occurred_at`/`measured_at` juga wajib. Simpan timezone IANA pada entitas yang perlu kalender lokal.
- Kolom boolean `INTEGER NOT NULL DEFAULT 0 CHECK (column IN (0,1))`.
- Nilai enum disimpan TEXT dengan CHECK atau lookup table; jangan memakai nilai bebas yang tidak tervalidasi.
- Angka non-negatif seperti duration/distance/volume harus memiliki CHECK; persentase memiliki rentang domain yang jelas. Untuk data kesehatan, batas validasi teknis bukan diagnosis.
- `owner_user_id` wajib pada semua tabel user-owned dan masuk ke composite index untuk akses list/detail. Gunakan indeks `(owner_user_id, created_at DESC)`, `(owner_user_id, updated_at)`, dan indeks domain yang sesuai.
- Unique constraints wajib untuk `clerk_user_id`, profile per owner, settings per owner, owner + preference key, owner + external source identity, owner + idempotency key, owner + date untuk rollup, serta relasi many-to-many.
- Tambahkan indeks untuk FK yang sering dipakai, kolom filter, sort, status antrean, dan rentang waktu. Jangan membuat indeks berlebihan tanpa `EXPLAIN QUERY PLAN`.
- Terapkan `CHECK(length(trim(...)) > 0)` untuk string wajib, batas panjang bio/note/title, validasi email hanya sebagai format kasar (Clerk tetap otoritas verifikasi), dan validasi username sesuai aturan produk.
- Gunakan parameter binding; larang string concatenation untuk SQL. Hindari `SELECT *` pada repository produksi; pilih kolom eksplisit.
- Gunakan pagination keyset untuk tabel besar/time-series, bukan OFFSET besar. Baca stream per chunk dan lakukan downsampling untuk grafik.
- Tambahkan `PRAGMA foreign_keys=ON`, `journal_mode=WAL`, `busy_timeout`, `synchronous` yang dipilih dan diuji, serta `quick_check`/`integrity_check` pada alur maintenance yang aman.
- Jangan enkripsi database secara pura-pura. Jika memakai SQLCipher atau enkripsi field, verifikasi kompatibilitas Expo/native build, lifecycle key di SecureStore/Keychain/Keystore, backup exclusion, rotasi key, dan recovery. Kunci enkripsi tidak boleh disimpan di database yang dienkripsi itu sendiri.
- Jangan simpan koordinat GPS presisi, informasi medis, atau dokumen sensitif lebih lama dari kebutuhan fitur dan consent. Terapkan retensi dan purge yang dapat diuji.

### 11.4D MIGRATION, SEED, DAN DATA QUALITY
1. Setiap tabel/kolom/index/constraint baru wajib melalui migration bernomor, checksum, dan test upgrade dari versi sebelumnya. Dilarang mengubah migration lama yang sudah pernah dirilis; buat migration baru.
2. Migration harus atomik. Jika gagal, rollback transaksi; jangan menghapus file database, WAL, atau data pengguna sebagai jalan pintas.
3. Untuk perubahan besar, gunakan expand-migrate-contract: tambah kolom/tabel kompatibel, backfill batch, verifikasi, baru hentikan kolom lama pada versi berikutnya.
4. Seed katalog latihan, otot, equipment, jenis aktivitas, makanan referensi, dan translation harus idempotent menggunakan stable code/upsert yang tidak menimpa konten custom pengguna.
5. Pisahkan seed katalog publik dari fixture test dan dari data pengguna. Semua fixture wajib sintetis.
6. Tambahkan test constraint invalid, duplicate, orphan FK, cross-user access, rollback, interrupted migration, database locked, disk full, corrupt database, WAL recovery, timezone boundary, duplicate import, dan sync replay.
7. Sediakan repository-level data validation untuk orphan records, missing translation, invalid unit, duplicate sample, invalid timestamp order, dan outbox stuck.
8. Dokumentasikan ERD, data dictionary per kolom (nama, tipe, nullability, default, unit, sensitivitas, owner, retensi, sumber, aturan validasi), serta query/index rationale di `docs/04-data/`.

### 11.4E DELIVERABLE DATABASE YANG WAJIB DIHASILKAN
AI coding agent tidak boleh menyatakan database selesai hanya karena file schema dibuat. Hasil minimal:
- Drizzle schema modular untuk identity, profile, localization, activity, gym, health, nutrition, social cache, goals/insights, devices, sync, dan system.
- Migration SQL berurutan + migration runner + schema version + checksum.
- Repository typed per domain dengan ownership isolation untuk setiap operasi.
- Data dictionary lengkap seluruh tabel/kolom, ERD Mermaid, indeks dan constraint rationale.
- Seed id/en untuk katalog non-personal, fixture sintetis, dan mekanisme update katalog.
- Test migration fresh install dan upgrade, FK/check/unique, transaction rollback, query injection, account switching, offline queue, dedupe, retention, export, dan delete.
- Profil pengguna harus diuji lengkap: create, prefill dari Clerk, complete onboarding, edit, ukur tubuh berkala, update locale/unit, revoke consent, logout/login, switch akun pada perangkat yang sama, export, delete, dan recovery setelah app force-close.
- Tidak boleh ada tabel user-owned tanpa `owner_user_id`, kebijakan akses, retensi, dan test cross-user.
- Laporkan jumlah tabel yang benar-benar dibuat per domain, migration version, indeks penting, ukuran seed, test yang dijalankan, dan gap yang belum selesai. Jangan mengklaim seluruh katalog telah terimplementasi bila baru berupa daftar requirement.



### 11.4F INVENTARIS FILE SQL — WAJIB LENGKAP, TERPISAH, DAN DAPAT DIEKSEKUSI

Bagian ini mengubah requirement database menjadi kontrak file konkret. Agent WAJIB membuat seluruh file yang relevan, mengisi SQL-nya secara nyata, menjalankannya pada SQLite test database, dan membuktikan hasilnya. Daftar ini adalah target inventory; audit file yang sudah ada terlebih dahulu. Jika nama/lokasi berbeda pada proyek existing, pertahankan konvensi yang sudah berjalan dan dokumentasikan pemetaan satu-ke-satu. Jangan membuat duplikasi migration atau schema.

**A. Struktur folder `database/` (v3.4 — MENGGANTIKAN `drizzle/`, `src/db/migrations/`, `src/db/seeds/`)**

Semua file di dalam `database/` bernama `database` dan berekstensi `.sql` atau `.db` (lihat 2.0A butir 2).

```text
vitesync/
├── database/
│   ├── database.sql                              # GENERATED: gabungan semua migration + seeder referensi (produksi)
│   ├── database.db                               # GENERATED: SQLite siap pakai dari database.sql (di-bundle sebagai asset Expo)
│   ├── database_dev.db                           # GENERATED: database.db + factory sintetis; HANYA dev/test, dikecualikan dari build produksi
│   ├── migrations/
│   │   ├── database_0000_bootstrap_schema_version.sql   # tabel app_migrations; TANPA pragma koneksi (pragma di client.ts)
│   │   ├── database_0001_core_identity_profile.sql
│   │   ├── database_0002_user_preferences_privacy.sql
│   │   ├── database_0003_devices_permissions_sources.sql
│   │   ├── database_0004_health_consents_medical.sql
│   │   ├── database_0005_body_measurements.sql
│   │   ├── database_0006_activity_catalog.sql
│   │   ├── database_0007_activity_records.sql
│   │   ├── database_0008_activity_streams_gps.sql
│   │   ├── database_0009_activity_media_gear_records.sql
│   │   ├── database_0010_gym_catalog.sql
│   │   ├── database_0011_gym_programs.sql
│   │   ├── database_0012_gym_sessions_sets.sql
│   │   ├── database_0013_gym_progress_personal_records.sql
│   │   ├── database_0014_health_metric_catalog.sql
│   │   ├── database_0015_health_samples.sql
│   │   ├── database_0016_sleep_and_recovery.sql
│   │   ├── database_0017_nutrition_food_catalog.sql
│   │   ├── database_0018_nutrition_logs_hydration.sql
│   │   ├── database_0019_goals_plans_reminders.sql
│   │   ├── database_0020_insights_and_recommendations.sql
│   │   ├── database_0021_localized_content.sql
│   │   ├── database_0022_social_local_cache.sql
│   │   ├── database_0023_notifications_inbox.sql
│   │   ├── database_0024_import_export_files.sql
│   │   ├── database_0025_sync_outbox_cursors_conflicts.sql
│   │   ├── database_0026_audit_retention_privacy.sql
│   │   ├── database_0027_indexes_query_optimization.sql
│   │   ├── database_0028_triggers_updated_at_integrity.sql
│   │   └── database_0029_views_reporting.sql
│   ├── seeders/                                  # lihat 11.4O
│   │   ├── database_seeder_0001_locales_units.sql
│   │   └── ... (daftar lengkap di 11.4O)
│   └── factories/                                # lihat 11.4P
│       ├── database_factory_users.sql
│       └── ... (daftar lengkap di 11.4P)
├── src/db/                                       # RUNTIME TypeScript saja (bukan SQL)
│   ├── client.ts  config.ts
│   ├── schema/*.schema.ts                        # Drizzle schema bertipe; wajib identik dengan SQL (schema-integrity test)
│   ├── generated/database-bundle.ts              # GENERATED oleh scripts/db-bundle.ts: string SQL migrations+seeders (aman Expo Go)
│   ├── migrations/{index,runner,integrity,recovery}.ts
│   ├── seeding/{runSeeders,seedStatus}.ts
│   ├── testing/{loadFactory,createTestDb}.ts
│   ├── repositories/  transactions/
│   └── test/*.test.ts
├── scripts/
│   ├── db-bundle.ts                              # baca database/**/*.sql -> src/db/generated/database-bundle.ts
│   ├── db-build.ts                               # eksekusi migrations+seeders -> database/database.sql + database.db
│   ├── db-build-dev.ts                           # + factories -> database_dev.db
│   ├── db-verify.ts                              # integrity_check, foreign_key_check, parity schema TS vs SQL
│   └── db-seed.ts
└── docs/database/ (README, ERD, TABLE_CATALOG, DATA_DICTIONARY, SQL_FILE_INVENTORY, MIGRATION_POLICY, INDEX_CATALOG, TRIGGER_CATALOG, RETENTION_POLICY, BACKUP_RESTORE, QUERY_CATALOG, FACTORY_CATALOG, SEEDER_CATALOG)
```

Konfigurasi Expo Go-compatible untuk memuat `.db` sebagai asset: tambahkan `db` ke `assetExts` di `metro.config.js` (`config.resolver.assetExts.push('db')`), lalu pada `SQLiteProvider` gunakan `assetSource={{ assetId: require('../../database/database.db'), forceOverwrite: false }}` hanya untuk instalasi pertama; migration runner tetap menjalankan migration lanjutan berdasarkan `app_migrations`. Jangan memakai `forceOverwrite: true` di produksi (menimpa data pengguna).

Aturan inventory:
1. Jangan membuat file SQL kosong, placeholder, `TODO`, `SELECT 1`, atau migration yang hanya berisi komentar.
2. Setiap migration memuat DDL/DML nyata sesuai domainnya dengan urutan dependensi valid.
3. Setiap tabel didefinisikan tepat satu kali; perubahan setelah rilis = migration baru (`database_00NN_…`), migration lama tidak diubah.
4. Semua migration terdaftar di `src/db/generated/database-bundle.ts` (hasil `db:bundle`) dan dijalankan runner; tidak boleh ada SQL yang tidak pernah dijalankan.
5. `database.sql`, `database.db`, `database_dev.db`, dan `database-bundle.ts` adalah file **generated** — dibuat ulang oleh script, tidak diedit manual, dan CI memeriksa `git diff --exit-code` setelah `npm run db:build`.
6. `foreign_keys`, `busy_timeout`, dan `journal_mode` diterapkan `client.ts` pada setiap koneksi, bukan di migration.
7. Fitur di luar scope: catat alasan di `SQL_FILE_INVENTORY.md`; jangan membuat tabel spekulatif.
8. Bila jumlah migration berubah: perbarui nomor, bundle, README, test, dan dokumentasi sekaligus.
9. Nama file di tabel B di bawah ditulis tanpa prefix; **nama sebenarnya** adalah `<YYYYMMDDHHMMSS>_<nama>.sql` di `supabase/migrations/` (mis. `0001_core_identity_profile.sql` → `database_0001_core_identity_profile.sql`).
10. Migration `0030_reference_seed_id_en.sql` pada tabel B **diganti** oleh folder `supabase/seeds/` (11.4O); seed tidak lagi berupa migration.

**B. Tanggung jawab minimum setiap migration** (nama file sebenarnya berprefix `database_`, lihat aturan inventory no. 9; baris `0030` digantikan folder `seeders/`)

| File migration | Objek database yang wajib ditangani |
|---|---|
| `0001_core_identity_profile.sql` | `user_cache`, `user_profiles`, `user_identities_cache` bila diperlukan, metadata akun lokal, status onboarding, timestamps, unique Clerk subject |
| `0002_user_preferences_privacy.sql` | `user_settings`, `user_preferences`, `user_privacy_settings`, `user_units`, `user_locale_preferences`, `user_data_preferences` |
| `0003_devices_permissions_sources.sql` | `user_devices`, `wearables`, `health_sources`, `device_permissions`, `device_sync_state` |
| `0004_health_consents_medical.sql` | `health_consents`, `consent_history`, `emergency_contacts`, `medical_id_settings`, `medical_records_metadata`, `parq_assessments`, `user_safety_flags` bila fitur diaktifkan |
| `0005_body_measurements.sql` | `body_measurements`, `body_measurement_types`, `body_composition_samples`, `weight_goals` bila tidak ditempatkan di migration goals |
| `0006_activity_catalog.sql` | `activity_types`, `activity_type_translations`, `activity_categories`, unit/reference lookup yang dibutuhkan aktivitas |
| `0007_activity_records.sql` | `activities`, `activity_laps`, `activity_splits`, `activity_events`, status rekaman dan ringkasan aktivitas |
| `0008_activity_streams_gps.sql` | `activity_streams`, `activity_points_buffer`, `activity_gps_segments`, `activity_route_summaries`; pisahkan data titik mentah dari ringkasan |
| `0009_activity_media_gear_records.sql` | `activity_photos`, `gear`, `activity_gear`, `personal_records`, `activity_visibility_cache` bila dibutuhkan |
| `0010_gym_catalog.sql` | `muscle_groups`, translation, `exercises`, `exercise_translations`, `exercise_instructions`, `exercise_equipment`, `exercise_muscles`, `equipment`, `exercise_media_metadata` |
| `0011_gym_programs.sql` | `workout_programs`, `program_workouts`, `program_exercises`, `program_schedule`, `user_exercises`, `gym_preferences`, `gym_favorites` |
| `0012_gym_sessions_sets.sql` | `gym_sessions`, `gym_session_exercises`, `gym_sets`, `gym_session_events`, rest intervals dan workout notes |
| `0013_gym_progress_personal_records.sql` | `gym_personal_records`, `exercise_progress_snapshots`, `muscle_volume_summaries`, progression targets |
| `0014_health_metric_catalog.sql` | `health_metric_definitions`, `health_metric_translations`, `health_metric_units`, `health_source_types`, reference ranges hanya bila tervalidasi dan disertai konteks |
| `0015_health_samples.sql` | `health_samples`, sumber, unit, waktu pengukuran, provenance, quality flags, deduplication key |
| `0016_sleep_and_recovery.sql` | `sleep_sessions`, `sleep_stages`, `sleep_events`, `recovery_samples`, `resting_heart_rate_samples`, `hrv_samples` jika tidak disimpan sebagai health_samples |
| `0017_nutrition_food_catalog.sql` | `nutrition_foods`, `food_translations`, `food_brands`, `food_portions`, `food_nutrients`, `recipes`, `recipe_ingredients` |
| `0018_nutrition_logs_hydration.sql` | `nutrition_logs`, `nutrition_log_items`, `nutrition_log_nutrients` bila snapshot dibutuhkan, `hydration_logs`, `water_containers` |
| `0019_goals_plans_reminders.sql` | `goals`, `goal_progress`, `training_plans`, `training_plan_days`, `reminders`, `reminder_schedules`, `reminder_events` |
| `0020_insights_and_recommendations.sql` | `insight_cache`, `insight_runs`, `insight_factors`, `recommendations`, `anomaly_alerts`, `weekly_summaries`, model/rule version |
| `0021_localized_content.sql` | `locales`, `localized_content`, translation tables domain, fallback metadata, uniqueness locale+entity+field |
| `0022_social_local_cache.sql` | cache feed/post/comment/reaction/follow/club/challenge/leaderboard; seluruhnya diberi penanda cache dan sumber server, bukan sumber kebenaran |
| `0023_notifications_inbox.sql` | `notifications`, `notification_preferences`, `notification_channels`, `notification_delivery_state`, `quiet_hours`, `notification_actions` |
| `0024_import_export_files.sql` | `import_jobs`, `import_job_items`, `export_jobs`, `local_file_metadata`, `attachment_metadata`, checksum dan lifecycle |
| `0025_sync_outbox_cursors_conflicts.sql` | `sync_outbox`, `sync_cursors`, `sync_conflicts`, `sync_batches`, idempotency, retry metadata, tombstones |
| `0026_audit_retention_privacy.sql` | `audit_events`, `retention_policies`, `data_deletion_requests`, `data_export_requests`, `privacy_action_log` |
| `0027_indexes_query_optimization.sql` | index berdasarkan query nyata yang tercatat pada `QUERY_CATALOG.md`, bukan index acak |
| `0028_triggers_updated_at_integrity.sql` | trigger yang benar-benar diperlukan; hindari duplikasi perilaku yang sudah dilakukan repository |
| `0029_views_reporting.sql` | view ringkasan lokal yang read-only dan tidak menyimpan data duplikat |
| `0030_reference_seed_id_en.sql` | seed lookup dan katalog referensi id/en yang idempotent, terpisah dari data pribadi pengguna |

**C. Kontrak isi setiap file SQL**

Setiap migration wajib:
- Memiliki header komentar: nomor, nama, tujuan, dependensi, versi minimum SQLite yang dipakai, dampak data, strategi rollback/forward-fix, dan apakah migration aman diulang.
- Membuat tabel dengan nama konsisten `snake_case`, primary key stabil, tipe data SQLite yang eksplisit, `NOT NULL` untuk field wajib, `DEFAULT` yang masuk akal, serta constraint.
- Menambahkan foreign key dengan `ON DELETE` dan `ON UPDATE` yang dipilih berdasarkan lifecycle data; jangan memakai `CASCADE` membabi buta untuk data kesehatan/riwayat.
- Menetapkan `UNIQUE` untuk identitas natural/idempotency yang memang harus unik, `CHECK` untuk domain/range yang valid, dan index untuk filter/sort/join utama.
- Menggunakan `STRICT` table hanya jika versi SQLite yang dibundel benar-benar mendukungnya; jika tidak, gunakan CHECK/type validation yang kompatibel.
- Tidak menyimpan nilai boolean sebagai teks bebas; gunakan integer 0/1 dengan `CHECK (column IN (0,1))`.
- Menyimpan waktu sebagai UTC ISO-8601 konsisten atau epoch integer konsisten per kontrak proyek. Jangan mencampur local time, UTC, dan timestamp tanpa zona.
- Menyimpan uang/kalori/nutrisi/pengukuran dengan integer scaled atau REAL sesuai akurasi domain dan dokumentasikan skala serta rounding; hindari floating-point untuk nilai yang menuntut presisi desimal.
- Menyimpan enum dengan `CHECK` atau tabel referensi; jangan membiarkan status menjadi string bebas.
- Menggunakan JSON TEXT hanya untuk payload fleksibel yang tervalidasi, bukan menggantikan relasi untuk data inti. Tambahkan `json_valid()` hanya jika JSON1 dipastikan tersedia pada SQLite runtime.
- Memiliki strategi `created_at`, `updated_at`, `deleted_at`/tombstone yang konsisten. Jangan menambahkan soft-delete ke tabel immutable/reference yang tidak membutuhkannya.
- Tidak menyimpan password, session token, OAuth token, Clerk secret, API key, atau credential provider.
- Tidak menaruh data sensitif di SQL seed, fixture, log, atau contoh.
- Tidak menaruh data cloud lintas pengguna ke tabel lokal seolah menjadi sumber kebenaran.

### 11.4G DATA DICTIONARY — KOLOM, TIPE, MAKNA, VALIDASI, DAN CONTOH

Untuk **setiap kolom di setiap tabel**, buat entri di `docs/database/DATA_DICTIONARY.md` dengan format berikut. Tidak boleh hanya mendokumentasikan beberapa kolom contoh.

| Field dokumentasi | Isi wajib |
|---|---|
| Domain / tabel / kolom | Nama persis sesuai schema dan SQL |
| Deskripsi | Makna bisnis yang jelas, bukan sekadar mengulang nama |
| SQLite type | INTEGER, REAL, TEXT, BLOB; jelaskan representasi |
| Nullability/default | NOT NULL/NULL dan nilai default |
| Key/constraint | PK, FK, UNIQUE, CHECK, ON DELETE |
| Unit/format | kg, cm, bpm, ms, meter, kcal, ISO-8601 UTC, JSON schema, dll. |
| Ownership | user-owned, global reference, device-owned, atau server-cache |
| Sensitivitas | public, internal, personal, sensitive health, credential-prohibited |
| Sumber data | manual, device, wearable, import, server cache, derived |
| Validasi | batas/range, enum, format, deduplication |
| Retensi | disimpan berapa lama dan aturan penghapusan |
| Sinkronisasi | local-only, uploadable, cache-only, immutable reference |
| Contoh sintetis | contoh valid dan invalid tanpa PII nyata |

Dokumentasikan pula:
- ERD seluruh domain dengan kardinalitas 1:1, 1:N, N:M dan arah FK.
- Data lifecycle dari create -> update -> sync -> conflict -> tombstone -> delete.
- Ownership model untuk seluruh tabel user-owned.
- Daftar unique key dan alasan bisnisnya.
- Index catalog yang memetakan index -> query yang dipercepat -> kolom -> urutan sort.
- Trigger catalog yang menjelaskan event, efek samping, dan alasan trigger dibutuhkan.
- Query catalog berisi SQL terparameterisasi untuk setiap layar/use-case penting.
- Data retention matrix per kategori, termasuk stream GPS, health samples, cache, log, dan file metadata.

### 11.4H KONTRAK SKEMA SQL — CONTOH POLA YANG HARUS DISESUAIKAN

Berikut contoh pola minimum, bukan pengganti DDL lengkap seluruh domain. Agent wajib mengembangkan pola yang sama secara konsisten pada semua tabel.

```sql
-- Example only: adapt naming and columns to the audited schema.
CREATE TABLE IF NOT EXISTS user_profiles (
  id TEXT PRIMARY KEY NOT NULL,
  clerk_user_id TEXT NOT NULL UNIQUE,
  display_name TEXT,
  avatar_local_uri TEXT,
  birth_date TEXT,
  gender_identity TEXT,
  height_mm INTEGER CHECK (height_mm IS NULL OR height_mm BETWEEN 300 AND 2600),
  onboarding_status TEXT NOT NULL DEFAULT 'not_started'
    CHECK (onboarding_status IN ('not_started','in_progress','completed')),
  profile_completed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_user_profiles_updated_at
  ON user_profiles(updated_at);

CREATE TABLE IF NOT EXISTS body_measurements (
  id TEXT PRIMARY KEY NOT NULL,
  owner_user_id TEXT NOT NULL,
  measurement_type TEXT NOT NULL,
  value_scaled INTEGER NOT NULL,
  scale_factor INTEGER NOT NULL CHECK (scale_factor > 0),
  unit_code TEXT NOT NULL,
  measured_at TEXT NOT NULL,
  source_type TEXT NOT NULL
    CHECK (source_type IN ('manual','wearable','health_platform','import')),
  source_record_id TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT,
  FOREIGN KEY (owner_user_id) REFERENCES user_profiles(clerk_user_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CHECK (length(measurement_type) > 0),
  CHECK (length(unit_code) > 0)
);

CREATE INDEX IF NOT EXISTS idx_body_measurements_owner_time
  ON body_measurements(owner_user_id, measured_at DESC);

CREATE TABLE IF NOT EXISTS sync_outbox (
  id TEXT PRIMARY KEY NOT NULL,
  owner_user_id TEXT NOT NULL,
  aggregate_type TEXT NOT NULL,
  aggregate_id TEXT NOT NULL,
  operation TEXT NOT NULL CHECK (operation IN ('create','update','delete')),
  idempotency_key TEXT NOT NULL UNIQUE,
  payload_json TEXT NOT NULL,
  payload_schema_version INTEGER NOT NULL CHECK (payload_schema_version > 0),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','in_flight','retry','succeeded','blocked','discarded')),
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  next_attempt_at TEXT,
  last_error_code TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (owner_user_id) REFERENCES user_profiles(clerk_user_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_sync_outbox_owner_status_next
  ON sync_outbox(owner_user_id, status, next_attempt_at);
```

Catatan wajib untuk contoh di atas:
1. Jangan menyalin contoh tanpa audit tipe key. Jika primary key `user_profiles.id` berbeda dari `clerk_user_id`, semua foreign key harus mengacu pada key yang benar dan konsisten.
2. Jika `owner_user_id` mengacu ke Clerk subject, gunakan kolom unique yang stabil; dokumentasikan bahwa itu identifier eksternal, bukan token.
3. `birth_date`, tinggi, berat, dan atribut medis bersifat opsional; jangan memaksa pengguna memasukkan data sensitif untuk memakai fitur dasar.
4. Batas nilai contoh harus ditinjau berdasarkan domain dan unit yang dipilih. Jangan menganggap batas contoh sebagai rekomendasi klinis.
5. Setiap SQL contoh harus diuji di SQLite runtime yang sama dengan aplikasi.

### 11.4I INDEX, TRIGGER, VIEW, DAN QUERY CATALOG

**Index**
- Buat index untuk semua FK yang sering dipakai join dan semua pola filter/sort yang benar-benar digunakan.
- Untuk tabel time-series, index gabungan umumnya mencakup owner, metric/type, dan timestamp; tentukan urutan berdasarkan query aktual.
- Gunakan partial index untuk record aktif/tidak terhapus hanya jika SQLite runtime mendukung dan query memanfaatkannya.
- Gunakan unique partial index untuk aturan unik pada data aktif jika sesuai.
- Hindari index berlebihan karena memperlambat insert GPS, wearable, dan health samples serta memperbesar file DB.
- Jalankan `EXPLAIN QUERY PLAN` pada query kritis dan simpan hasil review dalam dokumentasi.

**Trigger**
- Trigger tidak boleh menyembunyikan business logic penting.
- `updated_at` dapat dikelola repository atau trigger, tetapi pilih satu pendekatan agar tidak terjadi loop/update ganda.
- Trigger untuk menjaga integritas hanya digunakan bila constraint biasa tidak cukup.
- Trigger untuk audit harus meminimalkan data sensitif dan tidak menyalin payload kesehatan secara penuh.
- Setiap trigger memiliki test yang membuktikan kondisi before/after dan tidak menggandakan event ketika retry.

**View**
- View hanya untuk query baca yang berulang dan stabil; bukan salinan data.
- Beri nama `v_...`, dokumentasikan kolom, filter, dan keterbatasan.
- Jangan mengandalkan view untuk authorization; ownership tetap diterapkan pada repository query.

**Query catalog**
- Untuk setiap screen/use-case, dokumentasikan query select/insert/update/delete yang digunakan.
- Semua query parameterized; tidak boleh menyusun SQL dari string input pengguna.
- Jelaskan pagination, ordering deterministik, batas hasil, filter deleted/tombstone, dan ownership condition.
- Query data kesehatan harus selalu dibatasi owner dan rentang waktu yang dibutuhkan.

### 11.4J SEED DATABASE — ISI REFERENSI HARUS NYATA, TERKURASI, DAN IDEMPOTENT

> v3.4: seluruh seed berada di `supabase/seeds/` dan didetailkan di 11.4O; factory sintetis di 11.4P.

Seed bukan sekadar membuat tabel. Buat seed terpisah untuk:
1. Locale dan fallback (`id`, `en`).
2. Unit (metric/imperial) dan konversi yang terdokumentasi.
3. Jenis aktivitas dan kategori.
4. Grup otot dengan label dan terjemahan.
5. Equipment/alat latihan.
6. Exercise catalog beserta instruksi aman, target muscles, equipment, tingkat kesulitan, dan terjemahan.
7. Definisi metrik kesehatan, unit kanonis, dan metadata sumber.
8. Kategori makanan/nutrisi dan portion unit bila katalog makanan benar-benar disediakan.
9. Lookup status, source types, reminder categories, notification channels, dan error codes yang diperlukan.

Aturan seed:
- Data katalog harus memiliki provenance/licence/source attribution yang terdokumentasi. Jangan menyalin katalog komersial atau dataset berhak cipta tanpa izin.
- Data kesehatan referensi tidak boleh dipresentasikan sebagai diagnosis atau nilai klinis universal. Reference range harus memiliki sumber, populasi, usia/jenis kelamin bila relevan, unit, tanggal review, dan disclaimer; bila tidak tersedia, jangan seed rentang klinis.
- Seed harus idempotent (`INSERT ... ON CONFLICT DO NOTHING/UPDATE` dengan aturan yang aman) dan tidak menimpa konten custom pengguna.
- Gunakan stable IDs, bukan random IDs setiap seed run.
- Terjemahan `id` dan `en` harus lengkap untuk semua label katalog yang tampil di UI; buat parity test.
- Jangan membuat ribuan data dummy yang seolah data nyata. Fixture test harus terpisah dari seed produksi.
- Bila katalog makanan Indonesia dibutuhkan, tentukan sumber data yang sah, cakupan nutrisi, ukuran porsi, metode estimasi, dan tanggal pembaruan. Jangan mengarang nilai nutrisi.

### 11.4K MIGRATION LIFECYCLE, ROLLBACK, DAN RECOVERY

Setiap migration wajib memiliki:
- Nomor monotonik dan checksum/hash untuk mendeteksi perubahan migration lama.
- Dependensi eksplisit dan urutan yang deterministik.
- Transactional migration jika operasi SQLite mendukungnya.
- Strategi expand-and-contract untuk perubahan kolom/tabel yang berisiko.
- Backup/snapshot sebelum migrasi destruktif bila platform dan kapasitas memungkinkan.
- Test upgrade dari setiap versi schema yang masih didukung.
- Forward-fix jika rollback fisik tidak aman.
- Recovery untuk aplikasi ditutup saat migration, disk penuh, database locked, file rusak, atau proses dibunuh.
- Logging teknis tanpa token, PII, koordinat GPS mentah, atau detail medis.
- Verifikasi `PRAGMA foreign_key_check`, `PRAGMA integrity_check`, `PRAGMA user_version`, dan migration journal setelah migrasi.

Jangan menghapus database atau menghapus tabel pengguna untuk memulihkan migration gagal. Jangan menjalankan destructive migration otomatis tanpa strategi pemindahan data yang teruji. SQLite tidak selalu mendukung rollback DDL lintas semua operasi; dokumentasikan batas aktual dan gunakan tabel baru + copy + validate + swap bila diperlukan.

### 11.4L TEST MATRIX — SELURUH SQL WAJIB DIBUKTIKAN

Buat test untuk:
- Fresh install: semua migration dari nol berhasil.
- Upgrade: setiap versi lama yang didukung ke versi terbaru.
- Migration idempotency sesuai sifat runner; jangan menjalankan ulang DDL non-idempotent.
- Primary key, foreign key, unique, check, not-null, default.
- Orphan reference, duplicate external ID, duplicate idempotency key.
- Ownership isolation: user A tidak dapat membaca/mengubah/menghapus record user B.
- User switch/sign-out: cache akun tidak tercampur; kebijakan purge/retention dijalankan.
- Seed idempotency dan translation parity.
- UTC/timezone, pergantian hari, daylight saving bila relevan, dan batas rentang tanggal.
- Time-series ordering, pagination, duplicate sample, late-arriving sample, out-of-order sample.
- GPS batch insert, interrupted recording, duplicate points, dan data stream besar.
- Sync retry, replay, idempotency, conflict resolution, tombstone, revoked consent.
- Transaction rollback ketika salah satu operasi batch gagal.
- Database locked, busy timeout, WAL recovery, disk full, corrupt file, interrupted app shutdown.
- Query injection, parameter binding, dan pembatasan hasil.
- Retention purge dan delete/export request.
- Performance dengan volume data sintetis realistis; tetapkan target p95 per query berdasarkan perangkat uji.
- Tidak ada secret/token/PII nyata di fixture, log, seed, atau snapshot.

Tidak boleh menandai test lulus hanya karena test file ada. Jalankan test dan catat perintah, hasil, jumlah test, environment, serta test yang belum dapat dijalankan.

### 11.4M DEFINITION OF DONE DATABASE

Database hanya boleh dinyatakan selesai bila seluruh kondisi berikut terbukti:
1. Inventory semua file SQL, schema TypeScript, seed, migration runner, repository, test, dan docs tersedia.
2. Tidak ada tabel yang hanya disebut dalam dokumentasi tetapi tidak dibuat, kecuali ditandai eksplisit sebagai future scope.
3. Tidak ada migration SQL yang tidak terdaftar atau tidak dapat dieksekusi.
4. Semua tabel/kolom/relasi/constraint/index/trigger/view terdokumentasi.
5. ERD dan data dictionary cocok dengan schema aktual, bukan asumsi.
6. Fresh install dan upgrade test berhasil.
7. Ownership isolation dan consent/retention test berhasil.
8. Repository menggunakan prepared statements dan transaksi yang tepat.
9. Database lokal tetap bekerja offline dan tidak diklaim sebagai cloud database.
10. Backup, restore, export, delete, dan recovery dijelaskan sesuai kemampuan nyata platform.
11. Tidak ada file database pengguna, data kesehatan nyata, credential, atau token di Git.
12. `docs/database/SQL_FILE_INVENTORY.md` menyatakan status tiap file: implemented, tested, blocked, atau deferred beserta alasan dan bukti.

---

### 11.4N ATURAN KELENGKAPAN ISI DATABASE PER DOMAIN

Jangan menganggap daftar tabel minimum sebelumnya sebagai batas akhir. Audit seluruh fitur/route pada PRD dan buat traceability matrix `fitur -> use-case -> tabel -> kolom -> repository -> query -> test`. Tambahkan tabel hanya jika ada kebutuhan bisnis yang jelas. Domain berikut wajib dianalisis satu per satu:

- **Akun dan profil:** cache Clerk non-secret, status onboarding, profil, identitas lokal, preferensi, unit, locale, privasi, pengaturan akun, perangkat aktif, dan pemisahan data ketika berganti akun.
- **Data tubuh:** berat, tinggi, lingkar tubuh, komposisi tubuh, riwayat pengukuran, sumber, unit, waktu, catatan, dan koreksi data.
- **Kesehatan:** metrik, sampel time-series, sumber/provenance, kualitas data, manual/import/wearable, tekanan darah, HR, HRV, SpO2, suhu, respirasi, stres, tidur, dan consent. Hanya aktifkan kategori sensitif yang benar-benar diminta dan disetujui pengguna.
- **Aktivitas outdoor:** tipe olahraga, sesi, status rekaman, GPS point, segment, split/lap, elevasi, pace, speed, cadence, power, HR stream, pause/resume, auto-pause, route privacy, foto, gear, dan personal record.
- **Gym dan workout:** katalog gerakan, instruksi, otot, alat, program, jadwal, exercise prescription, set, repetisi, beban, tempo, rest, RPE/RIR bila dipakai, session event, progression, PR, favorit, dan custom exercise.
- **Nutrisi dan hidrasi:** food catalog, brand, portion, nutrient, resep, ingredient, meal, log, hydration, target, sumber data, dan koreksi estimasi.
- **Target dan rencana:** goal, periode, target metric, progress event, training plan, schedule, completion, reminder, dan perubahan target.
- **Insight:** versi algoritma, input provenance, faktor penyumbang, hasil, confidence/limitations, waktu kalkulasi, invalidation, dan disclaimer. Jangan menyimpan kesimpulan sebagai fakta medis.
- **Sosial:** hanya cache lokal dari server yang sah; feed, post, comment, reaction, follow, club, challenge, leaderboard, report, block, pagination cursor, TTL cache. Tidak boleh menjadi sumber kebenaran sosial lintas pengguna.
- **Notifikasi:** preference, channel, quiet hours, scheduled reminder, inbox, delivery state, read state, action, dan deduplication.
- **File dan import/export:** job, status, format, ukuran, checksum, file URI privat, encryption metadata bila ada, progress, error code, dan cleanup.
- **Sinkronisasi:** outbox, cursor, conflict, batch, retry, idempotency, tombstone, schema version, account scope, consent gate, dan last successful sync.
- **Privasi dan audit:** consent history, export/delete request, retention policy, minimal audit event, purge result, dan verifikasi bahwa data sudah tidak tersedia secara lokal.
- **Sistem:** migration journal, schema version, database health metadata, app feature flags lokal bila diperlukan, dan diagnostics non-sensitive.

Untuk setiap domain, buat tabel yang dibutuhkan berdasarkan screen dan use-case aktual. Setiap tabel harus memiliki definisi lengkap dan contoh query; jangan mengarang fitur tambahan hanya demi menambah jumlah tabel. Kelengkapan diukur dari keterlacakan requirement, validitas relasi, keamanan, dan test, bukan jumlah tabel atau besarnya file.


### 11.4O SEEDERS — `supabase/seeds/` (ISI NYATA, IDEMPOTENT, ID/EN)

Format file: `<nama>.seed.sql`; header komentar (tujuan, tabel target, sumber/lisensi data, tanggal review); `INSERT … ON CONFLICT(code) DO UPDATE SET … WHERE <kolom is_user_modified> = 0` atau `INSERT OR IGNORE`; ID stabil (mis. `ex_barbell_back_squat`, `mg_quadriceps`); dibungkus `BEGIN … COMMIT`; tidak menyentuh data milik pengguna. Dijalankan runner berurutan dan dicatat di `app_migrations`/`seed_runs` dengan checksum.

| File seeder | Isi minimum yang wajib ada |
|---|---|
| `database_seeder_0001_locales_units.sql` | locale `id`,`en`, fallback; unit metric/imperial + faktor konversi (km↔mi, kg↔lb, cm↔ft/in, °C↔°F, ml↔fl oz) |
| `database_seeder_0002_activity_types.sql` | kategori + tipe aktivitas (lari, jalan, hiking, sepeda, sepeda statis, renang, trail run, yoga, HIIT, gym/strength, workout rumahan, dll.) + terjemahan id/en + ikon + flag butuh GPS/HR |
| `database_seeder_0003_muscle_groups.sql` | grup besar & kecil (dada, punggung atas/bawah, bahu depan/samping/belakang, biseps, triseps, lengan bawah, perut, oblik, glutes, quadriceps, hamstring, betis, adduktor, abduktor, leher, hip flexor) + terjemahan + koordinat region body-map depan/belakang |
| `database_seeder_0004_equipment.sql` | barbell, dumbbell, kettlebell, EZ-bar, machine, cable, smith, bench, pull-up bar, resistance band, TRX, bodyweight, matras, bangku/kursi, botol air (alat rumahan), treadmill, sepeda statis + terjemahan + `is_home_friendly` |
| `database_seeder_0005_exercises.sql` | **minimal 300 gerakan** (gym + rumahan) dengan: code stabil, tingkat kesulitan, mekanik (compound/isolation), jenis beban (reps/time/distance/bodyweight), otot primer/sekunder (`exercise_muscles`), alat (`exercise_equipment`), kontraindikasi umum, terjemahan id/en |
| `database_seeder_0006_exercise_instructions.sql` | langkah instruksi, kesalahan umum, tips keselamatan per gerakan (id/en), tanpa klaim medis |
| `database_seeder_0007_program_templates.sql` | template program: Full Body 3x, Upper/Lower 4x, PPL 6x, Bro Split 5x, Pemula 8 minggu, Hipertrofi, Kekuatan 5x5, Pelari (strength support) |
| `database_seeder_0008_home_workout_templates.sql` | template rumahan per level/durasi (10/20/30/45 menit) & per alat (tanpa alat, band, dumbbell), HIIT, mobilitas, core, peregangan |
| `database_seeder_0009_health_metrics.sql` | definisi metrik (HR, resting HR, HRV, SpO2, langkah, jarak, kalori aktif, tidur, berat, BMI, lemak tubuh, tekanan darah, suhu, hidrasi) + unit kanonis + sumber; **tanpa rentang klinis kecuali bersumber & disertai disclaimer** |
| `database_seeder_0010_nutrition_reference.sql` | kategori makanan, unit porsi, wadah air; makanan hanya bila sumber data sah terdokumentasi |
| `database_seeder_0011_notification_reminder_lookup.sql` | channel notifikasi, kategori pengingat, template pesan id/en |
| `database_seeder_0012_achievements_challenge_types.sql` | definisi achievement/badge, tipe challenge, aturan skor |
| `database_seeder_0013_consent_error_lookup.sql` | jenis consent & versi teks, kode error → translation key |

Verifikasi (`db:verify`): jumlah baris per tabel seed, tidak ada terjemahan hilang (parity id/en 100%), tidak ada orphan FK, menjalankan seeder dua kali tidak mengubah hasil (idempotency), seed ulang tidak menimpa gerakan custom pengguna (`user_exercises`).

### 11.4P FACTORIES — `supabase/seeds/factories/` (DATA SINTETIS UNTUK DEV & TEST)

Karena folder `database/` hanya berisi `.sql`/`.db`, factory ditulis sebagai SQL deterministik: `WITH RECURSIVE n(i) AS (…)` + aritmetika/`abs(random())` ber-seed lewat tabel `factory_params(key, value)` yang diisi oleh `src/db/testing/loadFactory.ts` (parameter: `count`, `seed`, `owner_user_id`, `start_date`, `days`). Semua ID berawalan `fx_` dan semua baris ditandai `is_synthetic = 1` bila kolom tersedia, sehingga mudah dihapus (`DELETE … WHERE id LIKE 'fx_%'`). Factory **tidak pernah** dibundel ke build produksi dan tidak boleh memuat data pribadi nyata.

| File factory | Menghasilkan |
|---|---|
| `database_factory_users.sql` | `user_cache` (3–N akun, `clerk_user_id` palsu `user_fx_…`), untuk uji multi-akun satu perangkat |
| `database_factory_profiles.sql` | `user_profiles` (nama depan/tengah/belakang → `full_name`, umur, status pekerjaan/mahasiswa/lulusan), settings, privasi, unit, locale id/en |
| `database_factory_body_measurements.sql` | deret berat/tinggi/lingkar/lemak tubuh harian-mingguan dengan tren realistis |
| `database_factory_activities.sql` | aktivitas lari/sepeda/jalan N hari + laps/splits + ringkasan |
| `database_factory_activity_points.sql` | titik GPS/HR/kadensi untuk rute sintetis (termasuk gap sinyal & auto-pause) |
| `database_factory_gym_programs.sql` | program, hari, gerakan, skema set |
| `database_factory_gym_sessions.sql` | sesi + set (beban, reps, RPE/RIR, tipe set) dengan progresi dan PR |
| `database_factory_health_samples.sql` | HR, resting HR, HRV, SpO2, langkah, kalori harian + duplikat sengaja (uji dedup) |
| `database_factory_sleep.sql` | sesi tidur + stage + skor, termasuk tidur melintasi tengah malam & zona waktu |
| `database_factory_nutrition_hydration.sql` | log makan & minum |
| `database_factory_goals_reminders.sql` | target mingguan/bulanan + progres + pengingat |
| `database_factory_social_cache.sql` | feed/komentar/kudos/club/challenge cache bertanda `source=server_cache` |
| `database_factory_notifications_devices.sql` | inbox, perangkat, token push palsu |
| `database_factory_sync_outbox.sql` | outbox pending/retry/stuck/conflict untuk uji sync |
| `database_factory_edge_cases.sql` | batas zona waktu, DST-free Asia/Jakarta vs UTC, nilai ekstrem valid, timestamp berurutan salah (untuk test constraint), duplicate import |

Aturan: factory wajib lolos semua constraint (kecuali file `edge_cases` bagian yang diberi label *negative fixtures* dan hanya dipakai test); deterministik untuk `seed` yang sama; dapat dijalankan dua kali tanpa duplikasi (`INSERT OR IGNORE` + ID turunan dari `seed`+indeks).

### 11.4Q SKRIP & PERINTAH DATABASE

```bash
npm run db:bundle      # database/**/*.sql  -> src/db/generated/database-bundle.ts
npm run db:build       # migrations + seeders -> database/database.sql + database/database.db
npm run db:build:dev   # + factories           -> database/database_dev.db
npm run db:verify      # integrity_check, foreign_key_check, parity schema TS vs SQL, parity i18n seed
npm run db:seed        # jalankan seeder pada DB aktif (dev)
npm run db:reset:dev   # hapus DB lokal dev, buat ulang dari database_dev.db (dilarang di produksi)
```

Semua script dijalankan dengan Node (`tsx`) memakai SQLite untuk Node (`node:sqlite` atau `better-sqlite3` sebagai **devDependency**, bukan di bundle aplikasi) agar `database.db` dapat dibuat tanpa perangkat. Aplikasi sendiri hanya memakai `expo-sqlite` sehingga tetap berjalan di Expo Go.

Pengujian wajib tambahan: `database.db` hasil build identik secara skema dengan hasil menjalankan migration dari kosong di `expo-sqlite`; upgrade dari `database.db` versi lama ke versi baru tanpa kehilangan data; build ulang menghasilkan `database.sql` yang sama (deterministik); factory + seeder tidak melanggar FK; `database_dev.db` tidak ikut masuk bundle produksi (cek `eas build` artifact / `metro` exclude).

### 11.5 L10N untuk data database
- Semua katalog/label yang berasal dari database harus dapat ditampilkan dalam locale aktif. Gunakan translation table dengan `entity_id`, `locale`, `field_key`, `translated_value` atau struktur translation per entitas yang typed.
- Untuk data buatan pengguna (nama workout, catatan, judul aktivitas), jangan otomatis diterjemahkan atau diubah; tampilkan persis seperti input pengguna.
- Seed awal minimal `id` dan `en`; fallback `id` atau locale default yang ditetapkan produk jika terjemahan belum tersedia. Jangan menggabungkan string terjemahan secara rapuh di query SQL.

### 11.6 Repository dan data access
- Komponen UI tidak boleh menjalankan SQL. Gunakan repository/domain service terpisah, mis. `activityRepository`, `gymRepository`, `healthRepository`, `localizationRepository`, `syncRepository`.
- Semua operasi tulis multi-tabel memakai transaction; operasi retryable memakai UUID/idempotency key. Gunakan pagination untuk list besar dan batasi hasil query.
- API Routes tidak mengimpor singleton SQLite mobile atau mencoba membuka file database milik perangkat. Server menerima DTO/sync batch tervalidasi lalu menyimpannya melalui cloud persistence yang telah disetujui.
- Test repository di SQLite test database terisolasi; uji foreign key, constraint, migration, query injection, rollback transaction, concurrency, dan pemulihan antrean.

## 12. SINKRONISASI, OFFLINE-FIRST, & PERFORMA

- Semua aktivitas direkam lokal dulu (SQLite melalui expo-sqlite atau storage lokal yang sesuai), lalu masuk **upload queue** dengan retry exponential backoff dan `idempotency_key`.
- Data kesehatan dari HealthKit/Health Connect disinkron **inkremental** (anchor/change token), batch maksimum 1000 sampel per request, kompresi gzip.
- Konflik: server-wins untuk data hasil olahan, last-write-wins berbasis `updated_at` untuk data input pengguna, merge untuk pengaturan.
- Pagination cursor, caching dengan ETag, lazy loading gambar, downsampling stream untuk grafik (LTTB), JSI/worklet atau worker/runtime yang didukung untuk parsing berat; jangan memblokir UI thread.
- Target: cold start < 2 detik, 60 fps, pemakaian baterai rekam GPS 1 jam < 8-10%.

---

## 13. KEAMANAN & PRIVASI (WAJIB)

1. HTTPS/TLS 1.2+ saja; certificate pinning opsional di mobile.
2. Verifikasi Clerk session token di setiap request; otorisasi per sumber daya (user hanya akses data miliknya; cek visibilitas untuk data orang lain).
3. Token/secret di Keychain/Keystore (`expo-secure-store`); jangan log token/PII.
4. Validasi dan sanitasi semua input; query terparameterisasi melalui Drizzle ORM; batasi ukuran body & upload; scan tipe file.
5. Rate limit, proteksi brute force, deteksi abuse, integritas aplikasi/attestation sesuai dukungan platform (Play Integrity / App Attest) bila diperlukan.
6. Data kesehatan: persetujuan eksplisit, minimisasi data, enkripsi at-rest & in-transit, enkripsi kolom sangat sensitif, retensi yang jelas, audit log akses.
7. Kepatuhan: **UU PDP Indonesia (UU No. 27/2022)**, GDPR bila ada pengguna UE, HIPAA-aware praktik; hak akses, koreksi, ekspor, penghapusan data.
8. Privasi lokasi: zona privasi, jangan pernah ekspos koordinat rumah, hapus metadata EXIF lokasi pada foto yang dibagikan bila diminta.
9. Moderasi: laporan konten, blokir, filter kata kasar pada komentar.
10. Dependensi: audit berkala (`govulncheck`, `pip-audit`, `npm outdated`), SAST di CI.
11. Fitur kesehatan harus menampilkan **disclaimer** dan tidak memberi klaim medis pasti.

---

## 14. TESTING & KUALITAS

- **Expo/React Native**: unit test domain/services (BMI/BMR/zona HR), component tests per route/component (termasuk CapsuleNavBar dan wizard Complete Profile), visual regression bila tersedia, integration test login-profil-rekam-gym (dengan mock native adapters).
- **API Routes**: unit test service/handler, integration test API dan sync adapter, test Clerk token verifier (mock), ownership/authorization tests, coverage target >= 70%.
- **Smart Insights TypeScript**: unit/property tests dengan data sintetis (skor selalu 0-100), regression tests, deterministic fixtures, dan benchmark kalkulasi.
- **Auth tests wajib**: (a) akun Google baru -> `/complete-profile` dengan nama/email/avatar ter-prefill; (b) akun lama profil lengkap -> Home; (c) akun lama profil belum lengkap -> `/complete-profile`; (d) user tanpa sesi yang membuka route privat -> `/auth`; (e) tidak ada file `sign-in.tsx`/`sign-up.tsx` di repo (test struktur). Mock `@clerk/expo` dan `@clerk/expo/native-components` di unit test.
- **E2E**: skenario register Google -> complete profile -> sinkron data watch -> rekam aktivitas -> lihat insight -> posting ke feed.
- **Load test** (k6) untuk endpoint feed dan upload batch.
- CI GitHub Actions: lint + test + build untuk keempat bagian, build Android/iOS melalui EAS Build untuk profile development/preview/production.

---

## 15. DEVOPS & KONFIGURASI

SQLite berjalan langsung di perangkat melalui `expo-sqlite`; tidak memerlukan server database lokal untuk fitur offline-first. Queue/object storage/cloud persistence hanya ditambahkan bila fitur sinkronisasi dan sosial membutuhkannya serta telah disetujui. API Routes dijalankan dengan Expo dev server atau local server runtime yang kompatibel. Sediakan scripts `db:migrate`, `db:seed`, `test`, `lint`, `typecheck`, `expo:doctor`, dan `eas`.

Contoh variabel lingkungan (`vitesync/.env.example` - placeholder saja; jangan pernah commit secret):

```env
# Public client config (nilai ini memang dikirim ke aplikasi)
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_c21hc2hpbmctZm93bC00MjkyLmNsZXJrLmFjY291bnRzLmRldiQ
# Client ID Google untuk AuthView (nama variabel ikuti .env.example di panduan "Sign in with Google" Clerk)
EXPO_PUBLIC_API_BASE_URL=https://api.example.com

# Server-only: JANGAN gunakan prefix EXPO_PUBLIC_
CLERK_SECRET_KEY=sk_test_REPLACE_ME   # isi di .env server/EAS secret; JANGAN commit; rotate bila pernah bocor
CLERK_WEBHOOK_SECRET=whsec_REPLACE_ME
# SQLite lokal tidak membutuhkan DATABASE_URL; jangan menaruh path file SQLite di EXPO_PUBLIC_*
OBJECT_STORAGE_ENDPOINT=https://storage.example.com
OBJECT_STORAGE_BUCKET=sehatku
OBJECT_STORAGE_ACCESS_KEY_ID=REPLACE_ME
OBJECT_STORAGE_SECRET_ACCESS_KEY=REPLACE_ME
PUSH_PROVIDER_SECRET=REPLACE_ME
RATE_LIMIT_REDIS_URL=REPLACE_ME_IF_USED

```

Setup Clerk yang harus dijelaskan di `docs/CLERK_SETUP.md` (ikuti Bagian 4.0 — SSO-only, email/password OFF, Google/Apple/Facebook ON, AuthView butuh development build): buat Clerk application, enable Native API, konfigurasi iOS bundle identifier dan Android package name, redirect/deep link scheme, pilih metode sign-in yang diizinkan, konfigurasi Google OAuth credentials bila diaktifkan, konfigurasi development/production instance, webhook signature, allowed origins/redirect URLs, token verification server-side, serta cara uji Expo Go versus development build. Jangan masukkan secret key ke `app.json`, source code, atau variabel `EXPO_PUBLIC_*`.

Konfigurasi native wajib didokumentasikan:
- **Android**: permission lokasi foreground/background sesuai kebutuhan, foreground service location untuk tracking jika library/OS mewajibkan, activity recognition, Bluetooth scan/connect, notifications, Health Connect granular permissions, kamera/galeri, dan deep link intent filters. Ikuti target SDK dan policy Play Store terbaru.
- **iOS**: usage descriptions lokasi, motion, Bluetooth, HealthKit read/write, kamera/foto, background modes yang benar-benar digunakan, HealthKit capability, push notifications, associated domains bila diperlukan. Jangan mengaktifkan background mode yang tidak dipakai.
- Semua permission harus diminta pada saat fitur digunakan, setelah layar edukasi manfaat dan consent; sediakan graceful degradation jika ditolak.

---

## 16. DOKUMENTASI YANG HARUS DIHASILKAN

`README.md` (cara menjalankan aplikasi Expo, API Routes terintegrasi, SQLite lokal, dan batasan sinkronisasi/cloud), `docs/ARCHITECTURE.md`, `docs/ERD.md` (diagram mermaid), `docs/API.md` + `app/api/openapi.yaml`, `docs/CLERK_SETUP.md`, `docs/HEALTH_METRICS.md` (rumus & referensi), `docs/PRIVACY_SECURITY.md`, `docs/DECISIONS.md`, `docs/RELEASE_CHECKLIST.md` (store listing, privacy label, Data Safety, review HealthKit/Health Connect).

---

## 17. MILESTONE EKSEKUSI (KERJAKAN BERURUTAN)

| # | Milestone | Hasil yang harus berjalan |
|---|---|---|
| M0 | Audit proyek vitesync | Audit file existing dan hasilkan inventory + gap analysis terhadap tree rinci Bagian 2.8–2.14; tidak membuat proyek duplikat |
| M1 | Fondasi Expo | TypeScript strict, Expo Router, provider root, theme, localization ID/EN, lint, tests, EAS profiles |
| M2 | Clerk Auth + Profile | Clerk provider/token cache, hapus sign-in/sign-up custom, route `/auth` dengan `<AuthView />` SSO-only, akun baru -> Complete Profile, protected routes, server token verification, webhook, profile wizard |
| M3 | SQLite + API foundation | folder `database/` (migrations, seeders, factories, `database.sql`, `database.db`), runner di `src/db/`, Drizzle schema, repository, offline queue, Zod, `src/server/` + API response/error standard, ownership, rate limit, OpenAPI |
| M4 | Dashboard + Activity tracking | Home, GPS recording, background recovery, maps, manual activity, history, detail, import/export |
| M5 | Gym & Home Workout | Exercise library, program builder, workout session logger, rest timer, offline autosave, history, PR, progress, home workouts |
| M6 | Health Hub + Wearables | HealthKit/Health Connect adapter, BLE, permissions, health metrics, manual logs, deduplication |
| M7 | Smart Insights | Readiness, sleep, training load, recommendation, anomaly, forecast; TypeScript di Expo API Routes |
| M8 | Profile + Settings + Goals | Profile, privacy, consent, units, reminders, export/delete account, medical ID |
| M9 | Community + Social | Feed, kudos, comments, follow, clubs, challenges, leaderboards, routes, achievements |
| M10 | Notifications + Emergency | Expo Push, local reminders, SOS, emergency contacts, background edge cases |
| M11 | Hardening + Release | Security, performance, accessibility, E2E, observability, docs, EAS production builds, store compliance |

**Definition of Done tiap milestone:**
- App dan API dapat dijalankan dengan perintah README dan environment yang terdokumentasi.
- Tidak ada placeholder/TODO untuk fungsi yang dinyatakan selesai.
- TypeScript strict, lint, format, unit/integration test lulus; Expo Doctor bersih atau warning dijelaskan.
- Setiap route punya loading/data/empty/error/offline state, semua teks melalui L10N `id`/`en`, dan aksesibilitas.
- API privat memverifikasi Clerk token dan otorisasi ownership; test unauthorized/cross-user.
- SQLite migration dapat dijalankan, upgrade dari versi sebelumnya diuji, dan recovery/rollback aman diuji pada lingkungan dev.
- Tidak ada secret, token, PII, atau data kesehatan sensitif di log/repository.
- Offline queue idempotent dan tidak membuat duplikasi.
- Setiap milestone dilaporkan: file yang dibuat/diubah, cara menjalankan, cara menguji, keterbatasan native/Expo Go, dan keputusan yang memerlukan persetujuan.
- Jangan lanjut milestone berikutnya sebelum pengguna menyatakan "lanjut".

---

## 18. PERINTAH PEMBUKA UNTUK AI (COPY-PASTE)

> Workspace: `C:\Users\Nnoeccell\OneDrive\Anugerah AF\Application ViteSync\` berisi `vitesync/` (proyek Expo aktif) dan `smart-ai/` (audit dulu, jangan dihapus/dipindah; Bagian 2.0.0).
> Baca seluruh dokumen MASTER PRD ini sampai selesai sebelum menulis kode. Mulai dengan audit repository dan folder `vitesync/` yang sudah ada. `vitesync/` adalah proyek Expo aktif; jangan membuat folder aplikasi baru dan jangan menginisialisasi ulang atau menimpa konfigurasi yang sudah ada. Pertahankan package manager, struktur, dan kode yang masih relevan.
>
> Target stack: Expo React Native + TypeScript + Expo Router + Clerk (`@clerk/expo`) + Expo Router API Routes (`+api.ts`) sebagai backend TypeScript terintegrasi + SQLite lokal melalui `expo-sqlite` + Drizzle ORM (`drizzle-orm/expo-sqlite`) + Zod + L10N `id`/`en`. Jangan gunakan Flutter, Dart, Firebase Auth, Riverpod, atau struktur `lib/screens/`. Jangan membuat backend/server terpisah dari Expo Router API Routes.
>
> Semua UI routes dan API Routes berada di route root Expo Router yang sudah dikonfigurasi di `vitesync/` (default `vitesync/app/`; bila proyek existing memakai `vitesync/src/app/`, pertahankan itu). Domain logic di `vitesync/src/modules/`, reusable UI di `vitesync/src/components/`. Database utama mobile adalah SQLite lokal (`expo-sqlite`); tidak perlu DATABASE_URL. API Routes bukan database dan tidak dapat membuka SQLite di perangkat. Fitur cloud lintas pengguna/perangkat memerlukan cloud persistence yang disetujui secara terpisah.
>
> Autentikasi wajib Clerk, **SSO-only (Google/Apple/Facebook) memakai komponen bawaan `<AuthView />`; tidak ada layar sign-in/sign-up custom; akun baru langsung ke `/complete-profile` (Bagian 4.0)**. Semua API privat wajib memverifikasi Clerk session token di server dan melakukan ownership check berdasarkan user ID dari token terverifikasi. Secret hanya di server environment; `EXPO_PUBLIC_*` tidak boleh berisi secret.
>
> Fitur gym dan home workout adalah modul inti yang harus mengikuti spesifikasi detail Bagian 6.3.1 dan route table 6.12.4A: exercise library, muscle map, workout/program builder, split, set/reps/load/RPE/RIR, rest timer, superset/circuit, offline session autosave/recovery, PR, volume, progres otot, home workout berdasarkan alat/durasi/level, dan keselamatan latihan.
>
> Ikuti Bagian 2.0A (keputusan v3.4): starter Expo default; semua SQL di `vitesync/database/` dengan file bernama `database` (`.sql`/`.db`) berisi migrations, seeders, factories; screen per route di `src/modules/<domain>/screens/` (2.8.2); backend Expo API Routes + `src/server/` (2.8.3).
> Ikuti tree rinci dan kontrak isi file pada Bagian 2.8–2.14. Jangan membuat folder/file kosong; setiap file harus mempunyai implementasi, tanggung jawab, dan test.
>
> Kerjakan milestone M0 terlebih dahulu. Setelah selesai, berhenti dan laporkan (1) audit kondisi proyek, (2) daftar file yang dibuat/diubah, (3) cara menjalankan, (4) cara menguji, (5) dependensi/layanan yang harus saya siapkan, dan (6) keputusan yang memerlukan persetujuan saya. Jangan lanjut sebelum saya mengatakan "lanjut". Gunakan L10N untuk seluruh teks user-facing dengan `id` dan `en`; jangan hardcode string UI. Bahasa dokumentasi dapat mengikuti Bahasa Indonesia; gunakan bahasa Inggris untuk nama variabel, fungsi, tipe, dan tabel.


---

## 19. REVISI FINAL V3.5 — SUPABASE SQL + EXPO GO + PERTAHANKAN PROYEK EXISTING (WAJIB)

> **Prioritas tertinggi:** Bagian ini adalah keputusan terbaru pemilik proyek. Jika ada ketentuan di bagian sebelumnya yang bertentangan, Bagian 19 ini yang berlaku. Jangan menghapus atau membuat ulang proyek yang sudah tersedia.

### 19.1 Aturan proyek yang sudah dibuat

1. Folder `vitesync/` **sudah dibuat dan merupakan proyek Expo yang harus digunakan**. Jangan membuat proyek Expo baru, jangan menjalankan `create-expo-app` di atasnya, dan jangan menimpa `package.json`, konfigurasi, route, atau source code yang sudah ada.
2. Mulai dengan audit isi folder `vitesync/`: `package.json`, lockfile, versi Expo SDK, struktur route, dependency, konfigurasi TypeScript, dan kode yang sudah berjalan.
3. Pertahankan kode dan konfigurasi yang masih valid. Tambahkan atau ubah hanya bagian yang memang diperlukan oleh PRD. Jika ada file/folder yang sudah dibuat, gunakan dan lengkapi; jangan membuat duplikat.
4. Folder `smart-ai/` adalah folder existing terpisah. Audit sebelum digunakan; jangan menghapus, memindahkan, mengganti nama, atau menggabungkannya tanpa persetujuan pemilik.
5. Nama folder aplikasi tetap `vitesync` (huruf kecil). Target struktur screen tetap `src/modules/<domain>/screens/`; `src/app/` (root route aktual) hanya berisi route Expo Router yang tipis.

### 19.2 Keputusan database final: Supabase PostgreSQL

1. **Supabase PostgreSQL adalah database cloud utama aplikasi.** Jangan menggunakan `expo-sqlite` atau Drizzle sebagai database utama, jangan membuat dua database utama yang saling bersaing, dan jangan membuat database SQLite baru.
2. Gunakan SQL PostgreSQL native untuk seluruh schema, constraint, index, function, trigger, policy, migration, dan seed.
3. Simpan seluruh SQL yang dikelola proyek di:
   - `vitesync/supabase/migrations/`
   - `vitesync/supabase/seeds/`
   - `vitesync/supabase/seeds/factories/` (hanya bila memang dibutuhkan untuk data uji)
4. Nama file migration mengikuti urutan dan nama deskriptif, misalnya `20261209000100_initial_schema.sql`, `20261209000200_profiles.sql`, dan seterusnya. Seeder menggunakan pola `<nama>.seed.sql`. Jangan membuat file `.db` SQLite.
5. Struktur tabel harus diturunkan dari seluruh fitur dan model domain dalam PRD. Buat ERD PostgreSQL, foreign key, unique constraint, check constraint, index, created_at/updated_at, strategi soft delete bila diperlukan, serta aturan retensi data.
6. Semua tabel yang menyimpan data pengguna wajib menerapkan **Row Level Security (RLS)**. Buat policy SELECT/INSERT/UPDATE/DELETE berdasarkan identitas pengguna yang telah diverifikasi. Jangan mengandalkan filter UI sebagai pengamanan.
7. Clerk tetap menjadi penyedia autentikasi sesuai keputusan Bagian 4.0, kecuali pemilik secara eksplisit mengubahnya. Integrasikan Clerk dengan Supabase menggunakan mekanisme Third-Party Auth/JWT yang didukung Supabase dan konfigurasi issuer/JWKS/audience/claims yang benar. Token Clerk tidak boleh diasumsikan otomatis diterima Supabase. Uji RLS untuk pengguna sendiri, pengguna lain, token tidak valid, dan request tanpa autentikasi.
8. `SUPABASE_SERVICE_ROLE_KEY` hanya boleh digunakan pada server/API Route yang benar-benar memerlukannya, tidak pernah di aplikasi mobile, tidak pernah memakai prefix `EXPO_PUBLIC_`, dan tidak pernah dikirim ke klien. Utamakan access token pengguna + RLS.
9. Environment client:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` atau publishable key yang disediakan proyek Supabase.

   Environment server (jika diperlukan):
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only, rahasia)
   - konfigurasi verifikasi token Clerk sesuai dokumentasi integrasi yang dipakai.
10. Buat `.env.example` berisi nama variabel dan placeholder, tanpa kredensial asli. Tambahkan `.env*` yang berisi rahasia ke `.gitignore`.
11. Supabase Storage digunakan hanya untuk file yang memang perlu disimpan cloud (misalnya foto profil, foto aktivitas, atau lampiran). Terapkan bucket privat, signed URL, batas ukuran/tipe MIME, dan policy akses. Jangan menyimpan file biner besar sebagai kolom PostgreSQL.
12. Offline cache/outbox, jika diperlukan oleh fitur, harus diperlakukan sebagai cache lokal sementara dan bukan sumber kebenaran. Jangan mengaktifkan SQLite/Drizzle kembali tanpa persetujuan eksplisit pemilik.
13. Hapus atau revisi instruksi lama yang menyebut SQLite sebagai database utama, Drizzle sebagai ORM database utama, `database.db`, atau migration SQLite. Expo SQLite tidak boleh dipasang hanya karena tercantum pada bagian lama PRD.

### 19.3 Supabase client dan akses data

1. Gunakan `@supabase/supabase-js` untuk koneksi ke Supabase. Inisialisasi satu client terpusat di modul infrastructure, bukan membuat client berulang di setiap screen.
2. Untuk React Native, gunakan polyfill URL yang diperlukan dan penyimpanan sesi/token yang sesuai dengan arsitektur Clerk. Jangan membuat Supabase Auth session kedua jika Clerk tetap menjadi satu-satunya identity provider.
3. Seluruh akses data dari screen harus melalui hooks/use-cases/repository/service domain. Screen tidak boleh memanggil query Supabase secara langsung.
4. Validasi input menggunakan Zod pada batas data. Tangani loading, success, empty, error, offline, retry, pagination, dan cancellation secara konsisten.
5. Gunakan Supabase Realtime hanya untuk fitur yang benar-benar membutuhkan pembaruan langsung; batasi channel, filter, dan subscription serta bersihkan subscription saat screen dilepas.
6. Untuk operasi privileged, webhook, scheduled task, atau secret, gunakan Expo Router API Routes/server-side. Verifikasi Clerk token dan otorisasi setiap request. Jangan percaya user ID yang dikirim dari body/query tanpa memverifikasinya terhadap token.
7. Buat dokumentasi `docs/SUPABASE_SETUP.md`, `docs/ERD.md`, `docs/DATABASE.md`, dan `docs/SECURITY_RLS.md`. Dokumentasikan cara menjalankan migration, seed, reset environment development, backup, dan pemulihan.

### 19.4 Panduan instalasi Expo yang lengkap dan terperinci

Bagian ini adalah panduan instalasi untuk **proyek Expo `vitesync/` yang sudah ada**, bukan instruksi membuat proyek baru. Daftar dibagi menjadi fondasi wajib, fitur produk, UI, integrasi, dan tooling. AI coding agent wajib membandingkan daftar ini dengan `package.json`, lockfile, versi Expo SDK, serta fitur yang benar-benar akan diimplementasikan. Jangan memasang paket yang sudah tersedia, jangan memasang dua library untuk fungsi yang sama, dan jangan memasang paket native yang tidak dipakai.

#### 19.4.1 Aturan dasar sebelum memasang dependency

1. Buka terminal di folder proyek yang benar:
   ```powershell
   cd "C:\Users\Nnoeccell\OneDrive\Anugerah AF\Application ViteSync\vitesync"
   ```
2. Pastikan direktori aktif benar dan catat kondisi awal:
   ```powershell
   Get-Location
   Get-ChildItem -Force
   git status --short
   ```
   Jika Git belum digunakan, jangan melakukan `git init` tanpa persetujuan pemilik.
3. Audit file konfigurasi dan dependency sebelum perubahan:
   ```powershell
   Get-Content package.json
   Get-ChildItem package-lock.json,pnpm-lock.yaml,yarn.lock,bun.lockb,bun.lock -ErrorAction SilentlyContinue
   Get-Content app.json -ErrorAction SilentlyContinue
   Get-Content app.config.ts -ErrorAction SilentlyContinue
   Get-Content tsconfig.json -ErrorAction SilentlyContinue
   node --version
   npm --version
   npx expo --version
   npx expo-doctor
   ```
4. Tentukan package manager dari lockfile yang sudah ada. Jika ada `pnpm-lock.yaml`, gunakan pnpm; jika ada `yarn.lock`, gunakan Yarn; jika ada `package-lock.json`, gunakan npm. **Jangan membuat lockfile kedua.** Contoh perintah di bawah menggunakan npm karena workspace belum boleh diasumsikan memakai package manager tertentu.
5. Catat versi Expo SDK dari `package.json` dan hasil `npx expo config --type public`. Jangan menebak versi SDK.
6. Gunakan `npx expo install <package>` untuk modul Expo dan native module yang perlu diselaraskan dengan Expo SDK. Gunakan `npm install <package>` untuk library JavaScript murni. Gunakan `npm install --save-dev <package>` untuk tooling development/test.
7. Jangan menggunakan `npm update` atau memasang versi `latest` secara massal. Jangan menambahkan `--force` atau `--legacy-peer-deps` untuk menyembunyikan konflik dependency.
8. Simpan kondisi awal (`package.json`, lockfile, dan hasil doctor) agar perubahan dapat ditinjau dan di-rollback dengan aman.
9. Jika perintah instalasi gagal karena peer dependency atau SDK mismatch, hentikan instalasi kelompok tersebut, baca pesan error, periksa dokumentasi versi SDK yang sedang dipakai, lalu pilih versi yang kompatibel. Jangan lanjut menumpuk package di atas kondisi rusak.
10. Jangan pernah menjalankan `npx create-expo-app`, `expo init`, atau generator proyek lain di folder ini. Jangan menghapus `node_modules`/lockfile sebagai langkah pertama troubleshooting.

#### 19.4.2 Kelompok A — fondasi Expo dan navigasi

Paket berikut merupakan fondasi aplikasi. Pasang yang belum ada dan cocok dengan template/SDK proyek:

```powershell
npx expo install expo expo-router expo-constants expo-linking expo-status-bar expo-splash-screen expo-system-ui expo-font expo-web-browser
npx expo install react-native-safe-area-context react-native-screens react-native-gesture-handler
```

Kegunaan:
- `expo`: SDK/runtime Expo yang menjadi dasar aplikasi.
- `expo-router`: file-based navigation dan route aplikasi.
- `expo-constants`: konfigurasi runtime aplikasi.
- `expo-linking`: deep link dan redirect.
- `expo-status-bar`: pengaturan status bar.
- `expo-splash-screen`: kontrol splash screen.
- `expo-system-ui`: konfigurasi tampilan system UI.
- `expo-font`: pemuatan font aplikasi.
- `expo-web-browser`: membuka browser/authentication session yang dibutuhkan integrasi.
- `react-native-safe-area-context`: safe area perangkat.
- `react-native-screens`: optimasi screen native.
- `react-native-gesture-handler`: fondasi gesture dan beberapa komponen navigasi.

Jika proyek memakai Expo Router, periksa `main` di `package.json`, konfigurasi plugin `expo-router`, struktur route yang sudah ada, dan konfigurasi Metro sebelum mengubahnya. Jangan menimpa konfigurasi existing hanya untuk menyesuaikan contoh.

Jika target web memang diaktifkan, periksa dan pasang dependency web yang sesuai SDK:
```powershell
npx expo install react-dom react-native-web
```
Jangan memasang dependency web jika aplikasi memang hanya menargetkan iOS/Android dan konfigurasi proyek tidak memerlukannya.

#### 19.4.3 Kelompok B — Supabase, Clerk, token, dan keamanan

Supabase menjadi database cloud utama. Clerk tetap menjadi satu-satunya identity provider sesuai Bagian 4.0.

```powershell
# Supabase JavaScript client dan URL polyfill
npm install @supabase/supabase-js react-native-url-polyfill

# Clerk native SDK dan secure storage (native auth membutuhkan Development Build)
npx expo install @clerk/expo @clerk/expo-native-components expo-secure-store
```

Kegunaan dan aturan:
- `@supabase/supabase-js`: akses PostgreSQL melalui Supabase API, Storage, dan Realtime.
- `react-native-url-polyfill`: polyfill URL yang dibutuhkan pada runtime React Native; import `react-native-url-polyfill/auto` pada entry infrastructure sebelum client Supabase dibuat.
- `@clerk/expo`: session, identity, dan SSO Clerk.
- `@clerk/expo-native-components`: komponen native `AuthView`/`UserProfileView` sesuai Bagian 4.0.
- `expo-secure-store`: penyimpanan token/cache sensitif yang sesuai platform.

Ketentuan:
1. Pasang `@clerk/expo` dan `@clerk/expo-native-components` dalam satu perubahan dan pastikan versinya saling kompatibel. Ikuti dokumentasi Clerk untuk versi yang terpasang; jangan mencampur contoh API dari versi berbeda.
2. Tambahkan plugin Clerk yang benar ke `plugins` pada `app.json`/`app.config.ts` sesuai dokumentasi versi SDK. Pertahankan plugin existing dan jangan menulis ulang seluruh konfigurasi.
3. Clerk native components **tidak berjalan di Expo Go** menurut keputusan Bagian 4.0. Untuk menguji autentikasi wajib gunakan Development Build.
4. Jangan memasang `expo-apple-authentication` untuk alur Apple Sign-In ini karena autentikasi Apple ditangani melalui Clerk SSO sesuai keputusan Bagian 4.0.
5. Jangan memasang Supabase Auth sebagai provider autentikasi kedua. Supabase client harus menerima token Clerk dengan integrasi Third-Party Auth/JWT yang benar sebagaimana Bagian 19.2–19.3.
6. `EXPO_PUBLIC_SUPABASE_ANON_KEY`/publishable key dan Clerk publishable key boleh berada di client sesuai fungsinya. `SUPABASE_SERVICE_ROLE_KEY` dan `CLERK_SECRET_KEY` hanya server-side.
7. Jangan menyimpan token atau data medis ke AsyncStorage biasa. Ikuti token cache yang didukung Clerk dan SecureStore.
8. Jangan membuat Supabase client baru di setiap screen. Buat satu konfigurasi client terpusat dan akses data melalui repository/service/hooks.

#### 19.4.4 Kelompok C — penyimpanan aman dan utilitas perangkat

```powershell
npx expo install expo-crypto expo-device expo-application expo-clipboard expo-local-authentication expo-battery expo-network
```

Kegunaan:
- `expo-crypto`: operasi kriptografi yang didukung Expo, hash/UUID sesuai API package; bukan pengganti pengelolaan secret server.
- `expo-device`: informasi model/perangkat untuk diagnostik yang tidak sensitif.
- `expo-application`: versi, application ID, dan metadata aplikasi.
- `expo-clipboard`: salin teks/tautan.
- `expo-local-authentication`: autentikasi biometrik lokal jika pengguna mengaktifkannya.
- `expo-battery`: status baterai bila diperlukan untuk aktivitas tracking.
- `expo-network`: status konektivitas untuk indikator offline/retry.

Pasang `expo-local-authentication`, `expo-battery`, dan `expo-network` hanya bila fitur terkait benar-benar digunakan. Status biometrik lokal tidak boleh dianggap sebagai autentikasi akun atau pengganti verifikasi token server.

#### 19.4.5 Kelompok D — foto, kamera, file, media, dan ekspor

```powershell
npx expo install expo-image expo-image-picker expo-camera expo-file-system expo-document-picker expo-sharing expo-media-library expo-print expo-video expo-audio
```

Kegunaan:
- `expo-image`: rendering dan caching gambar.
- `expo-image-picker`: memilih foto/video dari galeri dan mengambil media melalui picker.
- `expo-camera`: tampilan kamera langsung dan capture di dalam aplikasi jika dibutuhkan.
- `expo-file-system`: membaca/menulis file dan menyiapkan upload/download.
- `expo-document-picker`: memilih berkas seperti GPX/FIT atau dokumen yang didukung.
- `expo-sharing`: membagikan file/export melalui sistem operasi.
- `expo-media-library`: menyimpan atau mengakses media galeri bila ada kebutuhan dan izin yang jelas.
- `expo-print`: membuat dokumen PDF melalui kemampuan print yang didukung platform.
- `expo-video`: pemutaran video demonstrasi gerakan/latihan.
- `expo-audio`: audio cue atau audio playback/recording bila fitur tersebut memang dirancang.

Aturan:
1. Jangan meminta izin kamera, galeri, atau mikrofon sebelum pengguna menjalankan fitur yang memerlukannya. Jelaskan tujuan izin.
2. Jika hanya memilih foto profil/foto aktivitas, `expo-image-picker` mungkin sudah cukup; jangan menambah `expo-camera` tanpa kebutuhan kamera live di dalam UI.
3. `expo-audio`/`expo-video` hanya dipasang jika fitur audio/video digunakan. Jangan memasang `expo-av` untuk proyek baru kecuali ada alasan kompatibilitas pada SDK tertentu; pilih paket Expo yang direkomendasikan untuk SDK aktif.
4. Uji file upload ke Supabase Storage dengan ukuran, MIME type, progress, retry, signed URL, dan pembatalan. Jangan mengirim file besar sebagai base64 tanpa alasan.
5. File GPX/FIT hanya boleh diimpor jika parser yang sesuai telah dipilih dan diuji. Jangan mengklaim dukungan format hanya karena `expo-document-picker` terpasang.
6. Fitur media tertentu memerlukan perangkat fisik dan izin sistem. Uji di perangkat nyata, bukan hanya simulator.

#### 19.4.6 Kelompok E — lokasi, peta, tracking, sensor, dan notifikasi

```powershell
npx expo install expo-location react-native-maps expo-sensors expo-notifications expo-haptics expo-keep-awake expo-task-manager
```

Kegunaan:
- `expo-location`: izin dan pembacaan lokasi foreground serta tracking sesuai kemampuan platform.
- `react-native-maps`: peta, marker, dan polyline.
- `expo-sensors`: sensor perangkat yang tersedia melalui API Expo.
- `expo-notifications`: notifikasi lokal dan integrasi notifikasi sesuai batasan Expo SDK.
- `expo-haptics`: umpan balik getaran/haptic.
- `expo-keep-awake`: mencegah layar tidur ketika sesi tracking aktif dan pengguna mengizinkan.
- `expo-task-manager`: registrasi task background untuk fitur yang didukung native runtime.

Ketentuan kompatibilitas:
1. Lokasi foreground dan peta dapat diuji di Expo Go jika versi Expo Go/SDK dan perangkat mendukungnya. Uji izin lokasi, akurasi, penolakan izin, GPS mati, dan kehilangan sinyal.
2. Background location, background task, dan tracking berkelanjutan tidak boleh dijanjikan bekerja penuh di Expo Go. Gunakan Development Build dan konfigurasi native yang sesuai.
3. `expo-task-manager` dipasang hanya jika benar-benar dipakai. Jangan memasang `expo-background-fetch` sebagai pilihan default; periksa API background task yang direkomendasikan untuk SDK aktif.
4. Notifikasi lokal harus diuji terpisah dari remote push. Remote push Android/produksi memiliki batasan Expo Go dan perlu Development Build/EAS sesuai SDK.
5. `react-native-maps` adalah native module. Pastikan versi SDK, konfigurasi app, provider peta, API key, dan kemampuan Expo Go cocok. Bila tidak, gunakan fallback peta web/static yang aman atau Development Build; dokumentasikan keputusan.
6. GPS tracking harus mengelola permission lifecycle, foreground/background state, battery, sampling interval, accuracy, data gap, dan stop/resume secara eksplisit.
7. Jangan mengaktifkan background tracking sebelum pengguna menekan Start dan memberi izin yang sesuai.

#### 19.4.7 Kelompok F — UI, animasi, grafik, dan komponen

```powershell
npx expo install react-native-svg react-native-reanimated react-native-worklets expo-linear-gradient expo-blur
npm install @shopify/flash-list victory-native
```

Kegunaan:
- `react-native-svg`: ikon/grafik/ilustrasi berbasis SVG.
- `react-native-reanimated` dan `react-native-worklets`: animasi dan interaksi yang memerlukan runtime Reanimated; gunakan versi yang diselaraskan dengan SDK.
- `expo-linear-gradient`: gradient.
- `expo-blur`: efek blur jika diperlukan.
- `@shopify/flash-list`: list panjang/virtualized list; gunakan hanya bila diperlukan dan versi cocok dengan React Native/Expo.
- `victory-native`: visualisasi grafik sesuai API versi yang dipilih.

Catatan:
1. `victory-native` dapat memiliki peer/native dependency tambahan seperti Skia, Gesture Handler, Reanimated, dan Worklets. Jangan memasangnya sebelum memeriksa dokumentasi versi Victory Native yang dipilih.
2. Grafik dasar tidak boleh membuat aplikasi gagal dibuka di Expo Go. Jika versi chart memerlukan native module yang tidak tersedia, gunakan fallback grafik berbasis SVG atau tunda fitur sampai Development Build.
3. Pasang `@shopify/flash-list` hanya bila daftar data dan pengujian performa membutuhkannya; `FlatList` bawaan React Native cukup untuk daftar biasa.
4. Jangan menambahkan UI kit besar hanya untuk beberapa komponen. Bangun design system internal yang konsisten dan aksesibel.

#### 19.4.8 Kelompok G — state, form, validasi, tanggal, dan lokalisasi

```powershell
npm install @tanstack/react-query zustand zod react-hook-form @hookform/resolvers i18next react-i18next date-fns
```

Kegunaan:
- `@tanstack/react-query`: server state, caching, pagination, retry, dan invalidation.
- `zustand`: state UI/client yang benar-benar lintas screen.
- `zod`: validasi dan parsing data.
- `react-hook-form`: pengelolaan form.
- `@hookform/resolvers`: integrasi resolver Zod dengan React Hook Form.
- `i18next` dan `react-i18next`: L10N `id` dan `en`.
- `date-fns`: manipulasi dan formatting tanggal; tetap perhatikan timezone dan locale.

Aturan:
1. Jangan menyimpan seluruh server state di Zustand. Data Supabase/API dikelola melalui repository dan TanStack Query.
2. Jangan menggandakan validasi yang sama secara tidak konsisten. Gunakan schema Zod yang dapat dipakai pada batas client/server bila sesuai.
3. Semua teks UI, validasi, accessibility label, notifikasi, grafik, dan pesan error wajib memiliki translation key `id` dan `en`.
4. Format angka, tanggal, waktu, jarak, pace, berat, suhu, dan kalori harus mengikuti locale serta unit preference pengguna.
5. Jangan memasang library tanggal tambahan (misalnya Moment.js) jika `date-fns` telah memenuhi kebutuhan.

#### 19.4.9 Kelompok H — testing, lint, formatting, dan TypeScript

Pasang tooling development sesuai konfigurasi existing. Contoh untuk proyek npm:

```powershell
npx expo install typescript @types/react
npm install --save-dev eslint eslint-config-expo prettier
npm install --save-dev jest jest-expo @testing-library/react-native @types/jest
```

Paket opsional sesuai kebutuhan test:
```powershell
npm install --save-dev @testing-library/jest-native
```

Sebelum memasang paket test, audit apakah starter Expo sudah menyediakan Jest, `jest-expo`, ESLint config, atau testing library. Jangan menambah dua test runner (misalnya Jest dan Vitest) tanpa alasan arsitektur yang jelas. Periksa status pemeliharaan dan kompatibilitas `@testing-library/jest-native`; jika sudah terintegrasi/deprecated pada versi yang dipakai, jangan memasangnya.

Quality gate minimal:
```powershell
npx expo-doctor
npx expo install --check
npx tsc --noEmit
npx eslint .
npx prettier . --check
npm test -- --runInBand
```

Sesuaikan script dengan `package.json` existing. Jika `expo install --check` tidak tersedia pada versi SDK/CLI proyek, catat dan gunakan pemeriksaan yang didukung versi tersebut. Jangan menyatakan test lulus jika script belum tersedia atau belum dijalankan.

#### 19.4.10 Kelompok I — EAS dan Development Build (bukan syarat Expo Go)

Clerk native `AuthView`/`UserProfileView` pada PRD membutuhkan Development Build. Instalasi tooling build dilakukan setelah fondasi Expo sehat:

```powershell
npm install --global eas-cli
npx expo install expo-dev-client
```

Opsional, hanya jika konfigurasi native membutuhkannya:
```powershell
npx expo install expo-build-properties
```

Kemudian:
```powershell
eas --version
eas login
eas build:configure
```

Aturan:
- `eas login` dan konfigurasi akun hanya dilakukan oleh pemilik proyek.
- Jangan membuat atau mengubah Bundle Identifier, Android package name, signing credential, EAS project ID, atau build profile tanpa memeriksa nilai existing dan meminta persetujuan jika perlu.
- `expo-dev-client` diperlukan untuk Development Build, bukan untuk menjalankan Expo Go.
- Di Windows, Android Development Build dapat dibuat dengan Android toolchain lokal atau EAS Build. iOS native build membutuhkan macOS/Xcode atau EAS Build.
- Jangan menjalankan `npx expo prebuild --clean` pada proyek existing. Perintah tersebut dapat menimpa direktori native. Gunakan hanya setelah audit dan persetujuan eksplisit.
- Development Build tidak sama dengan Expo Go; buat dokumentasi build profile dan cara instalasi ke perangkat.

#### 19.4.11 Kelompok J — fitur native lanjutan yang tidak boleh dipaksakan ke Expo Go

Fitur berikut termasuk ruang lingkup produk, tetapi tidak dijamin dapat berjalan di Expo Go. **Jangan memasang atau mengimplementasikan library native secara spekulatif.** Tentukan library/Expo Module yang aktif dipelihara, lisensi, dukungan platform, config plugin, permission, dan kompatibilitas SDK terlebih dahulu.

| Fitur | Status target | Tindakan |
|---|---|---|
| Clerk native AuthView/UserProfileView | Development Build | Ikuti Bagian 4.0 dan paket Clerk di Kelompok B |
| Background GPS/location tracking | Development Build | Evaluasi `expo-location` + `expo-task-manager`, config plugin, dan uji perangkat |
| Apple HealthKit | Development Build | Pilih adapter/library HealthKit yang kompatibel; iOS/macOS toolchain diperlukan |
| Android Health Connect | Development Build | Pilih adapter/library Health Connect; uji permission dan versi Android |
| BLE heart-rate strap | Development Build | Pilih BLE library yang aktif dipelihara, misalnya evaluasi `react-native-ble-plx`; verifikasi config plugin dan native build |
| Apple Watch / Wear OS sync | Development Build dan integrasi platform | Rancang adapter/protokol sinkronisasi; jangan menganggap aplikasi Expo Go dapat mengakses wearable secara langsung |
| Remote push notification production | Development Build/EAS | Konfigurasi credentials, push token, permission, dan server delivery |
| SQLCipher/custom native encryption | Development Build | Tidak relevan sebagai database utama karena database utama adalah Supabase; jangan mengaktifkan SQLite kembali |
| Native background processing | Development Build | Pilih API yang didukung SDK dan dokumentasikan batas OS |

Jangan memasang `expo-sqlite`, `drizzle-orm`, `drizzle-kit`, `expo-background-fetch`, atau library BLE/HealthKit/Health Connect hanya karena muncul di bagian lama PRD. Database utama adalah Supabase PostgreSQL; library khusus native dipilih hanya setelah keputusan teknis dan uji kompatibilitas.

#### 19.4.12 Urutan instalasi yang wajib diikuti

Jangan menjalankan satu perintah raksasa yang memasang seluruh paket sekaligus. Ikuti urutan berikut dan lakukan pemeriksaan setelah setiap kelompok:

**Tahap 0 — Audit**
```powershell
cd "C:\Users\Nnoeccell\OneDrive\Anugerah AF\Application ViteSync\vitesync"
node --version
npm --version
npx expo --version
npx expo-doctor
```
Periksa `package.json`, lockfile, Expo SDK, konfigurasi plugin, serta package yang sudah ada.

**Tahap 1 — Fondasi Expo**
```powershell
npx expo install expo expo-router expo-constants expo-linking expo-status-bar expo-splash-screen expo-system-ui expo-font expo-web-browser
npx expo install react-native-safe-area-context react-native-screens react-native-gesture-handler
npx expo-doctor
```

**Tahap 2 — Supabase dan Clerk**
```powershell
npm install @supabase/supabase-js react-native-url-polyfill
npx expo install @clerk/expo @clerk/expo-native-components expo-secure-store
npx expo-doctor
```

**Tahap 3 — State, form, validasi, dan L10N**
```powershell
npm install @tanstack/react-query zustand zod react-hook-form @hookform/resolvers i18next react-i18next date-fns
```

**Tahap 4 — Utilitas, media, dan file**
```powershell
npx expo install expo-crypto expo-device expo-application expo-clipboard expo-local-authentication expo-network
npx expo install expo-image expo-image-picker expo-file-system expo-document-picker expo-sharing expo-print
```
Tambahkan `expo-camera`, `expo-media-library`, `expo-video`, atau `expo-audio` hanya jika screen/fitur yang telah disetujui memerlukannya.

**Tahap 5 — Lokasi, peta, sensor, dan notifikasi**
```powershell
npx expo install expo-location react-native-maps expo-sensors expo-notifications expo-haptics expo-keep-awake
```
Tambahkan `expo-task-manager` hanya jika implementasi background task sudah dirancang dan Development Build tersedia.

**Tahap 6 — UI dan grafik**
```powershell
npx expo install react-native-svg react-native-reanimated react-native-worklets expo-linear-gradient
```
Tambahkan `expo-blur`, `@shopify/flash-list`, dan `victory-native` hanya bila digunakan. Verifikasi peer dependency chart/animation sebelum melanjutkan.

**Tahap 7 — Tooling**
```powershell
npx expo install typescript @types/react
npm install --save-dev eslint eslint-config-expo prettier jest jest-expo @testing-library/react-native @types/jest
```
Jangan menambahkan tooling yang sudah disediakan starter.

**Tahap 8 — Development Build (setelah Expo Go dan dependency dasar sehat)**
```powershell
npm install --global eas-cli
npx expo install expo-dev-client
eas --version
```

#### 19.4.13 Verifikasi setelah instalasi

Setelah seluruh kelompok yang memang diperlukan selesai dipasang:

```powershell
npx expo-doctor
npx expo install --check
npx tsc --noEmit
npx eslint .
npx prettier . --check
```

Jalankan test melalui script yang tersedia:
```powershell
npm test
```

Periksa konfigurasi dan mulai aplikasi:
```powershell
npx expo config --type public
npx expo start
```

Uji QR code di perangkat Android/iOS melalui Expo Go untuk fitur yang kompatibel. Jika aplikasi gagal dibuka, jangan langsung memasang paket tambahan. Periksa Metro log, dependency native, plugin, versi SDK, dan error runtime terlebih dahulu.

Jika proyek memakai npm dan lockfile sudah benar, `npm ci` dapat digunakan untuk instalasi bersih yang reproduktif. Jalankan hanya setelah memastikan `package-lock.json` memang lockfile resmi proyek dan perubahan dependency sudah disimpan. Jangan menghapus lockfile untuk memaksa instalasi.

#### 19.4.14 Peta ringkas kompatibilitas dependency

Status berikut merupakan panduan arsitektur; status final wajib diverifikasi terhadap versi Expo SDK dan Expo Go yang benar-benar dipakai proyek.

| Kelompok/paket | Expo Go | Catatan |
|---|---|---|
| Expo Router, Constants, Linking, Status Bar, Splash Screen, Font | Umumnya ya | Harus cocok dengan SDK |
| Supabase JS + URL polyfill | Ya | HTTPS; gunakan token Clerk dan RLS |
| SecureStore, Crypto, Device, Application, Clipboard | Umumnya ya | Uji API pada SDK aktif |
| Image, Image Picker, FileSystem, Sharing, Document Picker | Umumnya ya | Izin media dan API file dapat berbeda antar SDK |
| Location foreground | Ya, dengan batasan | Uji perangkat/permission |
| Maps | Bergantung versi SDK/Expo Go | Validasi native module dan provider |
| Local notifications | Ya, dengan batasan | Jangan disamakan dengan remote push |
| Sensors, Haptics | Umumnya ya | Dukungan bergantung sensor perangkat |
| Reanimated, Gesture Handler, SVG, Linear Gradient | Umumnya ya | Versi harus diselaraskan dengan SDK |
| React Query, Zustand, Zod, React Hook Form, i18next | Ya | JavaScript libraries |
| Clerk native components | **Tidak** | Development Build wajib |
| Background location/task | **Tidak dijamin** | Development Build dan konfigurasi native |
| HealthKit/Health Connect/BLE | **Tidak** | Development Build dan native integration |
| Remote push production | **Tidak dijamin** | Development Build/EAS sesuai SDK |
| Skia/chart native tambahan | Bergantung paket | Verifikasi peer/native dependencies |

#### 19.4.15 Troubleshooting instalasi di Windows

1. **Versi package tidak cocok dengan Expo SDK:** jalankan `npx expo install --check` bila tersedia, baca daftar mismatch, lalu gunakan `npx expo install <package>` untuk package native. Jangan menebak versi.
2. **Metro cache bermasalah:** hentikan server, lalu jalankan `npx expo start --clear`. Ini membersihkan cache bundler, bukan menghapus source code.
3. **Port 8081 digunakan:** hentikan proses yang memakai port atau jalankan `npx expo start --port 8082`; sesuaikan API URL/deep link bila diperlukan.
4. **PowerShell menolak script npm:** gunakan `npm.cmd`/`npx.cmd` bila diperlukan; jangan mengubah Execution Policy sistem tanpa alasan.
5. **OneDrive mengunci file atau instalasi lambat:** tutup proses yang mengakses folder. Jika masih bermasalah, minta persetujuan pemilik sebelum memindahkan workspace ke lokasi non-OneDrive seperti `C:\dev\vitesync`; jangan memindahkan sendiri.
6. **Android build gagal:** audit Android Studio, Android SDK, JDK yang didukung Expo SDK, environment `ANDROID_HOME`, dan log Gradle. Jangan menghapus folder native atau menjalankan `prebuild --clean` sebagai solusi awal.
7. **Native module tidak tersedia di Expo Go:** jangan memaksa Metro. Tandai sebagai Development Build-only, buat adapter/fallback, dan uji dengan build yang sesuai.
8. **Peer dependency conflict:** periksa dokumentasi package dan versi React Native/Expo yang cocok. Jangan memakai `--force`/`--legacy-peer-deps` tanpa analisis tertulis.
9. **Supabase request gagal:** periksa URL, publishable/anon key, koneksi internet, token Clerk, JWT integration, RLS policy, dan network log yang sudah disanitasi. Jangan pernah menampilkan service role key.
10. **Aplikasi crash setelah menambah paket:** identifikasi paket terakhir yang dipasang, baca stack trace, rollback hanya perubahan terkait, lalu ulangi instalasi secara bertahap.

#### 19.4.16 Kriteria penerimaan instalasi

Instalasi dinyatakan selesai hanya jika:
- Tidak ada proyek Expo baru atau duplikasi package manager/lockfile.
- `package.json` hanya berisi dependency yang dipakai atau sudah disetujui.
- Versi Expo/native dependency kompatibel dengan SDK aktif.
- `npx expo-doctor` tidak memiliki error yang belum dijelaskan.
- TypeScript, lint, formatter, dan test yang tersedia berhasil.
- Aplikasi dapat dibuka di Expo Go untuk seluruh fitur yang dinyatakan kompatibel.
- Fitur Development Build-only diberi label dan tidak menyebabkan Expo Go crash.
- Supabase client berjalan dengan token Clerk dan RLS; secret server tidak masuk bundle mobile.
- `docs/EXPO_GO_COMPATIBILITY.md`, `docs/DEPENDENCIES.md`, dan README mencatat nama paket, alasan penggunaan, versi terpasang, kelompok kompatibilitas, cara uji, serta batasannya.
- `npm run validate:screens` lulus: seluruh file dan folder frontend UI/UX memakai penamaan `Screen` sesuai Bagian 2.0B.
- Laporan instalasi menyebutkan package yang sudah tersedia, package yang baru dipasang, package yang sengaja tidak dipasang, command yang dijalankan, hasil validasi aktual, dan kendala yang tersisa.

### 19.5 Environment dan konfigurasi Supabase

Buat atau perbarui `.env.example` di root proyek `vitesync/` dengan format minimal:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY

# Server-only. Jangan pernah expose ke aplikasi mobile.
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY

# Clerk tetap menjadi identity provider sesuai Bagian 4.0.
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=YOUR_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY=YOUR_SERVER_ONLY_CLERK_SECRET_KEY
```

Sesuaikan nama environment Clerk dengan versi SDK Clerk yang benar-benar terpasang. Variabel rahasia server tidak boleh diakses dari kode client. Jangan menaruh nilai kredensial asli di PRD, source code, log, screenshot, atau commit Git.

### 19.6 Kompatibilitas Expo Go — wajib diuji, bukan diasumsikan

1. Target development harian adalah menjalankan aplikasi melalui Expo Go dengan QR code selama fitur yang digunakan didukung Expo Go.
2. Jalankan `npx expo start` dari `vitesync/`, lalu uji di perangkat fisik melalui Expo Go pada jaringan yang sama.
3. Buat/perbarui `docs/EXPO_GO_COMPATIBILITY.md` berisi setiap dependency/fitur, status kompatibilitas terhadap versi Expo SDK aktif, cara pengujian, fallback, dan fitur yang membutuhkan development build.
4. Jangan mengklaim seluruh isi PRD dapat berjalan di Expo Go. Fitur yang membutuhkan native module khusus atau background execution harus diberi label development-build-only dan tidak boleh menyebabkan aplikasi Expo Go gagal dibuka.
5. Gunakan Supabase melalui HTTPS dari Expo Go. Jangan menaruh service role key di aplikasi. Uji autentikasi Clerk → token/JWT → RLS Supabase pada perangkat dan server.

### 19.7 Revisi milestone yang mengikuti Supabase

- **M0 Audit existing project:** audit `vitesync/` dan `smart-ai/` sesuai batasan Bagian 19.1; jangan membuat proyek baru.
- **M1 Expo foundation:** pertahankan starter dan dependency yang sudah ada; pasang hanya kekurangan yang diperlukan; pastikan Expo Go dapat membuka aplikasi.
- **M2 Clerk Auth + Profile:** tetap mengikuti Bagian 4.0, lalu siapkan integrasi token Clerk dengan Supabase.
- **M3 Supabase database + API foundation:** siapkan schema PostgreSQL, SQL migrations, seeders, RLS, Supabase client, repository, API Routes, validasi, dan pengujian isolasi data. Tidak ada SQLite/Drizzle sebagai database utama.
- **M4 dan seterusnya:** lanjutkan fitur produk sesuai urutan milestone sebelumnya, dengan Supabase sebagai cloud source of truth.

### 19.8 Instruksi pembuka terbaru untuk AI coding agent

Baca seluruh PRD, lalu **audit proyek `vitesync/` yang sudah saya buat**. Jangan membuat aplikasi Expo baru, jangan menginisialisasi ulang proyek, jangan menghapus atau menimpa file existing, dan jangan memasang dependency yang sudah tersedia. Pertahankan struktur Screen-Based: `app/` hanya route tipis Expo Router, sedangkan SEMUA file dan folder UI/UX berada di `src/modules/<domain>/screens/` dengan nama `<Nama>Screen.tsx` (Bagian 2.0B, wajib tanpa pengecualian).

Gunakan Expo React Native + TypeScript + Expo Router + Clerk sebagai autentikasi + Expo Router API Routes + **Supabase PostgreSQL sebagai database utama**. Semua schema dan perubahan database ditulis dalam SQL PostgreSQL di `supabase/migrations/`, `supabase/seeds/`, dan `supabase/seeds/factories/` bila diperlukan. Terapkan RLS untuk semua data pengguna. Integrasikan Clerk dan Supabase dengan JWT/Third-Party Auth secara benar; jangan menganggap token Clerk otomatis kompatibel. `service_role` hanya boleh berada di server dan tidak boleh masuk bundle mobile.

Pertahankan folder `smart-ai/` dan audit sebelum menyentuhnya. Jangan gunakan SQLite/Drizzle sebagai database utama. Jangan membuat backend terpisah dari Expo Router API Routes kecuali ada persetujuan pemilik.

Audit dependency dan Expo SDK terlebih dahulu. Instal hanya package yang belum tersedia dan memang dibutuhkan. Gunakan `npx expo install` untuk dependency Expo/native yang kompatibel dengan SDK aktif, dan `npm install` untuk package JavaScript biasa. Targetkan Expo Go untuk semua fitur yang didukung; dokumentasikan secara jujur fitur yang memerlukan development build. Ikuti Bagian 19.4 untuk daftar package kandidat dan perintah instalasi.

Kerjakan M0 saja terlebih dahulu. Setelah audit, laporkan kondisi proyek, gap terhadap PRD, dependency yang sudah ada/kurang, kompatibilitas Expo Go, serta rencana perubahan. Jangan lanjut mengimplementasikan milestone berikutnya sebelum saya menyatakan **"lanjut"**.

### 19.9 Penegasan v3.7 — Screen

Bagian 2.0B berlaku untuk seluruh milestone M0 dan seterusnya. Pada M0, audit struktur frontend existing di `vitesync/`: daftar semua folder dan file UI yang belum memakai `Screen`, lalu laporkan rencana penggantian nama tanpa menghapus atau menimpa file. Pada M1, buat `scripts/validate-screens.ts` dan jadikan bagian CI.

### 19.10 Penegasan v3.8 — Supabase

Database aplikasi adalah Supabase dan struktur SQL berada di `vitesync/supabase/` sesuai Bagian 2.0C. Pada M0, audit `supabase/migrations/20261209000000_create_todos.sql` dan keberadaan `supabase/config.toml`; pada M3 buat migration schema domain, RLS, seed, dan pgTAP test di folder tersebut. Jangan membuat folder `database/`, `drizzle/`, atau `src/db/`.

--- AKHIR DOKUMEN ---
