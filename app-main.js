/* Main App Orchestrator supporting complete 7-Section FPR/FPQ, Full EDD Form, Multi-Item HICEP, Deploy 1 & Deploy 2 */
(function () {
  const Core = window.GadaiCore;
  const D1 = window.GadaiDeploy1;
  const D2 = window.GadaiDeploy2;
  const { rupiah, escapeHtml, nowTime, qrSvg } = Core;

  let state = Core.loadState();
  let modalHtml = null;
  let toastText = "";
  let toastTimer = null;
  let lastViewKey = "";

  function showToast(msg) {
    toastText = msg;
    if (toastTimer) clearTimeout(toastTimer);
    render();
    toastTimer = setTimeout(() => { toastText = ""; render(); }, 3600);
  }

  function persistAndRender(msg) {
    Core.saveState(state);
    if (msg) showToast(msg);
    else render();
  }

  function getRoles() {
    const base = [
      { id: "web_pusat", label: "Web Kantor Pusat", count: "" },
      { id: "so", label: "Tablet SO", count: state.prospects.length },
      { id: "admin", label: "Tablet Admin Kios", count: state.prospects.filter((p) => p.consent === "SETUJU" && p.minat === "YA" && !p.pulledByAdmin).length + state.applications.filter((a) => a.status === "SIAP_SERAH_TUNAI" || a.status === "PERBAIKAN_ADMIN").length },
      { id: "go", label: "Tablet GO", count: state.applications.filter((a) => ["MENUNGGU_GO", "SIAP_AKAD", "MENUNGGU_SFTP_T24", "ALERT_TIM_T24", "BERHASIL_CAIR_GO"].includes(a.status)).length },
      { id: "gbm", label: "Tablet GBM / Alt", count: state.applications.filter((a) => a.status === "MENUNGGU_GBM" || (state.deployMode === 2 && ["IN_TRANSIT_KFO", "MENUNGGU_REAPPRAISAL"].includes(a.status))).length },
      { id: "gdh", label: "Tablet GDH", count: state.applications.filter((a) => a.status === "MENUNGGU_GDH").length },
    ];
    if (state.deployMode === 2) {
      base.push(
        { id: "goo", label: "Tablet GOO (Brankas)", count: state.applications.filter((a) => a.status === "SIAP_SIMPAN_GOO").length },
        { id: "gos", label: "Tablet GOS (Brankas)", count: state.applications.filter((a) => a.status === "MENUNGGU_DUAL_GOS").length }
      );
    }
    return base;
  }

  function openPrintModal(docType, id) {
    const a = state.applications.find((x) => x.id === id);
    if (docType === "QR_A4" && a) { a.qrPrinted = true; Core.saveState(state); }
    let body = "";
    if (docType === "QR_A4" && a) {
      body = `<div class="alert alert-green"><strong>Cetak PDF A4 Android (Tanpa Printer Stiker Bluetooth):</strong> Gunting label QR ukuran &gt;= 3x3 cm ini lalu tempel memakai <strong>lakban bening / doff</strong> agar terisolasi.</div>
        <div class="card" style="margin-top:10px; text-align:center;">
          <div style="display:inline-block;">${qrSvg(a.sbrNo)}</div>
          <p style="margin:6px 0 0; font-weight:800;">${escapeHtml(a.sbrNo)} | ${escapeHtml(a.nama)}</p>
          <p class="muted">${escapeHtml(a.jenisEmas)} ${a.beratBersih} gr (${a.karat}K) | Kios Pasar Anyar | Koreksi Error Tinggi (ECC-H)</p>
        </div>`;
    } else if (docType === "SBR" && a) {
      body = `<div class="card-alt"><div class="kv-list tabular">
        <div class="kv-row"><span class="kv-key">Nomor Blanko SBR</span><span class="kv-val">${escapeHtml(a.sbrNo)}</span></div>
        <div class="kv-row"><span class="kv-key">Nasabah</span><span class="kv-val">${escapeHtml(a.nama)} (${a.isExisting ? "Nasabah Lama - Tanpa Kartu Spesimen" : "Nasabah Baru + Kartu Spesimen"})</span></div>
        <div class="kv-row"><span class="kv-key">Plafon Pokok Qardh</span><span class="kv-val">${rupiah(a.plafon)}</span></div>
        <div class="kv-row"><span class="kv-key">Biaya Administrasi</span><span class="kv-val">${rupiah(state.params.adminFee)}</span></div>
        <div class="kv-row"><span class="kv-key">Rincian Biaya BI-FAST</span><span class="kv-val">${state.params.bifastMode === "terpisah" ? rupiah(state.params.bifastFee) + " (Terpisah)" : "Rp 0 (Termasuk Biaya Admin)"}</span></div>
      </div></div>`;
    } else if (docType === "REGISTER") {
      const inv = state.applications.filter((x) => x.status === "TERSIMPAN_BRANKAS");
      body = `<p class="muted">Rekap cetak A4 Buku Register &amp; Buku Gudang Brankas KFO (${inv.length} kantong aktif).</p>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>SBR</th><th>Nasabah</th><th>Rak</th><th>Post-Audit GOO</th></tr></thead><tbody>
        ${inv.map((x) => `<tr><td>${escapeHtml(x.sbrNo)}</td><td>${escapeHtml(x.nama)}</td><td>${escapeHtml(x.rakAlamat)}</td><td>${escapeHtml(x.postAuditStatus)}</td></tr>`).join("")}
        </tbody></table></div>`;
    } else if (docType === "BA_OPNAME") {
      body = `<p class="muted">Berita Acara Stock Opname Ruang Brankas KFO (Pemindaian Kamera Tablet GOO &amp; Pengesahan Dual Custody GOS). Terpindai: <strong>${state.vault.stockOpnameScanned.length}</strong> kantong.</p>`;
    } else {
      body = `<p class="muted">Dokumen siap cetak A4 (${escapeHtml(docType)}) melalui <strong>Android Print Framework</strong> menuju Printer Wi-Fi atau Printer USB yang dibagikan lewat Windows Printer Sharing / IPP PC Admin.</p>`;
    }

    modalHtml = `<div class="modal-backdrop" data-action="close-modal">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title" onclick="event.stopPropagation()">
        <div class="modal-head"><h2 id="modal-title">Pratinjau Cetak PDF A4 (Android Print Framework)</h2><button type="button" class="btn btn-sm" data-action="close-modal">Tutup (Esc)</button></div>
        ${body}
        <div class="actions-row" style="margin-top: 14px;">
          <button type="button" class="btn btn-primary btn-sm" data-action="confirm-print">Kirim ke Printer Jaringan Kios / KFO</button>
          <button type="button" class="btn btn-sm" data-action="close-modal">Batal</button>
        </div>
      </div>
    </div>`;
    render();
  }

  function openAuditModal(id) {
    const a = state.applications.find((x) => x.id === id);
    if (!a) return;
    modalHtml = `<div class="modal-backdrop" data-action="close-modal">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title" onclick="event.stopPropagation()">
        <div class="modal-head"><h2 id="modal-title">Jejak Audit Lengkap: ${escapeHtml(a.sbrNo)} (${escapeHtml(a.nama)})</h2><button type="button" class="btn btn-sm" data-action="close-modal">Tutup (Esc)</button></div>
        <ul class="check-list">${(a.auditTrail || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </div>
    </div>`;
    render();
  }

  function render() {
    const root = document.getElementById("app-root");
    const theme = localStorage.getItem("gadai_v2_theme") || "light";
    document.documentElement.setAttribute("data-theme", theme);
    const roles = getRoles();
    const isD2 = state.deployMode === 2;

    let stageHtml = "";
    if (state.activeRole === "web_pusat") {
      stageHtml = D1.renderWebPusat(state);
    } else {
      let view;
      if (state.activeRole === "so") view = D1.renderSO(state);
      else if (state.activeRole === "admin") view = D1.renderAdmin(state);
      else if (state.activeRole === "go") view = D1.renderGO(state);
      else if (state.activeRole === "gbm") view = D1.renderGBM(state);
      else if (state.activeRole === "gdh") view = D1.renderGDH(state);
      else if (state.activeRole === "goo") view = D2.renderGOO(state);
      else view = D2.renderGOS(state);

      const curSub = state.activeSubTab[state.activeRole];
      stageHtml = `<div class="tablet-stage">
        <section class="tablet-frame" aria-label="${escapeHtml(view.headerTitle)}">
          <div class="device-caption">
            <span>APK TABLET ANDROID (9:16)</span>
            <span class="cap-tag">${isD2 ? "Deploy 2 (Penuh Q1)" : "Deploy 1 (Februari)"}</span>
          </div>
          <div class="tablet-header">
            <h1 class="tablet-header-title">${view.headerTitle}</h1>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="stle-chip tabular">STLE ${rupiah(state.params.stle)}</span>
              ${view.headerExtra || ""}
            </div>
          </div>
          <div class="tablet-scroll" id="tablet-scroll-box">
            ${view.officerSwitch || ""}
            ${view.content}
          </div>
          <nav class="tablet-bottom-nav" aria-label="Menu Bawah Tablet">
            ${view.bottomNav.map((b) => `<button type="button" class="bnav-btn" aria-current="${curSub === b.id ? "page" : "false"}" data-action="subtab" data-role="${state.activeRole}" data-tab="${b.id}">${escapeHtml(b.label)}</button>`).join("")}
          </nav>
        </section>
        <aside class="inspector-panel" aria-label="Panduan Uji Fitur Peran Ini">
          ${view.guide}
          <div class="card-alt">
            <h3>Cakupan Rilis ${isD2 ? "Deploy 2 (Akhir Maret 2027)" : "Deploy 1 (Akhir Februari 2027)"}</h3>
            <p class="muted">${isD2
              ? "Seluruh 15 tiket Q1 aktif dengan 7 seksi FPR/FPQ lengkap, Form Hasil EDD resmi, HICEP multi-barang, Buka Pagi Cover In Wajib, Buku Kas Digital Rp 0, Tutup Hari Terpadu, Re-appraisal Objektif + QR A4, serta Tablet GOO & GOS Brankas Dual Custody lengkap Post-Audit TTD dan Stock Opname Kamera Tablet."
              : "8 tiket Deploy 1 aktif dengan 7 seksi FPR/FPQ lengkap (60+ kolom), Form Hasil EDD resmi, HICEP multi-barang + Range FTV, Web Parameter Pusat + Role Alternate, Tablet SO, Tab Prospek SO & Account Inquiry, BWMP + Layar GDH Lengkap, Akad Kamera Langsung, Auto-Disbursement SFTP T24 tanpa GOO/GOS, dan Serah Tunai Kamera Tablet."}</p>
          </div>
        </aside>
      </div>`;
    }

    root.innerHTML = `
      <header class="demo-topbar">
        <div class="demo-topbar-inner">
          <div class="brand-lockup">
            <span class="brand-mark">tepat</span>
            <div>
              <p class="brand-title">${isD2 ? "Demo Deploy 2: Akhir Maret 2027 (Penuh 15 Tiket Q1)" : "Demo Deploy 1: Akhir Februari 2027 (8 Tiket Awal)"}</p>
              <p class="brand-sub">All-Tablet Android APK + Web Internal Pusat | 7 Seksi Lengkap &amp; Tanpa GOO/GOS saat Pencairan</p>
            </div>
          </div>
          <nav class="topbar-actions" aria-label="Kontrol Demo">
            <a href="index.html" class="btn btn-sm">Ringkasan</a>
            <a href="${isD2 ? "deploy1.html" : "deploy2.html"}" class="btn btn-sm">${isD2 ? "Lihat Deploy 1" : "Lihat Deploy 2"}</a>
            <button type="button" class="btn btn-sm" data-action="toggle-theme">${theme === "dark" ? "Mode Terang" : "Mode Gelap"}</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="reset-demo">Reset Data Demo</button>
          </nav>
        </div>
      </header>
      <div class="role-bar"><div class="role-bar-inner"><div class="role-tabs" role="tablist" aria-label="Pilih Peran Pengguna">
        ${roles.map((r) => `<button type="button" class="role-tab" role="tab" aria-selected="${state.activeRole === r.id}" data-action="switch-role" data-role="${r.id}"><span>${escapeHtml(r.label)}</span>${r.count !== "" ? `<span class="role-count tabular">${r.count}</span>` : ""}</button>`).join("")}
      </div></div></div>
      <main id="app-stage" class="stage-main">${stageHtml}</main>
      ${modalHtml || ""}
      ${toastText ? `<div class="toast" role="status" aria-live="polite">${escapeHtml(toastText)}</div>` : ""}
    `;

    const viewKey = `${state.activeRole}:${state.activeSubTab[state.activeRole]}:${D1.UI.adminFormOpen}:${D1.UI.goActiveAppId || ""}`;
    if (viewKey !== lastViewKey) {
      lastViewKey = viewKey;
      const box = document.getElementById("tablet-scroll-box");
      if (box) box.scrollTop = 0;
    }
  }

  function applyAdminPreset(presetKey, fromProspect) {
    const d = D1.emptyAdminDraft();
    d.consentUupdp = true;
    d.dukcapilChecked = true;
    d.sbrCode = String(271050 + state.applications.length);
    d.kodeMarketing = fromProspect ? fromProspect.lastSoCode : "63990003";
    d.sumberSo = fromProspect ? fromProspect.lastSo : "Walk-In Kios";
    d.fromProspectId = fromProspect ? fromProspect.id : null;

    if (fromProspect) {
      const full = Core.makeFullSections({ nama: fromProspect.nama, nik: fromProspect.nik, alamatFull: fromProspect.alamat, pekerjaan: fromProspect.pekerjaan, hp: fromProspect.hp, plafon: 12000000, fotoCddSo: `Foto_CDD_${fromProspect.lastSoCode}_Geotag.jpg` });
      Object.assign(d, full);
      d.isExisting = fromProspect.isExisting;
      d.metodeCair = "TUNAI";
      d.rekNo = "1234567890";
      return d;
    }

    if (presetKey === "lama10") {
      d.isExisting = true; d.cif = "CIF-90041288"; d.rekeningAktif = "7012993811";
      const full = Core.makeFullSections({ nama: "Hj. Kartini Wulandari", nik: "3607118899000099", tempatLahir: "Serang", tglLahir: "1982-06-10", alamatFull: "Jl. Sultan Ageng Tirtayasa No. 88 Pasar Royal, Kota Serang", pekerjaan: "Toko Busana Muslim Kartini", hp: "081766554433", plafon: 8500000 });
      d.dataDiri = full.dataDiri;
      d.dataPasangan = full.dataPasangan;
      d.dataPekerjaan = full.dataPekerjaan;
      // Nasabah Lama: Seksi 4 s.d. 7 BENAR-BENAR KOSONG dulu agar jelas bedanya dengan Nasabah Baru!
      d.dataKeuangan = { penghasilan: "", sumberDana: "", tujuanDana: "", frekDebet: "", nomDebet: "", frekKredit: "", nomKredit: "", estimasiPlafon: "" };
      d.lampiran = { fotoKtp: "", fotoSelfie: "", fotoKk: "", fotoCddSo: "" };
      d.sbrCode = "";
      d.kodeMarketing = "";
      d.metodeCair = "TUNAI";
      d.savedSections.s1 = true;
    } else if (presetKey === "bedanama") {
      const full = Core.makeFullSections({ nama: "Siti Aminah", nik: "3201054508880002", alamatFull: "Jl. Suryakencana No. 42 RT 01 RW 02, Kec. Bogor Tengah, Kota Bogor", pekerjaan: "Pedagang Kain Pasar Anyar", hp: "081298881122", plafon: 12000000 });
      Object.assign(d, full);
      d.metodeCair = "BIFAST"; d.bankLain = "BCA"; d.rekNo = "9988776655";
      d.inquiry = Core.inquireBankAccount("9988776655", "Siti Aminah");
      d.pernyataanBedaNama = true;
    } else if (presetKey === "highrisk") {
      d.highRisk = true;
      const full = Core.makeFullSections({ nama: "Pasmiyanti", nik: "1671061602020011", tempatLahir: "Palopo", tglLahir: "2002-02-06", alamatFull: "Jl. Jenderal Sudirman No. 55, Kec. Bogor Tengah, Kota Bogor", statusPekerjaan: "Ibu Rumah Tangga", pekerjaan: "Ibu Rumah Tangga / Perdagangan", bidangUsaha: "Perdagangan Perhiasan & Logam", hp: "081277112233", plafon: 24000000 });
      Object.assign(d, full);
      d.metodeCair = "REKENING_BTPNS";
    } else if (presetKey === "over50") {
      d.isExisting = true; d.cif = "CIF-88019452"; d.rekeningAktif = "7011884502"; d.existingActiveLoan = 42000000;
      const full = Core.makeFullSections({ nama: "Haji Sulaiman", nik: "3201051002750007", jk: "Laki - Laki", alamatFull: "Jl. Ahmad Yani No. 88, Tanah Sareal, Kota Bogor", pekerjaan: "Distributor Sembako", hp: "081122334455", plafon: 15000000 });
      Object.assign(d, full);
      d.metodeCair = "REKENING_BTPNS";
    } else {
      const full = Core.makeFullSections({ nama: "Dewi Anggraini", nik: "3201055104890006", alamatFull: "Jl. Pajajaran Indah III No. 27, Kec. Bogor Timur, Kota Bogor", pekerjaan: "Katering Harian Dewi", bidangUsaha: "Penyediaan Makanan & Katering", hp: "081377889900", plafon: 15000000 });
      Object.assign(d, full);
      d.metodeCair = "TUNAI";
    }
    return d;
  }

  /* Delegated Click Events */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const act = el.dataset.action;

    if (act === "toggle-theme") { localStorage.setItem("gadai_v2_theme", document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"); render(); return; }
    if (act === "reset-demo") { state = Core.resetState(); D1.UI.adminFormOpen = false; D1.UI.goActiveAppId = null; modalHtml = null; showToast("Seluruh data simulasi direset ke kondisi awal."); return; }
    if (act === "switch-role") { state.activeRole = el.dataset.role; D1.UI.goActiveAppId = null; persistAndRender(); return; }
    if (act === "subtab") { state.activeSubTab[el.dataset.role] = el.dataset.tab; D1.UI.goActiveAppId = null; persistAndRender(); return; }
    if (act === "switch-officer") { state.activeOfficer[el.dataset.role] = el.dataset.val; persistAndRender(`Aktif sebagai ${el.dataset.val}`); return; }
    if (act === "toggle-param") { state.params[el.dataset.key] = el.checked; persistAndRender("Pengaturan saklar transisi diperbarui."); return; }
    if (act === "toggle-stle-day") { state.simDayOffset = state.simDayOffset === 0 ? 1 : 0; persistAndRender(state.simDayOffset === 1 ? "Simulasi H+1 aktif: persetujuan lintas tanggal STLE terkunci!" : "Kembali ke Hari Sama (H+0)."); return; }
    if (act === "close-modal") { modalHtml = null; render(); return; }
    if (act === "confirm-print") { modalHtml = null; showToast("Dokumen PDF A4 terkirim ke antrean cetak jaringan Kios/KFO."); return; }
    if (act === "print-doc") { openPrintModal(el.dataset.doc, el.dataset.id); return; }
    if (act === "open-audit") { openAuditModal(el.dataset.id); return; }

    /* SO Actions */
    if (act === "so-preset") {
      const p = el.dataset.preset;
      if (p === "setuju") Object.assign(D1.UI.soForm, { consent: "SETUJU", nama: "Ibu Kartika Dewi", alamat: "Jl. Raya Tajur No. 77, Kec. Bogor Timur, Kota Bogor", pekerjaan: "Pedagang Busana Muslim", hp: "081233445566", nik: "3201054909910003", minat: "YA", photoTaken: true, gpsMock: false });
      else if (p === "tolak") Object.assign(D1.UI.soForm, { consent: "MENOLAK", nama: "Pak Agus Salim", alamat: "", pekerjaan: "", hp: "", nik: "", minat: "TIDAK", alasanTolak: "Tawaran dirasa terlalu rendah", photoTaken: false, gpsMock: false });
      else Object.assign(D1.UI.soForm, { consent: "SETUJU", nama: "Siti Aminah", alamat: "Jl. Suryakencana No. 42, Bogor Tengah", pekerjaan: "Pedagang Kain", hp: "081298881122", nik: "3201054508880002", minat: "YA", photoTaken: true, gpsMock: false });
      render(); return;
    }
    if (act === "so-take-photo") { D1.UI.soForm.photoTaken = true; showToast("Foto kamera langsung & koordinat GPS tercatat."); return; }
    if (act === "so-toggle-mockgps") { D1.UI.soForm.gpsMock = el.checked; render(); return; }
    if (act === "so-upgrade") {
      const p = state.prospects.find((x) => x.id === el.dataset.id);
      if (p) {
        const soName = state.activeOfficer.so === "SO-1" ? "SO-1 (Andi - 226MM001)" : "SO-2 (Budi - 226MM002)";
        const soCode = state.activeOfficer.so === "SO-1" ? "226MM001" : "226MM002";
        p.consent = "SETUJU"; p.minat = "YA"; p.nik = "3201051402840009";
        p.alamat = "Jl. Empang No. 21, Kec. Bogor Selatan, Kota Bogor"; p.pekerjaan = "Pedagang Kuliner"; p.hp = "081288990011";
        p.lastSo = soName; p.lastSoCode = soCode; p.status = "Siap Diproses Admin Kios";
        p.visits.push({ ke: p.visits.length + 1, tgl: state.params.stleDate, so: soName, hasil: "Tawarkan Ulang - Setuju Consent & Berminat", geotag: "-6.5974, 106.8065" });
        persistAndRender("Berhasil Tawarkan Ulang (Upgrade Consent)! Data langsung masuk Tab Prospek SO di Admin Kios.");
      }
      return;
    }
    if (act === "so-followup") {
      const p = state.prospects.find((x) => x.id === el.dataset.id);
      if (p) {
        const soName = state.activeOfficer.so === "SO-1" ? "SO-1 (Andi - 226MM001)" : "SO-2 (Budi - 226MM002)";
        p.lastSo = soName; p.lastSoCode = state.activeOfficer.so === "SO-1" ? "226MM001" : "226MM002"; p.geotag = "-6.5976, 106.8068";
        p.visits.push({ ke: p.visits.length + 1, tgl: state.params.stleDate, so: soName, hasil: "Follow-Up Lapangan (Geotag GPS Asli)", geotag: p.geotag });
        persistAndRender("Catatan Follow-Up & Geotag tersimpan pada riwayat lintas SO.");
      }
      return;
    }

    /* Admin Kios Actions */
    if (act === "admin-filter") { state.adminFilter = el.dataset.val; persistAndRender(); return; }
    if (act === "admin-new-form") { D1.UI.adminFormOpen = true; D1.UI.adminDraft = D1.emptyAdminDraft(); render(); return; }
    if (act === "admin-cancel-form") { D1.UI.adminFormOpen = false; render(); return; }
    if (act === "admin-pull-so") {
      const p = state.prospects.find((x) => x.id === el.dataset.id);
      if (p) {
        D1.UI.adminFormOpen = true;
        D1.UI.adminDraft = applyAdminPreset("so", p);
        showToast(`Data prospek ${p.nama} ditarik ke 7 Seksi Lengkap (Kode Pemasar: ${p.lastSoCode}).`);
      }
      return;
    }
    if (act === "admin-preset") {
      D1.UI.adminDraft = applyAdminPreset(el.dataset.preset, null);
      render(); return;
    }
    if (act === "admin-toggle-open7") {
      D1.UI.adminDraft.openAll7 = !D1.UI.adminDraft.openAll7;
      render(); return;
    }
    if (act === "admin-save-sec") {
      const k = el.dataset.secKey;
      D1.UI.adminDraft.savedSections[k] = true;
      showToast(`Seksi ${k.toUpperCase()} tersimpan / terkonfirmasi.`); return;
    }
    if (act === "admin-fill-s47") {
      const d = D1.UI.adminDraft;
      d.dataKeuangan = { penghasilan: "> 10 Juta - 25 Juta", sumberDana: "Hasil Usaha", tujuanDana: "Modal Kerja Usaha", frekDebet: "10", nomDebet: "12000000", frekKredit: "14", nomKredit: "18000000", estimasiPlafon: "8500000" };
      d.lampiran = { fotoKtp: "eKTP_NasabahLama_KameraTablet.jpg", fotoSelfie: "Selfie_NasabahLama_KameraTablet.jpg", fotoKk: "KK_NasabahLama.jpg", fotoCddSo: "" };
      d.sbrCode = String(271050 + state.applications.length);
      d.kodeMarketing = "63990003";
      d.savedSections = { s1: true, s2: true, s3: true, s4: true, s5: true, s6: true, s7: true };
      showToast("Seksi 2-3 terkonfirmasi dan Seksi 4 s.d. 7 terisi cepat!"); return;
    }
    if (act === "admin-check-dukcapil") {
      if ((D1.UI.adminDraft.dataDiri.nik || "").length < 16) { showToast("Masukkan 16 digit NIK KTP terlebih dahulu."); return; }
      D1.UI.adminDraft.dukcapilChecked = true;
      showToast("Lolos cek Dukcapil & Database Lokal CMDM."); return;
    }
    if (act === "admin-upload-doc") {
      D1.UI.adminDraft.lampiran[el.dataset.doc] = `${el.dataset.doc}_KameraTablet.jpg`;
      showToast("Foto dokumen berhasil diambil via Kamera Tablet Admin."); return;
    }
    if (act === "admin-gen-sbr") {
      D1.UI.adminDraft.sbrCode = String(271050 + state.applications.length);
      render(); return;
    }
    if (act === "admin-inquire-rek") {
      const res = Core.inquireBankAccount(D1.UI.adminDraft.rekNo, D1.UI.adminDraft.dataDiri.namaKtp);
      if (!res.ok) { showToast(res.error); return; }
      D1.UI.adminDraft.inquiry = res;
      showToast(`Nama pemilik rekening ditemukan: ${res.ownerName}`); return;
    }
    if (act === "admin-fix-return") {
      const a = state.applications.find((x) => x.id === el.dataset.id);
      if (a) { a.status = "MENUNGGU_GO"; a.returnReason = ""; a.auditTrail.push(`${nowTime()} - Admin Kios memperbaiki data 7 seksi, mencetak ulang, dan mengirim kembali ke GO`); persistAndRender("Perbaikan selesai dan berkas dikirim ulang ke Tablet GO."); }
      return;
    }
    if (act === "admin-cash-handover") {
      const a = state.applications.find((x) => x.id === el.dataset.id);
      if (a) {
        if (state.deployMode === 2 && state.cash.balance < a.plafon) { showToast("Saldo Kas Kios kurang! Ajukan Tambah Kas Tengah Hari (persetujuan GBM) di tab Kas Kios."); return; }
        a.status = "SIAP_KIRIM_SORE"; a.posisiEmas = "Brankas Kecil Kios (Siap Kirim Sore)";
        a.auditTrail.push(`${nowTime()} - Admin Kios mengambil foto Kamera Tablet (Nasabah + Uang + SBR) & menyerahkan tunai ${rupiah(a.plafon)}`);
        if (state.deployMode === 2) { state.cash.balance -= a.plafon; state.cash.ledger.push({ time: nowTime(), desc: `Serah Tunai ${a.sbrNo} (${a.nama})`, sign: "-", amount: a.plafon, after: state.cash.balance }); }
        const linkedP = state.prospects.find((p) => p.linkedAppId === a.id);
        if (linkedP) linkedP.status = "Berhasil Cair";
        persistAndRender("Foto Kamera Tablet tercatat & uang tunai diserahkan! Status prospek SO terbarui menjadi Berhasil Cair.");
      }
      return;
    }

    /* GO Actions */
    if (act === "go-open-app") {
      D1.UI.goActiveAppId = el.dataset.id;
      const a = state.applications.find((x) => x.id === el.dataset.id);
      if (a && a.status === "MENUNGGU_GO") {
        D1.UI.goHicep = {
          items: [{ nama: "Kalung Rantai Emas 22K", jenis: "PERHIASAN", beratKotor: 12, pengurang: 0.8, karat: 22 }],
          ftv: state.params.ftvPerhiasanMin,
          alasanFtv: "",
          plafon: a.isExisting && a.existingActiveLoan === 0 ? 8500000 : 12000000,
          photos: false,
          edd: { jenisEdd: "Pembukaan Baru", periodeTahun: "2027", highRiskCustomer: true, highRiskBusiness: false, verifLokasiOk: false, infoLainnyaOk: false, catatan: "" },
        };
      }
      D1.UI.goAkad = { riplay: "YA", livePhotoTaken: false };
      render(); return;
    }
    if (act === "go-close-app") { D1.UI.goActiveAppId = null; render(); return; }
    if (act === "go-chk7") { D1.UI.goChecks[`${el.dataset.id}_${el.dataset.num}`] = el.checked; render(); return; }
    if (act === "go-check-all7") { for (let n = 1; n <= 7; n++) D1.UI.goChecks[`${el.dataset.id}_${n}`] = true; render(); return; }
    if (act === "go-add-item") { D1.UI.goHicep.items.push({ nama: "Cincin Emas Tambahan", jenis: "PERHIASAN", beratKotor: 4.5, pengurang: 0.3, karat: 22 }); render(); return; }
    if (act === "go-del-item") { D1.UI.goHicep.items.splice(Number(el.dataset.idx), 1); render(); return; }
    if (act === "go-return-admin") {
      const a = state.applications.find((x) => x.id === el.dataset.id);
      if (a) { a.status = "PERBAIKAN_ADMIN"; a.returnReason = "Salah ketik data pekerjaan / alamat pada cetakan FPQ (cetakan lama dibatalkan)."; a.auditTrail.push(`${nowTime()} - GO mengembalikan berkas salah ketik ke Admin Kios`); D1.UI.goActiveAppId = null; persistAndRender("Berkas dikembalikan ke tab Perlu Aksi di Tablet Admin Kios."); }
      return;
    }
    if (act === "go-take-3photos") { D1.UI.goHicep.photos = true; showToast("3 foto teknis emas berhasil diambil dari Kamera Tablet GO."); return; }
    if (act === "go-submit-hicep") {
      const a = state.applications.find((x) => x.id === el.dataset.id);
      if (!a) return;
      const h = D1.UI.goHicep;
      if (h.items.some((x) => Number(x.karat) < 8)) { showToast("Ditolak: ada barang dengan kadar di bawah 8 karat. Kembalikan emas tukar Kitir."); return; }
      const hasLmOnly = h.items.every((x) => x.jenis === "LM");
      const minF = hasLmOnly ? state.params.ftvLmMin : state.params.ftvPerhiasanMin;
      if (h.ftv > minF && !h.alasanFtv.trim()) { showToast("Wajib mengisi alasan persaingan lapangan untuk FTV di atas standar!"); return; }
      if (!h.photos) { showToast("Wajib mengambil 3 foto teknis emas terlebih dahulu."); return; }
      if (a.highRisk && (!h.edd.verifLokasiOk || !h.edd.catatan.trim())) { showToast("Wajib centang verifikasi lokasi dan isi catatan pada Form Hasil EDD!"); return; }

      const calc = Core.calcMultiItems(state, h.items, h.ftv);
      const totalAccum = (a.existingActiveLoan || 0) + Number(h.plafon);
      a.items = calc.detail;
      a.jenisEmas = hasLmOnly ? "LM" : "PERHIASAN";
      a.beratKotor = calc.totalBk; a.pengurang = calc.totalPeng; a.beratBersih = calc.totalBb;
      a.karat = Number(h.items[0].karat);
      a.ftvPct = h.ftv; a.alasanFtv = h.alasanFtv;
      a.nilaiTaksiran = calc.totalTaksiran; a.plafon = Number(h.plafon);
      a.edd = a.highRisk ? { ...h.edd } : null;
      a.appraisedByGo = state.activeOfficer.go || "GO-1";

      if (totalAccum > state.params.bwmpGdh) {
        a.status = "DITOLAK_BWMP"; a.posisiEmas = "Dikembalikan ke Nasabah (Ditolak BWMP > 50 Jt)";
        a.auditTrail.push(`${nowTime()} - Ditolak otomatis BWMP Q1 (akumulasi ${rupiah(totalAccum)} > Rp 50 Jt)`);
        D1.UI.goActiveAppId = null;
        persistAndRender("Pengajuan ditolak otomatis karena akumulasi per nasabah melebihi Rp 50 juta."); return;
      }
      const isDirectGo = a.isExisting && totalAccum <= state.params.bwmpGo && !a.highRisk && h.ftv === minF && !a.bedaNamaRek;
      if (isDirectGo) {
        a.status = "SIAP_AKAD"; a.approvedBy = `${a.appraisedByGo} (Putus Langsung <= 10 Jt)`; a.posisiEmas = "Siap Pengikatan Akad di Kios";
        a.auditTrail.push(`${nowTime()} - ${a.appraisedByGo} putus langsung Nasabah Lama <= 10 Jt (${rupiah(a.plafon)})`);
        persistAndRender("Disetujui langsung oleh GO! Lanjut Pengikatan Akad.");
      } else if (totalAccum > state.params.bwmpGbm || a.highRisk) {
        a.status = "MENUNGGU_GDH"; a.posisiEmas = "Menunggu Persetujuan GDH (Alih GBC)";
        a.auditTrail.push(`${nowTime()} - ${a.appraisedByGo} submit HICEP (${a.items.length} barang, FTV ${h.ftv}%) -> Alih GBC kosong ke GDH`);
        D1.UI.goActiveAppId = null; persistAndRender("Berkas masuk antrean Persetujuan Tablet GDH.");
      } else {
        a.status = "MENUNGGU_GBM"; a.posisiEmas = "Menunggu Persetujuan GBM / Alternate GBM";
        a.auditTrail.push(`${nowTime()} - ${a.appraisedByGo} submit HICEP (${a.items.length} barang, FTV ${h.ftv}%) -> Antrean GBM / Alternate GBM`);
        D1.UI.goActiveAppId = null; persistAndRender("Berkas masuk antrean GBM / Alternate GBM (Uji Anti Self-Approval!).");
      }
      return;
    }
    if (act === "go-void-sbr") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { const oldSbr = a.sbrNo; a.sbrNo = Core.makeSbr(state); a.auditTrail.push(`${nowTime()} - Blanko SBR ${oldSbr} rusak dicatat batal permanen, diganti ke ${a.sbrNo}`); persistAndRender(`Blanko ${oldSbr} dibatalkan permanen dan diganti ke ${a.sbrNo}.`); } return; }
    if (act === "go-cancel-riplay") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.status = "BATAL_RIPLAY"; a.posisiEmas = "Dikembalikan ke Nasabah (Batal RIPLAY)"; a.auditTrail.push(`${nowTime()} - Nasabah menolak RIPLAY; blanko SBR ${a.sbrNo} dicoret BATAL permanen`); D1.UI.goActiveAppId = null; persistAndRender(`Pengajuan dibatalkan final dan SBR ${a.sbrNo} dikunci permanen.`); } return; }
    if (act === "go-take-akad-photo") { D1.UI.goAkad.livePhotoTaken = true; showToast("Foto dokumen bertanda tangan diambil langsung dari kamera Tablet GO."); return; }
    if (act === "go-trigger-sftp") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.status = "MENUNGGU_SFTP_T24"; a.sftpStatus = "DIKIRIM_AUTO_RETRY"; a.posisiEmas = "Menunggu Konfirmasi Pencairan T24"; a.auditTrail.push(`${nowTime()} - Foto TTD Kamera Langsung lengkap -> Auto-Disbursement mengirim file unik ke SFTP T24 (tanpa GOO/GOS)`); persistAndRender("Instruksi pencairan otomatis terkirim ke folder SFTP T24!"); } return; }
    if (act === "go-sim-t24-timeout") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.status = "ALERT_TIM_T24"; a.auditTrail.push(`${nowTime()} - File sudah di folder T24 namun lewat batas waktu -> Alert otomatis dikirim ke Tim T24`); persistAndRender("Peringatan otomatis terkirim ke Tim T24."); } return; }
    if (act === "go-sim-t24-ok") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.status = "BERHASIL_CAIR_GO"; a.sftpStatus = "BERHASIL_CAIR"; a.posisiEmas = "Cair T24 - Menunggu GO Serah SBR"; a.auditTrail.push(`${nowTime()} - Polling folder SFTP T24 membaca status Berhasil Cair 100% + debet admin ${rupiah(state.params.adminFee)}`); persistAndRender("T24 konfirmasi Berhasil Cair 100%! Lanjut GO serah SBR & tukar Kitir."); } return; }
    if (act === "go-finish-sbr") {
      const a = state.applications.find((x) => x.id === el.dataset.id);
      if (a) {
        if (a.metodeCair === "TUNAI") {
          a.status = "SIAP_SERAH_TUNAI"; a.posisiEmas = "Brankas Kecil Kios (Menunggu Serah Tunai Admin)";
          a.auditTrail.push(`${nowTime()} - GO serah SBR & simpan emas -> Tiket serah tunai aktif di Tablet Admin Kios`);
          D1.UI.goActiveAppId = null; persistAndRender("SBR diserahkan & emas diamankan! Tiket serah tunai kini tampil di tab Perlu Aksi Tablet Admin Kios.");
        } else {
          a.status = "SIAP_KIRIM_SORE"; a.posisiEmas = "Brankas Kecil Kios (Siap Kirim Sore)";
          a.auditTrail.push(`${nowTime()} - GO serah SBR & simpan emas -> Transaksi selesai cair (Non-Tunai)`);
          const linkedP = state.prospects.find((p) => p.linkedAppId === a.id);
          if (linkedP) linkedP.status = "Berhasil Cair";
          D1.UI.goActiveAppId = null; persistAndRender("Pencairan selesai dan status prospek SO diperbarui menjadi Berhasil Cair!");
        }
      }
      return;
    }

    /* GBM & GDH Actions */
    if (act === "gbm-chk7") { D1.UI.gbmChecks[`${el.dataset.id}_${el.dataset.num}`] = el.checked; render(); return; }
    if (act === "gbm-check-all7") { for (let n = 1; n <= 7; n++) D1.UI.gbmChecks[`${el.dataset.id}_${n}`] = true; render(); return; }
    if (act === "gbm-approve") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { const actor = state.activeOfficer.gbm || "GBM-UTAMA"; a.status = "SIAP_AKAD"; a.approvedBy = actor === "GBM-UTAMA" ? "GBM Utama (Ratna)" : `Alternate GBM (${actor})`; a.posisiEmas = "Disetujui GBM - Siap Akad di Kios"; a.auditTrail.push(`${nowTime()} - Disetujui ${a.approvedBy} (Cek ulang 7 seksi lengkap) -> CIF & Rekening T24 terbentuk`); persistAndRender(`Disetujui oleh ${a.approvedBy}! Berkas kembali ke Tablet GO untuk Akad.`); } return; }
    if (act === "gbm-return-go") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.status = "MENUNGGU_GO"; a.createdDayOffset = state.simDayOffset; a.auditTrail.push(`${nowTime()} - Dikembalikan ke GO untuk hitung ulang memakai STLE hari berjalan`); persistAndRender("Berkas dikembalikan ke Tablet GO untuk penaksiran ulang."); } return; }
    if (act === "gdh-approve") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.status = "SIAP_AKAD"; a.approvedBy = "GDH (Alih GBC Kosong)"; a.posisiEmas = "Disetujui GDH - Siap Akad di Kios"; a.auditTrail.push(`${nowTime()} - Disetujui Final oleh GDH -> CIF & Rekening T24 terbentuk`); persistAndRender("Disetujui final oleh GDH! Berkas kembali ke Tablet GO untuk Akad."); } return; }
    if (act === "gdh-filter") { state.gdhFilter = el.dataset.val; persistAndRender(); return; }

    /* Deploy 2 Specific Actions */
    if (act === "d2-go-coverin") { state.morning.coverInStatus = "IN_TRANSIT"; persistAndRender("Cover In pagi berstatus Dalam Perjalanan menuju Tablet Admin Kios."); return; }
    if (act === "d2-go-test-airuji") { showToast("Ditolak: Umur Air Uji >= 14 hari! Ganti air uji baru sebelum mengunggah foto kesiapan."); return; }
    if (act === "d2-go-upload-3foto") { state.morning.photosUploaded = true; state.morning.kiosList[0].photosOk = true; state.morning.kiosList[0].status = "Menunggu Review GBM"; persistAndRender("3 foto kesiapan terunggah dan otomatis tercentang! Siap ditinjau GBM / Alt GBM."); return; }
    if (act === "d2-admin-accept-coverin") { state.morning.coverInStatus = "DITERIMA"; state.cash.balance += state.morning.coverInAmount; state.cash.ledger.push({ time: nowTime(), desc: "Cover In Modal Pagi dari GO", sign: "+", amount: state.morning.coverInAmount, after: state.cash.balance }); persistAndRender("Cover In pagi diterima! Saldo Kas Kios bertambah dan tombol Pengajuan Baru terbuka."); return; }
    if (act === "d2-admin-req-tambahkas") { state.cash.tambahKasPending = { amount: 10000000, reason: "Lonjakan pencairan tunai kios", status: "MENUNGGU_GBM" }; persistAndRender("Pengajuan Tambah Kas Rp 10.000.000 dikirim ke tab Kesiapan GBM."); return; }
    if (act === "d2-admin-setor-gadai") { state.cash.balance += 500000; state.cash.ledger.push({ time: nowTime(), desc: "Setor Tunai Gadai (GE-270215) + Bukti A4", sign: "+", amount: 500000, after: state.cash.balance }); Core.saveState(state); openPrintModal("BUKTI_SETOR_A4", "ALL"); return; }
    if (act === "d2-admin-coverout") { const rem = state.cash.balance; state.cash.balance = 0; state.cash.coverOutDone = true; state.cash.ledger.push({ time: nowTime(), desc: "Cover Out Akhir Hari ke GO (Kotak Kas Rp 0)", sign: "-", amount: rem, after: 0 }); persistAndRender("Cover Out selesai hingga Rp 0! Layar Tutup Hari Terpadu GO kini aktif."); return; }
    if (act === "d2-go-confirm-coverout") { state.cash.goConfirmedCoverOut = true; persistAndRender("Penerimaan sisa kas Rp 0 dikonfirmasi GO."); return; }
    if (act === "d2-toggle-vault") { state.vault[el.dataset.key] = el.checked; persistAndRender(); return; }
    if (act === "d2-sim-gbm-kurir") { state.vault.gbmApproveKurir = true; persistAndRender("GBM menyetujui pengiriman oleh GO Pengganti."); return; }
    if (act === "d2-go-start-transit") { state.applications.forEach((a) => { if (a.status === "SIAP_KIRIM_SORE") { a.status = "IN_TRANSIT_KFO"; a.posisiEmas = "Dalam Perjalanan Sore ke KFO"; a.auditTrail.push(`${nowTime()} - GO memulai pengiriman sore terpadu (Kas Rp 0 + Emas) menuju KFO`); } }); persistAndRender("Pengiriman sore menuju KFO dimulai! Lanjut ke tab Terima Sore di Tablet GBM."); return; }
    if (act === "d2-gbm-approve-kios") { const idx = Number(el.dataset.idx); state.morning.kiosList[idx].approved = true; state.morning.kiosList[idx].status = "Siap (Disetujui)"; if (idx === 0) state.morning.gbmApprovedPhotos = true; persistAndRender(`3 foto kesiapan ${state.morning.kiosList[idx].kios} disetujui.`); return; }
    if (act === "d2-gbm-approve-tambahkas") { if (state.cash.tambahKasPending) { state.cash.tambahKasPending.status = "DISETUJUI_GBM"; state.cash.balance += state.cash.tambahKasPending.amount; state.cash.ledger.push({ time: nowTime(), desc: "Tambah Kas Tengah Hari (Disetujui GBM)", sign: "+", amount: state.cash.tambahKasPending.amount, after: state.cash.balance }); persistAndRender("Tambah kas tengah hari disetujui dan langsung menambah Saldo Kas Kios."); } return; }
    if (act === "d2-verify-pin-saksi") { state.vault.pinSaksiVerified = true; persistAndRender("PIN Saksi Unit Operasional terverifikasi."); return; }
    if (act === "d2-toggle-teller-kfo") { state.cash.tellerKfoConfirmed = el.checked; persistAndRender(); return; }
    if (act === "d2-gbm-receive-sore") { state.applications.forEach((a) => { if (a.status === "IN_TRANSIT_KFO") { a.status = "MENUNGGU_REAPPRAISAL"; a.posisiEmas = "Diterima KFO - Antrean Re-appraisal GBM"; a.auditTrail.push(`${nowTime()} - GBM menerima kiriman sore di KFO (Cek CCTV/PIN & Setor Kas Teller KFO OK)`); } }); state.activeSubTab.gbm = "reappraisal"; persistAndRender("Kiriman sore diterima! Lanjut Re-appraisal objektif."); return; }
    if (act === "d2-titipan-cycle") { const order = ["NONE", "TERSIMPAN_SEMENTARA (Dual Custody GOO+GOS)", "DIAMBIL_PAGI (< 12.00)"]; state.vault.titipanStatus = order[(order.indexOf(state.vault.titipanStatus) + 1) % order.length]; persistAndRender(`Status Titipan Sementara: ${state.vault.titipanStatus}`); return; }
    if (act === "d2-gbm-submit-reapp") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { const diff = Math.abs(Number(D2.UI2.reappKarat) - Number(a.karat)); a.reappraisal = { by: state.activeOfficer.gbm, berat: Number(D2.UI2.reappBerat), karat: Number(D2.UI2.reappKarat), selisihKarat: diff, status: diff > 2 ? "SELISIH > 2 KARAT (EVALUASI GO)" : "COCOK" }; a.auditTrail.push(`${nowTime()} - Re-appraisal objektif oleh ${state.activeOfficer.gbm}: selisih ${diff} karat (STLE tanggal cair)`); persistAndRender("Hasil Re-appraisal disimpan! Pembanding GO terbuka, lanjut cetak Label QR A4."); } return; }
    if (act === "d2-gbm-seal-photo") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.sealPhotoDone = true; persistAndRender("Foto kantong tersegel permanen + Label QR A4 berlakban terunggah."); } return; }
    if (act === "d2-gbm-send-goo") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.status = "SIAP_SIMPAN_GOO"; a.posisiEmas = "Siap Simpan & Post-Audit GOO"; a.auditTrail.push(`${nowTime()} - GBM menyerahkan paket berlabel QR A4 ke antrean Tablet GOO`); persistAndRender("Paket masuk antrean Tablet GOO untuk simpan brankas & Post-Audit TTD."); } return; }
    if (act === "d2-goo-scan-qr" || act === "d2-goo-manual-qr") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.qrScannedGoo = true; persistAndRender(act === "d2-goo-scan-qr" ? `QR ${a.sbrNo} berhasil dipindai Kamera Tablet GOO!` : `Input manual cadangan SBR ${a.sbrNo} tercatat pada log audit.`); } return; }
    if (act === "d2-goo-pachk") { D2.UI2.gooPostAuditChecks[`${el.dataset.id}_${el.dataset.num}`] = el.checked; render(); return; }
    if (act === "d2-goo-submit-simpan") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { const mode = el.dataset.mode; a.rakAlamat = `2027-02 / K01 / ${a.sbrNo}`; a.postAuditStatus = mode; a.postAuditNote = mode === "TEMUAN" ? (D2.UI2.gooPostAuditTemuan.trim() || "Paraf nasabah pada halaman 2 Akad perlu dilengkapi") : "TTD basah RIPLAY, Akad, dan dwilipat SBR lengkap"; a.status = "MENUNGGU_DUAL_GOS"; a.posisiEmas = "Post-Audit GOO Selesai - Menunggu Dual Custody GOS"; a.auditTrail.push(`${nowTime()} - GOO Post-Audit TTD (${mode}: ${a.postAuditNote}) & ajukan Dual Custody ke Tablet GOS`); persistAndRender(`Post-Audit (${mode}) dicatat! Lanjut pengesahan Dual Custody di Tablet GOS.`); } return; }
    if (act === "d2-gos-approve-simpan") { const a = state.applications.find((x) => x.id === el.dataset.id); if (a) { a.status = "TERSIMPAN_BRANKAS"; a.posisiEmas = `Lemari Besi KFO (Rak ${a.rakAlamat})`; a.auditTrail.push(`${nowTime()} - GOS mengesahkan Dual Custody; paket tersimpan resmi di Lemari Besi KFO`); persistAndRender("Dual Custody GOS sah! Paket resmi tersimpan di Lemari Besi KFO dan Buku Gudang diperbarui."); } return; }
    if (act === "d2-opname-scan-all") { state.vault.stockOpnameScanned = state.applications.filter((a) => a.status === "TERSIMPAN_BRANKAS").map((a) => a.sbrNo); state.vault.stockOpnameApprovedGos = false; persistAndRender("Seluruh kantong aktif terpindai langsung di ruang brankas memakai Kamera Tablet GOO! Sahkan di Tablet GOS."); return; }
    if (act === "d2-opname-reset") { state.vault.stockOpnameScanned = []; state.vault.stockOpnameApprovedGos = false; persistAndRender("Data pindai Stock Opname direset."); return; }
    if (act === "d2-gos-approve-opname") { state.vault.stockOpnameApprovedGos = true; persistAndRender("Stock Opname disahkan Dual Custody GOS! Berita Acara A4 siap dicetak."); return; }
    if (act === "d2-audit-surat") { D2.UI2.auditSuratOk = true; showToast("Foto Surat Tugas Asli auditor terunggah via Kamera Tablet."); return; }
    if (act === "d2-audit-request") { const target = state.applications.find((a) => a.status === "TERSIMPAN_BRANKAS"); if (target) { state.vault.auditLoan = { appId: target.id, sbrNo: target.sbrNo, auditor: D2.UI2.auditAuditor, status: "MENUNGGU_GOS_KELUAR" }; persistAndRender(`Permintaan pengeluaran audit (${target.sbrNo}) dikirim ke Dual Custody Tablet GOS.`); } return; }
    if (act === "d2-audit-return") { if (state.vault.auditLoan) { state.vault.auditLoan.status = "MENUNGGU_GOS_MASUK"; persistAndRender("Kantong dipindai masuk kembali! Menunggu pengesahan Dual Custody GOS."); } return; }
    if (act === "d2-gos-approve-audit") { if (state.vault.auditLoan) { if (state.vault.auditLoan.status === "MENUNGGU_GOS_KELUAR") { state.vault.auditLoan.status = "DIPINJAM_AUDIT"; persistAndRender("Pengeluaran audit disahkan! Tutup Hari Brankas kini terkunci merah hingga emas kembali."); } else { state.vault.auditLoan.status = "SELESAI"; persistAndRender("Pengembalian audit disahkan! Kunci Tutup Hari Brankas terbuka kembali."); } } return; }
    if (act === "d2-close-vault") { state.vault.vaultClosedToday = true; persistAndRender("Tutup Hari Brankas KFO selesai dengan 0 selisih."); return; }
    if (act === "d2-alt-ops") { const f = el.dataset.field; state.vault.alternateOps[f] = el.type === "checkbox" ? el.checked : !state.vault.alternateOps[f]; persistAndRender("Status Alternate Ops GOO/GOS diperbarui."); return; }
  });

  /* Input / Change Delegation */
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.sim) { D1.UI.sim[t.dataset.sim] = t.dataset.sim === "jenis" ? t.value : Number(t.value); render(); }
    else if (t.dataset.soField) { D1.UI.soForm[t.dataset.soField] = t.value; if (t.dataset.soField === "consent") render(); }
    else if (t.dataset.action === "so-search") { D1.UI.soSearch = t.value; render(); }
    else if (t.dataset.adm) {
      D1.UI.adminDraft[t.dataset.adm] = t.type === "checkbox" ? t.checked : t.value;
      if (["consentUupdp", "metodeCair", "pernyataanBedaNama"].includes(t.dataset.adm)) render();
    } else if (t.dataset.sec && t.dataset.field) {
      D1.UI.adminDraft[t.dataset.sec][t.dataset.field] = t.type === "checkbox" ? t.checked : t.value;
      if (["statusNikah", "domisiliSamaKtp", "alamatKtp"].includes(t.dataset.field)) render();
    } else if (t.dataset.itemIdx != null && t.dataset.itemField) {
      const idx = Number(t.dataset.itemIdx);
      const fld = t.dataset.itemField;
      D1.UI.goHicep.items[idx][fld] = ["nama", "jenis"].includes(fld) ? t.value : Number(t.value);
      if (["jenis", "beratKotor", "pengurang", "karat"].includes(fld)) render();
    } else if (t.dataset.goh) {
      D1.UI.goHicep[t.dataset.goh] = ["alasanFtv"].includes(t.dataset.goh) ? t.value : Number(t.value);
      if (["ftv", "plafon"].includes(t.dataset.goh)) render();
    } else if (t.dataset.edd) {
      D1.UI.goHicep.edd[t.dataset.edd] = t.type === "checkbox" ? t.checked : t.value;
    } else if (t.dataset.goa) { D1.UI.goAkad[t.dataset.goa] = t.value; render(); }
    else if (t.dataset.action === "gdh-search") { state.gdhSearch = t.value; render(); }
    else if (t.dataset.ra) { D2.UI2[t.dataset.ra] = t.value; }
  });

  /* Form Submissions */
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = e.target.id;

    if (id === "form-web-params") {
      const fd = new FormData(e.target);
      state.params.stle = Number(fd.get("stle")) || 1450000;
      state.params.stleDate = String(fd.get("stleDate") || "15 Feb 2027");
      state.params.ftvPerhiasanMin = Number(fd.get("ftvPerhiasanMin")) || 90;
      state.params.ftvPerhiasanMax = Number(fd.get("ftvPerhiasanMax")) || 95;
      state.params.ftvLmMin = Number(fd.get("ftvLmMin")) || 95;
      state.params.ftvLmMax = Number(fd.get("ftvLmMax")) || 100;
      state.params.adminFee = Number(fd.get("adminFee")) || 25000;
      state.params.bifastMode = String(fd.get("bifastMode") || "terpisah");
      state.params.munahPct = Number(fd.get("munahPct")) || 1;
      persistAndRender("Parameter bisnis Web Pusat disimpan dan langsung berlaku pada seluruh Tablet!"); return;
    }

    if (id === "form-web-alt") {
      const fd = new FormData(e.target);
      state.alternates.gbmCuti = !!fd.get("gbmCuti");
      state.alternates.goCuti = !!fd.get("goCuti");
      state.alternates.altGbm1 = String(fd.get("altGbm1") || state.alternates.altGbm1);
      state.alternates.altGbm2 = String(fd.get("altGbm2") || state.alternates.altGbm2);
      state.alternates.altStart = String(fd.get("altStart") || state.alternates.altStart);
      state.alternates.altEnd = String(fd.get("altEnd") || state.alternates.altEnd);
      state.alternates.goPengganti = String(fd.get("goPengganti") || state.alternates.goPengganti);
      persistAndRender("Pengaturan Role Alternate (GO & 2 GO Pengganti GBM) berhasil disimpan."); return;
    }

    if (id === "form-so-canvass") {
      const f = D1.UI.soForm;
      if (f.gpsMock) { showToast("DIBLOKIR: GPS Tablet mati atau terdeteksi aplikasi lokasi palsu!"); return; }
      if (f.consent === "SETUJU" && (!f.photoTaken || (f.nik || "").length !== 16)) { showToast("Lengkapi 16 digit NIK KTP dan ambil foto kamera langsung terlebih dahulu."); return; }
      const soName = state.activeOfficer.so === "SO-1" ? "SO-1 (Andi - 226MM001)" : "SO-2 (Budi - 226MM002)";
      const soCode = state.activeOfficer.so === "SO-1" ? "226MM001" : "226MM002";
      const existing = f.consent === "SETUJU" && f.nik ? state.prospects.find((p) => p.nik === f.nik) : null;
      if (existing) {
        existing.lastSo = soName; existing.lastSoCode = soCode;
        existing.visits.push({ ke: existing.visits.length + 1, tgl: state.params.stleDate, so: soName, hasil: "Auto-Link NIK KTP identik - Diperbarui", geotag: "-6.5973, 106.8062" });
        state.activeSubTab.so = "prospects";
        persistAndRender("Auto-Link aktif! NIK identik digabungkan ke 1 profil tanpa data ganda."); return;
      }
      state.prospects.unshift({
        id: "PR-2027-0" + String(state.prospects.length + 1),
        nama: f.nama.trim(), nik: f.consent === "SETUJU" ? f.nik.trim() : "", alamat: f.consent === "SETUJU" ? f.alamat.trim() : "",
        pekerjaan: f.consent === "SETUJU" ? f.pekerjaan.trim() : "", hp: f.consent === "SETUJU" ? f.hp.trim() : "",
        consent: f.consent, minat: f.consent === "SETUJU" ? f.minat : "TIDAK", isExisting: false, geotag: "-6.5973, 106.8062",
        lastSo: soName, lastSoCode: soCode, pulledByAdmin: false, linkedAppId: null,
        status: f.consent === "SETUJU" && f.minat === "YA" ? "Siap Diproses Admin Kios" : f.consent === "MENOLAK" ? "Menolak Consent (Memo CIS)" : "Tersimpan di Riwayat",
        visits: [{ ke: 1, tgl: state.params.stleDate, so: soName, hasil: f.consent === "MENOLAK" ? `Menolak Consent - ${f.alasanTolak}` : `Canvassing 12 Kolom (Minat: ${f.minat})`, geotag: "-6.5973, 106.8062" }],
      });
      state.activeSubTab.so = "prospects";
      persistAndRender("Canvassing tersimpan ber-geotag! Prospek berminat otomatis masuk Tab Prospek SO di Admin Kios."); return;
    }

    if (id === "form-admin-7part") {
      const d = D1.UI.adminDraft;
      if (!d.consentUupdp || !d.dukcapilChecked) { showToast("Wajib centang Consent UU PDP dan jalankan cek Dukcapil & CMDM dulu."); return; }
      if (!d.lampiran.fotoKtp || !d.lampiran.fotoSelfie) { showToast("Wajib melengkapi Foto e-KTP Asli dan Foto Wajah pada Seksi 5 Lampiran Dokumen."); return; }
      if (!d.sbrCode.trim()) { showToast("Wajib mengisi Nomor Blanko SBR pada Seksi 6."); return; }
      if (!d.kodeMarketing.trim()) { showToast("Wajib mengisi Kode Pemasar / Marketing pada Seksi 7."); return; }
      if (d.metodeCair === "BIFAST") {
        if (!d.inquiry) { showToast("Wajib jalankan Cek Nama Pemilik Rekening (Account Inquiry) terlebih dahulu."); return; }
        if (d.inquiry.isEmployee || d.inquiry.usedMultiple) { showToast("Rekening tujuan diblokir oleh pengaman anti-fraud."); return; }
        if (!d.inquiry.sameName && !d.pernyataanBedaNama) { showToast("Centang pernyataan tertulis TTD basah untuk rekening beda nama."); return; }
      }
      const newId = "FPQ-20270215-00" + String(state.applications.length + 1);
      const sbrNo = "GE-" + d.sbrCode.trim().replace(/^GE-/i, "");
      const bedaNama = d.metodeCair === "BIFAST" && d.inquiry && !d.inquiry.sameName;
      state.applications.unshift({
        id: newId, sbrNo, cif: d.cif || "-", createdDayOffset: state.simDayOffset, kios: "Kios Pasar Anyar",
        nama: d.dataDiri.namaKtp.trim(), nik: d.dataDiri.nik.trim(), isExisting: d.isExisting,
        existingActiveLoan: d.existingActiveLoan || 0, highRisk: d.highRisk,
        alamatFull: d.dataDiri.alamatKtp.trim(), alamatT24: d.dataDiri.alamatKtp.trim().slice(0, 35),
        pekerjaan: d.dataPekerjaan.namaPerusahaan.trim(), hp: d.dataDiri.hp.trim(),
        sumberSo: d.sumberSo, kodePemasar: d.kodeMarketing.trim(), metodeCair: d.metodeCair,
        bankLain: d.metodeCair === "BIFAST" ? d.bankLain : "",
        rekTujuan: d.metodeCair === "BIFAST" ? `${d.bankLain} ${d.inquiry.accountNo}` : (d.rekeningAktif || "Rekening Tepat Tabungan"),
        namaPemilikRek: d.metodeCair === "BIFAST" ? d.inquiry.ownerName : d.dataDiri.namaKtp.trim(),
        bedaNamaRek: !!bedaNama,
        sections: {
          dataDiri: { ...d.dataDiri },
          dataPasangan: { ...d.dataPasangan },
          dataPekerjaan: { ...d.dataPekerjaan },
          dataKeuangan: { ...d.dataKeuangan },
          lampiran: { ...d.lampiran },
        },
        items: [], jenisEmas: "", beratKotor: 0, pengurang: 0, beratBersih: 0, karat: 0, ftvPct: 0, alasanFtv: "",
        nilaiTaksiran: 0, plafon: 0, appraisedByGo: "", approvedBy: "",
        status: "MENUNGGU_GO", posisiEmas: "Menunggu Verifikasi 7 Seksi & Taksasi GO",
        sftpStatus: "BELUM", postAuditStatus: "BELUM", postAuditNote: "",
        qrPrinted: false, sealPhotoDone: false, rakAlamat: "", reappraisal: null, edd: null,
        auditTrail: [`${nowTime()} - Admin Kios input 7 Seksi Lengkap (${d.isExisting ? "Nasabah Lama" : "Nasabah Baru"}, SBR ${sbrNo}, Alamat T24: "${d.dataDiri.alamatKtp.trim().slice(0, 35)}")`],
      });
      if (d.fromProspectId) {
        const p = state.prospects.find((x) => x.id === d.fromProspectId);
        if (p) { p.pulledByAdmin = true; p.linkedAppId = newId; p.status = "Diproses di Kios (Menunggu GO)"; }
      }
      D1.UI.adminFormOpen = false; state.adminFilter = "MENUNGGU";
      persistAndRender(`Berkas ${newId} (7 Seksi Lengkap | SBR ${sbrNo}) dikirim ke Tablet GO!`); return;
    }
  });

  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modalHtml) { modalHtml = null; render(); } });

  render();
})();
