/* Deploy 2 Views: Morning Gate, Kios Digital Cash, Unified Close-Day & Transit, Objective Re-appraisal + QR A4, Tablet GOO & GOS Dual Custody Vault + Post-Audit + Stock Opname + Audit */
(function () {
  const { rupiah, escapeHtml, svgProof, qrSvg } = window.GadaiCore;

  const UI2 = {
    setorAppId: "",
    setorAmount: 500000,
    tambahKasAmount: 10000000,
    tambahKasReason: "Lonjakan pencairan tunai pagi hari di Pasar Anyar",
    reappBerat: 7.0,
    reappKarat: 22,
    reappCond: "ASLI",
    gooManualSbr: "",
    gooPostAuditChecks: {},
    gooPostAuditTemuan: "",
    soManualInput: "",
    auditAuditor: "Tim Internal Audit Wilayah Barat",
    auditSuratOk: false,
  };

  /* Deploy 2 Banner inside GO Pengajuan */
  function renderGoMorningBanner(st) {
    const m = st.morning;
    if (m.coverInStatus === "DITERIMA" && m.photosUploaded && m.gbmApprovedPhotos) {
      return `<div class="alert alert-green"><strong>Tugas Pagi Tuntas (Masuk Riwayat Pagi):</strong> Cover In ${rupiah(m.coverInAmount)} diterima Admin Kios dan 3 foto kesiapan disetujui GBM.</div>`;
    }
    return `<div class="card" style="border-left: 4px solid var(--accent);">
      <div class="card-head">
        <h3 class="card-title">Daftar Tugas Pagi Terurut (Deploy 2 - GDE-V2-09)</h3>
        <span class="badge badge-orange">Wajib</span>
      </div>
      <div class="kv-list" style="margin-bottom: 8px;">
        <div class="kv-row"><span class="kv-key">Tugas 1: Modal Kas Cover In</span><span class="kv-val">${m.coverInStatus === "BELUM" ? "Belum Diserahkan ke Admin" : m.coverInStatus === "IN_TRANSIT" ? "Dalam Perjalanan (Tunggu Konfirmasi Admin)" : "Diterima Admin (Kios Terbuka)"}</span></div>
        <div class="kv-row"><span class="kv-key">Tugas 2: 3 Foto Kesiapan Alat</span><span class="kv-val">${m.photosUploaded ? (m.gbmApprovedPhotos ? "Disetujui GBM" : "Terunggah - Menunggu Review GBM") : "Belum Diunggah"}</span></div>
      </div>
      <div class="actions-row">
        ${m.coverInStatus === "BELUM" ? `<button type="button" class="btn btn-primary btn-sm" data-action="d2-go-coverin">1. Serahkan Cover In ${rupiah(m.coverInAmount)} ke Admin</button>` : ""}
        ${!m.photosUploaded ? `
          <button type="button" class="btn btn-sm" data-action="d2-go-upload-3foto">2. Ambil 3 Foto Kesiapan (Auto-Centang)</button>
          <button type="button" class="btn btn-danger btn-sm" data-action="d2-go-test-airuji">Uji Air Uji &gt;= 14 Hari (Tolak)</button>
        ` : ""}
      </div>
    </div>`;
  }

  /* Admin Kios: Buku Kas Digital (GDE-V2-10) */
  function renderAdminKas(st) {
    const m = st.morning;
    const c = st.cash;
    return {
      headerTitle: "Tablet Admin Kios - Buku Kas Digital",
      officerSwitch: `<span class="badge badge-green">Deploy 2: GDE-V2-09 &amp; GDE-V2-10 (1 Tabel Kas Terpadu)</span>`,
      content: `
        <div class="stat-grid tabular">
          <div class="stat-tile"><div class="stat-label">Saldo Kas Siap Pakai</div><div class="stat-value" style="color: var(--accent-text);">${rupiah(c.balance)}</div></div>
          <div class="stat-tile"><div class="stat-label">Status Cover In Pagi</div><div class="stat-value" style="font-size:0.9rem;">${escapeHtml(m.coverInStatus)}</div></div>
        </div>

        ${m.coverInStatus === "IN_TRANSIT" ? `<div class="alert alert-amber">
          <strong>Cover In Pagi Dalam Perjalanan dari GO (${rupiah(m.coverInAmount)}):</strong> Konfirmasi penerimaan fisik uang ke Kotak Kas untuk membuka kunci Pengajuan Baru.
          <div class="actions-row"><button type="button" class="btn btn-primary btn-sm" data-action="d2-admin-accept-coverin">Konfirmasi Terima Cover In Pagi</button></div>
        </div>` : ""}

        ${m.coverInStatus === "BELUM" ? `<div class="alert alert-red">Belum ada Cover In dari GO. Minta GO menjalankan <strong>Tugas Pagi #1</strong> di Tablet GO.</div>` : ""}

        <div class="card">
          <h3 class="card-title" style="margin-bottom: 8px;">Aksi Harian Kas Kios</h3>
          <div class="actions-row">
            <button type="button" class="btn btn-sm" ${m.coverInStatus !== "DITERIMA" ? "disabled" : ""} data-action="d2-admin-req-tambahkas">Ajukan Tambah Kas Tengah Hari (Persetujuan GBM)</button>
            <button type="button" class="btn btn-sm" ${m.coverInStatus !== "DITERIMA" ? "disabled" : ""} data-action="d2-admin-setor-gadai">Terima Setor Tunai Khusus Gadai (+ Bukti A4)</button>
            <button type="button" class="btn btn-primary btn-sm" ${m.coverInStatus !== "DITERIMA" || c.coverOutDone ? "disabled" : ""} data-action="d2-admin-coverout">Cover Out Sore Hingga Rp 0 (Picu Tutup Hari GO)</button>
          </div>
          ${c.tambahKasPending ? `<div class="alert alert-blue" style="margin-top:8px;">Permintaan Tambah Kas ${rupiah(c.tambahKasPending.amount)}: <strong>${escapeHtml(c.tambahKasPending.status)}</strong></div>` : ""}
          ${c.coverOutDone ? `<div class="alert alert-green" style="margin-top:8px;"><strong>Cover Out Sore Selesai (Kas Kios = Rp 0).</strong> Layar Tutup Hari Terpadu di Tablet GO sudah aktif.</div>` : ""}
        </div>

        <div class="card">
          <h3 class="card-title" style="margin-bottom: 8px;">Mutasi Buku Kas Harian (${c.ledger.length} Baris)</h3>
          ${c.ledger.length === 0 ? `<div class="empty-state"><strong>Belum ada mutasi kas hari ini</strong><p>Terima Cover In pagi dari GO untuk memulai pencatatan kas digital.</p></div>` : `
            <div class="table-wrap">
              <table class="data-table tabular">
                <thead><tr><th>Jam</th><th>Jenis Mutasi</th><th>Nominal</th><th>Saldo</th></tr></thead>
                <tbody>
                  ${c.ledger.map((row) => `<tr>
                    <td>${escapeHtml(row.time)}</td>
                    <td>${escapeHtml(row.desc)}</td>
                    <td>${row.sign}${rupiah(row.amount)}</td>
                    <td><strong>${rupiah(row.after)}</strong></td>
                  </tr>`).join("")}
                </tbody>
              </table>
            </div>
          `}
        </div>
      `,
      bottomNav: [
        { id: "worklist", label: "Kerja Kios" },
        { id: "kas", label: "Kas Kios" },
        { id: "simulasi", label: "Simulasi" },
      ],
      guide: `<h2>Buku Kas Digital Tablet Admin Kios (Deploy 2)</h2>
        <p class="muted">Tiket <strong>GDE-V2-10</strong>.</p>
        <ul class="check-list">
          <li>Cover In berstatus <em>Dalam Perjalanan</em> sampai Admin Kios mengonfirmasi terima, lalu membuka kunci Pengajuan Baru.</li>
          <li>Setor tunai hanya menerima nomor akad gadai aktif dan menghasilkan <strong>Bukti Setor PDF A4</strong> lewat Android Print Framework.</li>
          <li><strong>Cover Out Rp 0</strong> di sore hari langsung memicu tab <strong>Tutup Hari</strong> di Tablet GO.</li>
        </ul>`,
    };
  }

  /* GO: Pantau Buku Kas (Read-Only) */
  function renderGoKas(st) {
    return {
      headerTitle: "Tablet GO - Pantauan Buku Kas (Hanya Lihat)",
      officerSwitch: `<span class="badge badge-blue">Hanya Lihat - Sinkron Otomatis dari Admin Kios</span>`,
      content: `
        <div class="stat-grid tabular">
          <div class="stat-tile"><div class="stat-label">Saldo Kas Kios Saat Ini</div><div class="stat-value">${rupiah(st.cash.balance)}</div></div>
          <div class="stat-tile"><div class="stat-label">Total Mutasi Hari Ini</div><div class="stat-value">${st.cash.ledger.length} Transaksi</div></div>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom: 8px;">Riwayat Mutasi Kas Kios</h3>
          ${st.cash.ledger.length === 0 ? `<div class="empty-state"><strong>Belum ada mutasi kas</strong><p>Serahkan Cover In pagi pada tab Pengajuan untuk memulai.</p></div>` : `
            <div class="table-wrap">
              <table class="data-table tabular">
                <thead><tr><th>Jam</th><th>Keterangan</th><th>Mutasi</th><th>Saldo</th></tr></thead>
                <tbody>
                  ${st.cash.ledger.map((r) => `<tr><td>${escapeHtml(r.time)}</td><td>${escapeHtml(r.desc)}</td><td>${r.sign}${rupiah(r.amount)}</td><td>${rupiah(r.after)}</td></tr>`).join("")}
                </tbody>
              </table>
            </div>
          `}
        </div>
      `,
      bottomNav: [
        { id: "pengajuan", label: "Pengajuan" },
        { id: "kas", label: "Buku Kas" },
        { id: "tutup_hari", label: "Tutup Hari" },
      ],
      guide: `<h2>Pantauan Buku Kas GO (Hanya Lihat)</h2><p class="muted">GO memantau saldo kas harian kios secara langsung tanpa wewenang mengubah transaksi kas Admin Kios.</p>`,
    };
  }

  /* GO: Tutup Hari Terpadu & Transit Sore (GDE-V2-11) */
  function renderGoTutupHari(st) {
    const readyShip = st.applications.filter((a) => a.status === "SIAP_KIRIM_SORE");
    const v = st.vault;
    const canShip = st.cash.coverOutDone && st.cash.goConfirmedCoverOut && (!v.goPenggantiKirim || v.gbmApproveKurir);
    return {
      headerTitle: "Tablet GO - Tutup Hari Terpadu (Kas + Emas)",
      officerSwitch: `<span class="badge badge-green">Deploy 2: GDE-V2-11 (Terpisah dari Daftar Pengajuan)</span>`,
      content: `
        ${!st.cash.coverOutDone ? `<div class="alert alert-amber"><strong>Menunggu Cover Out Admin Kios:</strong> Minta Admin Kios menutup Kotak Kas hingga Rp 0 pada tab <strong>Kas Kios</strong> terlebih dahulu.</div>` : `
          <div class="card">
            <h3 class="card-title" style="margin-bottom: 8px;">Langkah 1: Konfirmasi Terima Sisa Kas Cover Out (Rp 0)</h3>
            ${st.cash.goConfirmedCoverOut ? `<div class="alert alert-green">Sisa kas Cover Out telah diterima GO. Kas Kios sah Rp 0.</div>` : `
              <button type="button" class="btn btn-primary btn-sm" data-action="d2-go-confirm-coverout">Konfirmasi Terima Fisik Sisa Kas (Kas Kios = Rp 0)</button>
            `}
          </div>
        `}

        <div class="card">
          <div class="card-head">
            <h3 class="card-title">Langkah 2: Daftar Kirim Gabungan Emas ke KFO (${readyShip.length} Kantong)</h3>
          </div>
          ${readyShip.length === 0 ? `<div class="alert alert-blue">0 kantong emas siap kirim (tetap dapat menyelesaikan tutup hari bila tidak ada gadai baru).</div>` : readyShip.map((a) => `
            <div class="kv-row" style="padding: 6px 0;">
              <span><strong>${escapeHtml(a.sbrNo)}</strong> - ${escapeHtml(a.nama)} (${a.beratBersih} gr, ${a.karat}K)</span>
              <span class="badge badge-green">Fisik Cocok</span>
            </div>
          `).join("")}

          <div class="form-grid" style="margin-top: 10px;">
            <label class="check-row" for="th-split">
              <input id="th-split" type="checkbox" ${v.splitKurirNeeded ? "checked" : ""} data-action="d2-toggle-vault" data-key="splitKurirNeeded">
              <span>Uji Pengaman Asuransi: Total melebihi batas 1 kurir (Wajib bagi 2 kurir)</span>
            </label>
            <label class="check-row" for="th-pengganti">
              <input id="th-pengganti" type="checkbox" ${v.goPenggantiKirim ? "checked" : ""} data-action="d2-toggle-vault" data-key="goPenggantiKirim">
              <span>Uji Diantar GO Pengganti (Terkunci hingga GBM menyetujui)</span>
            </label>
          </div>
          ${v.splitKurirNeeded ? `<div class="alert alert-amber" style="margin-top:8px;">Pengiriman tunggal dikunci: sistem otomatis membagi manifes ke <strong>2 Kurir GO</strong> sesuai batas asuransi.</div>` : ""}
          ${v.goPenggantiKirim && !v.gbmApproveKurir ? `<div class="alert alert-red" style="margin-top:8px;">Pengiriman oleh GO Pengganti terkunci sampai disetujui GBM. <button type="button" class="btn btn-sm" style="margin-top:6px;" data-action="d2-sim-gbm-kurir">Simulasi Persetujuan GBM</button></div>` : ""}

          <button type="button" class="btn btn-primary btn-block" style="margin-top:10px;" ${!canShip ? "disabled" : ""} data-action="d2-go-start-transit">Mulai Pengiriman Sore ke KFO (Kas Rp 0 + ${readyShip.length} Emas)</button>
        </div>
      `,
      bottomNav: [
        { id: "pengajuan", label: "Pengajuan" },
        { id: "kas", label: "Buku Kas" },
        { id: "tutup_hari", label: "Tutup Hari" },
      ],
      guide: `<h2>Tutup Hari Terpadu GO (Deploy 2)</h2><p class="muted">Menyatukan konfirmasi kas Rp 0 dan pengiriman sore emas agar tidak ada satu pun yang tertinggal di kios.</p>`,
    };
  }

  /* GBM: Kesiapan Multi-Kios (GDE-V2-09) */
  function renderGbmKesiapan(st, actor) {
    const kList = st.morning.kiosList;
    return {
      headerTitle: `Tablet ${actor} - Kesiapan Multi-Kios`,
      officerSwitch: `<div class="actions-row" style="margin-top:0;">
        <button type="button" class="btn btn-sm ${actor === "GBM-UTAMA" ? "btn-primary" : ""}" data-action="switch-officer" data-role="gbm" data-val="GBM-UTAMA">GBM Utama</button>
        <button type="button" class="btn btn-sm ${actor === "ALT-GO-1" ? "btn-primary" : ""}" data-action="switch-officer" data-role="gbm" data-val="ALT-GO-1">Alt GBM: GO-1</button>
        <button type="button" class="btn btn-sm ${actor === "ALT-GO-2" ? "btn-primary" : ""}" data-action="switch-officer" data-role="gbm" data-val="ALT-GO-2">Alt GBM: GO-2</button>
      </div>`,
      content: `
        ${st.cash.tambahKasPending && st.cash.tambahKasPending.status === "MENUNGGU_GBM" ? `
          <div class="card" style="border-left: 4px solid var(--accent);">
            <h3 class="card-title">Permintaan Tambah Kas Tengah Hari (FPCD)</h3>
            <p class="muted">Kios Pasar Anyar mengajukan tambah kas <strong>${rupiah(st.cash.tambahKasPending.amount)}</strong> (${escapeHtml(st.cash.tambahKasPending.reason)}).</p>
            <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" ${actor === "ALT-GO-1" ? "disabled" : ""} data-action="d2-gbm-approve-tambahkas">Setujui Tambah Kas</button>
            ${actor === "ALT-GO-1" ? `<p class="field-hint" style="color:var(--red-ink); margin-top:4px;">Terkunci: GO-1 tidak boleh menyetujui tambah kas kiosnya sendiri.</p>` : ""}
          </div>
        ` : ""}
        ${kList.map((k, i) => {
          const selfBlocked = (actor === "ALT-GO-1" && k.goId === "GO-1") || (actor === "ALT-GO-2" && k.goId === "GO-2");
          return `<article class="card">
            <div class="card-head">
              <div><h3 class="card-title">${escapeHtml(k.kios)}</h3><p class="muted">Petugas: ${escapeHtml(k.goId)}</p></div>
              <span class="badge ${k.approved ? "badge-green" : k.photosOk ? "badge-amber" : "badge-red"}">${escapeHtml(k.status)}</span>
            </div>
            ${k.photosOk && !k.approved ? `
              <div class="photo-grid" style="margin-bottom:8px;">
                <div class="photo-card">${svgProof("Timbangan 0,00 gr", k.kios, "#1E293B")}<div class="photo-cap">Timbangan OK</div></div>
                <div class="photo-card">${svgProof("Air Uji < 14 Hari", k.kios, "#1E293B")}<div class="photo-cap">Air Uji OK</div></div>
                <div class="photo-card">${svgProof("Brankas & Blanko SBR", k.kios, "#1E293B")}<div class="photo-cap">Brankas OK</div></div>
              </div>
              ${selfBlocked ? `<div class="alert alert-red">Anti Self-Approve: GO tidak boleh menyetujui 3 foto kesiapan kiosnya sendiri (alih ke Alternate GBM lain).</div>` : `
                <button type="button" class="btn btn-primary btn-sm" data-action="d2-gbm-approve-kios" data-idx="${i}">Setujui 3 Foto Kesiapan ${escapeHtml(k.kios)}</button>
              `}
            ` : ""}
          </article>`;
        }).join("")}
      `,
      bottomNav: [
        { id: "approval", label: "Persetujuan" },
        { id: "kesiapan", label: "Kesiapan" },
        { id: "terima_sore", label: "Terima Sore" },
        { id: "reappraisal", label: "Re-appraisal" },
      ],
      guide: `<h2>Kesiapan Multi-Kios GBM / Alternate GBM</h2><p class="muted">1 GBM memantau seluruh kios binaannya dalam 1 tab rapi; saat GBM cuti, Alternate GBM diblokir dari menyetujui kiosnya sendiri.</p>`,
    };
  }

  /* GBM: Terima Sore di KFO (GDE-V2-11) */
  function renderGbmTerimaSore(st, actor) {
    const incoming = st.applications.filter((a) => a.status === "IN_TRANSIT_KFO");
    const v = st.vault;
    const canReceive = incoming.length > 0 && (v.cctvOk || v.pinSaksiVerified) && st.cash.tellerKfoConfirmed;
    return {
      headerTitle: `Tablet ${actor} - Serah Terima Sore KFO`,
      officerSwitch: `<span class="badge badge-green">Deploy 2: GDE-V2-11 (CCTV/PIN Saksi &amp; Cek Setor Kas Teller KFO)</span>`,
      content: `
        ${incoming.length === 0 ? `<div class="empty-state"><strong>Belum ada kiriman sore dalam perjalanan</strong><p>Selesaikan Cover Out Admin Kios lalu Mulai Pengiriman Sore di tab Tutup Hari GO.</p></div>` : `
          <div class="card">
            <h3 class="card-title" style="margin-bottom:8px;">Kiriman Masuk dari Kios (${incoming.length} Kantong)</h3>
            ${incoming.map((a) => `<div class="kv-row" style="padding:4px 0;"><span><strong>${escapeHtml(a.sbrNo)}</strong> - ${escapeHtml(a.nama)}</span><span class="badge badge-blue">Menunggu Terima</span></div>`).join("")}
            <div class="form-grid" style="margin-top: 10px;">
              <label class="check-row" for="gbm-cctv">
                <input id="gbm-cctv" type="checkbox" ${v.cctvOk ? "checked" : ""} data-action="d2-toggle-vault" data-key="cctvOk">
                <span><strong>CCTV Meja KFO Menyala Normal</strong> (hilangkan centang untuk uji kunci PIN Saksi Operasional)</span>
              </label>
              ${!v.cctvOk ? `<div class="alert alert-red"><strong>CCTV Mati:</strong> Wajib persetujuan PIN Saksi Operasional sebelum serah terima dibuka. <button type="button" class="btn btn-sm" style="margin-top:6px;" data-action="d2-verify-pin-saksi">${v.pinSaksiVerified ? "PIN Saksi Operasional Terverifikasi" : "Masukkan PIN Saksi Operasional"}</button></div>` : ""}
              <label class="check-row" for="gbm-teller">
                <input id="gbm-teller" type="checkbox" ${st.cash.tellerKfoConfirmed ? "checked" : ""} data-action="d2-toggle-teller-kfo">
                <span><strong>Wajib Konfirmasi:</strong> GO telah menyetorkan seluruh sisa kas Cover Out kios ke <strong>Teller KFO</strong>.</span>
              </label>
            </div>
            <button type="button" class="btn btn-primary btn-block" style="margin-top:10px;" ${!canReceive ? "disabled" : ""} data-action="d2-gbm-receive-sore">Selesaikan Terima Sore &amp; Masuk Antrean Re-appraisal</button>
          </div>
        `}
      `,
      bottomNav: [
        { id: "approval", label: "Persetujuan" },
        { id: "kesiapan", label: "Kesiapan" },
        { id: "terima_sore", label: "Terima Sore" },
        { id: "reappraisal", label: "Re-appraisal" },
      ],
      guide: `<h2>Serah Terima Sore di KFO</h2><p class="muted">GBM tidak dapat menyelesaikan penerimaan sore bila CCTV mati tanpa PIN Saksi atau bila konfirmasi setor kas ke Teller KFO belum dicentang.</p>`,
    };
  }

  /* GBM: Titipan Sementara, Blind Re-appraisal (Anti Self-Reappraisal) & Label QR A4 (GDE-V2-12) */
  function renderGbmReappraisal(st, actor) {
    const queue = st.applications.filter((a) => a.status === "MENUNGGU_REAPPRAISAL");
    return {
      headerTitle: `Tablet ${actor} - Re-appraisal &amp; QR A4`,
      officerSwitch: `<div class="actions-row" style="margin-top:0;">
        <button type="button" class="btn btn-sm ${actor === "GBM-UTAMA" ? "btn-primary" : ""}" data-action="switch-officer" data-role="gbm" data-val="GBM-UTAMA">GBM Utama</button>
        <button type="button" class="btn btn-sm ${actor === "ALT-GO-1" ? "btn-primary" : ""}" data-action="switch-officer" data-role="gbm" data-val="ALT-GO-1">Alt GBM: GO-1</button>
        <button type="button" class="btn btn-sm ${actor === "ALT-GO-2" ? "btn-primary" : ""}" data-action="switch-officer" data-role="gbm" data-val="ALT-GO-2">Alt GBM: GO-2</button>
      </div>`,
      content: `
        <div class="card-alt">
          <div class="kv-list">
            <div class="kv-row"><span class="kv-key">Titipan Sementara H+0 (Batas Besok 12.00)</span><span class="kv-val">${escapeHtml(st.vault.titipanStatus)}</span></div>
          </div>
          <div class="actions-row">
            <button type="button" class="btn btn-sm" data-action="d2-titipan-cycle">Simulasi Titipan Sementara (Dual Custody GOO+GOS)</button>
          </div>
        </div>
        ${queue.length === 0 ? `<div class="empty-state"><strong>Antrean Re-appraisal kosong</strong><p>Terima kiriman sore pada tab Terima Sore untuk memulai taksir ulang objektif dan cetak Label QR kertas A4.</p></div>` : queue.map((a) => {
          const selfBlocked = (actor === "ALT-GO-1" && a.appraisedByGo === "GO-1") || (actor === "ALT-GO-2" && a.appraisedByGo === "GO-2");
          return `<article class="card">
            <div class="card-head">
              <div><h3 class="card-title">${escapeHtml(a.sbrNo)} - ${escapeHtml(a.nama)}</h3><p class="muted">Penaksir Awal: <strong>${escapeHtml(a.appraisedByGo)}</strong> | STLE Terkunci Tanggal Cair (${rupiah(st.params.stle)})</p></div>
              <span class="badge badge-amber">Blind Re-appraisal</span>
            </div>
            ${selfBlocked ? `<div class="alert alert-red"><strong>BLOKIR ANTI SELF-REAPPRAISAL:</strong> Emas ini ditaksir oleh <strong>${escapeHtml(a.appraisedByGo)}</strong> sendiri. Ganti ke <strong>Alt GBM: ${a.appraisedByGo === "GO-1" ? "GO-2" : "GO-1"}</strong> atau GBM Utama!</div>` : !a.reappraisal ? `
              <div class="alert alert-blue"><strong>Angka Berat &amp; Kadar GO Disembunyikan 100%</strong> sampai Anda menyimpan hasil uji ulang. <button type="button" class="btn btn-sm" style="margin-top:6px;" data-action="open-audit" data-id="${a.id}">Lihat Foto TTD &amp; Jejak (Referensi)</button></div>
              <div class="form-grid form-grid-2" style="margin-top:8px;">
                <div class="field"><label for="ra-b-${a.id}">Berat Uji GBM (gr)</label><input id="ra-b-${a.id}" type="number" step="0.1" value="${UI2.reappBerat}" data-ra="reappBerat"></div>
                <div class="field"><label for="ra-k-${a.id}">Kadar Uji GBM (Karat)</label><input id="ra-k-${a.id}" type="number" min="8" max="24" value="${UI2.reappKarat}" data-ra="reappKarat"></div>
              </div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:8px;" data-action="d2-gbm-submit-reapp" data-id="${a.id}">Simpan Hasil Uji &amp; Buka Pembanding GO</button>
            ` : `
              <div class="alert ${a.reappraisal.selisihKarat > 2 ? "alert-red" : "alert-green"}">
                <strong>Pembanding Terbuka:</strong> GO (${a.beratBersih} gr / ${a.karat}K) vs GBM (${a.reappraisal.berat} gr / ${a.reappraisal.karat}K) | Selisih: <strong>${a.reappraisal.selisihKarat} Karat</strong> (${escapeHtml(a.reappraisal.status)}).
              </div>
              <div class="actions-row">
                <button type="button" class="btn btn-sm ${a.qrPrinted ? "btn-success" : ""}" data-action="print-doc" data-doc="QR_A4" data-id="${a.id}">${a.qrPrinted ? "Label QR Kertas A4 Tercetak" : "1. Cetak Label QR Kertas A4 (Print Android)"}</button>
                <button type="button" class="btn btn-sm ${a.sealPhotoDone ? "btn-success" : ""}" data-action="d2-gbm-seal-photo" data-id="${a.id}">${a.sealPhotoDone ? "Foto Kantong Tersegel + Lakban OK" : "2. Ambil Foto Kantong Tersegel &amp; QR Berlakban"}</button>
              </div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:8px;" ${!a.qrPrinted || !a.sealPhotoDone ? "disabled" : ""} data-action="d2-gbm-send-goo" data-id="${a.id}">Serahkan ke Antrean Simpan Brankas Tablet GOO</button>
            `}
          </article>`;
        }).join("")}
      `,
      bottomNav: [
        { id: "approval", label: "Persetujuan" },
        { id: "kesiapan", label: "Kesiapan" },
        { id: "terima_sore", label: "Terima Sore" },
        { id: "reappraisal", label: `Re-appraisal (${queue.length})` },
      ],
      guide: `<h2>Re-appraisal Objektif &amp; Label QR Kertas A4</h2>
        <p class="muted">Tiket <strong>GDE-V2-12</strong> (Deploy 2).</p>
        <ul class="check-list">
          <li><strong>Anti Self-Reappraisal:</strong> GO-1 tidak bisa me-Re-appraisal emas taksirannya sendiri saat menjadi Alternate GBM.</li>
          <li><strong>Cetak QR A4 Tanpa Printer Stiker:</strong> Cetak Label QR ukuran &gt;= 3x3 cm koreksi error tinggi di kertas A4 KFO lalu lapisi lakban doff/bening.</li>
        </ul>`,
    };
  }

  /* 7. TABLET ANDROID GOO (GDE-V2-13, 14, 15 - Brankas Dual Custody, Post-Audit TTD, Stock Opname Kamera Tablet, Audit) */
  function renderGOO(st) {
    const tab = st.activeSubTab.goo || "simpan";
    const toStore = st.applications.filter((a) => a.status === "SIAP_SIMPAN_GOO");
    const inVault = st.applications.filter((a) => a.status === "TERSIMPAN_BRANKAS");
    const alt = st.vault.alternateOps;
    const altBlocked = alt.active && (!alt.approvedByAtasan || !alt.baCekFisikDone);

    let content = "";
    if (altBlocked) {
      content += `<div class="alert alert-red"><strong>Akses Alternate GOO Terkunci:</strong> Wajib Persetujuan Atasan Operasional dan Berita Acara Cek Fisik Brankas di tab <strong>Audit &amp; Alt</strong>.</div>`;
    }

    if (tab === "simpan") {
      content += toStore.length === 0 ? `<div class="empty-state"><strong>Tidak ada paket menunggu simpan brankas</strong><p>Selesaikan Re-appraisal &amp; cetak Label QR A4 di Tablet GBM terlebih dahulu. (${inVault.length} paket sudah tersimpan di Lemari Besi KFO).</p></div>` : toStore.map((a) => {
        const c1 = !!UI2.gooPostAuditChecks[`${a.id}_1`];
        const c2 = !!UI2.gooPostAuditChecks[`${a.id}_2`];
        return `<article class="card">
          <div class="card-head">
            <div><h3 class="card-title">Simpan &amp; Post-Audit: ${escapeHtml(a.sbrNo)}</h3><p class="muted">${escapeHtml(a.nama)} | Saran Rak: <strong>2027-02 / K01 / ${escapeHtml(a.sbrNo)}</strong></p></div>
            <span class="badge badge-orange">Pindai Kamera Tablet</span>
          </div>
          <div class="photo-grid" style="margin-bottom:8px;">
            <div class="photo-card">${svgProof("Pembanding Foto Segel GBM", `QR ${a.sbrNo} Berlakban`, "#1E293B")}<div class="photo-cap">Foto Segel Permanen GBM</div></div>
            <div class="photo-card" style="display:flex;align-items:center;justify-content:center;padding:8px;">${qrSvg(a.sbrNo)}</div>
          </div>
          <div class="actions-row" style="margin-bottom:8px;">
            <button type="button" class="btn btn-sm ${a.qrScannedGoo ? "btn-success" : ""}" data-action="d2-goo-scan-qr" data-id="${a.id}">${a.qrScannedGoo ? "QR Terpindai Kamera Tablet (Cocok)" : "Pindai QR Pakai Kamera Tablet"}</button>
            <button type="button" class="btn btn-sm" data-action="d2-goo-manual-qr" data-id="${a.id}">Input Manual SBR (Cadangan Glare Lakban)</button>
          </div>
          <div class="card-alt">
            <h4 class="card-title" style="font-size:0.86rem; margin-bottom:6px;">Tugas Tambahan GOO: Post-Audit Kelengkapan Dokumen TTD Basah</h4>
            <label class="check-row" for="pa1-${a.id}">
              <input id="pa1-${a.id}" type="checkbox" ${c1 ? "checked" : ""} data-action="d2-goo-pachk" data-id="${a.id}" data-num="1">
              <span>Fisik &amp; foto TTD basah RIPLAY Personal "Ya" dan Akad Qardh lengkap.</span>
            </label>
            <label class="check-row" for="pa2-${a.id}" style="margin-top:6px;">
              <input id="pa2-${a.id}" type="checkbox" ${c2 ? "checked" : ""} data-action="d2-goo-pachk" data-id="${a.id}" data-num="2">
              <span>Dwilipat SBR asli cocok dengan nomor sistem (${escapeHtml(a.sbrNo)}) dan diarsipkan per tanggal cair.</span>
            </label>
            <div class="field" style="margin-top:8px;">
              <label for="pa-note-${a.id}">Catatan Temuan Post-Audit (Opsional - bila ada kekurangan TTD)</label>
              <input id="pa-note-${a.id}" type="text" placeholder="Kosongkan jika dokumen 100% lengkap" value="${escapeHtml(UI2.gooPostAuditTemuan)}" data-ra="gooPostAuditTemuan">
            </div>
          </div>
          <div class="actions-row">
            <button type="button" class="btn btn-primary btn-sm" ${altBlocked || !a.qrScannedGoo || !c1 || !c2 ? "disabled" : ""} data-action="d2-goo-submit-simpan" data-id="${a.id}" data-mode="LENGKAP">Post-Audit Lengkap &amp; Kirim Dual Custody GOS</button>
            <button type="button" class="btn btn-amber btn-sm" ${altBlocked || !a.qrScannedGoo ? "disabled" : ""} data-action="d2-goo-submit-simpan" data-id="${a.id}" data-mode="TEMUAN">Simpan Emas + Catat Temuan Post-Audit ke GDH</button>
          </div>
        </article>`;
      }).join("");
      content += `<div class="card">
        <div class="card-head"><h3 class="card-title">Buku Register &amp; Buku Gudang Brankas (${inVault.length} Aktif)</h3><button type="button" class="btn btn-sm" data-action="print-doc" data-doc="REGISTER" data-id="ALL">Cetak Buku A4</button></div>
        ${inVault.map((a) => `<div class="kv-row" style="padding:4px 0;"><span><strong>${escapeHtml(a.sbrNo)}</strong> (${escapeHtml(a.nama)})</span><span class="badge ${a.postAuditStatus === "TEMUAN" ? "badge-red" : "badge-green"}">${escapeHtml(a.rakAlamat || "Tersimpan")} | Post-Audit: ${escapeHtml(a.postAuditStatus)}</span></div>`).join("")}
      </div>`;
    } else if (tab === "opname") {
      const scanned = st.vault.stockOpnameScanned || [];
      const missing = inVault.filter((a) => !scanned.includes(a.sbrNo));
      content += `<div class="card">
        <div class="card-head">
          <h3 class="card-title">Stock Opname Ruang Brankas (Kamera Tablet GOO)</h3>
          <span class="badge badge-blue">Tanpa Scanner Bluetooth &gt; 5m</span>
        </div>
        <p class="muted">Bawa Tablet Android GOO langsung masuk ke dalam ruang lemari besi untuk memindai seluruh kantong emas aktif (${inVault.length} kantong di Buku Gudang).</p>
        <div class="actions-row">
          <button type="button" class="btn btn-primary btn-sm" ${altBlocked ? "disabled" : ""} data-action="d2-opname-scan-all">Pindai Massal Kamera Tablet (${inVault.length} Kantong)</button>
          <button type="button" class="btn btn-sm" data-action="d2-opname-reset">Reset Pindai</button>
          <button type="button" class="btn btn-sm" data-action="print-doc" data-doc="BA_OPNAME" data-id="ALL">Cetak BA Stock Opname A4</button>
        </div>
        <div class="stat-grid tabular" style="margin-top:10px;">
          <div class="stat-tile"><div class="stat-label">Terpindai Cocok</div><div class="stat-value" style="color:var(--green-ink);">${scanned.length} / ${inVault.length}</div></div>
          <div class="stat-tile"><div class="stat-label">Selisih / Belum Terpindai</div><div class="stat-value" style="color:${missing.length ? "var(--red-ink)" : "var(--green-ink)"};">${missing.length} Kantong</div></div>
        </div>
        ${st.vault.stockOpnameApprovedGos ? `<div class="alert alert-green" style="margin-top:8px;"><strong>Stock Opname Disahkan Dual Custody GOS.</strong> Berita Acara A4 siap cetak.</div>` : ""}
      </div>`;
    } else {
      const loan = st.vault.auditLoan;
      content += `<div class="card">
        <h3 class="card-title" style="margin-bottom:8px;">Peminjaman Emas Pemeriksaan Audit (Kunci Tutup Hari)</h3>
        ${!loan || loan.status === "SELESAI" ? `
          <div class="form-grid">
            <div class="field"><label for="aud-name">Identitas Auditor</label><input id="aud-name" type="text" value="${escapeHtml(UI2.auditAuditor)}" data-ra="auditAuditor"></div>
            <button type="button" class="btn btn-sm ${UI2.auditSuratOk ? "btn-success" : ""}" data-action="d2-audit-surat">${UI2.auditSuratOk ? "Foto Surat Tugas Asli Terunggah (Kamera Tablet)" : "Ambil Foto Surat Tugas Asli"}</button>
            <button type="button" class="btn btn-primary btn-sm" ${!UI2.auditSuratOk || inVault.length === 0 || altBlocked ? "disabled" : ""} data-action="d2-audit-request">Ajukan Pengeluaran Audit ke GOS (${inVault[0] ? inVault[0].sbrNo : "-"})</button>
          </div>
        ` : `
          <div class="alert alert-red"><strong>Status Peminjaman Audit (${escapeHtml(loan.sbrNo)}):</strong> ${escapeHtml(loan.status)}. Tutup Hari Brankas <strong>TERKUNCI MERAH</strong> sampai emas kembali di hari yang sama!</div>
          ${loan.status === "DIPINJAM_AUDIT" ? `<button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" data-action="d2-audit-return">Pindai Masuk Kembali &amp; Minta Pengesahan GOS</button>` : ""}
        `}
        <div class="actions-row" style="margin-top:10px;">
          <button type="button" class="btn btn-sm" ${loan && loan.status !== "SELESAI" ? "disabled" : ""} data-action="d2-close-vault">${st.vault.vaultClosedToday ? "Brankas KFO Sudah Tutup Hari" : "Tutup Hari Brankas KFO"}</button>
        </div>
      </div>
      <div class="card">
        <h3 class="card-title" style="margin-bottom:8px;">Pengaturan Petugas Pengganti (Alternate GOO/GOS)</h3>
        <label class="check-row" for="alt-ops-on">
          <input id="alt-ops-on" type="checkbox" ${alt.active ? "checked" : ""} data-action="d2-alt-ops" data-field="active">
          <span>Aktifkan Alternate Ops (${escapeHtml(alt.name)})</span>
        </label>
        ${alt.active ? `<div class="actions-row" style="margin-top:8px;">
          <button type="button" class="btn btn-sm ${alt.approvedByAtasan ? "btn-success" : ""}" data-action="d2-alt-ops" data-field="approvedByAtasan">${alt.approvedByAtasan ? "Izin Atasan Ops OK" : "1. Persetujuan Atasan Operasional"}</button>
          <button type="button" class="btn btn-sm ${alt.baCekFisikDone ? "btn-success" : ""}" data-action="d2-alt-ops" data-field="baCekFisikDone">${alt.baCekFisikDone ? "BA Cek Fisik Brankas OK" : "2. Selesaikan BA Cek Fisik Brankas"}</button>
        </div>` : ""}
      </div>`;
    }

    return {
      headerTitle: "Tablet GOO - Brankas KFO &amp; Post-Audit",
      officerSwitch: `<span class="badge badge-green">Deploy 2: Hanya Brankas &amp; Post-Audit (Dihapus dari Pencairan)</span>`,
      content,
      bottomNav: [
        { id: "simpan", label: `Simpan (${toStore.length})` },
        { id: "opname", label: "Stock Opname" },
        { id: "audit", label: "Audit & Alt" },
      ],
      guide: `<h2>Peran Tablet Android: GOO (Brankas KFO)</h2>
        <p class="muted">Tiket <strong>GDE-V2-13, 14, 15</strong> (Deploy 2). GOO dihapus dari pencairan, kini khusus mengelola Brankas KFO &amp; <strong>Post-Audit Dokumen TTD</strong> langsung memakai Tablet Android.</p>`,
    };
  }

  /* 8. TABLET ANDROID GOS (Dual Custody Authorizer Brankas KFO) */
  function renderGOS(st) {
    const waitingStore = st.applications.filter((a) => a.status === "MENUNGGU_DUAL_GOS");
    const loan = st.vault.auditLoan;
    const opnameReady = st.vault.stockOpnameScanned.length > 0 && !st.vault.stockOpnameApprovedGos;

    return {
      headerTitle: "Tablet GOS - Dual Custody Brankas KFO",
      officerSwitch: `<span class="badge badge-green">Deploy 2: Akun/Tablet Terpisah dari GOO</span>`,
      content: `
        ${waitingStore.length === 0 && !opnameReady && (!loan || !["MENUNGGU_GOS_KELUAR", "MENUNGGU_GOS_MASUK"].includes(loan.status)) ? `
          <div class="empty-state"><strong>Antrean Dual Custody GOS bersih</strong><p>Kirim paket dari Tablet GOO (Simpan Brankas, Stock Opname, atau Peminjaman Audit) agar muncul di sini.</p></div>
        ` : ""}

        ${waitingStore.map((a) => `<article class="card">
          <div class="card-head">
            <div><h3 class="card-title">Pengesahan Simpan Brankas: ${escapeHtml(a.sbrNo)}</h3><p class="muted">${escapeHtml(a.nama)} | Rak ${escapeHtml(a.rakAlamat)}</p></div>
            <span class="badge badge-blue">Dual Custody</span>
          </div>
          <p class="muted">Hasil Post-Audit TTD GOO: <strong>${escapeHtml(a.postAuditStatus)}</strong>${a.postAuditNote ? ` (${escapeHtml(a.postAuditNote)})` : ""}</p>
          <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" data-action="d2-gos-approve-simpan" data-id="${a.id}">Sahkan Dual Custody &amp; Kunci Lemari Besi</button>
        </article>`).join("")}

        ${opnameReady ? `<article class="card">
          <h3 class="card-title">Pengesahan Berita Acara Stock Opname</h3>
          <p class="muted">GOO telah memindai ${st.vault.stockOpnameScanned.length} kantong langsung di ruang brankas memakai kamera Tablet.</p>
          <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" data-action="d2-gos-approve-opname">Sahkan Dual Custody Stock Opname</button>
        </article>` : ""}

        ${loan && (loan.status === "MENUNGGU_GOS_KELUAR" || loan.status === "MENUNGGU_GOS_MASUK") ? `<article class="card">
          <h3 class="card-title">Dual Custody Peminjaman Audit (${escapeHtml(loan.sbrNo)})</h3>
          <p class="muted">Auditor: ${escapeHtml(loan.auditor)} | Tahap: <strong>${escapeHtml(loan.status)}</strong></p>
          <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" data-action="d2-gos-approve-audit">${loan.status === "MENUNGGU_GOS_KELUAR" ? "Sahkan Pengeluaran Audit" : "Sahkan Pengembalian Audit (Buka Kunci Tutup Hari)"}</button>
        </article>` : ""}
      `,
      bottomNav: [{ id: "dual", label: "Antrean Dual Custody" }],
      guide: `<h2>Peran Tablet Android: GOS (Dual Custody Brankas)</h2>
        <p class="muted">Akun GOS terpisah dari GOO untuk menjaga pengamanan empat mata Lemari Besi KFO (penyimpanan, Stock Opname, dan peminjaman audit).</p>`,
    };
  }

  window.GadaiDeploy2 = {
    UI2,
    renderGoMorningBanner,
    renderAdminKas,
    renderGoKas,
    renderGoTutupHari,
    renderGbmKesiapan,
    renderGbmTerimaSore,
    renderGbmReappraisal,
    renderGOO,
    renderGOS,
  };
})();
