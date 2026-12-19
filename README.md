# F1 Analytics — Race Intelligence

[![Lihat Notebook Kaggle](https://img.shields.io/badge/Lihat%20Notebook%20Kaggle-152844?style=for-the-badge&logo=kaggle&logoColor=40C4FF)](https://www.kaggle.com/code/rasyasamrid/monza-2024-where-did-verstappen-gain-time)

[**Buka dashboard**](https://f1-race-intelligence-gamma.vercel.app/) · [Portofolio Rasya](https://rasya-portfolio-taupe.vercel.app/) · [Sumber data OpenF1](https://openf1.org/) · [GitHub Notebook](analysis-check.ipynb) · [CI](https://github.com/rrasa/f1-race-intelligence/actions/workflows/check-results.yml)

**Di sektor mana Verstappen paling banyak mengungguli Leclerc pada lap terbaik masing-masing?**

Sektor kedua menyumbang 0,750 dari selisih 1,481 detik di Monza. Lap terbaik tidak memperhitungkan semua pit stop dan kondisi sepanjang balapan. Leclerc memenangi balapan.

<details>
<summary>Periksa angka di atas</summary>

Dari folder utama repo, jalankan `python verify_results.py` (Python 3.10+). Pemeriksaan memakai data olahan di repo. Skor tersimpan dibaca dari ekspor model. Skrip ini tidak melatih ulang model atau memvalidasi sumber mentah.

</details>

Di Monza 2024, Max Verstappen mencatat lap tercepatnya dalam **1:21,745** dan Charles Leclerc dalam **1:23,226**. Leclerc tetap memenangi balapan. Di mana Verstappen mendapat keunggulan 1,481 detik itu, dan bagaimana strategi pit memengaruhi waktu total?

Dashboard ini mengajak kamu membandingkan dua putaran pada jarak yang sama, mencoba strategi pit, dan melihat perubahan urutan pembalap sepanjang balapan.

<img src="dist/red-bull-racing.png" alt="Mobil Red Bull Racing musim 2024" width="43%"> <img src="dist/ferrari.png" alt="Mobil Ferrari musim 2024" width="43%">

## Dari mana selisih 1,481 detik berasal?

| Sektor | Verstappen | Leclerc | Keunggulan Verstappen |
| --- | ---: | ---: | ---: |
| S1 | 26,877 dtk | 27,189 dtk | 0,312 dtk |
| S2 | 27,614 dtk | 28,364 dtk | **0,750 dtk** |
| S3 | 27,254 dtk | 27,673 dtk | 0,419 dtk |

**Sektor kedua menyumbang 50,6% dari selisih waktu.** Perbandingan ini memakai lap 43 Verstappen dan lap 33 Leclerc. Kondisi ban dan bahan bakar bisa berbeda. Untuk menilai hasil balapan sepanjang 53 lap, lanjutkan ke simulasi strategi dan tayangan ulang.

## Coba di Monza

1. Pilih **Monza → Race** di tab **Telemetry**. Geser kursor pada grafik untuk melihat kecepatan, throttle, rem, gigi, dan selisih waktu di titik yang sama. Delta negatif berarti pembalap pertama lebih cepat sampai titik itu.
2. Ubah **Speed** menjadi **Dominance** di peta. Warna menunjukkan pembalap yang lebih cepat di tiap titik. Bandingkan dengan tabel waktu sektor untuk melihat siapa yang lebih cepat sepanjang sektor.
3. Buka **Strategy**. Geser lap pit pertama, ganti kompon, atau ubah waktu yang hilang di pit. Perhatikan perubahan selisih waktu total antara strategi satu dan dua pit stop.
4. Buka **Race Replay** dan geser pemutar hingga finis. Urutan diperbarui saat pembalap melintasi garis waktu. Posisi di antara dua catatan lap merupakan interpolasi.

## Data musim 2024

| Grand Prix | Sirkuit | Panjang | Lap | ID OpenF1 Race / Qualifying |
|---|---|---:|---:|---|
| Italia | Monza | 5,793 km | 53 | 9590 / 9586 |
| Britania Raya | Silverstone | 5,891 km | 52 | 9558 / 9554 |
| Jepang | Suzuka | 5,807 km | 53 | 9496 / 9492 |

Perbandingan telemetri mencakup Max Verstappen, Charles Leclerc, Lando Norris, dan Lewis Hamilton. Masing-masing sesi memakai putaran tercepat dengan catatan tiga sektor lengkap. Analisis ban dan model menggunakan sampel dari seluruh pembalap yang lolos penyaringan di tiga balapan.

## Dari telemetri ke prediksi

- **Pengolahan data** — [download.py](download.py) mengambil data OpenF1. [prepare.py](prepare.py) memakai Pandas dan NumPy untuk mengintegrasikan kecepatan terhadap waktu, menyesuaikan jarak dengan panjang sirkuit, lalu menyelaraskan setiap putaran ke 601 titik. Sinyal rem menunjukkan aktif atau tidak aktif.
- **Visualisasi** — [React](app.jsx) menyinkronkan grafik SVG dengan peta dari koordinat mobil Verstappen. Plotly menampilkan tren waktu putaran menurut usia ban. Perubahan bahan bakar dan lalu lintas juga dapat memengaruhi tren ini.
- **Prediksi** — XGBoost memakai sirkuit, usia dan jenis ban, perkiraan sisa bahan bakar dari progres balapan, suhu lintasan, serta nomor pembalap. Browser membaca pohon keputusan dari [model.json](dist/model.json), sehingga demo berjalan tanpa server Python atau API key.
- **Simulasi** — Waktu total menjumlahkan prediksi tiap lap, waktu pit, dan penalti keausan asumsi setelah 15 lap untuk soft, 24 untuk medium, atau 33 untuk hard. Simulasi lintasan kering ini mengabaikan lalu lintas, start, dan safety car.

### Evaluasi model

Data latih berisi 1.682 sampel dari bagian sebelum 80% jarak setiap balapan. Data uji berisi 492 sampel dari bagian akhir ketiga balapan. Penyaringan mengecualikan lap pembuka, batas stint, periode bendera tertentu, ban basah, dan putaran di atas 108% waktu terbaik sesi.

| MAE | RMSE | R² gabungan |
|---:|---:|---:|
| 0,789 detik | 0,942 detik | 0,966 |

Sirkuit menyumbang sekitar **98,5%** dari total kepentingan fitur berdasarkan *gain*. Perbedaan waktu dasar antarsirkuit sangat memengaruhi R² gabungan. Pengujian ini belum mengukur akurasi di sirkuit baru atau memastikan strategi mana yang akan menang. Pembatalan lap dan penalti resmi juga belum diaudit terpisah.

## Jalankan secara lokal

Dengan Git dan Python 3, kamu bisa langsung membuka versi siap pakai.

```bash
git clone https://github.com/rrasa/f1-race-intelligence.git
cd f1-race-intelligence
python -m http.server 8000 -d dist
```

Buka [localhost:8000](http://localhost:8000). Untuk mengubah antarmuka, gunakan Node.js 22 dan npm dari direktori proyek.

```bash
npm ci
npm run build
```

Build menjalankan [pengujian otomatis](check.mjs) untuk 24 rekaman telemetri, data replay, sampel ban, model, dan aset. Jalankan ulang dengan `npm test`.

### API Python opsional

```bash
python -m pip install -r requirements.txt
uvicorn api:app --port 8001
```

Buka [dokumentasi FastAPI](http://localhost:8001/docs). ID sirkuit 0, 1, 2 mengikuti urutan tabel di atas. Kode kompon 0, 1, 2 mewakili soft, medium, hard.

### Perbarui data dan latih ulang

Setelah memasang dependensi Python, jalankan di Linux atau WSL. Gunakan keenam sesi agar data dan model tetap konsisten. Respons mentah disimpan di `/tmp`. Langkah ini menulis ulang berkas JSON di `dist/`.

```bash
python download.py
python prepare.py
npm test
```

## Kredit

Proyek portofolio independen oleh [Muhammad Rasya Samrid Pratama](https://github.com/rrasa). Data historis dari [OpenF1](https://openf1.org/). Gambar mobil dari Formula1.com ([Red Bull](https://media.formula1.com/content/dam/fom-website/teams/2024/red-bull-racing.png), [Ferrari](https://media.formula1.com/content/dam/fom-website/teams/2024/ferrari.png), [Mercedes](https://media.formula1.com/content/dam/fom-website/teams/2024/mercedes.png), [McLaren](https://media.formula1.com/content/dam/fom-website/teams/2024/mclaren.png)). Merek dan gambar milik pemegang hak masing-masing.
