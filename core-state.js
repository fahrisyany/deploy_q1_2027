/* Core state, full 7-section master options, preset scenarios, inline SVG camera proofs, and Android Print PDF preview */
(function () {
  const MODE = window.DEPLOY_MODE || 1;
  const STORAGE_KEY = MODE === 1 ? "gadai_v2_deploy1_state_v3" : "gadai_v2_deploy2_state_v3";

  const OPTIONS = {
    agama: ["Islam", "Kristen", "Katolik", "Hindu", "Buddha", "Konghucu"],
    pendidikan: ["SD", "SMP", "SMA/SMK", "D3", "S1", "S2", "S3"],
    statusNikah: ["Menikah", "Lajang", "Cerai Hidup", "Cerai Mati"],
    jk: ["Perempuan", "Laki - Laki"],
    statusPekerjaan: [
      "Wiraswasta",
      "Karyawan Tetap (Penuh Waktu)",
      "Karyawan Kontrak",
      "Karyawan Paruh Waktu",
      "Karyawan Harian Lepas",
      "Ibu Rumah Tangga",
      "Pensiunan",
      "Lainnya",
    ],
    bidangUsaha: [
      "Perdagangan Eceran Pasar",
      "Perdagangan Grosir Sembako",
      "Perdagangan Tekstil & Busana",
      "Penyediaan Makanan & Katering",
      "Perdagangan Perhiasan & Logam",
      "Jasa Konstruksi & Bengkel",
      "Lainnya",
    ],
    penghasilan: [
      "<= 500 rb",
      "> 500 RB - 1 Juta",
      "> 1 Juta - 5 Juta",
      "> 5 Juta - 10 Juta",
      "> 10 Juta - 25 Juta",
      "> 25 Juta - 50 Juta",
      "> 50 Juta - 100 Juta",
      "> 100 Juta",
    ],
    sumberDana: ["Hasil Usaha", "Gaji", "Hasil Investasi", "Tabungan Pribadi", "Lainnya"],
    tujuanDana: ["Modal Kerja Usaha", "Kebutuhan Rumah Tangga", "Biaya Pendidikan", "Biaya Kesehatan", "Lainnya"],
    provinsi: ["JAWA BARAT", "DKI JAKARTA", "BANTEN", "JAWA TIMUR", "SUMATERA SELATAN", "SULAWESI SELATAN"],
    jenisEdd: ["Pembukaan Baru", "Berkala", "Insidental"],
  };

  function rupiah(n) {
    const val = Math.round(Number(n) || 0);
    return "Rp " + val.toLocaleString("id-ID");
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function nowTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function svgProof(title, subtitle, accentColor) {
    const bg = accentColor || "#1E293B";
    return `<svg viewBox="0 0 320 200" width="320" height="200" role="img" aria-label="${escapeHtml(title)}">
      <rect width="320" height="200" fill="${bg}"/>
      <rect x="14" y="14" width="292" height="172" rx="8" fill="none" stroke="#94A3B8" stroke-dasharray="6 4"/>
      <text x="26" y="46" fill="#FDBA74" font-family="sans-serif" font-size="13" font-weight="700">KAMERA LANGSUNG TABLET ANDROID</text>
      <text x="26" y="88" fill="#FFFFFF" font-family="sans-serif" font-size="16" font-weight="800">${escapeHtml(title)}</text>
      <text x="26" y="116" fill="#CBD5E1" font-family="sans-serif" font-size="12">${escapeHtml(subtitle)}</text>
      <rect x="26" y="142" width="180" height="26" rx="4" fill="#0F172A"/>
      <text x="36" y="159" fill="#86EFAC" font-family="monospace" font-size="11">TERVERIFIKASI | ${nowTime()} WIB</text>
    </svg>`;
  }

  function qrSvg(codeText) {
    return `<svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Label QR ${escapeHtml(codeText)}">
      <rect width="140" height="140" fill="#FFFFFF" stroke="#111827" stroke-width="2"/>
      <rect x="12" y="12" width="34" height="34" fill="#111827"/><rect x="18" y="18" width="22" height="22" fill="#FFFFFF"/><rect x="23" y="23" width="12" height="12" fill="#111827"/>
      <rect x="94" y="12" width="34" height="34" fill="#111827"/><rect x="100" y="18" width="22" height="22" fill="#FFFFFF"/><rect x="105" y="23" width="12" height="12" fill="#111827"/>
      <rect x="12" y="94" width="34" height="34" fill="#111827"/><rect x="18" y="100" width="22" height="22" fill="#FFFFFF"/><rect x="23" y="105" width="12" height="12" fill="#111827"/>
      <rect x="56" y="16" width="10" height="10" fill="#111827"/><rect x="72" y="24" width="12" height="12" fill="#111827"/>
      <rect x="56" y="42" width="24" height="10" fill="#111827"/><rect x="18" y="56" width="18" height="12" fill="#111827"/>
      <rect x="44" y="58" width="14" height="22" fill="#111827"/><rect x="66" y="60" width="16" height="16" fill="#111827"/>
      <rect x="92" y="58" width="28" height="12" fill="#111827"/><rect x="56" y="88" width="16" height="14" fill="#111827"/>
      <rect x="82" y="84" width="20" height="20" fill="#111827"/><rect x="108" y="86" width="16" height="12" fill="#111827"/>
      <rect x="60" y="110" width="24" height="14" fill="#111827"/><rect x="96" y="110" width="26" height="14" fill="#111827"/>
    </svg>`;
  }

  function makeFullSections(ov) {
    const base = {
      dataDiri: {
        namaKtp: ov.nama || "",
        nik: ov.nik || "",
        tempatLahir: ov.tempatLahir || "Bogor",
        tglLahir: ov.tglLahir || "1986-05-14",
        jk: ov.jk || "Perempuan",
        ibuKandung: ov.ibuKandung || "Siti Maryam",
        namaLengkap: ov.nama || "",
        statusNikah: ov.statusNikah || "Menikah",
        hp: ov.hp || "081298881122",
        agama: ov.agama || "Islam",
        pendidikan: ov.pendidikan || "SMA/SMK",
        npwp: ov.npwp || "44.219.881.2-404.000",
        jumlahTanggungan: ov.jumlahTanggungan || "2",
        alamatKtp: ov.alamatFull || "Jl. Suryakencana No. 42, Kel. Gudang, Kec. Bogor Tengah",
        provinsiKtp: ov.provinsiKtp || "JAWA BARAT",
        kotaKtp: ov.kotaKtp || "KOTA BOGOR",
        kecamatanKtp: ov.kecamatanKtp || "BOGOR TENGAH",
        kelurahanKtp: ov.kelurahanKtp || "GUDANG",
        rtKtp: ov.rtKtp || "003",
        rwKtp: ov.rwKtp || "002",
        kodePosKtp: ov.kodePosKtp || "16123",
        domisiliSamaKtp: ov.domisiliSamaKtp !== false,
        alamatDomisili: ov.alamatDomisili || "",
        provinsiDomisili: ov.provinsiDomisili || "JAWA BARAT",
        kotaDomisili: ov.kotaDomisili || "KOTA BOGOR",
        kecamatanDomisili: ov.kecamatanDomisili || "BOGOR TENGAH",
        kelurahanDomisili: ov.kelurahanDomisili || "GUDANG",
        rtDomisili: ov.rtDomisili || "003",
        rwDomisili: ov.rwDomisili || "002",
        kodePosDomisili: ov.kodePosDomisili || "16123",
      },
      dataPasangan: {
        namaPasangan: ov.namaPasangan || "Ahmad Fauzi",
        nikPasangan: ov.nikPasangan || "3201051403830001",
        tempatLahirPasangan: ov.tempatLahirPasangan || "Bogor",
        tglLahirPasangan: ov.tglLahirPasangan || "1983-03-14",
        jkPasangan: ov.jkPasangan || "Laki - Laki",
        hpPasangan: ov.hpPasangan || "081298881123",
        alamatPasangan: ov.alamatFull || "Jl. Suryakencana No. 42, Kel. Gudang, Kec. Bogor Tengah",
        provinsiPasangan: "JAWA BARAT",
        kotaPasangan: "KOTA BOGOR",
        kecamatanPasangan: "BOGOR TENGAH",
        kelurahanPasangan: "GUDANG",
        rtPasangan: "003",
        rwPasangan: "002",
        kodePosPasangan: "16123",
      },
      dataPekerjaan: {
        statusPekerjaan: ov.statusPekerjaan || "Wiraswasta",
        namaPerusahaan: ov.namaPerusahaan || (ov.pekerjaan || "Toko Usaha Mandiri"),
        jabatan: ov.jabatan || "Pemilik Usaha",
        bidangUsaha: ov.bidangUsaha || "Perdagangan Eceran Pasar",
        mulaiBekerja: ov.mulaiBekerja || "04/2018",
        telpPerusahaan: ov.telpPerusahaan || "02518321455",
        alamatPerusahaan: ov.alamatPerusahaan || "Blok B-14 Pasar Anyar Kota Bogor",
        provinsiPerusahaan: "JAWA BARAT",
        kotaPerusahaan: "KOTA BOGOR",
        kecamatanPerusahaan: "BOGOR TENGAH",
        kelurahanPerusahaan: "PABATON",
        rtPerusahaan: "001",
        rwPerusahaan: "001",
        kodePosPerusahaan: "16121",
      },
      dataKeuangan: {
        penghasilan: ov.penghasilan || "> 10 Juta - 25 Juta",
        sumberDana: ov.sumberDana || "Hasil Usaha",
        tujuanDana: ov.tujuanDana || "Modal Kerja Usaha",
        frekDebet: ov.frekDebet || "12",
        nomDebet: ov.nomDebet || "15000000",
        frekKredit: ov.frekKredit || "15",
        nomKredit: ov.nomKredit || "20000000",
        estimasiPlafon: ov.estimasiPlafon || String(ov.plafon || 12000000),
      },
      lampiran: {
        fotoKtp: ov.fotoKtp !== false ? "eKTP_Nasabah_KameraTablet.jpg" : "",
        fotoSelfie: ov.fotoSelfie !== false ? "Selfie_Nasabah_KameraTablet.jpg" : "",
        fotoKk: ov.fotoKk || "KK_Pasangan_KameraTablet.jpg",
        fotoCddSo: ov.fotoCddSo || "",
      },
    };
    return base;
  }

  function defaultState() {
    const isD2 = MODE === 2;
    return {
      deployMode: MODE,
      activeRole: MODE === 1 ? "web_pusat" : "admin",
      activeSubTab: {
        web_pusat: "params",
        so: "prospects",
        admin: "worklist",
        go: "pengajuan",
        gbm: "approval",
        gdh: "approval",
        goo: "simpan",
        gos: "dual",
      },
      activeOfficer: { so: "SO-1", go: "GO-1", gbm: "GBM-UTAMA" },
      adminFilter: "PROSPEK_SO",
      gdhFilter: "ALL",
      gdhSearch: "",
      simDayOffset: 0,
      params: {
        stle: 1450000,
        stleDate: "15 Feb 2027",
        ftvPerhiasanMin: 90,
        ftvPerhiasanMax: 95,
        ftvLmMin: 95,
        ftvLmMax: 100,
        adminFee: 25000,
        bifastMode: "terpisah",
        bifastFee: 2500,
        munahPct: 1,
        bwmpGo: 10000000,
        bwmpGbm: 30000000,
        bwmpGdh: 50000000,
        idealHqReady: false,
        cmdmLocalEnabled: true,
        t24AutoSftpEnabled: true,
      },
      alternates: {
        goCuti: false,
        goPengganti: "GO-3 (Hendra - Kios Tajur) -> Kios Pasar Anyar",
        gbmCuti: true,
        altGbm1: "GO-1 (Rizky - Kios Pasar Anyar)",
        altGbm2: "GO-2 (Dina - Kios Cibinong)",
        altStart: "2027-02-15",
        altEnd: "2027-02-22",
      },
      morning: {
        coverInStatus: isD2 ? "BELUM" : "DITERIMA",
        coverInAmount: 25000000,
        coverInNote: "Modal kas pagi diambil dari KFO oleh GO-1",
        photosUploaded: false,
        airUjiDays: 7,
        readinessNote: "Timbangan digital 0,00 gr terkalibrasi, air uji baru, brankas terkunci normal",
        gbmApprovedPhotos: false,
        photoSubmittedByGo: "GO-1",
        kiosList: [
          { kios: "Kios Pasar Anyar", goId: "GO-1", status: "Menunggu Unggah GO", photosOk: false, approved: false },
          { kios: "Kios Cibinong", goId: "GO-2", status: "Siap (Disetujui)", photosOk: true, approved: true },
          { kios: "Kios Tajur", goId: "GO-3", status: "Menunggu Review GBM", photosOk: true, approved: false },
          { kios: "Kios Dramaga", goId: "GO-4", status: "Siap (Disetujui)", photosOk: true, approved: true },
        ],
      },
      cash: {
        balance: isD2 ? 0 : 25000000,
        coverOutAmount: 0,
        coverOutNote: "",
        coverOutDone: false,
        goConfirmedCoverOut: false,
        tellerKfoConfirmed: false,
        tambahKasPending: null,
        ledger: [],
      },
      vault: {
        cctvOk: true,
        pinSaksiVerified: false,
        splitKurirNeeded: false,
        lateShipmentBa: false,
        goPenggantiKirim: false,
        gbmApproveKurir: false,
        kendaraan: "Mobil Operasional Bank B 1428 KFO",
        transitNote: "",
        titipanStatus: "NONE",
        stockOpnameScanned: [],
        stockOpnameNote: "Seluruh kantong segel utuh dan sesuai dengan Buku Gudang KFO.",
        stockOpnameApprovedGos: false,
        auditLoan: null,
        alternateOps: { active: false, name: "Rani (Ops KFO)", approvedByAtasan: false, baCekFisikDone: false },
        vaultClosedToday: false,
      },
      prospects: [
        {
          id: "PR-2027-001",
          nama: "Siti Aminah",
          nik: "3201054508880002",
          alamat: "Jl. Suryakencana No. 42, Kel. Gudang, Kec. Bogor Tengah, Kota Bogor",
          pekerjaan: "Pedagang Kain Pasar Anyar",
          hp: "081298881122",
          consent: "SETUJU",
          minat: "YA",
          isExisting: false,
          geotag: "-6.5971, 106.8060",
          lastSo: "SO-1 (Andi - 226MM001)",
          lastSoCode: "226MM001",
          pulledByAdmin: false,
          linkedAppId: null,
          status: "Siap Diproses Admin Kios",
          visits: [
            { ke: 1, tgl: "12 Feb 2027", so: "SO-2 (Budi - 226MM002)", hasil: "Menolak (Tawaran dirasa rendah)", geotag: "-6.5970, 106.8058" },
            { ke: 2, tgl: "15 Feb 2027", so: "SO-1 (Andi - 226MM001)", hasil: "Tawarkan Ulang - Setuju Consent & Berminat", geotag: "-6.5971, 106.8060" },
          ],
        },
        {
          id: "PR-2027-002",
          nama: "Dedi Kurniawan",
          nik: "",
          alamat: "",
          pekerjaan: "",
          hp: "",
          consent: "MENOLAK",
          minat: "TIDAK",
          isExisting: false,
          geotag: "-6.5985, 106.8072",
          lastSo: "SO-2 (Budi - 226MM002)",
          lastSoCode: "226MM002",
          pulledByAdmin: false,
          linkedAppId: null,
          status: "Menolak Consent (Memo CIS)",
          visits: [
            { ke: 1, tgl: "14 Feb 2027", so: "SO-2 (Budi - 226MM002)", hasil: "Menolak Consent - Belum butuh dana saat ini", geotag: "-6.5985, 106.8072" },
          ],
        },
      ],
      applications: isD2
        ? [
            {
              id: "FPQ-20270215-001",
              sbrNo: "GE-270215",
              cif: "CIF-90041288",
              createdDayOffset: 0,
              kios: "Kios Pasar Anyar",
              nama: "Nurlaela Sari",
              nik: "3201055204820001",
              isExisting: true,
              existingActiveLoan: 0,
              highRisk: false,
              alamatFull: "Kp. Babakan Pasar RT 02 RW 05, Kec. Bogor Tengah, Kota Bogor",
              alamatT24: "Kp. Babakan Pasar RT 02 RW 05, Bgr",
              pekerjaan: "Pedagang Sembako",
              hp: "081311223344",
              sumberSo: "SO-1 (Andi - 226MM001)",
              kodePemasar: "226MM001",
              metodeCair: "TUNAI",
              bankLain: "",
              rekTujuan: "Rekening Tepat Tabungan 7011223344",
              namaPemilikRek: "Nurlaela Sari",
              bedaNamaRek: false,
              sections: makeFullSections({ nama: "Nurlaela Sari", nik: "3201055204820001", alamatFull: "Kp. Babakan Pasar RT 02 RW 05, Kec. Bogor Tengah, Kota Bogor", pekerjaan: "Toko Sembako Nurlaela", hp: "081311223344", plafon: 8300000, fotoCddSo: "Foto_CDD_SO1_Geotag.jpg" }),
              items: [{ nama: "Kalung Rantai 22K", jenis: "PERHIASAN", beratKotor: 7.5, pengurang: 0.5, beratBersih: 7.0, karat: 22 }],
              jenisEmas: "PERHIASAN",
              beratKotor: 7.5,
              pengurang: 0.5,
              beratBersih: 7.0,
              karat: 22,
              ftvPct: 90,
              alasanFtv: "",
              nilaiTaksiran: 9304167,
              plafon: 8300000,
              appraisedByGo: "GO-1",
              approvedBy: "GO-1 (Putus Langsung <= 10 Jt)",
              status: "SIAP_KIRIM_SORE",
              posisiEmas: "Brankas Kecil Kios",
              sftpStatus: "BERHASIL_CAIR",
              postAuditStatus: "BELUM",
              postAuditNote: "",
              qrPrinted: false,
              sealPhotoDone: false,
              rakAlamat: "",
              reappraisal: null,
              edd: null,
              auditTrail: [
                "09:15 - Admin Kios input Formulir 7 Bagian lengkap (Nasabah Lama)",
                "09:24 - GO-1 penaksiran HICEP (7,0 gr, 22K, FTV 90%) & putus langsung <= 10 Jt",
                "09:32 - GO-1 unggah foto TTD Kamera Langsung -> Auto-Disbursement SFTP T24 Berhasil Cair",
                "09:38 - GO-1 serah SBR & simpan emas; Admin Kios serah tunai Rp 8.300.000 (Kamera Tablet)",
              ],
            },
            {
              id: "FPQ-20270215-002",
              sbrNo: "GE-270216",
              cif: "CIF-90052011",
              createdDayOffset: 0,
              kios: "Kios Pasar Anyar",
              nama: "Hendra Wijaya",
              nik: "3201051903790005",
              isExisting: false,
              existingActiveLoan: 0,
              highRisk: false,
              alamatFull: "Perum Taman Yasmin Sektor 4 Blok B No. 12, Kota Bogor",
              alamatT24: "Perum Taman Yasmin Skt 4 Blok B 12",
              pekerjaan: "Pengusaha Bengkel Motor",
              hp: "081244556677",
              sumberSo: "Walk-In Kios",
              kodePemasar: "63990001",
              metodeCair: "REKENING_BTPNS",
              bankLain: "",
              rekTujuan: "Rekening Tepat Tabungan 7099887766",
              namaPemilikRek: "Hendra Wijaya",
              bedaNamaRek: false,
              sections: makeFullSections({ nama: "Hendra Wijaya", nik: "3201051903790005", jk: "Laki - Laki", alamatFull: "Perum Taman Yasmin Sektor 4 Blok B No. 12, Kota Bogor", pekerjaan: "Bengkel Jaya Motor", hp: "081244556677", plafon: 28000000 }),
              items: [{ nama: "Logam Mulia Antam 20 gr", jenis: "LM", beratKotor: 20.0, pengurang: 0, beratBersih: 20.0, karat: 24 }],
              jenisEmas: "LM",
              beratKotor: 20.0,
              pengurang: 0,
              beratBersih: 20.0,
              karat: 24,
              ftvPct: 98,
              alasanFtv: "Menyamai penawaran pesaing sekitar Pasar Anyar",
              nilaiTaksiran: 29000000,
              plafon: 28000000,
              appraisedByGo: "GO-1",
              approvedBy: "GO-2 (Alternate GBM)",
              status: "TERSIMPAN_BRANKAS",
              posisiEmas: "Lemari Besi KFO (Rak 2027-02 / K01 / GE-270216)",
              sftpStatus: "BERHASIL_CAIR",
              postAuditStatus: "LENGKAP",
              postAuditNote: "TTD basah RIPLAY, Akad, dan dwilipat SBR cocok 100%",
              qrPrinted: true,
              sealPhotoDone: true,
              rakAlamat: "2027-02 / K01 / GE-270216",
              reappraisal: { by: "GO-2 (Alternate GBM)", berat: 20.0, karat: 24, selisihKarat: 0, status: "COCOK" },
              edd: null,
              auditTrail: [
                "08:40 - Pendaftaran Nasabah Baru 7 Bagian & penaksiran GO-1 (LM 20 gr, FTV 98%)",
                "08:55 - Disetujui GO-2 (Alternate GBM - Anti Self-Approval aktif)",
                "09:10 - Auto-Disbursement SFTP T24 Berhasil Cair Rp 28.000.000",
                "16:20 - Re-appraisal GO-2 cocok, Label QR A4 dicetak & disegel",
                "16:45 - GOO Post-Audit TTD Lengkap & Dual Custody GOS tersimpan di Brankas KFO",
              ],
            },
          ]
        : [
            {
              id: "FPQ-20270215-001",
              sbrNo: "GE-270210",
              cif: "-",
              createdDayOffset: 0,
              kios: "Kios Pasar Anyar",
              nama: "Rina Permatasari",
              nik: "3201056607850004",
              isExisting: false,
              existingActiveLoan: 0,
              highRisk: true,
              alamatFull: "Jl. Merdeka Raya No. 118 RT 03 RW 02, Kec. Bogor Tengah, Kota Bogor",
              alamatT24: "Jl. Merdeka Raya No.118 RT03 RW02",
              pekerjaan: "Pemilik Toko Emas / Perdagangan",
              hp: "081277009911",
              sumberSo: "Walk-In Kios",
              kodePemasar: "63990003",
              metodeCair: "REKENING_BTPNS",
              bankLain: "",
              rekTujuan: "Rekening Tepat Tabungan (Otomatis T24)",
              namaPemilikRek: "Rina Permatasari",
              bedaNamaRek: false,
              sections: makeFullSections({ nama: "Rina Permatasari", nik: "3201056607850004", tempatLahir: "Palopo", tglLahir: "1985-07-26", alamatFull: "Jl. Merdeka Raya No. 118 RT 03 RW 02, Kec. Bogor Tengah, Kota Bogor", pekerjaan: "Toko Perdagangan Permata", bidangUsaha: "Perdagangan Perhiasan & Logam", hp: "081277009911", plafon: 38000000 }),
              items: [
                { nama: "Logam Mulia Antam 25 gr", jenis: "LM", beratKotor: 25.0, pengurang: 0, beratBersih: 25.0, karat: 24 },
                { nama: "Logam Mulia Antam 3 gr", jenis: "LM", beratKotor: 3.0, pengurang: 0, beratBersih: 3.0, karat: 24 },
              ],
              jenisEmas: "LM",
              beratKotor: 28.0,
              pengurang: 0,
              beratBersih: 28.0,
              karat: 24,
              ftvPct: 95,
              alasanFtv: "",
              nilaiTaksiran: 40600000,
              plafon: 38000000,
              appraisedByGo: "GO-1",
              approvedBy: "",
              status: "MENUNGGU_GDH",
              posisiEmas: "Proses Persetujuan GDH",
              sftpStatus: "BELUM",
              edd: {
                jenisEdd: "Pembukaan Baru",
                periodeTahun: "2027",
                highRiskCustomer: true,
                highRiskBusiness: true,
                verifLokasiOk: true,
                infoLainnyaOk: true,
                catatan: "Usaha perdagangan perhiasan telah diverifikasi sesuai alamat domisili dan profil transaksi.",
              },
              auditTrail: [
                "09:10 - Admin Kios input Formulir 7 Bagian lengkap (Deteksi Risiko Tinggi otomatis dari sistem depan)",
                "09:20 - GO-1 penaksiran HICEP 2 barang (LM 28 gr, 24K, FTV 95%, Plafon Rp 38 Jt) + Form Hasil EDD lengkap",
                "09:22 - Otomatis alih GBC (kosong) ke antrean GDH (> Rp 30 Jt & Risiko Tinggi)",
              ],
            },
            {
              id: "FPQ-20270215-002",
              sbrNo: "GE-270211",
              cif: "-",
              createdDayOffset: 0,
              kios: "Kios Pasar Anyar",
              nama: "Bambang Sutrisno",
              nik: "3201051109810008",
              isExisting: false,
              existingActiveLoan: 0,
              highRisk: false,
              alamatFull: "Jl. Pajajaran Indah V Blok C No. 9, Kec. Bogor Timur, Kota Bogor",
              alamatT24: "Jl. Pajajaran Indah V Blok C No.9",
              pekerjaan: "Kontraktor Bahan Bangunan",
              hp: "081355667788",
              sumberSo: "Walk-In Kios",
              kodePemasar: "63990003",
              metodeCair: "TUNAI",
              bankLain: "",
              rekTujuan: "Rekening Tepat Tabungan (Tarik Tunai Kios)",
              namaPemilikRek: "Bambang Sutrisno",
              bedaNamaRek: false,
              sections: makeFullSections({ nama: "Bambang Sutrisno", nik: "3201051109810008", jk: "Laki - Laki", alamatFull: "Jl. Pajajaran Indah V Blok C No. 9, Kec. Bogor Timur, Kota Bogor", pekerjaan: "CV Bangunan Jaya", bidangUsaha: "Jasa Konstruksi & Bengkel", hp: "081355667788", plafon: 10000000 }),
              items: [
                { nama: "Gelang Emas Ukir 22K", jenis: "PERHIASAN", beratKotor: 10.5, pengurang: 0.5, beratBersih: 10.0, karat: 22 },
                { nama: "Cincin Bermata 22K", jenis: "PERHIASAN", beratKotor: 4.5, pengurang: 0.5, beratBersih: 4.0, karat: 22 },
              ],
              jenisEmas: "PERHIASAN",
              beratKotor: 15.0,
              pengurang: 1.0,
              beratBersih: 14.0,
              karat: 22,
              ftvPct: 93,
              alasanFtv: "Persaingan pegadaian sekitar (butuh FTV 93%)",
              nilaiTaksiran: 18608333,
              plafon: 10000000,
              appraisedByGo: "GO-1",
              approvedBy: "",
              status: "MENUNGGU_GBM",
              posisiEmas: "Menunggu Persetujuan GBM / Alternate GBM",
              sftpStatus: "BELUM",
              edd: null,
              auditTrail: [
                "09:30 - Admin Kios input Formulir 7 Bagian lengkap (Nasabah Baru, Tunai Rp 10 Jt)",
                "09:42 - GO-1 penaksiran HICEP 2 barang (Perhiasan 14 gr bersih, 22K, Range FTV 93% non-standar)",
                "09:43 - Masuk antrean GBM / Alternate GBM (Uji Anti Self-Approval: terkunci di GO-1, bisa diputus GO-2)",
              ],
            },
          ],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (parsed && parsed.deployMode === MODE) return parsed;
    } catch (e) {}
    return defaultState();
  }

  function saveState(st) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function resetState() {
    const st = defaultState();
    saveState(st);
    return st;
  }

  function calcHicep(st, jenis, beratKotor, pengurang, karat, ftvPct) {
    const bk = Math.max(0, Number(beratKotor) || 0);
    const peng = jenis === "LM" ? 0 : Math.max(0, Number(pengurang) || 0);
    const bb = Math.max(0, bk - peng);
    const k = Number(karat) || 24;
    const stle = Number(st.params.stle) || 1450000;
    const taksiran = Math.round(bb * (k / 24) * stle);
    const plafonMax = Math.floor((taksiran * (Number(ftvPct) / 100)) / 50000) * 50000;
    const munah15 = Math.round(taksiran * (Number(st.params.munahPct) / 100));
    return { beratBersih: Number(bb.toFixed(2)), nilaiTaksiran: taksiran, plafonMax, munah15 };
  }

  function calcMultiItems(st, items, ftvPct) {
    const stle = Number(st.params.stle) || 1450000;
    let totalBk = 0, totalPeng = 0, totalBb = 0, totalTaksiran = 0;
    const detail = (items || []).map((it) => {
      const bk = Math.max(0, Number(it.beratKotor) || 0);
      const peng = it.jenis === "LM" ? 0 : Math.max(0, Number(it.pengurang) || 0);
      const bb = Math.max(0, bk - peng);
      const k = Number(it.karat) || 22;
      const tak = Math.round(bb * (k / 24) * stle);
      totalBk += bk; totalPeng += peng; totalBb += bb; totalTaksiran += tak;
      return { ...it, beratKotor: bk, pengurang: peng, beratBersih: Number(bb.toFixed(2)), taksiran: tak };
    });
    const plafonMax = Math.floor((totalTaksiran * (Number(ftvPct) / 100)) / 50000) * 50000;
    const munah15 = Math.round(totalTaksiran * (Number(st.params.munahPct) / 100));
    return { detail, totalBk: Number(totalBk.toFixed(2)), totalPeng: Number(totalPeng.toFixed(2)), totalBb: Number(totalBb.toFixed(2)), totalTaksiran, plafonMax, munah15 };
  }

  function makeSbr(st) {
    return "GE-27" + String(1000 + st.applications.length * 7 + Math.floor(Math.random() * 5));
  }

  const BANK_DIRECTORY = {
    "1234567890": { nama: "Siti Aminah", isEmployee: false, usedCount: 0 },
    "9988776655": { nama: "Ahmad Fauzi (Suami Nasabah)", isEmployee: false, usedCount: 0 },
    "7770001111": { nama: "Rizky Pratama (Karyawan BTPNS)", isEmployee: true, usedCount: 0 },
    "5554443333": { nama: "Rekening Penampung Berulang", isEmployee: false, usedCount: 3 },
  };

  function inquireBankAccount(rekNo, nasabahNama) {
    const clean = String(rekNo || "").replace(/\D/g, "");
    if (clean.length < 8) return { ok: false, error: "Masukkan minimal 8 digit nomor rekening bank tujuan." };
    if (BANK_DIRECTORY[clean]) {
      const rec = BANK_DIRECTORY[clean];
      const sameName = rec.nama.toLowerCase().trim() === String(nasabahNama || "").toLowerCase().trim();
      return { ok: true, accountNo: clean, ownerName: rec.nama, sameName, isEmployee: rec.isEmployee, usedMultiple: rec.usedCount >= 2 };
    }
    return { ok: true, accountNo: clean, ownerName: nasabahNama || "Pemilik Rekening Terdaftar", sameName: true, isEmployee: false, usedMultiple: false };
  }

  window.GadaiCore = {
    MODE, OPTIONS, rupiah, escapeHtml, nowTime, svgProof, qrSvg,
    makeFullSections, loadState, saveState, resetState,
    calcHicep, calcMultiItems, makeSbr, inquireBankAccount,
  };
})();
