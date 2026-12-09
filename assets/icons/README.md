# ViteSync — Logo & App Icon

Berkas di folder ini adalah sumber (source of truth) identitas visual ViteSync:
satu denyut nadi di dalam cincin sinkronisasi, dengan gradasi biru aplikasi
(`#4AC0FF → #1F86EE → #0A3FBF`, turunan dari warna aksen `#208AEF`).

| Berkas | Ukuran | Kegunaan |
| --- | --- | --- |
| `vitesync-icon.svg` | 1024×1024 | Sumber vektor ikon aplikasi (latar penuh). |
| `vitesync-logo.svg` | 1024×1024 | Sumber vektor logo dengan sudut membulat. |
| `vitesync.ico` | 16, 24, 32, 48, 64, 128, 256 | Ikon Windows / favicon `.ico` (BMP untuk ≤64 px, PNG untuk 128 & 256). |

PNG turunan yang dipakai `app.json` berada di `assets/images/`:

| Berkas | Ukuran | `app.json` |
| --- | --- | --- |
| `icon.png` | 1024 | `expo.icon` dan `expo.ios.icon` (persegi penuh, tanpa sudut membulat). |
| `splash-icon.png` | 1024, transparan | `expo-splash-screen` (di atas latar `#208AEF`). |
| `favicon.png` | 64 | `expo.web.favicon`. |
| `android-icon-foreground.png` | 1024, transparan | `expo.android.adaptiveIcon.foregroundImage` (masker aman 56%). |
| `android-icon-background.png` | 1024 | `expo.android.adaptiveIcon.backgroundImage`. |
| `android-icon-monochrome.png` | 1024, transparan | `expo.android.adaptiveIcon.monochromeImage` (themed icon). |
| `vitesync-logo.png` | 1024 | Logo sudut membulat untuk web, README, dan materi promosi. |
| `vitesync-mark.png` | 1024, transparan | Simbol putih untuk latar gelap. |

Catatan: semua PNG dan ICO dihasilkan dari SVG di folder ini. Untuk mengubah
warna atau bentuk, edit SVG lalu ekspor ulang pada ukuran yang sama agar
`app.json` tetap valid.
