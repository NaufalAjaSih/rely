# DESIGN.md — Watsap

Dokumen ini merekam sistem desain **halaman login (auth)** dan **dashboard (area aplikasi setelah login)** sebagaimana yang benar-benar ada di kode saat ini. Landing page **tidak** termasuk dalam dokumen ini (token landing memang ada di file CSS yang sama, tetapi bersifat terpisah dan tidak dibahas di sini).

Dokumen ini bersifat deskriptif: ia mencatat yang sudah ada, termasuk inkonsistensi yang ditemukan. Jika kode dan dokumen ini berbeda, kode yang menang — lalu perbarui dokumen ini.

**File sumber kebenaran:**

| Keperluan | File |
| --- | --- |
| Token warna, font, radius | `resources/css/app.css` |
| Konfigurasi shadcn | `components.json` |
| Pola kartu khas aplikasi (`Section`) | `resources/js/components/section.tsx` |
| Layout login | `resources/js/layouts/auth/auth-simple-layout.tsx`, `resources/js/pages/auth/login.tsx` |
| Layout dashboard | `resources/js/layouts/app/app-sidebar-layout.tsx`, `resources/js/pages/dashboard.tsx` |
| Komponen UI dasar | `resources/js/components/ui/*` |

---

## 1. Fondasi teknis

| Aspek | Nilai |
| --- | --- |
| Framework | Laravel + Inertia.js v3 (React 19) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), CSS variables |
| Komponen UI | shadcn style **`base-nova`** di atas **Base UI** (`@base-ui/react`), bukan Radix |
| Base color | `zinc` |
| Font | **Outfit Variable** (`@fontsource-variable/outfit`) |
| Pustaka ikon | Tabler Icons **dan** Lucide (lihat §6) |
| Utilitas | `cn()` dari `cn` / `@/lib/utils`, `class-variance-authority` (cva) |

Catatan: definisi `--font-sans` pertama di `app.css` menyebut *Instrument Sans*, tetapi blok `@theme inline` kemudian mendefinisikannya ulang menjadi `'Outfit Variable'`. Hasil akhir yang berlaku adalah **Outfit Variable**.

---

## 2. Warna

Token didefinisikan sebagai CSS variables OKLCH di `:root` (terang) dan `.dark` (gelap) pada `resources/css/app.css`, lalu dipetakan ke utilitas Tailwind (`bg-background`, `text-muted-foreground`, dst.). Palet dasarnya adalah zinc netral — nyaris monokrom.

| Token | Terang | Gelap | Penggunaan |
| --- | --- | --- | --- |
| `--background` | `oklch(1 0 0)` putih | `oklch(0.141 0.005 285.823)` ≈ zinc-950 | Latar halaman |
| `--foreground` | `oklch(0.141 …)` ≈ zinc-950 | `oklch(0.985 0 0)` putih | Teks utama |
| `--card` / `--popover` | putih | `oklch(0.21 …)` ≈ zinc-900 | Latar kartu, popover, dropdown |
| `--card-foreground` / `--popover-foreground` | sama dengan foreground | sama dengan foreground | Teks di atas kartu |
| `--primary` | `oklch(0.21 …)` zinc sangat gelap | `oklch(0.92 …)` zinc-200 (terbalik) | **Bukan** warna tombol primer (lihat catatan di bawah) |
| `--primary-foreground` | `oklch(0.985 …)` | `oklch(0.21 …)` | Teks di atas `--primary` |
| `--secondary` / `--muted` | `oklch(0.967 …)` ≈ zinc-100 | `oklch(0.274 …)` ≈ zinc-800 | Badge, tile ikon, bingkai `Section`, latar opsi |
| `--muted-foreground` | `oklch(0.552 …)` ≈ zinc-500 | `oklch(0.705 …)` ≈ zinc-400 | Teks sekunder, hint, label kartu |
| `--accent` / `--accent-foreground` | sama dengan primary | sama dengan primary | Hover item menu sidebar |
| `--border` / `--input` | `oklch(0.92 …)` ≈ zinc-200 | putih 10% / 15% | Garis, border kontrol form |
| `--ring` | `oklch(0.705 …)` ≈ zinc-400 | `oklch(0.552 …)` | Cincin fokus (`ring-ring/50`) |
| `--destructive` | `oklch(0.577 0.245 27.325)` merah | `oklch(0.704 0.191 22.216)` merah lebih terang | Keadaan bahaya/error |
| `--sidebar` | `oklch(0.985 …)` | `oklch(0.21 …)` | Latar sidebar |
| `--sidebar-primary` | `oklch(0.21 …)` zinc gelap | `oklch(0.488 0.243 264.376)` **biru** | Tile logo |
| `--sidebar-accent` | `oklch(0.967 …)` | `oklch(0.274 …)` | Hover & item aktif sidebar |
| `--sidebar-border` | `oklch(0.92 …)` | putih 10% | Garis pembatas sidebar/header |

Token `--chart-1` … `--chart-5` adalah skala zinc monokrom, tetapi dashboard saat ini **tidak** memakainya untuk pie chart — ia memakai peta warna status sendiri (lihat §8.4).

### 2.1 Aksen nyata produk: biru pada tombol

Ini poin paling penting untuk dipahami sebelum menggambar/menulis UI baru:

- Token `--primary` berwarna zinc gelap/terang.
- Namun variant `default` pada `Button` (`resources/js/components/ui/button.tsx`) **hardcoded biru**: gradiente `from-blue-500 to-blue-700`, border `border-blue-400/70`, highlight inset putih `shadow-[inset_0_1px_2px_rgba(255,255,255,0.45)]`, teks putih; hover `from-blue-400 to-blue-600`. Jadi tombol submit login, "Kirim pesan tes", dan CTA primer lain tampil **biru**, menyimpang dari token `--primary`.
- Variant `warning` mengikuti pola yang sama dalam oranye (`from-orange-500 to-orange-700`, border `border-orange-400/70`).
- `Badge` variant `default` justru memakai token (`bg-primary`), sehingga badge default zinc, bukan biru.

Kesimpulan praktis: **biru gradien pada Button adalah warna aksen de facto produk**, sedangkan sisa UI monokrom zinc. Warna biru yang sama muncul sebagai `--sidebar-primary` pada mode gelap dan sebagai warna status `Read` (`#3b82f6`) pada dashboard.

### 2.2 Warna status pesan (dashboard)

Dipakai `PieChart` dan legenda di `dashboard.tsx` (`STATUS_COLORS`):

| Status | Warna | Cara pakai |
| --- | --- | --- |
| Sent | `#5ec98b` (hijau) | Solid |
| Delivered | `var(--muted-foreground)` | Pola garis diagonal 45° (`repeating-linear-gradient`), bukan solid — juga di legenda (swatch berpola) |
| Read | `#3b82f6` (biru) | Solid |
| Queued | `#f4d44d` (kuning) | Solid |
| Failed | `#e04a26` (merah-oranye) | Solid |
| Received | `#d4d4d8` (abu terang) | Solid |

---

## 3. Tipografi

- **Satu font untuk segalanya**: `--font-sans` = `'Outfit Variable'`, dan `--font-heading` menunjuk ke font yang sama. Tidak ada font display terpisah di area login/dashboard.
- Angka besar memakai `tracking-tight`.
- Skala yang benar-benar dipakai:

| Kelas | Ukuran | Dipakai untuk |
| --- | --- | --- |
| `text-xs` | 12px | Label kartu statistik, hint, meta daftar, legenda chart, teks pemisah "Or continue with email" (uppercase) |
| `text-sm` | 14px | Body default: label form, isi form, judul section, item menu sidebar, pesan error, footer box login |
| `text-base` (md ke atas turun ke `text-sm` pada input) | 16px | Nilai di dalam bar chart pada mobile |
| `text-xl` | 20px | Nilai statistik dashboard ("Sent today", dst.); nilai bar chart pada `sm` ke atas |
| `text-2xl` → `sm:text-3xl` | 24→30px | Nilai tengah donut chart |

Bobot: `font-medium` adalah bobot kerja untuk label, judul section, dan nilai; `font-semibold` untuk nilai statistik, nilai tengah chart, nama aplikasi, dan angka kartu; teks sekunder hampir selalu `text-muted-foreground`.

---

## 4. Radius dan "pola Section"

Radius dasar: `--radius: 0.625rem` (10px). Turunannya: `--radius-sm` ≈ 6px, `--radius-md` ≈ 8px, `--radius-lg` = 10px, `--radius-xl` ≈ 14px. Pada praktiknya:

- Kartu & section frame: `rounded-xl` (luar) / `rounded-lg` (isi).
- Kontrol form (input, select trigger, checkbox): `rounded-lg` / `rounded-[4px]` (checkbox).
- Badge: `rounded-4xl` (pill penuh).
- Avatar: `rounded-full`; fallback inisialnya `rounded-lg`.
- Tile logo: `rounded-md`.
- Tombol: `rounded-lg`.

### 4.1 Pola Section (tanda tangan visual aplikasi)

Komponen `Section` (`resources/js/components/section.tsx`) adalah pola kartu khas aplikasi ini, dipakai di login maupun dashboard:

```
┌─ rounded-xl bg-muted p-1 ─────────────────────────┐
│  ┌─ h-10 rounded-lg bg-card px-3 ────────────────┐ │
│  │ Judul (text-sm font-medium muted)    [Badge]  │ │
│  └────────────────────────────────────────────────┘ │
│  ┌─ rounded-lg bg-card p-4 ──────────────────────┐ │
│  │ Isi                                            │ │
│  └────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
      antar-elemen: space-y-1  (bukan garis border)
```

Aturannya:

1. Bingkai luar `rounded-xl bg-muted p-1` — frame abu tipis 4px mengelilingi isi putih.
2. Header section berupa bar `h-10 rounded-lg bg-card px-3` berisi judul kiri (`text-sm font-medium text-muted-foreground` — sengaja abu, bukan foreground penuh) dan satu `Badge` opsional di kanan.
3. Isi dibungkus `SectionCard` (`rounded-lg bg-card p-4`, atau `p-5 sm:p-6` untuk kartu login).
4. **Jarak antar item di dalam Section memakai `space-y-1`** (celah 4px yang memperlihatkan frame `bg-muted` di belakangnya) — bukan `border`/`divide`. Di dalam daftar pesan terbaru, pemisah antar baris memakai komponen `Separator`, bukan border tepi.
5. Jarak antar Section di halaman: `gap-4` (satu kolom vertikal `flex flex-col gap-4 p-4` pada dashboard).

Jangan membuat kartu-kartu baru dengan pola border + shadow manual untuk konten aplikasi; pakai `Section` + `SectionCard`.

### 4.2 Spacing form

- Antar field: `space-y-2` per field (label → input → error), `gap-4`/`gap-5` antar kelompok field.
- Tombol submit footer form: `mt-1 w-full`.
- Kotak info/footer (`bg-muted rounded-lg px-3 py-2.5`): dipakai untuk pesan status sukses di login dan kotak "Don't have an account?".

---

## 5. Komponen

Semua komponen dasar ada di `resources/js/components/ui/` (shadcn `base-nova` di atas Base UI). Yang dipakai login & dashboard:

### 5.1 Button (`ui/button.tsx`)

- Basis tinggi **40px** (`size="lg"` adalah default), `rounded-lg`, `text-sm font-medium`, ikon otomatis `size-4`, gap ikon `gap-1.5`; efek tekan `active:scale-[0.99]`; fokus `focus-visible:ring-3 ring-ring/50`.
- Variant: `default` (biru gradien — CTA primer), `outline` (border input, latar background), `secondary` (`bg-secondary`), `ghost` (dipakai ThemeToggle), `warning` (oranye gradien), `destructive` (merah transparan 10%), `link`.
- Ukuran lain: `xs` 24px, `sm` 28px, `icon` 32×32, `icon-sm` 28, `icon-xs` 24, `icon-lg` 40.

### 5.2 Kontrol form

| Komponen | Spesifikasi |
| --- | --- |
| `Input` | Default `lg`: tinggi 40px, `rounded-lg`, border `border-input`, teks 14px (16px di mobile), placeholder `text-muted-foreground`; fokus ring 3px `ring/50`; invalid merah destructive |
| `Label` | `text-sm font-medium leading-none`, `flex items-center gap-2` |
| `PasswordInput` (komponen aplikasi) | Membungkus `Input` dengan tombol mata (Eye/EyeOff Lucide, `size-4`) di kanan, `pr-10`, muted → foreground saat hover |
| `Checkbox` | 16×16 (`size-4`), `rounded-[4px]`, border input; tercentang terisi `bg-primary` dengan centang Tabler `size-3.5` |
| `Select` | Trigger menyamai Input (tinggi default 40px, `rounded-lg`); ikon `IconSelector` Tabler `size-4` muted di kanan; konten dropdown `rounded-lg` |
| `InputError` (komponen aplikasi) | Paragraf `text-sm text-red-600 dark:text-red-400` di bawah field — merah hardcoded, bukan token destructive |
| `Separator` | Garis 1px `bg-border` |

### 5.3 Komponen pendukung

| Komponen | Spesifikasi |
| --- | --- |
| `Badge` | Pill `rounded-4xl`, tinggi 20px (`h-5`), `text-xs font-medium`, padding-x 8px. Di dashboard hampir selalu `variant="secondary"` (abu). Ikon di dalamnya `size-3` |
| `Spinner` | Ikon Tabler `IconLoader` `size-4 animate-spin` — dipakai di dalam tombol saat `processing` |
| `TextLink` (komponen aplikasi) | Teks `text-foreground` dengan underline `decoration-neutral-300` (gelap: `neutral-500`), offset 4px; hover underline menjadi warna teks penuh; transisi warna 300ms. **Inilah gaya link teks standar aplikasi** |
| `GoogleButton` (komponen aplikasi) | `Button variant="outline"` full-width berisi logo "G" empat warna (42 85 F4, EA43 35, FBBC 05, 34A8 53) `size-4` + teks "Continue with Google", dirender sebagai `<a>` |
| `ThemeToggle` (komponen aplikasi) | `Button variant="ghost" size="icon"` (32×32) berisi ikon Lucide Sun/Moon `size-5`, dengan tooltip sisi bawah ("Light mode"/"Dark mode") |
| `Avatar`/`UserInfo` | Avatar 32px `rounded-full`; fallback inisial `rounded-lg bg-neutral-200 text-black` (gelap: `bg-neutral-700 text-white`); nama `text-sm font-medium`, email opsional `text-xs muted` |

Semua kontrol interaktif memakai cincin fokus yang sama: `focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50` (invalid memakai destructive).

---

## 6. Ikon — dua pustaka yang hidup berdampingan

Aplikasi memakai **dua** pustaka ikon sekaligus dengan pembagian yang tidak dinyatakan secara eksplisit:

| Pustaka | Dipakai di |
| --- | --- |
| **Tabler Icons** (`@tabler/icons-react`) | Konten halaman: tombol login (`IconLogin2`), register (`IconUserPlus`), statistik & form dashboard (`IconSend`, `IconGauge`, …), spinner, checkbox, select |
| **Lucide** (`lucide-react`) | "Shell" aplikasi: navigasi sidebar (LayoutDashboard, Smartphone, …), ThemeToggle, PasswordInput, forgot-password |

Konvensinya tidak tertulis, tetapi pola yang teramati adalah: **ikon untuk chrome/layout dan sidebar memakai Lucide; ikon untuk aksi/konten halaman memakai Tabler.** Saat menyentuh file yang sudah ada, ikuti pustaka yang dipakai file itu; jangan mencampur dalam satu komponen baru.

Ukuran ikon: `size-4` (16px) untuk ikon inline tombol/link; `size-5` (20px) untuk tile ikon statistik dan menu sidebar; `size-3.5` untuk ikon kecil pada meta.

---

## 7. Layout halaman login (auth)

Layout aktif adalah `auth-simple-layout` (bukan split/card yang juga tersedia di folder). Strukturnya:

```
┌─ header h-16 border-b border-sidebar-border/50 px-4 sm:px-6 ──────────┐
│ [tile logo 32px] Nama aplikasi                              [ThemeToggle]│
└──────────────────────────────────────────────────────────────────────────┘
┌─ main flex-1 items-center justify-center px-4 py-10 ────────────────────┐
│  ┌─ div w-full max-w-md ───────────────────────────────────────────────┐  │
│  │ Section (judul dari Page.layout, mis. "Log in to your account")     │  │
│  │  └─ SectionCard p-5 sm:p-6, space-y-5                               │  │
│  │     deskripsi (text-sm muted) — bila ada                            │  │
│  │     konten halaman…                                                  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Header**: `h-16`, border bawah `border-sidebar-border/50`, logo di kiri berupa tile 32×32 `rounded-md bg-sidebar-primary` berisi `AppLogoIcon` `size-5` (`fill-current text-white`, pada gelap `text-black`), diikuti nama aplikasi `text-sm font-semibold`. Di kanan: `ThemeToggle`.
- **Kartu**: lebar maksimum `max-w-md` (28rem), terpusat vertikal dan horizontal, dibungkus `Section` sehingga pola §4.1 berlaku penuh (frame muted + header abu). Judul dan deskripsi berasal dari `Page.layout = { title, description }`.

### 7.1 Isi halaman login (`pages/auth/login.tsx`), atas ke bawah

1. **Pesan status** (bila ada): kotak `rounded-lg bg-muted px-3 py-2.5 text-sm font-medium text-green-600`.
2. **`PasskeyVerify`** — saat ini dirender dengan `enabled={false}` (nonaktif).
3. **`GoogleButton`** full width (outline).
4. **Pembagi** "Or continue with email": `Separator` horizontal dengan label tengah `text-xs uppercase text-muted-foreground` yang ditumpangkan di atasnya dengan latar `bg-card px-2` (latar mengikuti kartu).
5. **Form** (`flex flex-col gap-5`), field-field dengan `space-y-2`:
   - Email address → `Input` placeholder `email@example.com`, `autoFocus`, tabIndex 1.
   - Password → `PasswordInput`; label "Forgot your password?" (`TextLink`, `text-sm`) sejajar kanan pada baris label password.
   - Remember me → `Checkbox` + `Label` sejajar `gap-2`.
   - Tombol submit: `Button` default (biru) `w-full mt-1`, ikon `IconLogin2 size-4` — atau `Spinner` saat memproses; teks "Log in".
   - Setiap field diikuti `InputError` bila ada error server.
6. **Kotak footer**: `rounded-lg bg-muted px-3 py-2.5 text-center text-sm text-muted-foreground` berisi "Don't have an account?" + `TextLink` "Sign up".

Urutan tab dibuat eksplisit lewat `tabIndex` (email 1, password 2, remember 3, submit 4).

Halaman auth lain (register, forgot-password, reset-password, two-factor-challenge, verify-email, set-password, confirm-password) memakai layout dan pola yang sama: register menambah field Name + Confirm password dan footer "Already have an account? Log in"; forgot-password tidak memakai kotak footer melainkan teks tengah "Or, return to log in". Perbedaan kecil ini dicatat apa adanya.

---

## 8. Layout dashboard

Layout aktif adalah `app-sidebar-layout`:

```
┌─ Sidebar (inset, collapsible icon) ─┬─ Konten ─────────────────────────────┐
│ Header: logo + nama aplikasi        │ Header h-16: [SidebarTrigger]        │
│ Grup "Menu":                        │   Breadcrumbs            [ThemeToggle]│
│   Dashboard, Documentation, …       ├──────────────────────────────────────┤
│   Integrations (collapsible)        │ Halaman: flex flex-col gap-4 p-4     │
│ Footer: pengguna (dropdown)         │                                       │
└─────────────────────────────────────┴───────────────────────────────────────┘
```

### 8.1 Sidebar

- `Sidebar variant="inset" collapsible="icon"`. Lebar terbuka **16rem (256px)**, mode ikon **3rem (48px)**, mobile **18rem (288px)** sebagai Sheet/drawer dari sisi kiri.
- Keadaan terbuka/tertutup disimpan di cookie `sidebar_state` (7 hari) dan dapat di-toggle dengan **⌘B / Ctrl+B**.
- **Header**: tombol logo — tile 32px `rounded-md bg-sidebar-primary` + nama aplikasi `text-sm font-semibold` (nama hilang pada mode ikon). Mengarah ke Dashboard.
- **Navigasi** (`NavMain`, label grup "Menu"): item `SidebarMenuButton` tinggi 40px, `text-sm`, ikon Lucide `size-4`-ish (svg default sidebar), hover/aktif `bg-sidebar-accent text-sidebar-accent-foreground`. Item aktif ditentukan dari URL saat ini. Urutan item:
  - Dashboard, Documentation, Live Chat, Devices, Messages
  - Grup **Integrations** (collapsible, `defaultOpen`): API Keys, Webhooks, Billing, Opt-Outs — dengan sub-item bergaya daftar berindentasi garis kiri (`border-l border-sidebar-border`), tinggi 32px. Chevron berputar 90° saat grup terbuka.
  - Khusus admin (`is_admin`): Admin, Plans, Invoices.
- **Mode ikon (collapsed)**: grup collapsible berubah menjadi `DropdownMenu` (`min-w-56 rounded-lg`, muncul di sisi kanan); item daun tetap ikon dengan tooltip di kanan.
- **Footer**: `NavUser` — baris avatar 32px + nama (dan email bila ditampilkan), ikon `ChevronsUpDown`, membuka dropdown menu pengguna (`min-w-56 rounded-lg`).

### 8.2 Header konten

`AppSidebarHeader`: tinggi `h-16` (menyusut ke `h-12` saat sidebar mode ikon), border bawah `border-sidebar-border/50`, padding `px-6 md:px-4`, transisi halus `transition-[width,height]`. Isi: `SidebarTrigger` + `Breadcrumbs` di kiri (item terakhir menjadi teks halaman, item lain link), `ThemeToggle` di kanan (`ml-auto`).

Area konten diberi `min-w-0 overflow-x-clip` agar tidak meluber secara horizontal.

### 8.3 Isi halaman dashboard

Halaman dibungkus `div flex w-full flex-col gap-4 p-4`. Tiga lapisan section:

1. **Ringkasan** — `Section` judul "Ringkasan" + `Badge variant="secondary"` nama plan. Grid statistik: `grid-cols-2 xl:grid-cols-4 gap-1`. Tiap kartu statistik (`data-slot="stat-card"`): `min-h-32 rounded-lg bg-card p-4 flex items-center justify-between`. Kiri: label `text-xs text-muted-foreground`, nilai `mt-2 text-xl font-semibold tracking-tight truncate`, hint `mt-1 text-xs text-muted-foreground`. Kanan: tile ikon `size-10 rounded-lg bg-muted text-muted-foreground` berisi ikon Tabler `size-5`. Data: Sent today, Failed today, Active devices, Plan quota.
2. **Baris chart** — `grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]`:
   - "Pengiriman minggu ini" + Badge `{n} hari`. Kartu isi `rounded-lg bg-card p-4 sm:p-6 flex-1`. `BarChart`: track `bg-muted/60` dengan pola garis diagonal halus, bar `bg-foreground` dari bawah dengan `rounded-t-lg`, nilai ditampilkan di dalam bar (`text-background`, `text-base sm:text-xl font-medium tracking-tight`, menempel pojok kiri-atas bar); bar bernilai 0 diganti garis tipis `h-2 bg-foreground/10`. Label hari `text-xs sm:text-sm text-muted-foreground` di bawah. Keadaan kosong: teks tengah `text-sm muted` "Belum ada pengiriman minggu ini."
   - "Status pesan" + Badge `{total} pesan`. `PieChart` donut `size-44 sm:size-52`: segmen berujung membulat (radius sudut kecil) dengan celah antar-segmen, badge persentase melayang (`rounded-lg border bg-background px-2 py-0.5 text-xs font-medium shadow-sm`) di tepi luar tiap segmen, nilai tengah besar (`text-2xl sm:text-3xl font-semibold tracking-tight`) dengan label pill `bg-muted` "Pesan" di bawahnya. Legenda di bawahnya: daftar `text-xs text-muted-foreground` dengan swatch `size-2.5 rounded-[3px]`. Keadaan kosong: teks "Belum ada pesan."
3. **Baris bawah** — `grid gap-4 xl:grid-cols-3`:
   - "Kirim pesan tes" + Badge `{n} perangkat` (kolom 1, `self-start`). `SectionCard p-4` berisi form `space-y-4` dengan pola field standar §5.2 (Label + Select/Input full width + InputError) dan tombol biru full width berikon `IconSend` "Kirim pesan tes". Bila belum ada perangkat, diganti paragraf muted dengan `TextLink` ke halaman Devices.
   - "Pesan terbaru" + Badge `{n} pesan` (kolom 2–3). Daftar dalam `rounded-lg bg-card`; antar baris dipisah `Separator`. Tiap baris `flex items-center justify-between p-4`: kiri `SectionIcon` (tile `size-10 rounded-xl bg-muted`, ikon `IconCheck size-5 muted`) + dua baris teks (isi pesan `text-sm font-medium truncate`; meta `text-xs muted`: chat_id · perangkat · waktu). Kanan: `Badge variant="secondary" capitalize` berisi status pesan. Keadaan kosong: `SectionCard` teks tengah muted + keterangan kecil berikon jam.

### 8.4 Chart

`BarChart` dan `PieChart` adalah komponen aplikasi buatan sendiri di `resources/js/components/`: tanpa pustaka chart eksternal, murni div/SVG. Keduanya menerima `className` untuk ukuran dan memakai token (`bg-foreground`, `var(--muted-foreground)`) kecuali warna status donut yang berasal dari peta §2.2. Nilai dan label dibaca dari data prop, bukan dihitung ulang dari API di sisi klien.

---

## 9. Mode gelap

- Mekanisme: class `.dark` pada `<html>` + `color-scheme` yang sesuai. Default mengikuti sistem (`system`); `ThemeToggle` mem-pin pilihan terang/gelap. Pilihan disimpan di `localStorage` dan cookie `appearance` (365 hari, untuk SSR).
- Token gelap pada dasarnya **inversi terang**: background zinc-950, card zinc-900, primary terang, border cukup putih transparan. Dua pengecualian yang perlu diingat: `--sidebar-primary` menjadi biru (§2), dan `--destructive-foreground` berbeda dari `--destructive`.
- Aturan praktis: pakai token semantik (`bg-card`, `text-muted-foreground`, …) sehingga gelap bekerja otomatis. Warna hardcoded yang saat ini menyimpang hanya: aksen biru Button, warna status §2.2, merah `InputError`, hijau pesan status, dan logo G Google.
- Halaman login dan dashboard sama-sama menghormati mode ini — tidak ada halaman auth yang dipaksa terang.

## 10. Responsif

| Breakpoint | Perilaku |
| --- | --- |
| `< sm` (640px) | Kartu login `p-5`, padding halaman `px-4`; nilai bar chart `text-base`; donut `size-44` |
| `sm` | Kartu login `p-6`; nilai bar chart `text-xl`; donut `size-52` |
| `md` (768px) | Padding header konten `px-4`; sidebar di bawah konstanta mobile menjadi drawer Sheet |
| `lg` (1024px) | Baris chart menjadi dua kolom (3fr : 2fr) |
| `xl` (1280px) | Statistik 4 kolom; baris bawah menjadi 3 kolom (form tes 1, pesan terbaru 2) |

Statistik dashboard selalu minimum 2 kolom (`grid-cols-2`), sehingga di ponsel tampil 2×2. Auth selalu satu kartu terpusat `max-w-md` tanpa breakpoint layout khusus.

## 11. Aturan pakai (ringkas)

**Lakukan**

- Pakai token semantik (`bg-background`, `bg-card`, `bg-muted`, `text-muted-foreground`, `border-input`, …) — jangan menulis hex/zinc mentah untuk UI baru.
- Bungkus konten halaman aplikasi dengan pola `Section` + `SectionCard` (§4.1); jarak antar item dalam Section `space-y-1`.
- CTA primer memakai `Button` default (biru gradien) full width pada form; status memproses memakai `Spinner` di dalam tombol yang sama.
- Field selalu triad: `Label` → kontrol → `InputError`; label dan kontrol dibungkus `space-y-2`.
- Link teks memakai `TextLink` (underline neutral yang menguat saat hover), bukan gaya link buatan sendiri.
- Nilai/angka besar: `font-semibold tracking-tight`; teks pendamping: `text-xs`/`text-sm` muted.
- Ikuti pustaka ikon yang sudah dipakai file yang disentuh (Lucide untuk shell/sidebar, Tabler untuk konten).

**Jangan**

- Jangan membuat kartu dengan pola border+shadow manual di dalam aplikasi; jangan menambah warna aksen baru di luar biru Button dan warna status §2.2.
- Jangan mencampur kedua pustaka ikon dalam satu komponen baru.
- Jangan memakai `Card` shadcn bergaya shadow untuk konten aplikasi bila `Section` cukup — `Card` tersedia, tetapi pola visual resmi aplikasi adalah `Section`.
- Jangan hardcode hex untuk teks error/sukses baru; pola `InputError`/pesan status yang ada adalah pengecualian historis yang tidak perlu ditambah.

## 12. Inkonsistensi yang tercatat

Dicatat supaya tidak dianggap pola resmi, dan supaya perbaikan di masa depan sadar titik-titik ini:

1. **Token primary ≠ tombol primer.** `--primary` zinc, tetapi `Button` default biru gradien hardcoded; `Badge` default mengikuti token sehingga tampil zinc. "Warna brand" aplikasi di practice adalah biru Button.
2. **Dua pustaka ikon.** Tabler dan Lucide hidup berdampingan tanpa aturan tertulis (§6).
3. **Warna error/sukses hardcoded.** `InputError` memakai `red-600/red-400` alih-alih token destructive; pesan status login/forgot-password memakai `text-green-600` langsung. Plugin: kotak status login memakai `bg-muted`, forgot-password tidak.
4. **Tile logo berubah warna antar mode.** `bg-sidebar-primary` berarti zinc gelap pada terang tetapi biru pada gelap, dan ikon logo memakai `text-white` pada terang / `text-black` pada gelap.
5. **Campuran bahasa UI.** Judul section dashboard berbahasa Indonesia ("Ringkasan", "Pengiriman minggu ini", "Kirim pesan tes") sementara label form dan auth berbahasa Inggris ("Phone number", "Log in"). Pola saat ini memang demikian; perubahan bahasa sebaiknya dilakukan menyeluruh, bukan parsial.
6. **`tabIndex` tabrakan kecil.** Pada login, "Forgot your password?" dan link "Sign up" sama-sama `tabIndex={5}`.
7. **`PasskeyVerify` nonaktif.** Dirender pada login dengan `enabled={false}`.
8. **Housekeeping CSS.** `resources/css/app.css` mengimpor `tw-animate-css` dua kali (baris 3–4), dan mendefinisikan `--font-sans` dua kali (§1) — tidak berdampak visual, tetapi layak dibersihkan saat menyentuh file itu.

## 13. File acuan cepat

| Dokumen ini | Sumber di kode |
| --- | --- |
| Token & mode gelap | `resources/css/app.css` (`:root`, `.dark`, `@theme`) |
| Konfigurasi shadcn | `components.json` |
| Pola Section / SectionCard / SectionIcon | `resources/js/components/section.tsx` |
| Layout login | `resources/js/layouts/auth/auth-simple-layout.tsx` (aktif), `auth/auth-card-layout.tsx` & `auth-split-layout.tsx` (tidak aktif) |
| Layout dashboard | `resources/js/layouts/app/app-sidebar-layout.tsx`, `app/app-header-layout.tsx` (alternatif tidak aktif) |
| Sidebar & navigasi | `resources/js/components/app-sidebar.tsx`, `nav-main.tsx`, `nav-user.tsx`, `ui/sidebar.tsx` |
| Header konten | `resources/js/components/app-sidebar-header.tsx`, `breadcrumbs.tsx` |
| Halaman login | `resources/js/pages/auth/login.tsx` (+ register, forgot-password, dst.) |
| Halaman dashboard | `resources/js/pages/dashboard.tsx`; chart: `components/bar-chart.tsx`, `components/pie-chart.tsx` |
| Mode gelap | `resources/js/hooks/use-appearance.tsx`, `resources/js/components/theme-toggle.tsx` |
