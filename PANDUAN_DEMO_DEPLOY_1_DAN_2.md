# Panduan Demo Interaktif Q1 2027: Deploy 1 (Februari) & Deploy 2 (Maret)

**Lokasi Demo Lokal:**
- Portal Pembanding Deploy 1 vs Deploy 2: `http://localhost:8765/deploy_q1_2027/index.html`
- Demo Interaktif **Deploy 1 (Akhir Februari 2027 - 8 Tiket):** `http://localhost:8765/deploy_q1_2027/deploy1.html`
- Demo Interaktif **Deploy 2 (Akhir Maret 2027 - 15 Tiket Penuh Q1):** `http://localhost:8765/deploy_q1_2027/deploy2.html`
- Arsip Demo Versi Lama (`Web + Tablet`, tidak diubah): `http://localhost:8765/mvp_demo/index.html`

---

## A. Skenario Uji Demo Deploy 1 (`deploy1.html` - 8 Tiket: `GDE-V2-01` s.d. `08`)

1. **Web Internal Kantor Pusat (`GDE-V2-01`):**
   - Ubah harga `STLE`, `Range FTV` (`Perhiasan 90-95%`, `LM 95-100%`), atau Mode Biaya `BI-FAST` lalu klik **Simpan Parameter**.
   - Buka tab **Role Alternate (GO & GBM)** untuk melihat pengaturan 2 `GO` pengganti `GBM` (`GO-1` & `GO-2`) beserta tanggal mulai/berakhir otomatis.
2. **Tablet Android `SO` (`GDE-V2-02`):**
   - Uji tab **+ Canvassing** dengan 3 tombol cepat: **Setuju Consent**, **Tolak (Memo CIS)** (kolom sensitif otomatis hilang), dan **Uji Auto-Link NIK**.
   - Pindah petugas ke **SO-2: Budi** lalu klik **Tawarkan Ulang (Upgrade Consent)** pada prospek `Dedi Kurniawan` agar masuk ke **Tab Prospek SO** di Admin Kios.
3. **Tablet Android `Admin Kios` (`GDE-V2-03` & `08`):**
   - Pada 1 tabel utama, pilih tab **Prospek SO** lalu klik **Proses ke Formulir 7 Bagian** (data `SO` & Kode Pemasar langsung terisi).
   - Atau klik **+ Pengajuan Walk-In Baru** dan uji tombol **Auto-Fill: BI-FAST Beda Nama** -> klik **Cek Nama Pemilik Rekening** (`1234567890` sama nama, `9988776655` beda nama muncul peringatan merah + auto naik `GBM`, `7770001111` rekening karyawan diblokir).
4. **Tablet Android `GO` (`GDE-V2-04`, `06`, `07`, `08`):**
   - Centang 7 bagian (hanya baca) atau uji tombol **Kembalikan Salah Ketik ke Admin Kios**.
   - Pada **HICEP**, pilih **Range FTV** (kelipatan 1%), unggah 3 foto teknis, lalu kirim sesuai `BWMP`.
   - Untuk berkas **Siap Akad**, uji **Blanko SBR Rusak**, **RIPLAY Tidak (Batal Permanen)**, atau **RIPLAY Ya + Foto Kamera Langsung** -> klik **Kirim Pencairan Otomatis ke SFTP T24** (tanpa antrean `GOO`/`GOS`!) -> uji **Alert Tim T24** atau **Simulasi Balasan T24 Berhasil Cair 100%** -> selesaikan **Serah SBR & Tukar Kitir** -> kembali ke **Tablet Admin Kios** tab **Perlu Aksi** untuk **Foto Kamera Tablet & Serahkan Tunai**.
5. **Tablet Android `GBM / Alternate GBM` (`GDE-V2-01` & `05`):**
   - Klik **Alt GBM: GO-1**: berkas taksiran `GO-1` (`Bambang Sutrisno`) **TERKUNCI MERAH (Anti Self-Approval)**. Pindah ke **Alt GBM: GO-2** -> centang 7 bagian -> **Setujui**.
   - Uji tombol **Uji Kunci Lintas Tanggal STLE (H+1)** untuk melihat tombol Setuju terkunci otomatis.
6. **Tablet Android `GDH` (`GDE-V2-05`):**
   - Setujui berkas `Rina Permatasari` (`Rp 38 Juta`, Risiko Tinggi `EDD`, alih otomatis `GBC -> GDH`).
   - Buka tab bawah **Pantau Kios & Emas** untuk melihat seluruh pengajuan lintas plafon dalam mode hanya lihat + klik **Lihat Jejak Audit**.

---

## B. Skenario Uji Demo Deploy 2 (`deploy2.html` - Tambahan 7 Tiket: `GDE-V2-09` s.d. `15`)

1. **Buka Kios Pagi (`GDE-V2-09`):**
   - Buka **Tablet Admin Kios**: lihat tombol **+ Pengajuan Walk-In Baru** terkunci merah sebelum `Cover In` pagi diterima.
   - Pindah ke **Tablet GO**: klik **1. Serahkan Cover In ke Admin** dan **2. Ambil 3 Foto Kesiapan** (coba juga tombol **Uji Air Uji >= 14 Hari**).
   - Pindah ke **Tablet Admin Kios** -> tab **Kas Kios** -> **Konfirmasi Terima Cover In Pagi** (saldo bertambah dan tombol pengajuan terbuka).
   - Pindah ke **Tablet GBM** -> tab **Kesiapan** -> coba uji **Alt GBM: GO-1** (terkunci untuk kiosnya sendiri) lalu setujui lewat **GBM Utama** atau **Alt GBM: GO-2**.
2. **Buku Kas Digital & Tutup Hari Terpadu (`GDE-V2-10` & `11`):**
   - Di **Tablet Admin Kios** tab **Kas Kios**: uji **Ajukan Tambah Kas**, **Terima Setor Tunai Khusus Gadai (+ Bukti A4)**, lalu klik **Cover Out Sore Hingga Rp 0**.
   - Di **Tablet GO** tab **Tutup Hari**: konfirmasi terima sisa kas `Rp 0`, uji pengaman asuransi / `GO` pengganti, lalu klik **Mulai Pengiriman Sore ke KFO**.
3. **Serah Terima Sore, Re-appraisal Objektif & Label QR A4 (`GDE-V2-11` & `12`):**
   - Di **Tablet GBM** tab **Terima Sore**: uji hilangkan centang CCTV (wajib **PIN Saksi**) dan centang **Wajib Konfirmasi Setor Kas ke Teller KFO**, lalu terima kiriman.
   - Pada tab **Re-appraisal**: uji **Alt GBM: GO-1** (**TERKUNCI Anti Self-Reappraisal** untuk taksiran `GO-1`), pindah ke **Alt GBM: GO-2**, simpan hasil uji (angka `GO` tersembunyi sebelum simpan), klik **Cetak Label QR Kertas A4 (Print Android)**, ambil foto kantong tersegel, lalu serahkan ke **Tablet GOO**.
4. **Brankas Dual Custody Tablet `GOO` & `GOS` + *Post-Audit* + *Stock Opname* + Audit (`GDE-V2-13`, `14`, `15`):**
   - Di **Tablet GOO** tab **Simpan**: pindai QR memakai **Kamera Tablet** (atau **Input Manual SBR** cadangan *glare* lakban), isi **Daftar Periksa *Post-Audit* Dokumen TTD** (uji simpan lengkap atau **Catat Temuan *Post-Audit* ke GDH**), lalu kirim ke **Tablet GOS**.
   - Di **Tablet GOS**: klik **Sahkan Dual Custody & Kunci Lemari Besi**.
   - Di **Tablet GOO** tab **Stock Opname**: klik **Pindai Massal Kamera Tablet** langsung di ruang brankas -> sahkan di **Tablet GOS** -> cetak **BA Stock Opname A4**.
   - Di **Tablet GOO** tab **Audit & Alt**: unggah foto Surat Tugas Asli -> ajukan pengeluaran audit -> sahkan di **GOS** -> lihat tombol **Tutup Hari Brankas KFO** terkunci merah -> pindai kembali & sahkan di **GOS** -> kunci tutup hari terbuka.
   - Buka **Tablet GDH** tab **Pantau Kios & Emas**: seluruh data Deploy 2 (Saldo Kas, Lemari Besi KFO, dan **Temuan *Post-Audit* GOO**) kini tampil lengkap secara hanya lihat.
