/* Deploy 1 Views (Complete 7-Section FPR/FPQ, Full EDD Form, Multi-Item HICEP, Range FTV, Account Inquiry, Anti Self-Approval, Auto-SFTP T24) */
(function () {
  const { OPTIONS, rupiah, escapeHtml, svgProof, calcHicep, calcMultiItems, makeFullSections } = window.GadaiCore;

  function emptyAdminDraft() {
    return {
      fromProspectId: null,
      consentUupdp: false,
      dukcapilChecked: false,
      isExisting: false,
      cif: "-",
      rekeningAktif: "",
      highRisk: false,
      existingActiveLoan: 0,
      sbrCode: "",
      kodeMarketing: "",
      sumberSo: "Walk-In Kios",
      metodeCair: "TUNAI",
      bankLain: "BCA",
      rekNo: "",
      inquiry: null,
      pernyataanBedaNama: false,
      dataDiri: {
        namaKtp: "", nik: "", tempatLahir: "", tglLahir: "", jk: "Perempuan",
        ibuKandung: "", namaLengkap: "", statusNikah: "Menikah", hp: "",
        agama: "Islam", pendidikan: "SMA/SMK", npwp: "", jumlahTanggungan: "0",
        alamatKtp: "", provinsiKtp: "JAWA BARAT", kotaKtp: "", kecamatanKtp: "",
        kelurahanKtp: "", rtKtp: "", rwKtp: "", kodePosKtp: "",
        domisiliSamaKtp: true, alamatDomisili: "", provinsiDomisili: "JAWA BARAT",
        kotaDomisili: "", kecamatanDomisili: "", kelurahanDomisili: "",
        rtDomisili: "", rwDomisili: "", kodePosDomisili: "",
      },
      dataPasangan: {
        namaPasangan: "", nikPasangan: "", tempatLahirPasangan: "", tglLahirPasangan: "",
        jkPasangan: "Laki - Laki", hpPasangan: "", alamatPasangan: "",
        provinsiPasangan: "JAWA BARAT", kotaPasangan: "", kecamatanPasangan: "",
        kelurahanPasangan: "", rtPasangan: "", rwPasangan: "", kodePosPasangan: "",
      },
      dataPekerjaan: {
        statusPekerjaan: "Wiraswasta", namaPerusahaan: "", jabatan: "",
        bidangUsaha: "Perdagangan Eceran Pasar", mulaiBekerja: "", telpPerusahaan: "",
        alamatPerusahaan: "", provinsiPerusahaan: "JAWA BARAT", kotaPerusahaan: "",
        kecamatanPerusahaan: "", kelurahanPerusahaan: "", rtPerusahaan: "",
        rwPerusahaan: "", kodePosPerusahaan: "",
      },
      dataKeuangan: {
        penghasilan: "", sumberDana: "", tujuanDana: "",
        frekDebet: "", nomDebet: "", frekKredit: "", nomKredit: "", estimasiPlafon: "",
      },
      lampiran: { fotoKtp: "", fotoSelfie: "", fotoKk: "", fotoCddSo: "" },
      savedSections: { s1: false, s2: false, s3: false, s4: false, s5: false, s6: false, s7: false },
      openAll7: false,
    };
  }

  const UI = {
    soForm: { consent: "SETUJU", nama: "", alamat: "", pekerjaan: "", hp: "", nik: "", minat: "YA", alasanTolak: "Belum butuh dana saat ini", catatan: "", gpsMock: false, photoTaken: false },
    soFollowUpId: null,
    soFollowUp: { hasil: "BERMINAT", alasanTolak: "Belum butuh dana saat ini", tglRencana: "2027-02-18", catatan: "", gpsMock: false },
    soSearch: "",
    adminFormOpen: false,
    adminDraft: emptyAdminDraft(),
    adminCashHandoverId: null,
    adminCashHandover: { ktpSbrOk: false, uangDihitungOk: false, photoTaken: false },
    goActiveAppId: null,
    goChecks: {},
    goHicep: {
      items: [{ nama: "Kalung Emas 22K", jenis: "PERHIASAN", beratKotor: 12, pengurang: 0.8, karat: 22 }],
      ftv: 90,
      alasanFtv: "",
      plafon: 12000000,
      photos: false,
      edd: { jenisEdd: "Pembukaan Baru", periodeTahun: "2027", highRiskCustomer: true, highRiskBusiness: false, verifLokasiOk: false, infoLainnyaOk: false, catatan: "" },
    },
    goAkad: { riplay: "YA", livePhotoTaken: false, riplayCancelReason: "Nasabah merasa biaya Mu'nah atau plafon kurang sesuai", riplayReturnChecked: false, riplayVoidPhoto: false, voidPanelOpen: false, voidReason: "Kertas blanko SBR terlipat atau salah cetak", voidPhoto: false, voidNewSbr: "" },
    goPascaCairChecks: {},
    gbmChecks: {},
    gbmNotes: {},
    gdhNotes: {},
    sim: { jenis: "PERHIASAN", beratKotor: 10, pengurang: 0.5, karat: 22, ftv: 90 },
  };

  function optHtml(arr, val, placeholder) {
    const out = placeholder ? [`<option value="">${escapeHtml(placeholder)}</option>`] : [];
    for (const item of arr) {
      out.push(`<option value="${escapeHtml(item)}" ${val === item ? "selected" : ""}>${escapeHtml(item)}</option>`);
    }
    return out.join("");
  }

  function statusBadge(status) {
    const map = {
      MENUNGGU_GO: ["badge-amber", "Menunggu Verifikasi & Taksasi GO"],
      PERBAIKAN_ADMIN: ["badge-red", "Dikembalikan ke Admin Kios"],
      MENUNGGU_GBM: ["badge-amber", "Menunggu Persetujuan GBM / Alt GBM"],
      MENUNGGU_GDH: ["badge-blue", "Menunggu Persetujuan GDH (Alih GBC)"],
      SIAP_AKAD: ["badge-orange", "Disetujui - Siap Akad & Foto Kamera"],
      MENUNGGU_SFTP_T24: ["badge-blue", "Menunggu Pencairan T24 (Auto-SFTP)"],
      ALERT_TIM_T24: ["badge-red", "Lewat Batas Waktu - Alert Tim T24"],
      BERHASIL_CAIR_GO: ["badge-green", "Cair T24 - Wajib GO Serah SBR"],
      SIAP_SERAH_TUNAI: ["badge-orange", "Siap Serah Tunai (Kamera Tablet Admin)"],
      SIAP_KIRIM_SORE: ["badge-green", "Selesai Cair / Siap Kirim Sore"],
      IN_TRANSIT_KFO: ["badge-blue", "Dalam Perjalanan ke KFO"],
      MENUNGGU_REAPPRAISAL: ["badge-amber", "Menunggu Re-appraisal GBM"],
      SIAP_SIMPAN_GOO: ["badge-orange", "Berlabel QR A4 - Antrean GOO"],
      MENUNGGU_DUAL_GOS: ["badge-blue", "Post-Audit GOO OK - Menunggu GOS"],
      TERSIMPAN_BRANKAS: ["badge-green", "Tersimpan di Lemari Besi KFO"],
      BATAL_RIPLAY: ["badge-red", "Dibatalkan Nasabah (SBR Batal Permanen)"],
      DITOLAK_BWMP: ["badge-red", "Ditolak Otomatis (> Rp 50 Juta)"],
    };
    const [cls, label] = map[status] || ["badge-blue", status];
    return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
  }

  /* Shared Read-Only Complete 7-Section Detail Renderer for GO, GBM, and GDH */
  function render7SectionDetail(a, secNum) {
    const sec = a.sections || makeFullSections(a);
    const s1 = sec.dataDiri;
    const s2 = sec.dataPasangan;
    const s3 = sec.dataPekerjaan;
    const s4 = sec.dataKeuangan;
    const s5 = sec.lampiran;
    if (secNum === 1) {
      return `<div class="kv-list">
        <div class="kv-row"><span class="kv-key">Nama KTP / Lengkap</span><span class="kv-val">${escapeHtml(s1.namaKtp)} / ${escapeHtml(s1.namaLengkap)}</span></div>
        <div class="kv-row"><span class="kv-key">NIK &amp; TTL</span><span class="kv-val tabular">${escapeHtml(s1.nik)} | ${escapeHtml(s1.tempatLahir)}, ${escapeHtml(s1.tglLahir)}</span></div>
        <div class="kv-row"><span class="kv-key">JK / Ibu Kandung / Status</span><span class="kv-val">${escapeHtml(s1.jk)} | Ibu: ${escapeHtml(s1.ibuKandung)} | ${escapeHtml(s1.statusNikah)}</span></div>
        <div class="kv-row"><span class="kv-key">Agama / Pendidikan / NPWP</span><span class="kv-val">${escapeHtml(s1.agama)} | ${escapeHtml(s1.pendidikan)} | NPWP ${escapeHtml(s1.npwp || "-")}</span></div>
        <div class="kv-row"><span class="kv-key">No. HP / Tanggungan</span><span class="kv-val tabular">${escapeHtml(s1.hp)} | ${escapeHtml(s1.jumlahTanggungan)} org</span></div>
        <div class="kv-row"><span class="kv-key">Alamat KTP Lengkap</span><span class="kv-val">${escapeHtml(s1.alamatKtp)}, RT ${escapeHtml(s1.rtKtp)}/RW ${escapeHtml(s1.rwKtp)}, ${escapeHtml(s1.kelurahanKtp)}, ${escapeHtml(s1.kecamatanKtp)}, ${escapeHtml(s1.kotaKtp)}, ${escapeHtml(s1.provinsiKtp)} ${escapeHtml(s1.kodePosKtp)}</span></div>
        <div class="kv-row"><span class="kv-key">Alamat Kirim T24 (Maks. 35)</span><span class="kv-val"><strong>${escapeHtml(a.alamatT24)}</strong> (${a.alamatT24.length}/35)</span></div>
        <div class="kv-row"><span class="kv-key">Domisili</span><span class="kv-val">${s1.domisiliSamaKtp ? "Sama dengan Alamat KTP" : escapeHtml(`${s1.alamatDomisili}, ${s1.kecamatanDomisili}, ${s1.kotaDomisili}`)}</span></div>
      </div>`;
    }
    if (secNum === 2) {
      if (s1.statusNikah !== "Menikah") return `<p class="muted">Status nasabah <strong>${escapeHtml(s1.statusNikah)}</strong>, Data Diri Pasangan tidak wajib diisi.</p>`;
      return `<div class="kv-list">
        <div class="kv-row"><span class="kv-key">Nama &amp; NIK Pasangan</span><span class="kv-val">${escapeHtml(s2.namaPasangan)} | ${escapeHtml(s2.nikPasangan)}</span></div>
        <div class="kv-row"><span class="kv-key">TTL &amp; JK</span><span class="kv-val">${escapeHtml(s2.tempatLahirPasangan)}, ${escapeHtml(s2.tglLahirPasangan)} | ${escapeHtml(s2.jkPasangan)}</span></div>
        <div class="kv-row"><span class="kv-key">No. HP Pasangan</span><span class="kv-val tabular">${escapeHtml(s2.hpPasangan)}</span></div>
        <div class="kv-row"><span class="kv-key">Alamat Pasangan</span><span class="kv-val">${escapeHtml(s2.alamatPasangan)}, RT ${escapeHtml(s2.rtPasangan)}/RW ${escapeHtml(s2.rwPasangan)}, ${escapeHtml(s2.kelurahanPasangan)}, ${escapeHtml(s2.kecamatanPasangan)}</span></div>
      </div>`;
    }
    if (secNum === 3) {
      return `<div class="kv-list">
        <div class="kv-row"><span class="kv-key">Status &amp; Jabatan</span><span class="kv-val">${escapeHtml(s3.statusPekerjaan)} | ${escapeHtml(s3.jabatan)}</span></div>
        <div class="kv-row"><span class="kv-key">Nama Usaha / Perusahaan</span><span class="kv-val">${escapeHtml(s3.namaPerusahaan)} (${escapeHtml(s3.bidangUsaha)})</span></div>
        <div class="kv-row"><span class="kv-key">Mulai Bekerja &amp; Telp</span><span class="kv-val">${escapeHtml(s3.mulaiBekerja)} | ${escapeHtml(s3.telpPerusahaan)}</span></div>
        <div class="kv-row"><span class="kv-key">Alamat Usaha</span><span class="kv-val">${escapeHtml(s3.alamatPerusahaan)}, ${escapeHtml(s3.kecamatanPerusahaan)}, ${escapeHtml(s3.kotaPerusahaan)}</span></div>
      </div>`;
    }
    if (secNum === 4) {
      return `<div class="kv-list tabular">
        <div class="kv-row"><span class="kv-key">Penghasilan / Bulan</span><span class="kv-val">${escapeHtml(s4.penghasilan)}</span></div>
        <div class="kv-row"><span class="kv-key">Sumber &amp; Tujuan Dana</span><span class="kv-val">${escapeHtml(s4.sumberDana)} | ${escapeHtml(s4.tujuanDana)}</span></div>
        <div class="kv-row"><span class="kv-key">Debet / Bulan</span><span class="kv-val">${escapeHtml(s4.frekDebet)}x (${rupiah(s4.nomDebet)})</span></div>
        <div class="kv-row"><span class="kv-key">Kredit / Bulan</span><span class="kv-val">${escapeHtml(s4.frekKredit)}x (${rupiah(s4.nomKredit)})</span></div>
        <div class="kv-row"><span class="kv-key">Estimasi Plafon FPQ</span><span class="kv-val">${rupiah(s4.estimasiPlafon)}</span></div>
        <div class="kv-row"><span class="kv-key">Rencana Pencairan</span><span class="kv-val">${escapeHtml(a.metodeCair)} (${escapeHtml(a.rekTujuan)} a.n. ${escapeHtml(a.namaPemilikRek)})${a.bedaNamaRek ? " [BEDA NAMA - WAJIB GBM]" : ""}</span></div>
      </div>`;
    }
    if (secNum === 5) {
      return `<div class="kv-list">
        <div class="kv-row"><span class="kv-key">Foto e-KTP Asli</span><span class="kv-val">${escapeHtml(s5.fotoKtp || "Terunggah")}</span></div>
        <div class="kv-row"><span class="kv-key">Foto Wajah / Selfie</span><span class="kv-val">${escapeHtml(s5.fotoSelfie || "Terunggah")}</span></div>
        <div class="kv-row"><span class="kv-key">Foto KK / Pasangan</span><span class="kv-val">${escapeHtml(s5.fotoKk || "-")}</span></div>
        ${s5.fotoCddSo ? `<div class="kv-row"><span class="kv-key">Foto CDD Canvassing SO</span><span class="kv-val">${escapeHtml(s5.fotoCddSo)}</span></div>` : ""}
      </div>`;
    }
    if (secNum === 6) {
      return `<div class="kv-list"><div class="kv-row"><span class="kv-key">Nomor Blanko SBR Pre-Printed</span><span class="kv-val"><strong>${escapeHtml(a.sbrNo)}</strong></span></div></div>`;
    }
    return `<div class="kv-list">
      <div class="kv-row"><span class="kv-key">Jalur Akuisisi</span><span class="kv-val">${escapeHtml(a.sumberSo)}</span></div>
      <div class="kv-row"><span class="kv-key">Kode Pemasar / Marketing</span><span class="kv-val"><strong>${escapeHtml(a.kodePemasar)}</strong></span></div>
    </div>`;
  }

  function renderCalculatorCard(st, title) {
    const minF = UI.sim.jenis === "LM" ? st.params.ftvLmMin : st.params.ftvPerhiasanMin;
    const maxF = UI.sim.jenis === "LM" ? st.params.ftvLmMax : st.params.ftvPerhiasanMax;
    if (UI.sim.ftv < minF || UI.sim.ftv > maxF) UI.sim.ftv = minF;
    const ftvOpts = [];
    for (let f = minF; f <= maxF; f++) {
      ftvOpts.push(`<option value="${f}" ${UI.sim.ftv === f ? "selected" : ""}>${f}% ${f === minF ? "(Standar)" : "(Non-Standar)"}</option>`);
    }
    const res = calcHicep(st, UI.sim.jenis, UI.sim.beratKotor, UI.sim.pengurang, UI.sim.karat, UI.sim.ftv);
    return `<div class="card">
      <div class="card-head">
        <h3 class="card-title">${escapeHtml(title || "Kalkulator Simulasi Gadai Emas")}</h3>
        <span class="badge badge-orange">STLE ${rupiah(st.params.stle)}</span>
      </div>
      <div class="form-grid form-grid-2">
        <div class="field">
          <label for="sim-jenis">Jenis Emas</label>
          <select id="sim-jenis" data-sim="jenis">
            <option value="PERHIASAN" ${UI.sim.jenis === "PERHIASAN" ? "selected" : ""}>Emas Perhiasan (${st.params.ftvPerhiasanMin}-${st.params.ftvPerhiasanMax}%)</option>
            <option value="LM" ${UI.sim.jenis === "LM" ? "selected" : ""}>Logam Mulia / Emas Murni (${st.params.ftvLmMin}-${st.params.ftvLmMax}%)</option>
          </select>
        </div>
        <div class="field">
          <label for="sim-karat">Kadar Karat</label>
          <select id="sim-karat" data-sim="karat">
            ${[24, 22, 20, 18, 16, 12, 8].map((k) => `<option value="${k}" ${UI.sim.karat === k ? "selected" : ""}>${k} Karat</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="sim-bk">Berat Kotor (gram)</label>
          <input id="sim-bk" type="number" step="0.1" min="0.5" value="${UI.sim.beratKotor}" data-sim="beratKotor">
        </div>
        <div class="field">
          <label for="sim-peng">Pengurang / Mata (gram)</label>
          <input id="sim-peng" type="number" step="0.1" min="0" value="${UI.sim.jenis === "LM" ? 0 : UI.sim.pengurang}" ${UI.sim.jenis === "LM" ? "disabled" : ""} data-sim="pengurang">
        </div>
        <div class="field">
          <label for="sim-ftv">Pilihan Range FTV</label>
          <select id="sim-ftv" data-sim="ftv">${ftvOpts.join("")}</select>
        </div>
      </div>
      <div class="card-alt" style="margin-top: 10px;">
        <div class="kv-list tabular">
          <div class="kv-row"><span class="kv-key">Berat Bersih Otomatis</span><span class="kv-val">${res.beratBersih} gram</span></div>
          <div class="kv-row"><span class="kv-key">Nilai Taksiran</span><span class="kv-val">${rupiah(res.nilaiTaksiran)}</span></div>
          <div class="kv-row"><span class="kv-key">Plafon Maksimal (${UI.sim.ftv}%)</span><span class="kv-val" style="color: var(--accent-text);">${rupiah(res.plafonMax)}</span></div>
          <div class="kv-row"><span class="kv-key">Mu'nah (${st.params.munahPct}% / 15 hari)</span><span class="kv-val">${rupiah(res.munah15)}</span></div>
          <div class="kv-row"><span class="kv-key">Biaya Admin &amp; BI-FAST</span><span class="kv-val">${rupiah(st.params.adminFee)} (${st.params.bifastMode === "terpisah" ? "+ BI-FAST " + rupiah(st.params.bifastFee) : "Sudah termasuk BI-FAST"})</span></div>
        </div>
      </div>
    </div>`;
  }

  /* 1. WEB INTERNAL KANTOR PUSAT */
  function renderWebPusat(st) {
    const tab = st.activeSubTab.web_pusat || "params";
    return `<section class="web-frame" aria-label="Web Internal Pengaturan Kantor Pusat">
      <div class="device-caption">
        <span>WEB INTERNAL KANTOR PUSAT (16:9 Intranet - Bukan Publik)</span>
        <span class="cap-tag tabular">STLE Aktif: ${rupiah(st.params.stle)} | Perhiasan ${st.params.ftvPerhiasanMin}-${st.params.ftvPerhiasanMax}% | LM ${st.params.ftvLmMin}-${st.params.ftvLmMax}%</span>
      </div>
      <div class="web-body">
        <div class="card-head">
          <div>
            <h1 class="brand-title" style="font-size: 1.25rem;">Pengaturan Parameter Bisnis &amp; Manajemen Role Alternate</h1>
            <p class="muted">Unit Pusat mengelola Range FTV, STLE Harian, Biaya Admin/BI-FAST, Mu'nah, BWMP, serta penugasan sementara GO &amp; 2 GO Pengganti GBM tanpa ubah kode aplikasi.</p>
          </div>
          <div class="filter-tabs" role="tablist">
            <button type="button" class="ftab" aria-pressed="${tab === "params"}" data-action="subtab" data-role="web_pusat" data-tab="params">Parameter Produk &amp; STLE</button>
            <button type="button" class="ftab" aria-pressed="${tab === "alternate"}" data-action="subtab" data-role="web_pusat" data-tab="alternate">Role Alternate (GO &amp; GBM)</button>
            <button type="button" class="ftab" aria-pressed="${tab === "bwmp"}" data-action="subtab" data-role="web_pusat" data-tab="bwmp">Matriks BWMP &amp; Saklar Transisi</button>
          </div>
        </div>

        ${tab === "params" ? `
          <form id="form-web-params" class="form-grid form-grid-3" style="margin-top: 12px;">
            <div class="card">
              <h2 class="card-title" style="margin-bottom: 10px;">Master Harga Emas (STLE)</h2>
              <div class="form-grid">
                <div class="field"><label for="wp-stle">Harga STLE 24 Karat / gram (Rp)</label><input id="wp-stle" name="stle" type="number" step="5000" value="${st.params.stle}"><span class="field-hint">Terbit maks. pukul 10.00; cadangan otomatis dari hari kerja terakhir.</span></div>
                <div class="field"><label for="wp-stle-date">Tanggal Berlaku STLE</label><input id="wp-stle-date" name="stleDate" type="text" value="${escapeHtml(st.params.stleDate)}"></div>
              </div>
            </div>
            <div class="card">
              <h2 class="card-title" style="margin-bottom: 10px;">Range FTV (Kelipatan 1%)</h2>
              <div class="form-grid form-grid-2">
                <div class="field"><label for="wp-fpmin">Perhiasan Standar (%)</label><input id="wp-fpmin" name="ftvPerhiasanMin" type="number" min="80" max="95" value="${st.params.ftvPerhiasanMin}"></div>
                <div class="field"><label for="wp-fpmax">Perhiasan Maks. (%)</label><input id="wp-fpmax" name="ftvPerhiasanMax" type="number" min="90" max="98" value="${st.params.ftvPerhiasanMax}"></div>
                <div class="field"><label for="wp-flmin">LM Standar (%)</label><input id="wp-flmin" name="ftvLmMin" type="number" min="85" max="100" value="${st.params.ftvLmMin}"></div>
                <div class="field"><label for="wp-flmax">LM Maks. (%)</label><input id="wp-flmax" name="ftvLmMax" type="number" min="95" max="100" value="${st.params.ftvLmMax}"></div>
              </div>
              <p class="field-hint" style="margin-top: 6px;">Pilihan di atas standar otomatis wajib alasan persaingan dan naik persetujuan GBM/GDH.</p>
            </div>
            <div class="card">
              <h2 class="card-title" style="margin-bottom: 10px;">Biaya Admin, BI-FAST &amp; Mu'nah</h2>
              <div class="form-grid">
                <div class="field"><label for="wp-admin">Biaya Administrasi (Rp)</label><input id="wp-admin" name="adminFee" type="number" step="1000" value="${st.params.adminFee}"></div>
                <div class="field"><label for="wp-bifast-mode">Perlakuan Biaya BI-FAST</label><select id="wp-bifast-mode" name="bifastMode"><option value="terpisah" ${st.params.bifastMode === "terpisah" ? "selected" : ""}>Terpisah Rp 2.500 (Tampil di SBR)</option><option value="termasuk_admin" ${st.params.bifastMode === "termasuk_admin" ? "selected" : ""}>Sudah Termasuk Biaya Admin Rp 25.000</option></select></div>
                <div class="field"><label for="wp-munah">Tarif Mu'nah (% per 15 hari)</label><input id="wp-munah" name="munahPct" type="number" step="0.1" value="${st.params.munahPct}"></div>
              </div>
            </div>
            <div style="grid-column: 1 / -1;" class="actions-row"><button type="submit" class="btn btn-primary">Simpan Parameter &amp; Terapkan ke Seluruh Tablet</button></div>
          </form>
        ` : tab === "alternate" ? `
          <form id="form-web-alt" class="form-grid form-grid-2" style="margin-top: 12px;">
            <div class="card">
              <div class="card-head"><h2 class="card-title">Pengganti GBM Tunggal Saat Cuti (2 GO sebagai Alternate GBM)</h2><span class="badge ${st.alternates.gbmCuti ? "badge-green" : "badge-amber"}">${st.alternates.gbmCuti ? "Aktif" : "Nonaktif"}</span></div>
              <label class="check-row" for="alt-gbm-on"><input id="alt-gbm-on" name="gbmCuti" type="checkbox" ${st.alternates.gbmCuti ? "checked" : ""}><span><strong>Aktifkan 2 GO sebagai Alternate GBM</strong> (keduanya tetap bertugas sebagai GO di kios masing-masing).</span></label>
              <div class="form-grid" style="margin-top: 10px;">
                <div class="field"><label for="alt-g1">Alternate GBM 1</label><input id="alt-g1" name="altGbm1" type="text" value="${escapeHtml(st.alternates.altGbm1)}"></div>
                <div class="field"><label for="alt-g2">Alternate GBM 2</label><input id="alt-g2" name="altGbm2" type="text" value="${escapeHtml(st.alternates.altGbm2)}"></div>
                <div class="form-grid form-grid-2">
                  <div class="field"><label for="alt-start">Tanggal Mulai</label><input id="alt-start" name="altStart" type="date" value="${escapeHtml(st.alternates.altStart)}"></div>
                  <div class="field"><label for="alt-end">Tanggal Berakhir Otomatis</label><input id="alt-end" name="altEnd" type="date" value="${escapeHtml(st.alternates.altEnd)}"></div>
                </div>
              </div>
              <div class="alert alert-amber" style="margin-top: 10px;"><strong>Aturan Kunci Sistem (Anti Self-Approval &amp; Anti Self-Reappraisal):</strong> Pengajuan yang ditaksir oleh GO-1 otomatis terkunci pada menu GBM milik GO-1 dan dialihkan ke GO-2 (atau GDH).</div>
            </div>
            <div class="card">
              <div class="card-head"><h2 class="card-title">Penugasan GO Pengganti Lintas Kios Saat GO Cuti</h2><span class="badge ${st.alternates.goCuti ? "badge-green" : "badge-amber"}">${st.alternates.goCuti ? "Aktif" : "Nonaktif"}</span></div>
              <label class="check-row" for="alt-go-on"><input id="alt-go-on" name="goCuti" type="checkbox" ${st.alternates.goCuti ? "checked" : ""}><span><strong>Aktifkan GO Pengganti Lintas Kios</strong> untuk menggantikan operasional sementara.</span></label>
              <div class="field" style="margin-top: 10px;"><label for="alt-go-name">Penugasan GO Pengganti</label><input id="alt-go-name" name="goPengganti" type="text" value="${escapeHtml(st.alternates.goPengganti)}"></div>
              <div class="alert alert-blue" style="margin-top: 10px;"><strong>Mekanisme Cetak A4 Tanpa Server Printer GitHub:</strong> Seluruh Tablet Android memakai menu cetak PDF standar Android (<em>Android Print Framework</em>) menuju printer Wi-Fi atau printer USB yang dibagikan lewat Windows Printer Sharing / IPP PC Admin.</div>
            </div>
            <div style="grid-column: 1 / -1;" class="actions-row"><button type="submit" class="btn btn-primary">Simpan Pengaturan Role Alternate</button></div>
          </form>
        ` : `
          <div class="form-grid form-grid-2" style="margin-top: 12px;">
            <div class="card">
              <h2 class="card-title" style="margin-bottom: 10px;">Matriks BWMP Resmi (Akumulasi per Nasabah)</h2>
              <div class="table-wrap"><table class="data-table tabular">
                <thead><tr><th>Jenjang Kewenangan</th><th>Batas Akumulasi</th><th>Status Q1 2027</th></tr></thead>
                <tbody>
                  <tr><td>GO (Nasabah Lama Normal, FTV Standar)</td><td>&lt;= ${rupiah(st.params.bwmpGo)}</td><td><span class="badge badge-green">Aktif</span></td></tr>
                  <tr><td>GBM / Alternate GBM</td><td>&lt;= ${rupiah(st.params.bwmpGbm)}</td><td><span class="badge badge-green">Aktif</span></td></tr>
                  <tr><td>GBC (Kosong -&gt; Alih ke GDH)</td><td>&lt;= ${rupiah(st.params.bwmpGdh)}</td><td><span class="badge badge-green">Aktif (Alih GDH)</span></td></tr>
                  <tr><td>FPIH atau FBRH (Kantor Pusat)</td><td>&gt; Rp 50 Jt - Rp 75 Jt</td><td><span class="badge badge-amber">Siap Tahap Ideal</span></td></tr>
                  <tr><td>FPIH dan FBRH / Direktur</td><td>&gt; Rp 75 Jt - Rp 100 Jt</td><td><span class="badge badge-amber">Siap Tahap Ideal</span></td></tr>
                </tbody>
              </table></div>
            </div>
            <div class="card">
              <h2 class="card-title" style="margin-bottom: 10px;">Saklar Cadangan Ketergantungan Eksternal</h2>
              <label class="check-row" for="sw-cmdm"><input id="sw-cmdm" type="checkbox" ${st.params.cmdmLocalEnabled ? "checked" : ""} data-action="toggle-param" data-key="cmdmLocalEnabled"><span><strong>Database Lokal CMDM Aktif</strong> (matikan untuk jalur cadangan koneksi CMDM lama bila izin DPO tertunda).</span></label>
              <label class="check-row" for="sw-sftp" style="margin-top: 8px;"><input id="sw-sftp" type="checkbox" ${st.params.t24AutoSftpEnabled ? "checked" : ""} data-action="toggle-param" data-key="t24AutoSftpEnabled"><span><strong>Pencairan Otomatis Folder SFTP T24 Aktif</strong> (auto-retry &amp; polling otomatis tanpa GOO/GOS).</span></label>
            </div>
          </div>
        `}
      </div>
    </section>`;
  }

  /* 2. TABLET ANDROID SO (12 Kolom Penuh) */
  function renderSO(st) {
    const tab = st.activeSubTab.so || "prospects";
    const officer = st.activeOfficer.so || "SO-1";
    const officerInfo = officer === "SO-1"
      ? { nik: "226MM001", nama: "Andi Saputra", jab: "Sales Officer (SO)", kf: "Kios Pasar Anyar" }
      : { nik: "226MM002", nama: "Budi Hartono", jab: "Sales Officer (SO)", kf: "Kios Pasar Anyar" };

    const filtered = st.prospects.filter((p) => {
      const q = UI.soSearch.trim().toLowerCase();
      if (!q) return true;
      return p.nama.toLowerCase().includes(q) || (p.nik && p.nik.includes(q));
    });

    const content = tab === "prospects" ? `
      <div class="card-alt"><div class="field"><label for="so-search">Cari Riwayat Calon Nasabah Kios (Nama / NIK)</label><input id="so-search" type="text" placeholder="Ketik nama atau 16 digit NIK..." value="${escapeHtml(UI.soSearch)}" data-action="so-search"></div></div>
      ${filtered.length === 0 ? `<div class="empty-state"><strong>Belum ada catatan yang cocok</strong><p>Ubah kata kunci pencarian atau tambah Canvassing baru.</p></div>` : filtered.map((p) => `
        <article class="card">
          <div class="card-head">
            <div><h3 class="card-title">${escapeHtml(p.nama)}</h3><p class="muted">${p.consent === "SETUJU" ? `NIK ${escapeHtml(p.nik)} | ${escapeHtml(p.hp)}` : "Data sensitif tidak disimpan (Menolak Consent - Memo CIS)"}</p></div>
            <span class="badge ${p.status.includes("Berhasil Cair") ? "badge-green" : p.consent === "SETUJU" ? "badge-orange" : "badge-amber"}">${escapeHtml(p.status)}</span>
          </div>
          <div class="kv-list">
            <div class="kv-row"><span class="kv-key">Kunjungan Tercatat</span><span class="kv-val">${p.visits.length} kali (SO Terakhir: ${escapeHtml(p.lastSo)})</span></div>
            <div class="kv-row"><span class="kv-key">Geotag Terakhir</span><span class="kv-val tabular">${escapeHtml(p.geotag)}</span></div>
          </div>
          <details style="margin-top: 8px;"><summary style="font-size: 0.82rem; font-weight: 700; color: var(--accent-text);">Lihat Riwayat Lintas SO (${p.visits.length})</summary>
            <ul class="check-list" style="margin-top: 6px; font-size: 0.8rem;">
              ${p.visits.map((v) => `<li><strong>Kunjungan ke-${v.ke} (${escapeHtml(v.tgl)}):</strong> ${escapeHtml(v.so)} - ${escapeHtml(v.hasil)} [GPS ${escapeHtml(v.geotag)}]</li>`).join("")}
            </ul>
          </details>
          <div class="actions-row">
            ${p.consent === "MENOLAK" ? `<button type="button" class="btn btn-primary btn-sm" data-action="so-upgrade" data-id="${p.id}">Tawarkan Ulang (Upgrade Consent)</button>` : ""}
            <button type="button" class="btn btn-sm" data-action="so-open-followup" data-id="${p.id}">${UI.soFollowUpId === p.id ? "Tutup Form Follow-Up" : "Catat Follow-Up + Geotag"}</button>
          </div>
          ${UI.soFollowUpId === p.id ? `
            <form class="card-alt form-grid" style="margin-top: 10px;" data-form="so-followup" data-id="${p.id}">
              <h4 class="card-title" style="font-size: 0.86rem;">Form Follow-Up Lintas SO + Geotag</h4>
              <div class="field"><label for="fu-hasil-${p.id}">Hasil Follow-Up *</label>
                <select id="fu-hasil-${p.id}" data-so-fu="hasil">
                  <option value="BERMINAT" ${UI.soFollowUp.hasil === "BERMINAT" ? "selected" : ""}>Berminat / Jadwalkan Datang ke Kios</option>
                  <option value="PIKIR" ${UI.soFollowUp.hasil === "PIKIR" ? "selected" : ""}>Masih Pikir-Pikir</option>
                  <option value="MENOLAK" ${UI.soFollowUp.hasil === "MENOLAK" ? "selected" : ""}>Menolak / Belum Berminat</option>
                </select>
              </div>
              ${UI.soFollowUp.hasil === "BERMINAT" ? `<div class="field"><label for="fu-tgl-${p.id}">Rencana Kedatangan ke Kios</label><input id="fu-tgl-${p.id}" type="date" value="${escapeHtml(UI.soFollowUp.tglRencana)}" data-so-fu="tglRencana"></div>` : ""}
              ${UI.soFollowUp.hasil === "MENOLAK" ? `<div class="field"><label for="fu-alasan-${p.id}">Alasan Menolak *</label>
                <select id="fu-alasan-${p.id}" data-so-fu="alasanTolak">
                  <option value="Belum butuh dana saat ini" ${UI.soFollowUp.alasanTolak === "Belum butuh dana saat ini" ? "selected" : ""}>Belum butuh dana saat ini</option>
                  <option value="Tawaran dirasa terlalu rendah" ${UI.soFollowUp.alasanTolak === "Tawaran dirasa terlalu rendah" ? "selected" : ""}>Tawaran dirasa terlalu rendah</option>
                  <option value="Sudah menggadai di lembaga lain" ${UI.soFollowUp.alasanTolak === "Sudah menggadai di lembaga lain" ? "selected" : ""}>Sudah menggadai di lembaga lain</option>
                  <option value="Keberatan biaya Mu'nah atau administrasi" ${UI.soFollowUp.alasanTolak === "Keberatan biaya Mu'nah atau administrasi" ? "selected" : ""}>Keberatan biaya Mu'nah atau administrasi</option>
                </select>
              </div>` : ""}
              <div class="field"><label for="fu-cat-${p.id}">Catatan Tindak Lanjut *</label><textarea id="fu-cat-${p.id}" required placeholder="Contoh: Nasabah setuju datang ke Kios Pasar Anyar besok pagi membawa kalung 22K." data-so-fu="catatan">${escapeHtml(UI.soFollowUp.catatan)}</textarea></div>
              <label class="check-row" for="fu-gps-${p.id}"><input id="fu-gps-${p.id}" type="checkbox" ${UI.soFollowUp.gpsMock ? "checked" : ""} data-so-fu="gpsMock"><span>Simulasi GPS Mati / Lokasi Palsu (untuk uji blokir simpan Follow-Up)</span></label>
              <div class="actions-row">
                <button type="submit" class="btn btn-primary btn-sm">Simpan Follow-Up + Geotag GPS</button>
                <button type="button" class="btn btn-sm" data-action="so-close-followup">Batal</button>
              </div>
            </form>
          ` : ""}
        </article>
      `).join("")}
    ` : tab === "canvassing" ? `
      <div class="card">
        <div class="card-head"><h3 class="card-title">Form Canvassing 12 Kolom (Auto Petugas)</h3></div>
        <div class="actions-row" style="margin-bottom: 10px;">
          <button type="button" class="btn btn-sm" data-action="so-preset" data-preset="setuju">Isi Cepat: Setuju Consent</button>
          <button type="button" class="btn btn-sm btn-amber" data-action="so-preset" data-preset="tolak">Isi Cepat: Tolak (Memo CIS)</button>
          <button type="button" class="btn btn-sm" data-action="so-preset" data-preset="autolink">Isi Cepat: Uji Auto-Link NIK</button>
        </div>
        <form id="form-so-canvass" class="form-grid">
          <div class="card-alt"><div class="kv-list" style="font-size: 0.8rem;">
            <div class="kv-row"><span class="kv-key">1. NIK Petugas</span><span class="kv-val">${officerInfo.nik} (Otomatis)</span></div>
            <div class="kv-row"><span class="kv-key">2. Nama Petugas</span><span class="kv-val">${officerInfo.nama} (Otomatis)</span></div>
            <div class="kv-row"><span class="kv-key">3. Jabatan</span><span class="kv-val">${officerInfo.jab} (Otomatis)</span></div>
            <div class="kv-row"><span class="kv-key">4. Tanggal Canvassing</span><span class="kv-val">${st.params.stleDate} (Otomatis)</span></div>
            <div class="kv-row"><span class="kv-key">5. Lokasi KF Gadai</span><span class="kv-val">${officerInfo.kf} (Otomatis)</span></div>
          </div></div>
          <div class="field"><label for="so-consent">Gerbang Persetujuan Data Pribadi (Consent UU PDP)</label>
            <select id="so-consent" data-so-field="consent">
              <option value="SETUJU" ${UI.soForm.consent === "SETUJU" ? "selected" : ""}>Setuju Consent (12 Kolom Wajib)</option>
              <option value="MENOLAK" ${UI.soForm.consent === "MENOLAK" ? "selected" : ""}>Menolak Consent (Memo CIS: Hanya Nama + Alasan + Geotag)</option>
            </select>
          </div>
          <div class="field"><label for="so-nama">6. Nama Nasabah Potensi *</label><input id="so-nama" type="text" required placeholder="Contoh: Ibu Kartika" value="${escapeHtml(UI.soForm.nama)}" data-so-field="nama"></div>
          ${UI.soForm.consent === "SETUJU" ? `
            <div class="field"><label for="so-alamat">7. Lokasi / Alamat Nasabah *</label><input id="so-alamat" type="text" required placeholder="Alamat lengkap sesuai KTP" value="${escapeHtml(UI.soForm.alamat)}" data-so-field="alamat"></div>
            <div class="field"><label for="so-kerja">8. Pekerjaan Nasabah *</label><input id="so-kerja" type="text" required placeholder="Contoh: Pedagang Sayur" value="${escapeHtml(UI.soForm.pekerjaan)}" data-so-field="pekerjaan"></div>
            <div class="field"><label for="so-hp">9. Nomor Telepon Nasabah *</label><input id="so-hp" type="tel" required placeholder="08xxxxxxxxxx" value="${escapeHtml(UI.soForm.hp)}" data-so-field="hp"></div>
            <div class="field"><label for="so-nik">10. NIK KTP (16 Digit - Auto-Link bila sama) *</label><input id="so-nik" type="text" maxlength="16" required placeholder="16 digit NIK KTP" value="${escapeHtml(UI.soForm.nik)}" data-so-field="nik"></div>
            <div class="field"><label>11. Foto dengan Calon Nasabah (Kamera Langsung + Geotag) *</label><button type="button" class="btn btn-sm ${UI.soForm.photoTaken ? "btn-success" : ""}" data-action="so-take-photo">${UI.soForm.photoTaken ? "Foto Kamera + Geotag Tercatat (-6.5973, 106.8062)" : "Ambil Foto dengan Calon Nasabah (Kamera Langsung)"}</button></div>
            <div class="field"><label for="so-minat">12. Apakah Nasabah Berminat Gadai Emas? *</label><select id="so-minat" data-so-field="minat"><option value="YA" ${UI.soForm.minat === "YA" ? "selected" : ""}>Ya (Masuk Tab Prospek SO di Admin Kios)</option><option value="TIDAK" ${UI.soForm.minat === "TIDAK" ? "selected" : ""}>Tidak (Simpan Riwayat untuk Follow-Up)</option></select></div>
            ${UI.soForm.minat === "TIDAK" ? `<div class="field"><label for="so-alasan-tidak">Alasan Menolak / Belum Berminat *</label><select id="so-alasan-tidak" data-so-field="alasanTolak">
              <option value="Belum butuh dana saat ini" ${UI.soForm.alasanTolak === "Belum butuh dana saat ini" ? "selected" : ""}>Belum butuh dana saat ini</option>
              <option value="Tawaran dirasa terlalu rendah" ${UI.soForm.alasanTolak === "Tawaran dirasa terlalu rendah" ? "selected" : ""}>Tawaran dirasa terlalu rendah</option>
              <option value="Sudah menggadai di lembaga lain" ${UI.soForm.alasanTolak === "Sudah menggadai di lembaga lain" ? "selected" : ""}>Sudah menggadai di lembaga lain</option>
              <option value="Menunggu diskusi dengan pasangan / keluarga" ${UI.soForm.alasanTolak === "Menunggu diskusi dengan pasangan / keluarga" ? "selected" : ""}>Menunggu diskusi dengan pasangan / keluarga</option>
            </select></div>` : ""}
            <div class="field"><label for="so-catatan">Catatan Kunjungan (Opsional)</label><textarea id="so-catatan" placeholder="Contoh: Perkiraan emas yang dimiliki, waktu terbaik untuk dihubungi ulang..." data-so-field="catatan">${escapeHtml(UI.soForm.catatan)}</textarea></div>
          ` : `
            <div class="alert alert-amber">Sesuai <strong>Memo CIS</strong>, kolom Alamat, Pekerjaan, No. Telepon, NIK KTP, dan Foto disembunyikan dan tidak dikumpulkan saat calon nasabah menolak Consent.</div>
            <div class="field"><label for="so-alasan">Alasan Menolak (Terstruktur) *</label><select id="so-alasan" data-so-field="alasanTolak">
              <option value="Belum butuh dana saat ini" ${UI.soForm.alasanTolak === "Belum butuh dana saat ini" ? "selected" : ""}>Belum butuh dana saat ini</option>
              <option value="Tawaran dirasa terlalu rendah" ${UI.soForm.alasanTolak === "Tawaran dirasa terlalu rendah" ? "selected" : ""}>Tawaran dirasa terlalu rendah</option>
              <option value="Sudah menggadai di lembaga lain" ${UI.soForm.alasanTolak === "Sudah menggadai di lembaga lain" ? "selected" : ""}>Sudah menggadai di lembaga lain</option>
              <option value="Menolak memberi data pribadi" ${UI.soForm.alasanTolak === "Menolak memberi data pribadi" ? "selected" : ""}>Menolak memberi data pribadi</option>
            </select></div>
            <div class="field"><label for="so-catatan-tolak">Catatan Kunjungan (Opsional)</label><textarea id="so-catatan-tolak" placeholder="Catatan singkat kunjungan lapangan tanpa data pribadi sensitif..." data-so-field="catatan">${escapeHtml(UI.soForm.catatan)}</textarea></div>
          `}
          <label class="check-row" for="so-gps-mock"><input id="so-gps-mock" type="checkbox" ${UI.soForm.gpsMock ? "checked" : ""} data-action="so-toggle-mockgps"><span>Simulasi GPS Mati / Lokasi Palsu (untuk uji blokir simpan)</span></label>
          <button type="submit" class="btn btn-primary btn-block">Simpan Canvassing + Rekam Geotag</button>
        </form>
      </div>
    ` : renderCalculatorCard(st, "Simulasi Gadai Emas (Tablet SO)");

    return {
      headerTitle: `Tablet SO - ${officerInfo.nama}`,
      officerSwitch: `<div class="actions-row" style="margin-top:0;">
        <button type="button" class="btn btn-sm ${officer === "SO-1" ? "btn-primary" : ""}" data-action="switch-officer" data-role="so" data-val="SO-1">SO-1: Andi</button>
        <button type="button" class="btn btn-sm ${officer === "SO-2" ? "btn-primary" : ""}" data-action="switch-officer" data-role="so" data-val="SO-2">SO-2: Budi</button>
      </div>`,
      content,
      bottomNav: [
        { id: "prospects", label: `Prospek (${st.prospects.length})` },
        { id: "canvassing", label: "+ Canvassing" },
        { id: "simulasi", label: "Simulasi" },
      ],
      guide: `<h2>Peran Tablet Android: Sales Officer (SO)</h2>
        <p class="muted">Tiket <strong>GDE-V2-02</strong> (Deploy 1). Lengkap 12 kolom Canvassing, Gerbang Consent Memo CIS, Riwayat Lintas SO, Auto-Link NIK, Follow-Up Geotag, dan Simulasi.</p>`,
    };
  }

  /* 3. TABLET ANDROID ADMIN KIOS (Formulir 7 Seksi LENGKAP 60+ Kolom!) */
  function renderAdmin(st) {
    const tab = st.activeSubTab.admin || "worklist";
    const isD2 = st.deployMode === 2;
    const morningLocked = isD2 && st.morning.coverInStatus !== "DITERIMA";
    const readyProspek = st.prospects.filter((p) => p.consent === "SETUJU" && p.minat === "YA" && !p.pulledByAdmin);

    if (tab === "kas" && isD2 && window.GadaiDeploy2) return window.GadaiDeploy2.renderAdminKas(st);

    const worklistContent = UI.adminFormOpen ? renderAdminFormFull(st) : `
      ${morningLocked ? `<div class="alert alert-red"><strong>Pengajuan Baru Terkunci (Deploy 2):</strong> Modal kas <strong>Cover In Pagi</strong> dari GO belum dikonfirmasi diterima. Buka tab <strong>Kas Kios</strong> setelah GO menyerahkan modal pagi.</div>` : ""}
      ${isD2 && !morningLocked && !st.morning.gbmApprovedPhotos ? `<div class="alert alert-amber"><strong>Peringatan Kesiapan Pagi:</strong> 3 foto kesiapan kios pagi belum disetujui GBM. Layanan kios tetap dapat berjalan.</div>` : ""}
      <div class="actions-row" style="margin-top:0;">
        <button type="button" class="btn btn-primary" ${morningLocked ? "disabled" : ""} data-action="admin-new-form">+ Pengajuan Walk-In Baru (7 Seksi Lengkap)</button>
      </div>
      <div class="filter-tabs" role="tablist" aria-label="Filter Tabel Kerja Admin Kios">
        <button type="button" class="ftab" aria-pressed="${st.adminFilter === "PROSPEK_SO"}" data-action="admin-filter" data-val="PROSPEK_SO">Prospek SO (${readyProspek.length})</button>
        <button type="button" class="ftab" aria-pressed="${st.adminFilter === "PERLU_AKSI"}" data-action="admin-filter" data-val="PERLU_AKSI">Perlu Aksi (${st.applications.filter((a) => a.status === "SIAP_SERAH_TUNAI" || a.status === "PERBAIKAN_ADMIN").length})</button>
        <button type="button" class="ftab" aria-pressed="${st.adminFilter === "MENUNGGU"}" data-action="admin-filter" data-val="MENUNGGU">Menunggu (${st.applications.filter((a) => ["MENUNGGU_GO", "MENUNGGU_GBM", "MENUNGGU_GDH", "SIAP_AKAD", "MENUNGGU_SFTP_T24", "ALERT_TIM_T24", "BERHASIL_CAIR_GO"].includes(a.status)).length})</button>
        <button type="button" class="ftab" aria-pressed="${st.adminFilter === "SELESAI"}" data-action="admin-filter" data-val="SELESAI">Selesai (${st.applications.filter((a) => ["SIAP_KIRIM_SORE", "IN_TRANSIT_KFO", "MENUNGGU_REAPPRAISAL", "SIAP_SIMPAN_GOO", "MENUNGGU_DUAL_GOS", "TERSIMPAN_BRANKAS", "BATAL_RIPLAY", "DITOLAK_BWMP"].includes(a.status)).length})</button>
      </div>
      ${renderAdminTable(st, readyProspek, morningLocked)}
    `;

    return {
      headerTitle: "Tablet Admin Kios - Pasar Anyar",
      officerSwitch: `<span class="badge badge-blue">1 APK Tablet Android | Formulir 7 Seksi Lengkap (FPR &amp; FPQ)</span>`,
      content: tab === "simulasi" ? renderCalculatorCard(st, "Simulasi Gadai Emas (Admin Kios)") : worklistContent,
      bottomNav: [{ id: "worklist", label: "Kerja Kios" }, ...(isD2 ? [{ id: "kas", label: "Kas Kios" }] : []), { id: "simulasi", label: "Simulasi" }],
      guide: `<h2>Peran Tablet Android: Admin Kios</h2>
        <p class="muted">Tiket <strong>GDE-V2-03</strong> &amp; <strong>GDE-V2-08</strong> (Deploy 1)${isD2 ? " + <strong>GDE-V2-09 &amp; 10</strong> (Deploy 2)" : ""}.</p>
        <ul class="check-list">
          <li><strong>Formulir 7 Seksi Lengkap:</strong> Data Diri (21 kolom + Domisili + Alamat T24 35 huruf), Data Pasangan (14 kolom), Data Pekerjaan (14 kolom), Data Keuangan &amp; Account Inquiry BI-FAST, Lampiran Dokumen, No. Blanko SBR, dan Kode Pemasar.</li>
          <li><strong>Nasabah Lama vs Baru:</strong> Untuk Nasabah Lama, Seksi 1 terkunci otomatis dari CMDM Lokal; Seksi 2-3 terisi untuk konfirmasi; Seksi 4-7 diisi baru.</li>
          <li><strong>Tab Prospek SO:</strong> Pilih tab <em>Prospek SO</em> di tabel utama lalu klik <em>Proses</em> untuk langsung mengisi data prospek SO.</li>
        </ul>`,
    };
  }

  function renderAdminTable(st, readyProspek, morningLocked) {
    if (st.adminFilter === "PROSPEK_SO") {
      if (readyProspek.length === 0) return `<div class="empty-state"><strong>Tidak ada prospek baru dari SO</strong><p>Buat Canvassing berminat di peran SO, maka datanya langsung muncul pada tab ini.</p></div>`;
      return readyProspek.map((p) => `<article class="card">
        <div class="card-head">
          <div><h3 class="card-title">${escapeHtml(p.nama)}</h3><p class="muted">NIK ${escapeHtml(p.nik)} | ${escapeHtml(p.pekerjaan)}</p></div>
          <span class="badge badge-orange">Prospek SO</span>
        </div>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-key">SO Terakhir (Kode Pemasar)</span><span class="kv-val">${escapeHtml(p.lastSo)}</span></div>
          <div class="kv-row"><span class="kv-key">Geotag Canvassing</span><span class="kv-val tabular">${escapeHtml(p.geotag)}</span></div>
        </div>
        <div class="actions-row"><button type="button" class="btn btn-primary btn-sm" ${morningLocked ? "disabled" : ""} data-action="admin-pull-so" data-id="${p.id}">Proses ke Formulir 7 Seksi Lengkap</button></div>
      </article>`).join("");
    }
    const list = st.applications.filter((a) => {
      if (st.adminFilter === "PERLU_AKSI") return a.status === "SIAP_SERAH_TUNAI" || a.status === "PERBAIKAN_ADMIN";
      if (st.adminFilter === "MENUNGGU") return ["MENUNGGU_GO", "MENUNGGU_GBM", "MENUNGGU_GDH", "SIAP_AKAD", "MENUNGGU_SFTP_T24", "ALERT_TIM_T24", "BERHASIL_CAIR_GO"].includes(a.status);
      return ["SIAP_KIRIM_SORE", "IN_TRANSIT_KFO", "MENUNGGU_REAPPRAISAL", "SIAP_SIMPAN_GOO", "MENUNGGU_DUAL_GOS", "TERSIMPAN_BRANKAS", "BATAL_RIPLAY", "DITOLAK_BWMP"].includes(a.status);
    });
    if (list.length === 0) return `<div class="empty-state"><strong>Belum ada berkas pada filter ini</strong><p>Pilih tab Prospek SO atau buat pengajuan Walk-In baru.</p></div>`;
    return list.map((a) => `<article class="card">
      <div class="card-head">
        <div><h3 class="card-title">${escapeHtml(a.nama)}</h3><p class="muted">${escapeHtml(a.id)} | SBR ${escapeHtml(a.sbrNo)}</p></div>
        ${statusBadge(a.status)}
      </div>
      <div class="kv-list tabular">
        <div class="kv-row"><span class="kv-key">Metode &amp; Plafon</span><span class="kv-val">${escapeHtml(a.metodeCair)} | ${a.plafon ? rupiah(a.plafon) : "Belum ditaksir"}</span></div>
        <div class="kv-row"><span class="kv-key">Sumber / Kode Pemasar</span><span class="kv-val">${escapeHtml(a.sumberSo)} (${escapeHtml(a.kodePemasar)})</span></div>
      </div>
      ${a.returnReason ? `<div class="alert alert-red" style="margin-top:8px;"><strong>Catatan Pengembalian GO:</strong> ${escapeHtml(a.returnReason)}</div>` : ""}
      <div class="actions-row">
        <button type="button" class="btn btn-sm" data-action="print-doc" data-doc="FPQ" data-id="${a.id}">Cetak PDF A4</button>
        ${a.status === "PERBAIKAN_ADMIN" ? `<button type="button" class="btn btn-primary btn-sm" data-action="admin-fix-return" data-id="${a.id}">Perbaiki &amp; Cetak Ulang</button>` : ""}
        ${a.status === "SIAP_SERAH_TUNAI" ? `<button type="button" class="btn btn-primary btn-sm" data-action="admin-open-cash-handover" data-id="${a.id}">${UI.adminCashHandoverId === a.id ? "Tutup Form Serah Tunai" : "Buka Form Serah Tunai (Kamera Tablet)"}</button>` : ""}
      </div>
      ${a.status === "SIAP_SERAH_TUNAI" && UI.adminCashHandoverId === a.id ? `
        <div class="card-alt form-grid" style="margin-top: 10px;">
          <h4 class="card-title" style="font-size: 0.88rem;">Form Serah Terima Uang Tunai ke Nasabah (${escapeHtml(a.sbrNo)})</h4>
          <div class="kv-list tabular">
            <div class="kv-row"><span class="kv-key">Nama Nasabah &amp; NIK</span><span class="kv-val">${escapeHtml(a.nama)} (${escapeHtml(a.nik)})</span></div>
            <div class="kv-row"><span class="kv-key">Nominal Tunai Diserahkan</span><span class="kv-val" style="color: var(--accent-text);"><strong>${rupiah(a.plafon)}</strong></span></div>
          </div>
          <label class="check-row" for="ch-ktp-${a.id}">
            <input id="ch-ktp-${a.id}" type="checkbox" ${UI.adminCashHandover.ktpSbrOk ? "checked" : ""} data-ch="ktpSbrOk">
            <span>Nasabah hadir membawa e-KTP asli dan lembar SBR asli (<strong>${escapeHtml(a.sbrNo)}</strong>) berstempel DIBAYAR dari GO.</span>
          </label>
          <label class="check-row" for="ch-uang-${a.id}">
            <input id="ch-uang-${a.id}" type="checkbox" ${UI.adminCashHandover.uangDihitungOk ? "checked" : ""} data-ch="uangDihitungOk">
            <span>Uang tunai sebesar <strong>${rupiah(a.plafon)}</strong> telah dihitung bersama nasabah dan diserahkan penuh.</span>
          </label>
          <div class="actions-row">
            <button type="button" class="btn btn-sm ${UI.adminCashHandover.photoTaken ? "btn-success" : ""}" data-action="admin-cash-photo">${UI.adminCashHandover.photoTaken ? "Foto Kamera Langsung (Nasabah + Uang + SBR) OK" : "Ambil Foto Kamera Langsung Tablet (Nasabah + Uang + SBR)"}</button>
          </div>
          ${UI.adminCashHandover.photoTaken ? `<div class="photo-grid"><div class="photo-card">${svgProof("Bukti Serah Tunai Nasabah", `${a.nama} | ${a.sbrNo} | ${rupiah(a.plafon)}`, "#14532D")}<div class="photo-cap">Kamera Langsung Tablet Admin</div></div></div>` : ""}
          <div class="actions-row">
            <button type="button" class="btn btn-primary btn-sm" ${!UI.adminCashHandover.ktpSbrOk || !UI.adminCashHandover.uangDihitungOk || !UI.adminCashHandover.photoTaken ? "disabled" : ""} data-action="admin-cash-handover" data-id="${a.id}">Konfirmasi Serah Tunai &amp; Simpan Bukti Foto</button>
            <button type="button" class="btn btn-sm" data-action="admin-close-cash-handover">Batal</button>
          </div>
        </div>
      ` : ""}
    </article>`).join("");
  }

  function renderAdminFormFull(st) {
    const d = UI.adminDraft;
    const s1 = d.dataDiri;
    const s2 = d.dataPasangan;
    const s3 = d.dataPekerjaan;
    const s4 = d.dataKeuangan;
    const s5 = d.lampiran;
    const ro = d.isExisting ? "disabled" : "";
    const alamatT24 = (s1.alamatKtp || "").slice(0, 35);
    const inq = d.inquiry;
    const blockedAccount = inq && (inq.isEmployee || inq.usedMultiple);
    const sv = d.savedSections || {};
    const openAttr = (isDef) => (d.openAll7 || isDef ? "open" : "");

    return `<div class="card">
      <div class="card-head">
        <h3 class="card-title">Formulir 7 Seksi Lengkap ${d.fromProspectId ? "(Ditarik dari Prospek SO)" : "(Walk-In Kios)"}</h3>
        <div class="actions-row" style="margin-top:0;">
          <button type="button" class="btn btn-sm" data-action="admin-toggle-open7">${d.openAll7 ? "Tutup Sebagian Seksi" : "Buka Semua 7 Seksi"}</button>
          <button type="button" class="btn btn-sm" data-action="admin-cancel-form">Tutup</button>
        </div>
      </div>
      <div class="actions-row" style="margin-bottom: 10px;">
        <button type="button" class="btn btn-sm" data-action="admin-preset" data-preset="baru">Isi Cepat: Nasabah Baru (7 Seksi)</button>
        <button type="button" class="btn btn-sm" data-action="admin-preset" data-preset="lama10">Uji Nasabah Lama &lt;= 10 Jt (S4-7 Kosong)</button>
        <button type="button" class="btn btn-sm btn-amber" data-action="admin-preset" data-preset="bedanama">Isi Cepat: BI-FAST Beda Nama</button>
        <button type="button" class="btn btn-sm btn-amber" data-action="admin-preset" data-preset="highrisk">Isi Cepat: Risiko Tinggi (EDD)</button>
        <button type="button" class="btn btn-sm btn-danger" data-action="admin-preset" data-preset="over50">Isi Cepat: Akumulasi &gt; 50 Jt</button>
      </div>

      <form id="form-admin-7part" class="form-grid">
        <label class="check-row" for="adm-uupdp">
          <input id="adm-uupdp" type="checkbox" ${d.consentUupdp ? "checked" : ""} data-adm="consentUupdp">
          <span><strong>Wajib Consent UU PDP:</strong> Nasabah menyetujui pemrosesan data pribadi (Admin Kios dilarang memegang fisik emas).</span>
        </label>

        <div class="form-grid form-grid-2">
          <div class="field"><label for="adm-nik">NIK KTP (16 Digit) *</label><input id="adm-nik" type="text" maxlength="16" ${!d.consentUupdp ? "disabled" : ""} value="${escapeHtml(s1.nik)}" placeholder="Centang UU PDP dulu" data-sec="dataDiri" data-field="nik"></div>
          <div class="field" style="justify-content: flex-end;"><button type="button" class="btn btn-sm" ${!d.consentUupdp ? "disabled" : ""} data-action="admin-check-dukcapil">Cek Dukcapil &amp; ${st.params.cmdmLocalEnabled ? "CMDM Lokal" : "CMDM Pusat"}</button></div>
        </div>

        ${d.dukcapilChecked ? `<div class="alert ${d.highRisk ? "alert-amber" : "alert-green"}">
          <strong>Lolos Dukcapil</strong> (biaya mandiri terpisah dari Tepat Imbang) | <strong>${st.params.cmdmLocalEnabled ? "Database Lokal CMDM" : "CMDM Cadangan"}:</strong>
          ${d.isExisting ? `<strong>Nasabah Lama</strong> (${escapeHtml(d.cif)} | Rek ${escapeHtml(d.rekeningAktif)}) - <strong>Seksi 1</strong> terkunci read-only; <strong>Seksi 2-3</strong> terisi untuk konfirmasi/perubahan; <strong>Seksi 4 s.d. 7</strong> kosong untuk diisi baru (tanpa cetak FPR).` : "<strong>Nasabah Baru</strong> (Cetak FPR + FPQ)"}
          | Risiko: <strong>${d.highRisk ? "RISIKO TINGGI (Form Hasil EDD Otomatis di GO)" : "Normal"}</strong>${d.existingActiveLoan > 0 ? ` | Gadai Aktif T24: <strong>${rupiah(d.existingActiveLoan)}</strong>` : ""}
          ${d.isExisting ? `<div class="actions-row"><button type="button" class="btn btn-primary btn-sm" data-action="admin-fill-s47">Isi Cepat Seksi 4-7 Kosong &amp; Konfirmasi Seksi 2-3</button></div>` : ""}
        </div>` : ""}

        <!-- SEKSI 1: DATA DIRI NASABAH (21+ Kolom) -->
        <details class="acc-item" ${openAttr(true)}>
          <summary><span>1. Data Diri Nasabah</span><span class="badge ${d.isExisting ? "badge-blue" : sv.s1 ? "badge-green" : "badge-orange"}">${d.isExisting ? "Terkunci Read-Only (CIF Lama)" : sv.s1 ? "Tersimpan" : "Wajib Lengkap"}</span></summary>
          <div class="acc-body">
            ${d.isExisting ? `<div class="alert alert-blue">Data Diri Nasabah ditarik otomatis dari Database Lokal CMDM (${escapeHtml(d.cif)}) dan terkunci (read-only).</div>` : ""}
            <div class="form-grid form-grid-2">
              <div class="field"><label for="s1-namaktp">Nama Sesuai KTP *</label><input id="s1-namaktp" type="text" required ${ro} value="${escapeHtml(s1.namaKtp)}" data-sec="dataDiri" data-field="namaKtp"></div>
              <div class="field"><label for="s1-namalengkap">Nama Lengkap (Tanpa Singkatan) *</label><input id="s1-namalengkap" type="text" required ${ro} value="${escapeHtml(s1.namaLengkap)}" data-sec="dataDiri" data-field="namaLengkap"></div>
              <div class="field"><label for="s1-tmplahir">Tempat Lahir *</label><input id="s1-tmplahir" type="text" ${ro} value="${escapeHtml(s1.tempatLahir)}" data-sec="dataDiri" data-field="tempatLahir"></div>
              <div class="field"><label for="s1-tgllahir">Tanggal Lahir *</label><input id="s1-tgllahir" type="date" ${ro} value="${escapeHtml(s1.tglLahir)}" data-sec="dataDiri" data-field="tglLahir"></div>
              <div class="field"><label for="s1-jk">Jenis Kelamin *</label><select id="s1-jk" ${ro} data-sec="dataDiri" data-field="jk">${optHtml(OPTIONS.jk, s1.jk)}</select></div>
              <div class="field"><label for="s1-ibu">Nama Gadis Ibu Kandung *</label><input id="s1-ibu" type="text" ${ro} value="${escapeHtml(s1.ibuKandung)}" data-sec="dataDiri" data-field="ibuKandung"></div>
              <div class="field"><label for="s1-status">Status Pernikahan *</label><select id="s1-status" ${ro} data-sec="dataDiri" data-field="statusNikah">${optHtml(OPTIONS.statusNikah, s1.statusNikah)}</select></div>
              <div class="field"><label for="s1-hp">Nomor Handphone (Aktif) *</label><input id="s1-hp" type="tel" required ${ro} value="${escapeHtml(s1.hp)}" data-sec="dataDiri" data-field="hp"></div>
              <div class="field"><label for="s1-agama">Agama *</label><select id="s1-agama" ${ro} data-sec="dataDiri" data-field="agama">${optHtml(OPTIONS.agama, s1.agama)}</select></div>
              <div class="field"><label for="s1-pend">Pendidikan Terakhir *</label><select id="s1-pend" ${ro} data-sec="dataDiri" data-field="pendidikan">${optHtml(OPTIONS.pendidikan, s1.pendidikan)}</select></div>
              <div class="field"><label for="s1-npwp">NPWP (Opsional)</label><input id="s1-npwp" type="text" ${ro} value="${escapeHtml(s1.npwp)}" data-sec="dataDiri" data-field="npwp"></div>
              <div class="field"><label for="s1-tanggungan">Jumlah Tanggungan *</label><input id="s1-tanggungan" type="number" min="0" ${ro} value="${escapeHtml(s1.jumlahTanggungan)}" data-sec="dataDiri" data-field="jumlahTanggungan"></div>
            </div>
            <div class="field">
              <label for="s1-alamat">Alamat Sesuai KTP (Tersimpan Utuh di Aplikasi) *</label>
              <input id="s1-alamat" type="text" required ${ro} value="${escapeHtml(s1.alamatKtp)}" data-sec="dataDiri" data-field="alamatKtp">
              <span class="field-hint">Pratinjau Alamat Kirim T24 (maks. 35 huruf): <strong>"${escapeHtml(alamatT24)}"</strong> (${alamatT24.length}/35)</span>
            </div>
            <div class="form-grid form-grid-2">
              <div class="field"><label for="s1-prov">Provinsi KTP *</label><select id="s1-prov" ${ro} data-sec="dataDiri" data-field="provinsiKtp">${optHtml(OPTIONS.provinsi, s1.provinsiKtp)}</select></div>
              <div class="field"><label for="s1-kota">Kota / Kabupaten KTP *</label><input id="s1-kota" type="text" ${ro} value="${escapeHtml(s1.kotaKtp)}" data-sec="dataDiri" data-field="kotaKtp"></div>
              <div class="field"><label for="s1-kec">Kecamatan KTP *</label><input id="s1-kec" type="text" ${ro} value="${escapeHtml(s1.kecamatanKtp)}" data-sec="dataDiri" data-field="kecamatanKtp"></div>
              <div class="field"><label for="s1-kel">Kelurahan KTP *</label><input id="s1-kel" type="text" ${ro} value="${escapeHtml(s1.kelurahanKtp)}" data-sec="dataDiri" data-field="kelurahanKtp"></div>
              <div class="field"><label for="s1-rt">RT / RW KTP *</label><div class="form-grid form-grid-2"><input id="s1-rt" type="text" placeholder="RT" ${ro} value="${escapeHtml(s1.rtKtp)}" data-sec="dataDiri" data-field="rtKtp"><input type="text" aria-label="RW KTP" placeholder="RW" ${ro} value="${escapeHtml(s1.rwKtp)}" data-sec="dataDiri" data-field="rwKtp"></div></div>
              <div class="field"><label for="s1-pos">Kode Pos KTP *</label><input id="s1-pos" type="text" ${ro} value="${escapeHtml(s1.kodePosKtp)}" data-sec="dataDiri" data-field="kodePosKtp"></div>
            </div>
            <label class="check-row" for="s1-domsama">
              <input id="s1-domsama" type="checkbox" ${ro} ${s1.domisiliSamaKtp ? "checked" : ""} data-sec="dataDiri" data-field="domisiliSamaKtp">
              <span>Alamat tinggal sama dengan alamat KTP</span>
            </label>
            ${!s1.domisiliSamaKtp ? `<div class="form-grid form-grid-2">
              <div class="field" style="grid-column: 1 / -1;"><label for="s1-domal">Alamat Tempat Tinggal (Domisili) *</label><input id="s1-domal" type="text" ${ro} placeholder="Alamat lengkap tempat tinggal saat ini" value="${escapeHtml(s1.alamatDomisili)}" data-sec="dataDiri" data-field="alamatDomisili"></div>
              <div class="field"><label for="s1-domprov">Provinsi Domisili *</label><select id="s1-domprov" ${ro} data-sec="dataDiri" data-field="provinsiDomisili">${optHtml(OPTIONS.provinsi, s1.provinsiDomisili)}</select></div>
              <div class="field"><label for="s1-domkota">Kota / Kabupaten Domisili *</label><input id="s1-domkota" type="text" ${ro} value="${escapeHtml(s1.kotaDomisili)}" data-sec="dataDiri" data-field="kotaDomisili"></div>
              <div class="field"><label for="s1-dompos">Kode Pos Domisili *</label><input id="s1-dompos" type="text" ${ro} value="${escapeHtml(s1.kodePosDomisili)}" data-sec="dataDiri" data-field="kodePosDomisili"></div>
            </div>` : ""}
            ${!d.isExisting ? `<div class="actions-row" style="justify-content:flex-end;"><button type="button" class="btn btn-primary btn-sm" data-action="admin-save-sec" data-sec-key="s1">Simpan Data Diri</button></div>` : ""}
          </div>
        </details>

        <!-- SEKSI 2: DATA DIRI PASANGAN (14 Kolom) -->
        <details class="acc-item" ${openAttr(d.isExisting)}>
          <summary><span>2. Data Diri Pasangan</span><span class="badge ${sv.s2 ? "badge-green" : d.isExisting ? "badge-amber" : "badge-orange"}">${s1.statusNikah !== "Menikah" ? "Tidak Wajib" : sv.s2 ? "Terkonfirmasi" : d.isExisting ? "Terisi Lama - Konfirmasi Nasabah" : "Wajib Lengkap"}</span></summary>
          <div class="acc-body">
            ${d.isExisting && s1.statusNikah === "Menikah" ? `<div class="alert alert-amber">Data pasangan dimuat dari CIF Lama. Konfirmasi ke nasabah apakah masih sama atau ubah jika ada pembaruan.</div>` : ""}
            ${s1.statusNikah !== "Menikah" ? `<p class="muted">Status perkawinan nasabah <strong>${escapeHtml(s1.statusNikah)}</strong>, Data Diri Pasangan tidak wajib diisi.</p>` : `
              <div class="form-grid form-grid-2">
                <div class="field"><label for="s2-nama">Nama Pasangan Sesuai KTP *</label><input id="s2-nama" type="text" value="${escapeHtml(s2.namaPasangan)}" data-sec="dataPasangan" data-field="namaPasangan"></div>
                <div class="field"><label for="s2-nik">No. KTP Pasangan (16 Digit) *</label><input id="s2-nik" type="text" maxlength="16" value="${escapeHtml(s2.nikPasangan)}" data-sec="dataPasangan" data-field="nikPasangan"></div>
                <div class="field"><label for="s2-tmp">Tempat Lahir Pasangan *</label><input id="s2-tmp" type="text" value="${escapeHtml(s2.tempatLahirPasangan)}" data-sec="dataPasangan" data-field="tempatLahirPasangan"></div>
                <div class="field"><label for="s2-tgl">Tanggal Lahir Pasangan *</label><input id="s2-tgl" type="date" value="${escapeHtml(s2.tglLahirPasangan)}" data-sec="dataPasangan" data-field="tglLahirPasangan"></div>
                <div class="field"><label for="s2-jk">Jenis Kelamin Pasangan *</label><select id="s2-jk" data-sec="dataPasangan" data-field="jkPasangan">${optHtml(OPTIONS.jk, s2.jkPasangan)}</select></div>
                <div class="field"><label for="s2-hp">No. HP Pasangan (Aktif) *</label><input id="s2-hp" type="tel" value="${escapeHtml(s2.hpPasangan)}" data-sec="dataPasangan" data-field="hpPasangan"></div>
                <div class="field"><label for="s2-prov">Provinsi *</label><select id="s2-prov" data-sec="dataPasangan" data-field="provinsiPasangan">${optHtml(OPTIONS.provinsi, s2.provinsiPasangan)}</select></div>
                <div class="field"><label for="s2-kota">Kota / Kabupaten *</label><input id="s2-kota" type="text" value="${escapeHtml(s2.kotaPasangan)}" data-sec="dataPasangan" data-field="kotaPasangan"></div>
                <div class="field"><label for="s2-kec">Kecamatan *</label><input id="s2-kec" type="text" value="${escapeHtml(s2.kecamatanPasangan)}" data-sec="dataPasangan" data-field="kecamatanPasangan"></div>
                <div class="field"><label for="s2-kel">Kelurahan *</label><input id="s2-kel" type="text" value="${escapeHtml(s2.kelurahanPasangan)}" data-sec="dataPasangan" data-field="kelurahanPasangan"></div>
                <div class="field"><label for="s2-rt">RT / RW *</label><div class="form-grid form-grid-2"><input id="s2-rt" type="text" placeholder="RT" value="${escapeHtml(s2.rtPasangan)}" data-sec="dataPasangan" data-field="rtPasangan"><input type="text" aria-label="RW Pasangan" placeholder="RW" value="${escapeHtml(s2.rwPasangan)}" data-sec="dataPasangan" data-field="rwPasangan"></div></div>
                <div class="field"><label for="s2-pos">Kode Pos *</label><input id="s2-pos" type="text" value="${escapeHtml(s2.kodePosPasangan)}" data-sec="dataPasangan" data-field="kodePosPasangan"></div>
              </div>
              <div class="field"><label for="s2-alamat">Alamat Sesuai KTP Pasangan *</label><input id="s2-alamat" type="text" value="${escapeHtml(s2.alamatPasangan)}" data-sec="dataPasangan" data-field="alamatPasangan"></div>
              <div class="actions-row" style="justify-content:flex-end;"><button type="button" class="btn btn-primary btn-sm" data-action="admin-save-sec" data-sec-key="s2">${d.isExisting ? "Konfirmasi &amp; Simpan Pasangan" : "Simpan Data Pasangan"}</button></div>
            `}
          </div>
        </details>

        <!-- SEKSI 3: DATA PEKERJAAN (14 Kolom) -->
        <details class="acc-item" ${openAttr(false)}>
          <summary><span>3. Data Pekerjaan</span><span class="badge ${sv.s3 ? "badge-green" : d.isExisting ? "badge-amber" : "badge-orange"}">${sv.s3 ? "Terkonfirmasi" : d.isExisting ? "Terisi Lama - Konfirmasi Nasabah" : "Wajib Lengkap"}</span></summary>
          <div class="acc-body">
            ${d.isExisting ? `<div class="alert alert-amber">Data pekerjaan dimuat dari CIF Lama. Konfirmasi ke nasabah apakah masih sama atau ubah jika ada pembaruan.</div>` : ""}
            <div class="form-grid form-grid-2">
              <div class="field"><label for="s3-stat">Status Pekerjaan *</label><select id="s3-stat" data-sec="dataPekerjaan" data-field="statusPekerjaan">${optHtml(OPTIONS.statusPekerjaan, s3.statusPekerjaan)}</select></div>
              <div class="field"><label for="s3-nama">Nama Perusahaan / Usaha *</label><input id="s3-nama" type="text" required value="${escapeHtml(s3.namaPerusahaan)}" data-sec="dataPekerjaan" data-field="namaPerusahaan"></div>
              <div class="field"><label for="s3-jab">Jabatan *</label><input id="s3-jab" type="text" value="${escapeHtml(s3.jabatan)}" data-sec="dataPekerjaan" data-field="jabatan"></div>
              <div class="field"><label for="s3-bid">Bidang Usaha *</label><select id="s3-bid" data-sec="dataPekerjaan" data-field="bidangUsaha">${optHtml(OPTIONS.bidangUsaha, s3.bidangUsaha)}</select></div>
              <div class="field"><label for="s3-mulai">Mulai Bekerja (MM/YYYY) *</label><input id="s3-mulai" type="text" placeholder="05/2018" value="${escapeHtml(s3.mulaiBekerja)}" data-sec="dataPekerjaan" data-field="mulaiBekerja"></div>
              <div class="field"><label for="s3-telp">Telepon Perusahaan / Usaha</label><input id="s3-telp" type="tel" value="${escapeHtml(s3.telpPerusahaan)}" data-sec="dataPekerjaan" data-field="telpPerusahaan"></div>
              <div class="field"><label for="s3-prov">Provinsi *</label><select id="s3-prov" data-sec="dataPekerjaan" data-field="provinsiPerusahaan">${optHtml(OPTIONS.provinsi, s3.provinsiPerusahaan)}</select></div>
              <div class="field"><label for="s3-kota">Kota / Kabupaten *</label><input id="s3-kota" type="text" value="${escapeHtml(s3.kotaPerusahaan)}" data-sec="dataPekerjaan" data-field="kotaPerusahaan"></div>
              <div class="field"><label for="s3-kec">Kecamatan *</label><input id="s3-kec" type="text" value="${escapeHtml(s3.kecamatanPerusahaan)}" data-sec="dataPekerjaan" data-field="kecamatanPerusahaan"></div>
              <div class="field"><label for="s3-kel">Kelurahan *</label><input id="s3-kel" type="text" value="${escapeHtml(s3.kelurahanPerusahaan)}" data-sec="dataPekerjaan" data-field="kelurahanPerusahaan"></div>
              <div class="field"><label for="s3-rt">RT / RW *</label><div class="form-grid form-grid-2"><input id="s3-rt" type="text" placeholder="RT" value="${escapeHtml(s3.rtPerusahaan)}" data-sec="dataPekerjaan" data-field="rtPerusahaan"><input type="text" aria-label="RW Perusahaan" placeholder="RW" value="${escapeHtml(s3.rwPerusahaan)}" data-sec="dataPekerjaan" data-field="rwPerusahaan"></div></div>
              <div class="field"><label for="s3-pos">Kode Pos *</label><input id="s3-pos" type="text" value="${escapeHtml(s3.kodePosPerusahaan)}" data-sec="dataPekerjaan" data-field="kodePosPerusahaan"></div>
            </div>
            <div class="field"><label for="s3-al">Alamat Perusahaan / Usaha *</label><input id="s3-al" type="text" value="${escapeHtml(s3.alamatPerusahaan)}" data-sec="dataPekerjaan" data-field="alamatPerusahaan"></div>
            <div class="actions-row" style="justify-content:flex-end;"><button type="button" class="btn btn-primary btn-sm" data-action="admin-save-sec" data-sec-key="s3">${d.isExisting ? "Konfirmasi &amp; Simpan Pekerjaan" : "Simpan Data Pekerjaan"}</button></div>
          </div>
        </details>

        <!-- SEKSI 4: DATA KEUANGAN & RENCANA PENCAIRAN (11+ Kolom + Account Inquiry) -->
        <details class="acc-item" ${openAttr(true)}>
          <summary><span>4. Data Keuangan &amp; Rencana Pencairan</span><span class="badge ${sv.s4 ? "badge-green" : "badge-amber"}">${sv.s4 ? "Tersimpan" : "Wajib Diisi Baru"}</span></summary>
          <div class="acc-body">
            <div class="form-grid form-grid-2">
              <div class="field"><label for="s4-peng">Penghasilan Bersih / Bulan *</label><select id="s4-peng" data-sec="dataKeuangan" data-field="penghasilan">${optHtml(OPTIONS.penghasilan, s4.penghasilan, "Pilih Rentang Penghasilan")}</select></div>
              <div class="field"><label for="s4-sumber">Sumber Dana *</label><select id="s4-sumber" data-sec="dataKeuangan" data-field="sumberDana">${optHtml(OPTIONS.sumberDana, s4.sumberDana, "Pilih Sumber Dana")}</select></div>
              <div class="field"><label for="s4-tujuan">Tujuan Penggunaan Dana *</label><select id="s4-tujuan" data-sec="dataKeuangan" data-field="tujuanDana">${optHtml(OPTIONS.tujuanDana, s4.tujuanDana, "Pilih Tujuan Dana")}</select></div>
              <div class="field"><label for="s4-plafon">Estimasi Plafon Pembiayaan pada FPQ *</label><div class="prefix-wrap"><span class="prefix-tag">Rp</span><input id="s4-plafon" type="number" step="100000" value="${escapeHtml(s4.estimasiPlafon)}" data-sec="dataKeuangan" data-field="estimasiPlafon"></div></div>
              <div class="field"><label for="s4-fdeb">Perkiraan Transaksi Debet / Bulan (Kali) *</label><input id="s4-fdeb" type="number" value="${escapeHtml(s4.frekDebet)}" data-sec="dataKeuangan" data-field="frekDebet"></div>
              <div class="field"><label for="s4-ndeb">Nominal Transaksi Debet / Bulan *</label><div class="prefix-wrap"><span class="prefix-tag">Rp</span><input id="s4-ndeb" type="number" value="${escapeHtml(s4.nomDebet)}" data-sec="dataKeuangan" data-field="nomDebet"></div></div>
              <div class="field"><label for="s4-fkre">Perkiraan Transaksi Kredit / Bulan (Kali) *</label><input id="s4-fkre" type="number" value="${escapeHtml(s4.frekKredit)}" data-sec="dataKeuangan" data-field="frekKredit"></div>
              <div class="field"><label for="s4-nkre">Nominal Transaksi Kredit / Bulan *</label><div class="prefix-wrap"><span class="prefix-tag">Rp</span><input id="s4-nkre" type="number" value="${escapeHtml(s4.nomKredit)}" data-sec="dataKeuangan" data-field="nomKredit"></div></div>
            </div>
            <div class="field">
              <label for="adm-metode">Rencana Metode Pencairan Dana *</label>
              <select id="adm-metode" data-adm="metodeCair">
                <option value="TUNAI" ${d.metodeCair === "TUNAI" ? "selected" : ""}>Tarik Tunai di Kios (&lt;= Rp 10 Juta via Rekening BTPNS)</option>
                <option value="REKENING_BTPNS" ${d.metodeCair === "REKENING_BTPNS" ? "selected" : ""}>Tetap di Rekening Tepat Tabungan BTPNS</option>
                <option value="BIFAST" ${d.metodeCair === "BIFAST" ? "selected" : ""}>Transfer Bank Lain (BI-FAST - Cek Nama Rekening di Awal)</option>
              </select>
            </div>
            ${d.metodeCair === "BIFAST" ? `
              <div class="card-alt">
                <div class="form-grid form-grid-2">
                  <div class="field"><label for="adm-bank">Bank Tujuan BI-FAST *</label><select id="adm-bank" data-adm="bankLain">${["BCA", "BRI", "Mandiri", "BNI", "BSI"].map((b) => `<option value="${b}" ${d.bankLain === b ? "selected" : ""}>${b}</option>`).join("")}</select></div>
                  <div class="field"><label for="adm-rek">Nomor Rekening Tujuan *</label><input id="adm-rek" type="text" value="${escapeHtml(d.rekNo)}" placeholder="Uji: 1234567890 / 9988776655 / 7770001111" data-adm="rekNo"></div>
                </div>
                <div class="actions-row"><button type="button" class="btn btn-sm" data-action="admin-inquire-rek">Cek Nama Pemilik Rekening (Account Inquiry)</button></div>
                ${inq ? (blockedAccount ? `
                  <div class="alert alert-red" style="margin-top:8px;"><strong>REKENING DIBLOKIR:</strong> ${escapeHtml(inq.ownerName)} (${inq.isEmployee ? "Terdeteksi Rekening Karyawan Bank" : "Terdeteksi Rekening Penampung Dipakai Berulang"}). Wajib ganti rekening!</div>
                ` : inq.sameName ? `
                  <div class="alert alert-green" style="margin-top:8px;"><strong>Nama Pemilik Rekening Cocok:</strong> ${escapeHtml(inq.ownerName)} (${escapeHtml(d.bankLain)} ${escapeHtml(inq.accountNo)}).</div>
                ` : `
                  <div class="alert alert-red" style="margin-top:8px;"><strong>PERINGATAN BEDA NAMA REKENING:</strong> Pemilik rekening adalah <strong>${escapeHtml(inq.ownerName)}</strong> (berbeda dengan KTP nasabah). Pengajuan otomatis wajib naik persetujuan <strong>GBM</strong>. <em>[Menunggu ketetapan final Risk/SOP Bab 2.10]</em></div>
                  <label class="check-row" for="adm-bedanama-ok" style="margin-top:8px;"><input id="adm-bedanama-ok" type="checkbox" ${d.pernyataanBedaNama ? "checked" : ""} data-adm="pernyataanBedaNama"><span>Nasabah menandatangani surat pernyataan kuasa transfer beda nama pada cetakan FPQ &amp; Akad.</span></label>
                `) : `<p class="field-hint" style="margin-top:6px;">Kode uji cepat: <code>1234567890</code> (sama nama), <code>9988776655</code> (beda nama), <code>7770001111</code> (rekening karyawan diblokir).</p>`}
              </div>
            ` : ""}
            <div class="actions-row" style="justify-content:flex-end;"><button type="button" class="btn btn-primary btn-sm" data-action="admin-save-sec" data-sec-key="s4">Simpan Data Keuangan</button></div>
          </div>
        </details>

        <!-- SEKSI 5: LAMPIRAN DOKUMEN -->
        <details class="acc-item" ${openAttr(false)}>
          <summary><span>5. Lampiran Dokumen</span><span class="badge ${s5.fotoKtp && s5.fotoSelfie ? "badge-green" : "badge-amber"}">${s5.fotoKtp && s5.fotoSelfie ? "Tersimpan" : "Wajib Diisi Baru"}</span></summary>
          <div class="acc-body">
            <div class="actions-row" style="margin-top:0;">
              <button type="button" class="btn btn-sm ${s5.fotoKtp ? "btn-success" : ""}" data-action="admin-upload-doc" data-doc="fotoKtp">${s5.fotoKtp ? "Foto e-KTP Asli OK" : "+ Ambil Foto e-KTP Asli"}</button>
              <button type="button" class="btn btn-sm ${s5.fotoSelfie ? "btn-success" : ""}" data-action="admin-upload-doc" data-doc="fotoSelfie">${s5.fotoSelfie ? "Foto Wajah Nasabah OK" : "+ Ambil Foto Wajah / Selfie"}</button>
              <button type="button" class="btn btn-sm ${s5.fotoKk ? "btn-success" : ""}" data-action="admin-upload-doc" data-doc="fotoKk">${s5.fotoKk ? "Foto KK / Pasangan OK" : "+ Ambil Foto KK / Pasangan"}</button>
            </div>
            ${s5.fotoCddSo ? `<div class="alert alert-green">Lampiran otomatis dari Canvassing SO: <strong>${escapeHtml(s5.fotoCddSo)}</strong></div>` : ""}
            <div class="actions-row" style="justify-content:flex-end;"><button type="button" class="btn btn-primary btn-sm" data-action="admin-save-sec" data-sec-key="s5">Simpan Lampiran</button></div>
          </div>
        </details>

        <!-- SEKSI 6: INPUT NOMOR BLANKO SBR -->
        <details class="acc-item" ${openAttr(false)}>
          <summary><span>6. Input Surat Bukti Rekening / Rahn (No. Blanko SBR)</span><span class="badge ${d.sbrCode ? "badge-green" : "badge-amber"}">${d.sbrCode ? "GE - " + escapeHtml(d.sbrCode) : "Wajib Diisi Baru"}</span></summary>
          <div class="acc-body">
            <div class="card-alt"><div class="kv-list tabular">
              <div class="kv-row"><span class="kv-key">Stok Blanko SBR Kios Pasar Anyar</span><span class="kv-val"><strong>48 lembar tersedia</strong> (Seri GE-271050 s.d. GE-271097)</span></div>
            </div></div>
            <div class="form-grid form-grid-2">
              <div class="field">
                <label for="s6-sbr">Input No. Surat Bukti Rahn (SBR) Pre-Printed *</label>
                <div class="prefix-wrap"><span class="prefix-tag">GE -</span><input id="s6-sbr" type="text" maxlength="8" placeholder="271055" value="${escapeHtml(d.sbrCode)}" data-adm="sbrCode"></div>
              </div>
              <div class="field" style="justify-content: flex-end;"><button type="button" class="btn btn-sm" data-action="admin-gen-sbr">Ambil Nomor Seri Otomatis</button></div>
            </div>
            <div class="actions-row" style="justify-content:flex-end;"><button type="button" class="btn btn-primary btn-sm" data-action="admin-save-sec" data-sec-key="s6">Simpan No. SBR</button></div>
          </div>
        </details>

        <!-- SEKSI 7: INPUT KODE PEMASAR / MARKETING -->
        <details class="acc-item" ${openAttr(false)}>
          <summary><span>7. Input Kode Marketing / Pemasar</span><span class="badge ${d.kodeMarketing ? "badge-green" : "badge-amber"}">${d.kodeMarketing ? escapeHtml(d.kodeMarketing) : "Wajib Diisi Baru"}</span></summary>
          <div class="acc-body">
            <div class="form-grid form-grid-2">
              <div class="field"><label for="s7-sumber">Jalur Akuisisi</label><input id="s7-sumber" type="text" disabled value="${escapeHtml(d.sumberSo)}"></div>
              <div class="field"><label for="s7-mkt">Marketing Kode / NIK SO *</label><input id="s7-mkt" type="text" maxlength="12" placeholder="Contoh: 226MM001 / 63990003" value="${escapeHtml(d.kodeMarketing)}" data-adm="kodeMarketing"></div>
            </div>
            <div class="actions-row" style="justify-content:flex-end;"><button type="button" class="btn btn-primary btn-sm" data-action="admin-save-sec" data-sec-key="s7">Simpan Kode Marketing</button></div>
          </div>
        </details>

        <button type="submit" class="btn btn-primary btn-block" ${blockedAccount ? "disabled" : ""}>Simpan 7 Seksi, Cetak Ber-Kitir (PDF Android) &amp; Kirim ke Tablet GO</button>
      </form>
    </div>`;
  }

  /* 4. TABLET ANDROID GO (Verifikasi 7 Seksi Lengkap + HICEP Multi-Barang + Form Hasil EDD Lengkap + Akad Kamera Langsung + Auto-SFTP T24) */
  function renderGO(st) {
    const tab = st.activeSubTab.go || "pengajuan";
    const officer = st.activeOfficer.go || "GO-1";
    const isD2 = st.deployMode === 2;

    if (isD2 && tab === "kas" && window.GadaiDeploy2) return window.GadaiDeploy2.renderGoKas(st);
    if (isD2 && tab === "tutup_hari" && window.GadaiDeploy2) return window.GadaiDeploy2.renderGoTutupHari(st);

    const activeApps = st.applications.filter((a) => ["MENUNGGU_GO", "SIAP_AKAD", "MENUNGGU_SFTP_T24", "ALERT_TIM_T24", "BERHASIL_CAIR_GO"].includes(a.status));
    const selected = UI.goActiveAppId ? st.applications.find((a) => a.id === UI.goActiveAppId) : null;

    let body = "";
    if (tab === "simulasi") {
      body = renderCalculatorCard(st, "Simulasi Cepat Gadai Emas (GO)");
    } else if (selected) {
      body = renderGoWorkflow(st, selected, officer);
    } else {
      const morningCard = isD2 && window.GadaiDeploy2 ? window.GadaiDeploy2.renderGoMorningBanner(st) : "";
      body = `${morningCard}
        ${activeApps.length === 0 ? `<div class="empty-state"><strong>Antrean GO bersih</strong><p>Buat pengajuan dari Admin Kios atau setujui berkas di GBM/GDH untuk melanjutkan pengikatan akad.</p></div>` : activeApps.map((a) => `
          <article class="card">
            <div class="card-head">
              <div><h3 class="card-title">${escapeHtml(a.nama)}</h3><p class="muted">${escapeHtml(a.id)} | SBR ${escapeHtml(a.sbrNo)}</p></div>
              ${statusBadge(a.status)}
            </div>
            <div class="kv-list tabular">
              <div class="kv-row"><span class="kv-key">Tipe &amp; Metode</span><span class="kv-val">${a.isExisting ? "Nasabah Lama" : "Nasabah Baru"} | ${escapeHtml(a.metodeCair)}</span></div>
              ${a.plafon ? `<div class="kv-row"><span class="kv-key">Plafon &amp; FTV</span><span class="kv-val">${rupiah(a.plafon)} (${a.ftvPct}%)</span></div>` : ""}
            </div>
            <div class="actions-row">
              <button type="button" class="btn btn-primary btn-sm" data-action="go-open-app" data-id="${a.id}">
                ${a.status === "MENUNGGU_GO" ? "Verifikasi 7 Seksi Lengkap &amp; Taksir HICEP"
                  : a.status === "SIAP_AKAD" ? "Pengikatan Akad &amp; Cair Otomatis"
                  : a.status === "BERHASIL_CAIR_GO" ? "Cap SBR, Tukar Kitir &amp; Simpan Emas"
                  : "Pantau Pencairan SFTP T24"}
              </button>
            </div>
          </article>
        `).join("")}`;
    }

    return {
      headerTitle: `Tablet GO - ${officer === "GO-1" ? "Rizky (GO-1)" : "Dina (GO-2)"}`,
      headerExtra: `<button type="button" class="btn btn-sm" style="min-height:36px;" data-action="subtab" data-role="go" data-tab="simulasi">Simulasi</button>`,
      officerSwitch: `<div class="actions-row" style="margin-top:0;">
        <button type="button" class="btn btn-sm ${officer === "GO-1" ? "btn-primary" : ""}" data-action="switch-officer" data-role="go" data-val="GO-1">GO-1: Rizky</button>
        <button type="button" class="btn btn-sm ${officer === "GO-2" ? "btn-primary" : ""}" data-action="switch-officer" data-role="go" data-val="GO-2">GO-2: Dina</button>
      </div>`,
      content: body,
      bottomNav: [{ id: "pengajuan", label: `Pengajuan (${activeApps.length})` }, ...(isD2 ? [{ id: "kas", label: "Buku Kas" }, { id: "tutup_hari", label: "Tutup Hari" }] : [])],
      guide: `<h2>Peran Tablet Android: Gold Officer (GO)</h2>
        <p class="muted">Tiket <strong>GDE-V2-04, 06, 07, 08</strong> (Deploy 1)${isD2 ? " + <strong>GDE-V2-09, 11</strong> (Deploy 2)" : ""}.</p>
        <ul class="check-list">
          <li><strong>Verifikasi 7 Seksi Penuh (Hanya Baca):</strong> Buka tiap seksi untuk melihat seluruh 60+ kolom inputan Admin Kios lalu centang konfirmasi pemeriksaan.</li>
          <li><strong>HICEP Multi-Barang &amp; Range FTV:</strong> Tambah beberapa barang emas per akad, Berat Kotor &amp; Pengurang, serta Range FTV kelipatan 1%.</li>
          <li><strong>Form Hasil EDD Resmi:</strong> Muncul otomatis khusus nasabah Risiko Tinggi lengkap kriteria High Risk &amp; daftar verifikasi lapangan.</li>
        </ul>`,
    };
  }

  function renderGoWorkflow(st, a, officer) {
    if (a.status === "MENUNGGU_GO") {
      const h = UI.goHicep;
      const hasLmOnly = h.items.every((x) => x.jenis === "LM");
      const minF = hasLmOnly ? st.params.ftvLmMin : st.params.ftvPerhiasanMin;
      const maxF = hasLmOnly ? st.params.ftvLmMax : st.params.ftvPerhiasanMax;
      if (h.ftv < minF || h.ftv > maxF) h.ftv = minF;
      const calc = calcMultiItems(st, h.items, h.ftv);
      const isNonStandardFtv = h.ftv > minF;
      const totalAccum = (a.existingActiveLoan || 0) + Number(h.plafon || 0);
      const over50 = totalAccum > st.params.bwmpGdh;
      const all7Checked = [1, 2, 3, 4, 5, 6, 7].every((i) => UI.goChecks[`${a.id}_${i}`]);
      const secTitles = [
        "1. Data Diri Nasabah (KTP & Domisili)",
        "2. Data Diri Pasangan",
        "3. Data Pekerjaan / Usaha",
        "4. Data Keuangan & Rencana Pencairan",
        "5. Lampiran Dokumen",
        "6. Nomor Blanko SBR",
        "7. Kode Pemasar / Marketing",
      ];
      const ftvOpts = [];
      for (let f = minF; f <= maxF; f++) {
        ftvOpts.push(`<option value="${f}" ${h.ftv === f ? "selected" : ""}>${f}% ${f === minF ? "(Standar)" : "(Non-Standar - Wajib GBM)"}</option>`);
      }
      const sec = a.sections || makeFullSections(a);

      return `<div class="card">
        <div class="card-head">
          <h3 class="card-title">Verifikasi 7 Seksi Lengkap (Hanya Baca)</h3>
          <button type="button" class="btn btn-sm" data-action="go-close-app">Kembali</button>
        </div>
        <div class="form-grid" style="margin-bottom: 10px;">
          ${secTitles.map((title, idx) => {
            const num = idx + 1;
            const checked = !!UI.goChecks[`${a.id}_${num}`];
            return `<details class="acc-item">
              <summary><span>${escapeHtml(title)}</span><span class="badge ${checked ? "badge-green" : "badge-amber"}">${checked ? "Terverifikasi" : "Perlu Cek"}</span></summary>
              <div class="acc-body">
                ${render7SectionDetail(a, num)}
                <label class="check-row" for="gchk-${idx}">
                  <input id="gchk-${idx}" type="checkbox" ${checked ? "checked" : ""} data-action="go-chk7" data-id="${a.id}" data-num="${num}">
                  <span>Saya telah memeriksa &amp; memverifikasi seluruh kolom pada Seksi ${num}.</span>
                </label>
              </div>
            </details>`;
          }).join("")}
        </div>
        <div class="actions-row" style="margin-bottom: 12px;">
          <button type="button" class="btn btn-sm" data-action="go-check-all7" data-id="${a.id}">Centang Semua 7 Seksi Terverifikasi</button>
          <button type="button" class="btn btn-danger btn-sm" data-action="go-return-admin" data-id="${a.id}">Kembalikan Salah Ketik ke Admin Kios</button>
        </div>

        <hr style="border: 0; border-top: 1px solid var(--border); margin: 10px 0;">
        <div class="card-head">
          <h3 class="card-title">Penaksiran HICEP Multi-Barang &amp; Range FTV (${officer})</h3>
          <button type="button" class="btn btn-sm" data-action="go-add-item">+ Tambah Barang</button>
        </div>
        <div class="form-grid">
          ${h.items.map((it, idx) => `<div class="item-box">
            <div class="card-head" style="margin-bottom:0;">
              <strong>Barang #${idx + 1} (${calc.detail[idx].beratBersih} gr bersih | ${rupiah(calc.detail[idx].taksiran)})</strong>
              ${h.items.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" style="min-height:36px;" data-action="go-del-item" data-idx="${idx}">Hapus</button>` : ""}
            </div>
            <div class="form-grid form-grid-2">
              <div class="field"><label for="gi-nama-${idx}">Nama / Deskripsi Barang</label><input id="gi-nama-${idx}" type="text" value="${escapeHtml(it.nama)}" data-item-idx="${idx}" data-item-field="nama"></div>
              <div class="field"><label for="gi-jenis-${idx}">Jenis Emas</label><select id="gi-jenis-${idx}" data-item-idx="${idx}" data-item-field="jenis"><option value="PERHIASAN" ${it.jenis === "PERHIASAN" ? "selected" : ""}>Emas Perhiasan</option><option value="LM" ${it.jenis === "LM" ? "selected" : ""}>Logam Mulia (LM)</option></select></div>
              <div class="field"><label for="gi-bk-${idx}">Berat Kotor (gr)</label><input id="gi-bk-${idx}" type="number" step="0.1" value="${it.beratKotor}" data-item-idx="${idx}" data-item-field="beratKotor"></div>
              <div class="field"><label for="gi-peng-${idx}">Pengurang / Mata (gr)</label><input id="gi-peng-${idx}" type="number" step="0.1" value="${it.jenis === "LM" ? 0 : it.pengurang}" ${it.jenis === "LM" ? "disabled" : ""} data-item-idx="${idx}" data-item-field="pengurang"></div>
              <div class="field"><label for="gi-karat-${idx}">Kadar Karat</label><select id="gi-karat-${idx}" data-item-idx="${idx}" data-item-field="karat">${[24, 22, 20, 18, 16, 8, 6].map((k) => `<option value="${k}" ${Number(it.karat) === k ? "selected" : ""}>${k} Karat${k < 8 ? " (Uji Tolak < 8K)" : ""}</option>`).join("")}</select></div>
            </div>
          </div>`).join("")}
        </div>

        <div class="form-grid form-grid-2" style="margin-top:10px;">
          <div class="field"><label for="gh-ftv">Pilihan Range FTV (Kelipatan 1%)</label><select id="gh-ftv" data-goh="ftv">${ftvOpts.join("")}</select></div>
          <div class="field"><label for="gh-plafon">Plafon Diminta Nasabah (Rp)</label><input id="gh-plafon" type="number" step="100000" value="${h.plafon}" data-goh="plafon"></div>
        </div>
        ${isNonStandardFtv ? `<div class="field" style="margin-top:8px;"><label for="gh-alasan">Wajib Alasan Persaingan Lapangan (FTV ${h.ftv}% Non-Standar) *</label><input id="gh-alasan" type="text" placeholder="Contoh: Menyamai penawaran pesaing sekitar kios" value="${escapeHtml(h.alasanFtv)}" data-goh="alasanFtv"></div>` : ""}

        <div class="card-alt" style="margin-top: 8px;"><div class="kv-list tabular">
          <div class="kv-row"><span class="kv-key">Total Berat (${h.items.length} Barang)</span><span class="kv-val">Kotor ${calc.totalBk} gr - Pengurang ${calc.totalPeng} gr = <strong>${calc.totalBb} gr bersih</strong></span></div>
          <div class="kv-row"><span class="kv-key">Total Nilai Taksiran</span><span class="kv-val">${rupiah(calc.totalTaksiran)}</span></div>
          <div class="kv-row"><span class="kv-key">Plafon Maks. (${h.ftv}%) &amp; Mu'nah</span><span class="kv-val">${rupiah(calc.plafonMax)} | Mu'nah ${rupiah(calc.munah15)}/15 hr</span></div>
          <div class="kv-row"><span class="kv-key">Akumulasi per Nasabah</span><span class="kv-val" style="color: ${over50 ? "var(--red-ink)" : "var(--green-ink)"};">${rupiah(totalAccum)} (Batas Q1: ${rupiah(st.params.bwmpGdh)})</span></div>
        </div></div>

        ${over50 ? `<div class="alert alert-red" style="margin-top:8px;"><strong>TOLAK OTOMATIS BWMP Q1:</strong> Total akumulasi pembiayaan per nasabah (${rupiah(totalAccum)}) melebihi batas Rp 50.000.000.</div>` : ""}

        ${a.highRisk ? `<div class="card" style="margin-top:10px; border-left: 4px solid var(--red-ink);">
          <h4 class="card-title" style="margin-bottom:8px;">Form Hasil EDD Pembukaan Nasabah High Risk (Otomatis)</h4>
          <div class="form-grid form-grid-2">
            <div class="field"><label for="edd-jenis">Jenis EDD *</label><select id="edd-jenis" data-edd="jenisEdd">${optHtml(OPTIONS.jenisEdd, h.edd.jenisEdd)}</select></div>
            <div class="field"><label for="edd-thn">Periode Tahun</label><input id="edd-thn" type="text" disabled value="${escapeHtml(h.edd.periodeTahun)}"></div>
            <div class="field"><label for="edd-nama">Nama Nasabah Sesuai ID</label><input id="edd-nama" type="text" disabled value="${escapeHtml(sec.dataDiri.namaKtp)}"></div>
            <div class="field"><label for="edd-id">Jenis &amp; No. ID Nasabah</label><input id="edd-id" type="text" disabled value="KTP - ${escapeHtml(sec.dataDiri.nik)}"></div>
            <div class="field"><label for="edd-cif">Nomor CIF</label><input id="edd-cif" type="text" disabled value="${escapeHtml(a.cif || "-")}"></div>
            <div class="field"><label for="edd-ttl">Tempat &amp; Tanggal Lahir</label><input id="edd-ttl" type="text" disabled value="${escapeHtml(sec.dataDiri.tempatLahir)}, ${escapeHtml(sec.dataDiri.tglLahir)}"></div>
          </div>
          <div class="field" style="margin-top:6px;"><label for="edd-krj">Pekerjaan / Bidang Usaha Nasabah</label><input id="edd-krj" type="text" disabled value="${escapeHtml(sec.dataPekerjaan.namaPerusahaan)} (${escapeHtml(sec.dataPekerjaan.bidangUsaha)})"></div>
          <div class="actions-row">
            <label class="check-row" style="flex:1;" for="edd-hrc"><input id="edd-hrc" type="checkbox" ${h.edd.highRiskCustomer ? "checked" : ""} data-edd="highRiskCustomer"><span>High Risk Customer</span></label>
            <label class="check-row" style="flex:1;" for="edd-hrb"><input id="edd-hrb" type="checkbox" ${h.edd.highRiskBusiness ? "checked" : ""} data-edd="highRiskBusiness"><span>High Risk Business</span></label>
          </div>
          <label class="check-row" for="edd-lok" style="margin-top:6px;"><input id="edd-lok" type="checkbox" ${h.edd.verifLokasiOk ? "checked" : ""} data-edd="verifLokasiOk"><span>Hasil verifikasi terhadap tempat kerja / lokasi usaha / tempat tinggal nasabah sesuai informasi yang diberikan oleh Nasabah</span></label>
          <label class="check-row" for="edd-lain" style="margin-top:6px;"><input id="edd-lain" type="checkbox" ${h.edd.infoLainnyaOk ? "checked" : ""} data-edd="infoLainnyaOk"><span>Informasi Lainnya (catatan verifikasi di bawah)</span></label>
          <div class="field" style="margin-top:6px;"><label for="edd-cat">Catatan Hasil EDD *</label><textarea id="edd-cat" placeholder="Tuliskan hasil verifikasi EDD..." data-edd="catatan">${escapeHtml(h.edd.catatan)}</textarea></div>
        </div>` : ""}

        <div class="actions-row" style="margin-top:10px;">
          <button type="button" class="btn btn-sm ${h.photos ? "btn-success" : ""}" data-action="go-take-3photos">${h.photos ? "3 Foto Teknis Emas Lengkap" : "Ambil 3 Foto Teknis Emas (Kamera Tablet)"}</button>
        </div>
        <div class="actions-row">
          <button type="button" class="btn btn-primary btn-block" ${!all7Checked ? "disabled" : ""} data-action="go-submit-hicep" data-id="${a.id}">${over50 ? "Catat Penolakan Otomatis (> Rp 50 Juta)" : "Simpan HICEP &amp; Ajukan Sesuai BWMP"}</button>
        </div>
      </div>`;
    }

    if (a.status === "SIAP_AKAD") {
      return `<div class="card">
        <div class="card-head"><h3 class="card-title">Pengikatan Akad &amp; Pencairan Otomatis</h3><button type="button" class="btn btn-sm" data-action="go-close-app">Kembali</button></div>
        <div class="alert alert-green">Disetujui oleh <strong>${escapeHtml(a.approvedBy)}</strong> | Plafon <strong>${rupiah(a.plafon)}</strong> | SBR <strong>${escapeHtml(a.sbrNo)}</strong>.</div>
        <div class="actions-row" style="margin: 10px 0;">
          <button type="button" class="btn btn-sm" data-action="print-doc" data-doc="SBR" data-id="${a.id}">Cetak Paket RIPLAY, Akad &amp; SBR (PDF Android)</button>
          <button type="button" class="btn btn-amber btn-sm" data-action="go-toggle-void-panel" data-id="${a.id}">${UI.goAkad.voidPanelOpen ? "Tutup Form Ganti Blanko" : "Blanko SBR Rusak (Ganti Nomor)"}</button>
        </div>
        ${UI.goAkad.voidPanelOpen ? `
          <div class="card-alt form-grid" style="margin-bottom: 10px;">
            <h4 class="card-title" style="font-size: 0.86rem;">Form Pembatalan Blanko SBR Rusak (${escapeHtml(a.sbrNo)})</h4>
            <div class="field"><label for="void-reason">Alasan Kerusakan Blanko SBR *</label>
              <select id="void-reason" data-goa="voidReason">
                <option value="Kertas blanko SBR terlipat atau salah cetak" ${UI.goAkad.voidReason === "Kertas blanko SBR terlipat atau salah cetak" ? "selected" : ""}>Kertas blanko SBR terlipat atau salah cetak</option>
                <option value="Tinta printer buram atau terpotong" ${UI.goAkad.voidReason === "Tinta printer buram atau terpotong" ? "selected" : ""}>Tinta printer buram atau terpotong</option>
                <option value="Kertas robek saat proses pencetakan" ${UI.goAkad.voidReason === "Kertas robek saat proses pencetakan" ? "selected" : ""}>Kertas robek saat proses pencetakan</option>
              </select>
            </div>
            <div class="form-grid form-grid-2">
              <div class="field"><label for="void-new-sbr">Nomor Blanko SBR Pengganti *</label><input id="void-new-sbr" type="text" placeholder="Contoh: GE-271088" value="${escapeHtml(UI.goAkad.voidNewSbr)}" data-goa="voidNewSbr"></div>
              <div class="field" style="justify-content: flex-end;"><button type="button" class="btn btn-sm" data-action="go-gen-void-sbr">Ambil Seri Pengganti Otomatis</button></div>
            </div>
            <div class="actions-row">
              <button type="button" class="btn btn-sm ${UI.goAkad.voidPhoto ? "btn-success" : ""}" data-action="go-take-void-photo">${UI.goAkad.voidPhoto ? "Foto Blanko Dicoret Silang (Kamera Langsung) OK" : "Ambil Foto Blanko Dicoret Silang (Kamera Langsung)"}</button>
            </div>
            ${UI.goAkad.voidPhoto ? `<div class="photo-grid"><div class="photo-card">${svgProof("Blanko SBR Batal Permanen", `${a.sbrNo} Dicoret Silang`, "#991B1B")}<div class="photo-cap">Kamera Langsung GO</div></div></div>` : ""}
            <button type="button" class="btn btn-amber btn-sm" ${!UI.goAkad.voidPhoto || !UI.goAkad.voidNewSbr.trim() ? "disabled" : ""} data-action="go-void-sbr" data-id="${a.id}">Konfirmasi Batal Permanen &amp; Pakai Nomor Baru</button>
          </div>
        ` : ""}
        <div class="field"><label for="go-riplay">1. Konfirmasi Pemahaman RIPLAY Personal</label>
          <select id="go-riplay" data-goa="riplay">
            <option value="YA" ${UI.goAkad.riplay === "YA" ? "selected" : ""}>Ya, Nasabah Paham &amp; Setuju</option>
            <option value="TIDAK" ${UI.goAkad.riplay === "TIDAK" ? "selected" : ""}>Tidak (Batalkan Akad &amp; Kunci SBR Permanen)</option>
          </select>
        </div>
        ${UI.goAkad.riplay === "TIDAK" ? `
          <div class="card-alt form-grid" style="margin-top: 8px;">
            <div class="alert alert-red">Memilih <strong>Tidak</strong> membatalkan pengajuan secara permanen, mengunci nomor blanko SBR ${escapeHtml(a.sbrNo)}, dan mengembalikan emas tukar Kitir.</div>
            <div class="field"><label for="rip-reason">Alasan Pembatalan Nasabah *</label>
              <select id="rip-reason" data-goa="riplayCancelReason">
                <option value="Nasabah merasa biaya Mu'nah atau plafon kurang sesuai" ${UI.goAkad.riplayCancelReason === "Nasabah merasa biaya Mu'nah atau plafon kurang sesuai" ? "selected" : ""}>Nasabah merasa biaya Mu'nah atau plafon kurang sesuai</option>
                <option value="Nasabah berubah pikiran dan tidak jadi menggadai" ${UI.goAkad.riplayCancelReason === "Nasabah berubah pikiran dan tidak jadi menggadai" ? "selected" : ""}>Nasabah berubah pikiran dan tidak jadi menggadai</option>
                <option value="Nasabah menunda transaksi untuk diskusi keluarga" ${UI.goAkad.riplayCancelReason === "Nasabah menunda transaksi untuk diskusi keluarga" ? "selected" : ""}>Nasabah menunda transaksi untuk diskusi keluarga</option>
              </select>
            </div>
            <label class="check-row" for="rip-ret-chk">
              <input id="rip-ret-chk" type="checkbox" ${UI.goAkad.riplayReturnChecked ? "checked" : ""} data-goa="riplayReturnChecked">
              <span>Fisik emas telah dikembalikan utuh ke Nasabah (tukar potongan Kitir FPQ) dan blanko SBR <strong>${escapeHtml(a.sbrNo)}</strong> telah dicoret BATAL permanen.</span>
            </label>
            <div class="actions-row">
              <button type="button" class="btn btn-sm ${UI.goAkad.riplayVoidPhoto ? "btn-success" : ""}" data-action="go-take-riplay-void-photo">${UI.goAkad.riplayVoidPhoto ? "Foto Coretan BATAL SBR (Kamera Langsung) OK" : "Ambil Foto Coretan BATAL Blanko SBR"}</button>
            </div>
            ${UI.goAkad.riplayVoidPhoto ? `<div class="photo-grid"><div class="photo-card">${svgProof("Bukti Coretan BATAL SBR", `${a.sbrNo} | Batal RIPLAY`, "#991B1B")}<div class="photo-cap">Kamera Langsung GO</div></div></div>` : ""}
            <button type="button" class="btn btn-danger btn-block" ${!UI.goAkad.riplayReturnChecked || !UI.goAkad.riplayVoidPhoto ? "disabled" : ""} data-action="go-cancel-riplay" data-id="${a.id}">Simpan Pembatalan Permanen &amp; Tutup Pengajuan</button>
          </div>
        ` : `
          <div class="alert alert-blue" style="margin-top:8px;"><strong>Pengaman Tanpa GOO/GOS Pencairan:</strong> Foto dokumen bertanda tangan (RIPLAY, Akad, SBR) <strong>wajib diambil dari Kamera Langsung Tablet GO</strong> (pilihan galeri diblokir).</div>
          <div class="actions-row"><button type="button" class="btn btn-sm ${UI.goAkad.livePhotoTaken ? "btn-success" : ""}" data-action="go-take-akad-photo">${UI.goAkad.livePhotoTaken ? "Foto TTD Kamera Langsung Terunggah" : "Ambil Foto TTD (Kamera Langsung Tablet)"}</button></div>
          ${UI.goAkad.livePhotoTaken ? `<div class="photo-grid" style="margin-top:8px;"><div class="photo-card">${svgProof("TTD RIPLAY, Akad & SBR", `SBR ${a.sbrNo} | Tanpa Galeri`, "#1E293B")}<div class="photo-cap">Kamera Langsung GO</div></div></div>` : ""}
          <button type="button" class="btn btn-primary btn-block" style="margin-top:10px;" ${!UI.goAkad.livePhotoTaken ? "disabled" : ""} data-action="go-trigger-sftp" data-id="${a.id}">Kirim Pencairan Otomatis ke SFTP T24</button>
        `}
      </div>`;
    }

    if (a.status === "MENUNGGU_SFTP_T24" || a.status === "ALERT_TIM_T24") {
      return `<div class="card">
        <div class="card-head"><h3 class="card-title">Pantauan Pencairan Otomatis SFTP T24</h3><button type="button" class="btn btn-sm" data-action="go-close-app">Kembali</button></div>
        ${a.status === "MENUNGGU_SFTP_T24" ? `
          <div class="alert alert-blue"><strong>Menunggu File Balasan Folder SFTP T24...</strong><br>File instruksi unik <code>QARDH_${escapeHtml(a.sbrNo)}.csv</code> terkirim (anti-ganda aktif). Pekerjaan latar belakang aplikasi membaca folder T24 otomatis tanpa klik manual user dan tanpa antrean GOO/GOS.</div>
        ` : `
          <div class="alert alert-red"><strong>ALERT TERKIRIM KE TIM T24:</strong> File sudah berada di folder T24 namun melewati batas waktu tunggu. Penanggung jawab eskalasi adalah <strong>Tim T24</strong>.</div>
        `}
        <div class="actions-row" style="margin-top: 10px;">
          <button type="button" class="btn btn-primary btn-sm" data-action="go-sim-t24-ok" data-id="${a.id}">Simulasi Balasan T24: Berhasil Cair 100%</button>
          ${a.status === "MENUNGGU_SFTP_T24" ? `<button type="button" class="btn btn-danger btn-sm" data-action="go-sim-t24-timeout" data-id="${a.id}">Simulasi Lewat Batas Waktu (Alert Tim T24)</button>` : ""}
        </div>
      </div>`;
    }

    if (a.status === "BERHASIL_CAIR_GO") {
      const p1 = !!UI.goPascaCairChecks[`${a.id}_1`];
      const p2 = !!UI.goPascaCairChecks[`${a.id}_2`];
      const p3 = !!UI.goPascaCairChecks[`${a.id}_3`];
      const p4 = !!UI.goPascaCairChecks[`${a.id}_4`];
      const allPasca = p1 && p2 && p3 && p4;
      return `<div class="card">
        <div class="card-head"><h3 class="card-title">Urutan Wajib Pasca Cair (GO Dulu, Baru Admin)</h3><button type="button" class="btn btn-sm" data-action="go-close-app">Kembali</button></div>
        <div class="alert alert-green">T24 telah mencairkan 100% pokok <strong>${rupiah(a.plafon)}</strong> + debet biaya admin ${rupiah(st.params.adminFee)} terpisah.</div>
        <div class="form-grid" style="margin-top: 10px;">
          <label class="check-row" for="pc1-${a.id}"><input id="pc1-${a.id}" type="checkbox" ${p1 ? "checked" : ""} data-action="go-pasca-chk" data-id="${a.id}" data-num="1"><span>1. Lembar SBR asli (<strong>${escapeHtml(a.sbrNo)}</strong>) sudah dicap stempel <strong>DIBAYAR</strong> dan diserahkan ke Nasabah.</span></label>
          <label class="check-row" for="pc2-${a.id}"><input id="pc2-${a.id}" type="checkbox" ${p2 ? "checked" : ""} data-action="go-pasca-chk" data-id="${a.id}" data-num="2"><span>2. Potongan <strong>Kitir Sementara FPQ</strong> ditarik kembali dari nasabah dan ditukar lembar SBR sah.</span></label>
          <label class="check-row" for="pc3-${a.id}"><input id="pc3-${a.id}" type="checkbox" ${p3 ? "checked" : ""} data-action="go-pasca-chk" data-id="${a.id}" data-num="3"><span>3. Slip Custody dicetak dan disatukan bersama FPQ pada kantong fisik emas.</span></label>
          <label class="check-row" for="pc4-${a.id}"><input id="pc4-${a.id}" type="checkbox" ${p4 ? "checked" : ""} data-action="go-pasca-chk" data-id="${a.id}" data-num="4"><span>4. Fisik emas sudah dimasukkan ke <strong>Brankas Kecil Kios</strong> (siap kirim sore ke KFO).</span></label>
        </div>
        <button type="button" class="btn btn-primary btn-block" style="margin-top: 10px;" ${!allPasca ? "disabled" : ""} data-action="go-finish-sbr" data-id="${a.id}">Selesai Serah SBR, Tukar Kitir &amp; Simpan Emas</button>
      </div>`;
    }

    return `<div class="card"><p>Status: ${escapeHtml(a.status)}</p><button type="button" class="btn btn-sm" data-action="go-close-app">Kembali</button></div>`;
  }

  /* 5. TABLET ANDROID GBM / ALTERNATE GBM (Pemeriksaan Ulang 7 Seksi Lengkap + Stempel GO + Anti Self-Approval) */
  function renderGBM(st) {
    const tab = st.activeSubTab.gbm || "approval";
    const actor = st.activeOfficer.gbm || "GBM-UTAMA";
    const isD2 = st.deployMode === 2;

    if (isD2 && tab === "kesiapan" && window.GadaiDeploy2) return window.GadaiDeploy2.renderGbmKesiapan(st, actor);
    if (isD2 && tab === "terima_sore" && window.GadaiDeploy2) return window.GadaiDeploy2.renderGbmTerimaSore(st, actor);
    if (isD2 && tab === "reappraisal" && window.GadaiDeploy2) return window.GadaiDeploy2.renderGbmReappraisal(st, actor);

    const queue = st.applications.filter((a) => a.status === "MENUNGGU_GBM");
    const actorLabel = actor === "GBM-UTAMA" ? "GBM Utama (Ratna)" : actor === "ALT-GO-1" ? "Alternate GBM: GO-1 (Rizky)" : "Alternate GBM: GO-2 (Dina)";
    const secTitles = ["1. Data Diri", "2. Pasangan", "3. Pekerjaan", "4. Keuangan & Cair", "5. Lampiran", "6. Blanko SBR", "7. Kode Pemasar"];

    const content = `
      <div class="card-alt">
        <div class="kv-list">
          <div class="kv-row"><span class="kv-key">Status Role Alternate GBM</span><span class="kv-val">${st.alternates.gbmCuti ? "Aktif (2 GO Pengganti: GO-1 &amp; GO-2)" : "GBM Utama Aktif"}</span></div>
          <div class="kv-row"><span class="kv-key">Simulasi Hari STLE</span><span class="kv-val">${st.simDayOffset === 0 ? "Hari Sama (H+0 - Bisa Setuju)" : "Hari Berikutnya (H+1 - Lintas Tanggal Terkunci!)"}</span></div>
        </div>
        <div class="actions-row"><button type="button" class="btn btn-sm ${st.simDayOffset === 1 ? "btn-danger" : ""}" data-action="toggle-stle-day">${st.simDayOffset === 0 ? "Uji Kunci Lintas Tanggal STLE (H+1)" : "Kembalikan ke Hari Sama (H+0)"}</button></div>
      </div>

      ${queue.length === 0 ? `<div class="empty-state"><strong>Tidak ada antrean persetujuan GBM</strong><p>Pengajuan Nasabah Baru, FTV non-standar, rekening beda nama, atau plafon &gt; 10-30 Jt akan masuk di sini.</p></div>` : queue.map((a) => {
        const selfBlocked = (actor === "ALT-GO-1" && a.appraisedByGo === "GO-1") || (actor === "ALT-GO-2" && a.appraisedByGo === "GO-2");
        const crossDay = st.simDayOffset > a.createdDayOffset;
        const all7Gbm = [1, 2, 3, 4, 5, 6, 7].every((n) => !!UI.gbmChecks[`${a.id}_${n}`]);
        return `<article class="card">
          <div class="card-head">
            <div><h3 class="card-title">${escapeHtml(a.nama)}</h3><p class="muted">${escapeHtml(a.id)} | Ditaksir oleh <strong>${escapeHtml(a.appraisedByGo)}</strong></p></div>
            ${statusBadge(a.status)}
          </div>
          <div class="kv-list tabular">
            <div class="kv-row"><span class="kv-key">Barang Emas (${(a.items || []).length || 1} Item)</span><span class="kv-val">${escapeHtml(a.jenisEmas)} ${a.beratBersih} gr (${a.karat}K) | FTV ${a.ftvPct}%</span></div>
            <div class="kv-row"><span class="kv-key">Plafon &amp; Metode</span><span class="kv-val">${rupiah(a.plafon)} | ${escapeHtml(a.metodeCair)}${a.bedaNamaRek ? " (BEDA NAMA)" : ""}</span></div>
            ${a.alasanFtv ? `<div class="kv-row"><span class="kv-key">Alasan Persaingan</span><span class="kv-val">${escapeHtml(a.alasanFtv)}</span></div>` : ""}
          </div>
          ${selfBlocked ? `<div class="alert alert-red" style="margin-top:8px;"><strong>BLOKIR ANTI SELF-APPROVAL:</strong> Anda login sebagai <strong>${escapeHtml(actorLabel)}</strong> dan pengajuan ini ditaksir oleh <strong>${escapeHtml(a.appraisedByGo)}</strong> sendiri. Silakan ganti ke <strong>Alternate GBM: ${a.appraisedByGo === "GO-1" ? "GO-2" : "GO-1"}</strong>!</div>` : ""}
          ${crossDay ? `<div class="alert alert-red" style="margin-top:8px;"><strong>KUNCI LINTAS TANGGAL STLE:</strong> Berkas melewati tanggal taksasi. Tombol Setuju terkunci dan wajib dikembalikan ke GO untuk hitung ulang pakai STLE hari berjalan.</div>` : ""}
          ${!selfBlocked && !crossDay ? `
            <div class="form-grid" style="margin-top:8px;">
              ${secTitles.map((title, idx) => {
                const n = idx + 1;
                const chk = !!UI.gbmChecks[`${a.id}_${n}`];
                return `<details class="acc-item">
                  <summary><span>${escapeHtml(title)} <small style="color:var(--green-ink);">(Dicek ${escapeHtml(a.appraisedByGo)})</small></span><span class="badge ${chk ? "badge-green" : "badge-amber"}">${chk ? "Cek Ulang OK" : "Belum"}</span></summary>
                  <div class="acc-body">
                    ${render7SectionDetail(a, n)}
                    <label class="check-row" for="gbmc-${a.id}-${n}"><input id="gbmc-${a.id}-${n}" type="checkbox" ${chk ? "checked" : ""} data-action="gbm-chk7" data-id="${a.id}" data-num="${n}"><span>Saya (${escapeHtml(actorLabel)}) telah memeriksa ulang Seksi ${n}.</span></label>
                  </div>
                </details>`;
              }).join("")}
            </div>
            <div class="actions-row"><button type="button" class="btn btn-sm" data-action="gbm-check-all7" data-id="${a.id}">Centang Cek Ulang Semua 7 Seksi</button></div>
            <div class="field" style="margin-top:8px;">
              <label for="gbm-note-${a.id}">Catatan Keputusan GBM / Alternate GBM (Opsional)</label>
              <textarea id="gbm-note-${a.id}" placeholder="Contoh: Taksiran emas, 7 seksi nasabah, dan alasan FTV sudah sesuai ketentuan." data-gbm-note="${a.id}">${escapeHtml(UI.gbmNotes[a.id] || "")}</textarea>
            </div>
          ` : ""}
          <div class="actions-row">
            <button type="button" class="btn btn-primary btn-sm" ${selfBlocked || crossDay || !all7Gbm ? "disabled" : ""} data-action="gbm-approve" data-id="${a.id}">Setujui &amp; Bentuk Rekening T24</button>
            <button type="button" class="btn btn-amber btn-sm" ${selfBlocked ? "disabled" : ""} data-action="gbm-return-go" data-id="${a.id}">Kembalikan ke GO (Hitung Ulang STLE)</button>
          </div>
        </article>`;
      }).join("")}
    `;

    return {
      headerTitle: `Tablet ${actorLabel}`,
      officerSwitch: `<div class="actions-row" style="margin-top:0;">
        <button type="button" class="btn btn-sm ${actor === "GBM-UTAMA" ? "btn-primary" : ""}" data-action="switch-officer" data-role="gbm" data-val="GBM-UTAMA">GBM Utama</button>
        <button type="button" class="btn btn-sm ${actor === "ALT-GO-1" ? "btn-primary" : ""}" data-action="switch-officer" data-role="gbm" data-val="ALT-GO-1">Alt GBM: GO-1</button>
        <button type="button" class="btn btn-sm ${actor === "ALT-GO-2" ? "btn-primary" : ""}" data-action="switch-officer" data-role="gbm" data-val="ALT-GO-2">Alt GBM: GO-2</button>
      </div>`,
      content,
      bottomNav: [{ id: "approval", label: `Persetujuan (${queue.length})` }, ...(isD2 ? [{ id: "kesiapan", label: "Kesiapan" }, { id: "terima_sore", label: "Terima Sore" }, { id: "reappraisal", label: "Re-appraisal" }] : [])],
      guide: `<h2>Peran Tablet Android: GBM / Alternate GBM</h2>
        <p class="muted">Menampilkan pemeriksaan ulang <strong>7 Seksi Data Lengkap</strong> dengan stempel verifikasi GO, kunci <strong>Anti Self-Approval</strong>, dan kunci lintas tanggal STLE.</p>`,
    };
  }

  /* 6. TABLET ANDROID GDH */
  function renderGDH(st) {
    const tab = st.activeSubTab.gdh || "approval";
    const isD2 = st.deployMode === 2;
    const queue = st.applications.filter((a) => a.status === "MENUNGGU_GDH");

    let content = "";
    if (tab === "approval") {
      content = `
        <div class="card-alt">
          <div class="kv-list">
            <div class="kv-row"><span class="kv-key">Kewenangan Q1</span><span class="kv-val">&gt; Rp 30 Jt s.d. Rp 50 Jt (Alih GBC Kosong) &amp; EDD</span></div>
            <div class="kv-row"><span class="kv-key">Hari STLE</span><span class="kv-val">${st.simDayOffset === 0 ? "H+0 (Normal)" : "H+1 (Lintas Tanggal Terkunci)"}</span></div>
          </div>
          <div class="actions-row"><button type="button" class="btn btn-sm ${st.simDayOffset === 1 ? "btn-danger" : ""}" data-action="toggle-stle-day">${st.simDayOffset === 0 ? "Uji Kunci Lintas Tanggal STLE (H+1)" : "Kembalikan ke H+0"}</button></div>
        </div>
        ${queue.length === 0 ? `<div class="empty-state"><strong>Antrean persetujuan GDH kosong</strong><p>Buka tab <strong>Pantau Kios &amp; Emas</strong> di bawah untuk mengawasi seluruh pengajuan lintas plafon.</p></div>` : queue.map((a) => {
          const crossDay = st.simDayOffset > a.createdDayOffset;
          return `<article class="card">
            <div class="card-head">
              <div><h3 class="card-title">${escapeHtml(a.nama)}</h3><p class="muted">${escapeHtml(a.id)} | Alih Otomatis GBC (Kosong) -&gt; GDH</p></div>
              <span class="badge badge-blue">Eskalasi GDH</span>
            </div>
            <div class="kv-list tabular">
              <div class="kv-row"><span class="kv-key">Plafon &amp; Emas</span><span class="kv-val">${rupiah(a.plafon)} | ${escapeHtml(a.jenisEmas)} ${a.beratBersih} gr (${a.karat}K)</span></div>
              <div class="kv-row"><span class="kv-key">Profil Risiko</span><span class="kv-val">${a.highRisk ? "Risiko Tinggi (Form Hasil EDD Lengkap)" : "Normal"}</span></div>
            </div>
            ${a.edd ? `<div class="alert alert-amber" style="margin-top:8px;">
              <strong>Form Hasil EDD (${escapeHtml(a.edd.jenisEdd)} ${escapeHtml(a.edd.periodeTahun)}):</strong>
              Kriteria: ${a.edd.highRiskCustomer ? "High Risk Customer" : ""}${a.edd.highRiskBusiness ? " + High Risk Business" : ""} | ${escapeHtml(a.edd.catatan)}
            </div>` : ""}
            <details class="acc-item" style="margin-top:8px;"><summary><span>Lihat Ringkasan 7 Seksi Lengkap Nasabah</span><span class="badge badge-blue">Hanya Baca</span></summary>
              <div class="acc-body">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<div><strong>Seksi ${n}</strong>${render7SectionDetail(a, n)}</div>`).join("")}</div>
            </details>
            ${crossDay ? `<div class="alert alert-red" style="margin-top:8px;"><strong>KUNCI LINTAS TANGGAL STLE:</strong> Kembalikan ke GO untuk hitung ulang.</div>` : ""}
            <div class="field" style="margin-top:8px;">
              <label for="gdh-note-${a.id}">Catatan Keputusan GDH (Opsional)</label>
              <textarea id="gdh-note-${a.id}" placeholder="Contoh: Plafon akumulasi dan hasil EDD telah ditelaah dan disetujui." data-gdh-note="${a.id}">${escapeHtml(UI.gdhNotes[a.id] || "")}</textarea>
            </div>
            <div class="actions-row">
              <button type="button" class="btn btn-primary btn-sm" ${crossDay ? "disabled" : ""} data-action="gdh-approve" data-id="${a.id}">Setujui Final GDH</button>
              <button type="button" class="btn btn-amber btn-sm" data-action="gbm-return-go" data-id="${a.id}">Kembalikan ke GO</button>
            </div>
          </article>`;
        }).join("")}`;
    } else {
      const totalPlafon = st.applications.reduce((sum, a) => sum + (Number(a.plafon) || 0), 0);
      const postAuditIssues = st.applications.filter((a) => a.postAuditStatus === "TEMUAN");
      const filtered = st.applications.filter((a) => {
        const q = (st.gdhSearch || "").trim().toLowerCase();
        if (q && !a.nama.toLowerCase().includes(q) && !a.sbrNo.toLowerCase().includes(q)) return false;
        if (st.gdhFilter === "CAIR") return ["BERHASIL_CAIR_GO", "SIAP_SERAH_TUNAI", "SIAP_KIRIM_SORE", "IN_TRANSIT_KFO", "MENUNGGU_REAPPRAISAL", "SIAP_SIMPAN_GOO", "MENUNGGU_DUAL_GOS", "TERSIMPAN_BRANKAS"].includes(a.status);
        if (st.gdhFilter === "BRANKAS") return a.status === "TERSIMPAN_BRANKAS";
        return true;
      });
      content = `
        <div class="alert alert-blue"><strong>Mode Hanya Lihat (Read-Only):</strong> GDH memantau seluruh pengajuan wilayah (putus GO, putus GBM, maupun eskalasi GDH). <em>Dashboard Nasional 100 Kios Kantor Pusat masuk Tahap Lanjutan.</em></div>
        <div class="stat-grid tabular">
          <div class="stat-tile"><div class="stat-label">Total Pengajuan Wilayah</div><div class="stat-value">${st.applications.length} Berkas</div></div>
          <div class="stat-tile"><div class="stat-label">Total Plafon Tercatat</div><div class="stat-value">${rupiah(totalPlafon)}</div></div>
          ${isD2 ? `
            <div class="stat-tile"><div class="stat-label">Saldo Kas Kios Aktif</div><div class="stat-value">${rupiah(st.cash.balance)}</div></div>
            <div class="stat-tile"><div class="stat-label">Temuan Post-Audit GOO</div><div class="stat-value" style="color:${postAuditIssues.length ? "var(--red-ink)" : "var(--green-ink)"};">${postAuditIssues.length} Temuan</div></div>
          ` : `
            <div class="stat-tile"><div class="stat-label">Kesiapan &amp; Kas Kios</div><div class="stat-value" style="font-size:0.82rem; color: var(--ink-muted);">Aktif di Deploy 2</div></div>
            <div class="stat-tile"><div class="stat-label">Brankas &amp; Post-Audit</div><div class="stat-value" style="font-size:0.82rem; color: var(--ink-muted);">Aktif di Deploy 2</div></div>
          `}
        </div>
        ${isD2 && postAuditIssues.length > 0 ? `<div class="alert alert-red"><strong>Perhatian Temuan Post-Audit Dokumen GOO:</strong> ${postAuditIssues.map((x) => `${x.sbrNo} (${x.postAuditNote})`).join("; ")}</div>` : ""}
        <div class="field"><label for="gdh-search">Cari Nasabah / Nomor SBR</label><input id="gdh-search" type="text" placeholder="Ketik nama atau nomor SBR..." value="${escapeHtml(st.gdhSearch)}" data-action="gdh-search"></div>
        <div class="filter-tabs">
          <button type="button" class="ftab" aria-pressed="${st.gdhFilter === "ALL"}" data-action="gdh-filter" data-val="ALL">Semua (${st.applications.length})</button>
          <button type="button" class="ftab" aria-pressed="${st.gdhFilter === "CAIR"}" data-action="gdh-filter" data-val="CAIR">Sudah Cair</button>
          ${isD2 ? `<button type="button" class="ftab" aria-pressed="${st.gdhFilter === "BRANKAS"}" data-action="gdh-filter" data-val="BRANKAS">Di Lemari Besi KFO</button>` : ""}
        </div>
        ${filtered.map((a) => `<article class="card">
          <div class="card-head"><div><h3 class="card-title">${escapeHtml(a.nama)}</h3><p class="muted">${escapeHtml(a.sbrNo)} | ${rupiah(a.plafon || 0)}</p></div>${statusBadge(a.status)}</div>
          <div class="kv-list">
            <div class="kv-row"><span class="kv-key">Posisi Fisik Emas</span><span class="kv-val">${escapeHtml(a.posisiEmas)}</span></div>
            ${isD2 ? `<div class="kv-row"><span class="kv-key">Post-Audit TTD GOO</span><span class="kv-val">${escapeHtml(a.postAuditStatus || "BELUM")}</span></div>` : ""}
          </div>
          <div class="actions-row"><button type="button" class="btn btn-sm" data-action="open-audit" data-id="${a.id}">Lihat Jejak Audit</button></div>
        </article>`).join("")}`;
    }

    return {
      headerTitle: "Tablet GDH - Pengawasan Wilayah",
      officerSwitch: `<span class="badge badge-blue">Gabung Tiket GDE-V2-05 (Persetujuan + Pantau${isD2 ? " Penuh Deploy 2" : " Tahap 1"})</span>`,
      content,
      bottomNav: [{ id: "approval", label: `Persetujuan (${queue.length})` }, { id: "pantau", label: "Pantau Kios & Emas" }],
      guide: `<h2>Peran Tablet Android: Gold Distribution Head (GDH)</h2><p class="muted">Menampilkan ringkasan lengkap 7 seksi nasabah + Form Hasil EDD resmi di Tab Persetujuan, serta Tab Pantau Kios &amp; Emas (hanya lihat).</p>`,
    };
  }

  window.GadaiDeploy1 = { UI, emptyAdminDraft, statusBadge, render7SectionDetail, renderWebPusat, renderSO, renderAdmin, renderGO, renderGBM, renderGDH };
})();
