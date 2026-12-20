# Tugas Praktikum 2 Teori Graf

## Identitas Kelompok 4

| Nama | NRP |
| --- | --- |
| Dheva Alvian Alfarizzy E | 5053251005 |
| Mhd Ravy | 5053251018 |
| Ahmad Zaidaan | 5053251021 |

## THE KNIGHT’S TOUR
Jika sebuah bidak kuda diletakkan pada sebarang kotak untuk kemudian melakukan perjalanan (dengan cara pergerakan kuda) mengunjungi ke semua (8x8) kotak papan catur.

Jika diinginkan situasi bahwa kuda tsb dapat:
- Mengakhiri perjalanan di sebarang kotak (open tour);
- Mengakhiri perjalanan pada attacking square (closed tour);

Maka aplikasikan algoritma untuk menyelesaikan masalah di atas ke dalam sebuah program dengan menunjukkan rute perjalanan.

## Komponen Penilaian
1. Kebenaran algoritma dan output
2. Fitur yang memudahkan pengguna & meningkatkan fleksibilitas program
3. Tidak terindikasi plagiarisme dengan kelompok lain
4. Tugas ini dipresentasikan pada minggu ke 16

## Repository
https://github.com/ahmad-zaidaan/Praktikum-Teori-Graf


# Choice, Constraint, Recursion, dan Goal pada Knight's Tour

Tugas Praktikum Teori Graf — Kelompok 4

## 1. Pendahuluan

Knight's Tour diselesaikan dengan **backtracking**, yaitu teknik pencarian yang membangun solusi sedikit demi sedikit dan mundur ketika menemui jalan buntu. Setiap masalah backtracking dapat dianalisis lewat empat unsur:

| Unsur | Pertanyaan yang dijawab |
| --- | --- |
| **Choice** (pilihan) | Pada setiap langkah, apa saja yang boleh dipilih? |
| **Constraint** (batasan) | Pilihan mana yang tidak diperbolehkan? |
| **Recursion** (rekursi) | Bagaimana langkah diulang untuk sisa masalah, dan kapan berhenti? |
| **Goal** (tujuan) | Kapan solusi dianggap lengkap dan benar? |

Dokumen ini memetakan keempat unsur tersebut pada masalah Knight's Tour dan pada kode Python (`knights_tour.py`) maupun JavaScript (`script.js`).

## 2. Gambaran Masalah

Sebuah bidak kuda diletakkan pada satu kotak papan catur 8 × 8, lalu bergerak dengan pola gerakan kuda sehingga mengunjungi seluruh 64 kotak tepat satu kali. Ada dua variasi:

- **Open tour**: boleh berakhir di sebarang kotak.
- **Closed tour**: kotak terakhir harus berjarak satu langkah kuda dari kotak awal.

Dalam teori graf, ini adalah pencarian lintasan Hamilton (open tour) dan siklus Hamilton (closed tour) pada knight's graph, dengan 64 simpul (kotak) dan sisi yang menghubungkan dua kotak yang berjarak satu langkah kuda.

## 3. Choice (Pilihan)

### 3.1 Pada masalahnya

Di setiap posisi, kuda memilih **kotak berikutnya** dari paling banyak 8 kemungkinan gerakan berbentuk L. Satu rute lengkap adalah rangkaian 63 pilihan berurutan setelah kotak awal.

Selain pilihan langkah, ada satu pilihan di awal, yaitu **kotak awal** dan **jenis tur** (open atau closed).

### 3.2 Pada kode

Delapan gerakan kuda disimpan sebagai selisih koordinat:

```python
MOVES = [(-2,-1), (-2,1), (-1,-2), (-1,2), (1,-2), (1,2), (2,-1), (2,1)]
```

Di dalam fungsi pencarian, setiap pasangan `(dr, dc)` ditambahkan ke posisi saat ini `(r, c)` untuk menghasilkan kotak calon `(nr, nc)`. Kumpulan calon yang lolos pengecekan menjadi daftar `next_moves`.

### 3.3 Urutan pilihan: aturan Warnsdorff

Backtracking mencoba pilihan satu per satu, sehingga **urutan** mencoba sangat memengaruhi kecepatan. Kode mengurutkan calon berdasarkan derajatnya (jumlah langkah lanjutan yang masih valid dari calon tersebut), dari yang terkecil:

```python
next_moves.append((count_neighbors(nr, nc, visited), nr, nc))
next_moves.sort()
```

Ini adalah heuristik, bukan batasan. Ia tidak menghilangkan pilihan apa pun, hanya mengatur mana yang dicoba lebih dulu. Alasannya, kotak dengan sedikit jalan keluar paling mudah menjadi terisolasi bila ditunda, jadi sebaiknya dikunjungi lebih dulu.

## 4. Constraint (Batasan)

### 4.1 Pada masalahnya

Sebuah pilihan hanya sah bila memenuhi seluruh batasan berikut:

| No | Batasan | Berlaku pada |
| --- | --- | --- |
| 1 | Pergerakan harus berbentuk L (dua petak lurus, satu petak menyamping) | Semua tur |
| 2 | Kotak tujuan harus berada di dalam papan (indeks 0 sampai 7) | Semua tur |
| 3 | Kotak tujuan belum pernah dikunjungi (tiap kotak tepat satu kali) | Semua tur |
| 4 | Kotak terakhir harus berjarak satu langkah kuda dari kotak awal | Hanya closed tour |

### 4.2 Pada kode

**Batasan 1** dipenuhi secara otomatis karena pilihan hanya dibangkitkan dari `MOVES`. Tidak ada gerakan lain yang pernah dicoba.

**Batasan 2 dan 3** dicek oleh satu fungsi:

```python
def is_valid(r, c, visited):
    return 0 <= r < N and 0 <= c < N and not visited[r][c]
```

Bagian `0 <= r < N and 0 <= c < N` menjaga agar kuda tidak keluar papan, sedangkan `not visited[r][c]` menjaga agar tidak ada kotak yang dikunjungi dua kali. Matriks `visited` menjadi catatan kotak yang sudah dipakai.

**Batasan 4** dicek pada kondisi akhir, saat semua 64 kotak sudah terisi:

```python
return (abs(r - start_r), abs(c - start_c)) in [(1, 2), (2, 1)]
```

Selisih koordinat kotak terakhir terhadap kotak awal harus (1, 2) atau (2, 1), yaitu tepat satu langkah kuda.

### 4.3 Batasan tambahan pada implementasi

Selain batasan masalah, kode memberi **batas anggaran simpul** (`BUDGET = 20000`). Ini bukan bagian dari aturan Knight's Tour, melainkan pengaman teknis agar pencarian tidak berjalan terlalu lama. Jika jumlah pemanggilan rekursi melebihi anggaran, pencarian dihentikan dan dianggap gagal pada percobaan itu.

## 5. Recursion (Rekursi)

### 5.1 Ide rekursinya

Masalah "kunjungi 64 kotak" dipecah menjadi masalah yang lebih kecil: setelah memilih satu kotak, tersisa masalah "kunjungi 63 kotak sisanya dari posisi baru", lalu 62, dan seterusnya. Setiap sub-masalah bentuknya sama dengan masalah semula, hanya lebih pendek, sehingga cocok diselesaikan dengan rekursi.

### 5.2 Fungsi rekursif pada kode

Fungsi `backtrack(r, c)` di dalam `_search` memanggil dirinya sendiri. Parameter `(r, c)` adalah posisi kuda saat ini, sedangkan `path` dan `visited` menyimpan keadaan perjalanan. Kedalaman rekursi paling dalam adalah 64 tingkat, satu tingkat untuk setiap kotak.

### 5.3 Kasus dasar (base case)

Rekursi berhenti pada tiga keadaan:

| Keadaan | Hasil | Arti |
| --- | --- | --- |
| Panjang `path` = 64 dan syarat tur terpenuhi | `True` | Solusi ditemukan |
| Panjang `path` = 64 tetapi syarat closed tour tidak terpenuhi | `False` | Semua kotak terisi namun tidak bisa menutup siklus |
| Tidak ada kandidat yang valid (jalan buntu) | `False` | Daftar kandidat kosong, perulangan tidak berjalan dan fungsi mengembalikan `False` |

Ada pula penghentian karena anggaran habis, yang juga mengembalikan `False`.

### 5.4 Kasus rekursif dan proses mundur (backtracking)

Untuk setiap kandidat, kode melakukan tiga tahap: **pilih**, **jelajahi**, lalu **batalkan** bila gagal.

```python
for _, nr, nc in next_moves:
    visited[nr][nc] = True        # 1. pilih
    path.append((nr, nc))
    if backtrack(nr, nc):         # 2. jelajahi (rekursi)
        return True
    path.pop()                    # 3. batalkan (mundur)
    visited[nr][nc] = False
```

Bila pemanggilan rekursif mengembalikan `False`, pilihan tersebut dibatalkan sepenuhnya, yaitu kotak dihapus dari `path` dan ditandai belum dikunjungi, sehingga kondisi kembali persis seperti sebelum memilih. Setelah itu kandidat berikutnya dicoba. Inilah yang disebut backtracking.

Bila semua kandidat pada satu tingkat gagal, fungsi mengembalikan `False` ke tingkat di atasnya, yang kemudian mencoba kandidat lainnya.

### 5.5 Rekursi pada visualizer web

Pada `script.js`, fungsi `backtrack` untuk open tour bekerja sama, dengan tambahan: setiap pemanggilan merekam keadaan ke larik `trace`, yang kemudian diputar ulang sebagai animasi. Untuk closed tour, pencarian dilakukan lebih dulu tanpa rekaman (`searchSilent`), lalu rute akhirnya diputar ulang oleh `replayTrace`.

## 6. Goal (Tujuan)

### 6.1 Pada masalahnya

Tujuan akhir adalah menemukan **satu rute lengkap** yang memenuhi semua batasan:

| Jenis tur | Kondisi tujuan | Konsep graf |
| --- | --- | --- |
| Open tour | 64 kotak berbeda terkunjungi, tiap perpindahan adalah langkah kuda | Lintasan Hamilton |
| Closed tour | Kondisi open tour, ditambah kotak terakhir berjarak satu langkah kuda dari kotak awal | Siklus Hamilton |

Masalah ini bersifat pencarian **satu solusi**, bukan menghitung semua solusi. Pencarian berhenti pada rute pertama yang memenuhi tujuan.

### 6.2 Pada kode

Pengecekan tujuan berada di awal `backtrack`:

```python
if len(path) == N * N:
    if not closed:
        return True
    return (abs(r - start_r), abs(c - start_c)) in [(1, 2), (2, 1)]
```

Panjang `path` sama dengan `N * N` (64) berarti seluruh kotak sudah terkunjungi tepat sekali, karena batasan *visited* mencegah pengulangan. Untuk open tour, itu sudah cukup. Untuk closed tour, ditambahkan pengecekan kotak terakhir.

### 6.3 Penyesuaian tujuan pada closed tour

Siklus Hamilton tidak memiliki titik awal tetap. Karena itu, bila pencarian langsung dari kotak awal pilihan terlalu lama, kode mencari siklus dari kotak lain yang cepat, lalu memutar urutannya dengan `rotate_cycle` agar dimulai dari kotak pilihan. Setelah diputar, tujuan tetap terpenuhi: semua kotak terkunjungi dan kotak terakhir masih bertetangga dengan kotak pertama.

## 7. Ringkasan Pemetaan

| Unsur | Pada masalah | Pada kode |
| --- | --- | --- |
| Choice | Memilih kotak berikutnya dari maksimal 8 gerakan kuda | Perulangan atas `MOVES`, daftar `next_moves`, diurutkan dengan aturan Warnsdorff |
| Constraint | Gerakan L, dalam papan, belum dikunjungi, dan (closed) akhir bertetangga dengan awal | `MOVES`, `is_valid`, matriks `visited`, pengecekan `(1,2)` atau `(2,1)` |
| Recursion | Sisa masalah berukuran lebih kecil setelah satu langkah | `backtrack(nr, nc)` memanggil dirinya, pilih, jelajahi, batalkan |
| Goal | Rute 64 kotak sah (open) atau siklus tertutup (closed) | `len(path) == N * N` beserta pengecekan tambahan untuk closed |

## 8. Contoh Alur Singkat

Bayangkan kuda berada di kotak (0, 0) pada open tour.

1. **Choice**: dari (0, 0) hanya dua gerakan yang berada di dalam papan, yaitu (1, 2) dan (2, 1).
2. **Constraint**: keduanya di dalam papan dan belum dikunjungi, sehingga lolos `is_valid`.
3. **Urutan**: kode menghitung derajat masing-masing dan mencoba yang derajatnya lebih kecil lebih dulu.
4. **Recursion**: kuda pindah ke kotak terpilih, lalu `backtrack` dipanggil lagi dengan posisi baru dan 62 kotak tersisa.
5. **Mundur**: bila suatu saat tidak ada kandidat valid sebelum 64 kotak terisi, pemanggilan itu mengembalikan `False`, kotak terakhir dibatalkan, dan kandidat lain pada tingkat sebelumnya dicoba.
6. **Goal**: ketika `len(path)` mencapai 64, rekursi mengembalikan `True` dan seluruh pemanggilan di atasnya ikut mengembalikan `True` sampai ke pemanggil awal.

## 9. Kesimpulan

Knight's Tour cocok diselesaikan dengan backtracking karena strukturnya jelas: **pilihan** berupa kotak berikutnya, **batasan** berupa aturan gerakan kuda, papan, dan kunjungan tunggal, **rekursi** berupa pengulangan langkah pada sisa kotak dengan kemampuan mundur saat buntu, dan **tujuan** berupa rute 64 kotak yang sah (ditambah syarat penutupan pada closed tour). Heuristik Warnsdorff tidak mengubah keempat unsur ini, tetapi mempercepat pencarian dengan mengatur urutan pilihan.
