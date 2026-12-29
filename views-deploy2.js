/* Deploy 2 Views: Morning Gate, Kios Digital Cash, Unified Close-Day & Transit, Objective Re-appraisal + QR A4, Tablet GOO & GOS Dual Custody Vault + Post-Audit + Stock Opname + Audit */
(function () {
  const { rupiah, escapeHtml, svgProof, qrSvg } = window.GadaiCore;

  const UI2 = {
    adminCoverInChecked: false,
    adminCashPanel: "",
    tambahKasAmount: 10000000,
    tambahKasReason: "Lonjakan pencairan tunai pagi hari di Pasar Anyar",
    setorSbr: "GE-270215",
    setorNama: "Nurlaela Sari",
    setorJenis: "Pelunasan / Tebus Penuh",
    setorAmount: 500000,
    setorKtpOk: false,
    setorUangOk: false,
    coverOutCounted: "",
    coverOutNote: "Saldo fisik Kotak Kas cocok dengan Buku Kas Digital, seluruh kas diserahkan ke GO.",
    transitBagChecks: {},
    pinSaksiInput: "",
    reappCond: "ASLI",
    reappBeratKotor: 7.5,
    reappPengurang: 0.5,
    reappKarat: 22,
    reappNote: "",
    reappFpqChecks: {},
    gooManualOpenId: null,
    gooManualSbr: "",
    gooManualReason: "Glare pantulan lakban bening",
    gooSegelChecks: {},
    gooPostAuditChecks: {},
    gooPostAuditTemuan: "",
    gosDualChecks: {},
    auditSbr: "",
    auditSuratNo: "ST-AUD-2027-019",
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
      <div class="kv-list" style="margin-bottom: 10px;">
        <div class="kv-row"><span class="kv-key">Tugas 1: Modal Kas Cover In</span><span class="kv-val">${m.coverInStatus === "BELUM" ? "Belum Diserahkan ke Admin" : m.coverInStatus === "IN_TRANSIT" ? "Dalam Perjalanan (Tunggu Konfirmasi Admin)" : "Diterima Admin (Kios Terbuka)"}</span></div>
        <div class="kv-row"><span class="kv-key">Tugas 2: 3 Foto Kesiapan Alat</span><span class="kv-val">${m.photosUploaded ? (m.gbmApprovedPhotos ? "Disetujui GBM" : "Terunggah - Menunggu Review GBM") : "Belum Diunggah"}</span></div>
      </div>

      ${m.coverInStatus === "BELUM" ? `
        <div class="card-alt form-grid" style="margin-bottom: 10px;">
          <h4 class="card-title" style="font-size: 0.85rem;">1. Form Serah Modal Kas Cover In (GO ke Admin Kios)</h4>
          <div class="form-grid form-grid-2">
            <div class="field"><label for="d2-ci-amt">Nominal Uang Tunai Diserahkan (Rp) *</label><input id="d2-ci-amt" type="number" step="500000" min="1000000" value="${m.coverInAmount}" data-morn="coverInAmount"></div>
            <div class="field"><label for="d2-ci-note">Catatan Serah Cover In</label><input id="d2-ci-note" type="text" value="${escapeHtml(m.coverInNote || "")}" data-morn="coverInNote"></div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-action="d2-go-coverin">1. Serahkan Cover In ${rupiah(m.coverInAmount)} ke Admin Kios</button>
        </div>
      ` : ""}

      ${!m.photosUploaded ? `
        <div class="card-alt form-grid">
          <h4 class="card-title" style="font-size: 0.85rem;">2. Form Kesiapan Alat Pagi (Cukup Unggah 3 Foto, Otomatis Tercentang)</h4>
          <div class="form-grid form-grid-2">
            <div class="field"><label for="d2-air-uji">Umur Air Uji Kimia Saat Ini (Maks. 14 Hari) *</label><input id="d2-air-uji" type="number" min="0" max="60" value="${m.airUjiDays}" data-morn="airUjiDays"><span class="field-hint">Isi &gt;= 14 hari untuk uji blokir otomatis sistem.</span></div>
            <div class="field"><label for="d2-morn-note">Catatan Kesiapan Kios GO</label><input id="d2-morn-note" type="text" value="${escapeHtml(m.readinessNote || "")}" data-morn="readinessNote"></div>
          </div>
          <div class="actions-row">
            <button type="button" class="btn btn-sm" data-action="d2-go-upload-3foto">2. Ambil 3 Foto Kesiapan (Kamera Tablet - Auto-Centang)</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="d2-go-test-airuji">Uji Cepat: Set Air Uji 15 Hari (Tolak)</button>
          </div>
        </div>
      ` : `
        <div class="photo-grid" style="margin-top: 6px;">
          <div class="photo-card">${svgProof("Timbangan 0,00 gr", "Kamera Tablet GO", "#1E293B")}<div class="photo-cap">1. Timbangan OK</div></div>
          <div class="photo-card">${svgProof(`Air Uji ${m.airUjiDays} Hari`, "Batas Maks. 14 Hari", "#1E293B")}<div class="photo-cap">2. Air Uji OK</div></div>
          <div class="photo-card">${svgProof("Brankas & Blanko SBR", "Terkunci Aman", "#1E293B")}<div class="photo-cap">3. Brankas &amp; SBR OK</div></div>
        </div>
      `}
    </div>`;
  }

  /* Admin Kios: Buku Kas Digital (GDE-V2-10) */
  function renderAdminKas(st) {
    const m = st.morning;
    const c = st.cash;
    const activeApps = st.applications.filter((a) => !["BATAL_RIPLAY", "DITOLAK_BWMP"].includes(a.status));
    const countedVal = UI2.coverOutCounted === "" ? c.balance : Number(UI2.coverOutCounted);
    const diffCash = countedVal - c.balance;

    return {
      headerTitle: "Tablet Admin Kios - Buku Kas Digital",
      officerSwitch: `<span class="badge badge-green">Deploy 2: GDE-V2-09 &amp; GDE-V2-10 (1 Tabel Kas Terpadu)</span>`,
      content: `
        <div class="stat-grid tabular">
          <div class="stat-tile"><div class="stat-label">Saldo Kas Siap Pakai</div><div class="stat-value" style="color: var(--accent-text);">${rupiah(c.balance)}</div></div>
          <div class="stat-tile"><div class="stat-label">Status Cover In Pagi</div><div class="stat-value" style="font-size:0.9rem;">${escapeHtml(m.coverInStatus)}</div></div>
        </div>

        ${m.coverInStatus === "IN_TRANSIT" ? `<div class="card" style="border-left: 4px solid var(--accent);">
          <h3 class="card-title" style="margin-bottom: 6px;">Konfirmasi Terima Cover In Pagi dari GO (${rupiah(m.coverInAmount)})</h3>
          <p class="muted" style="margin-bottom: 8px;">Catatan GO: ${escapeHtml(m.coverInNote || "-")}</p>
          <label class="check-row" for="d2-ci-accept-chk">
            <input id="d2-ci-accept-chk" type="checkbox" ${UI2.adminCoverInChecked ? "checked" : ""} data-ra="adminCoverInChecked">
            <span>Fisik uang tunai sebesar <strong>${rupiah(m.coverInAmount)}</strong> sudah dihitung ulang dan dimasukkan ke Kotak Kas terkunci Admin Kios.</span>
          </label>
          <div class="actions-row"><button type="button" class="btn btn-primary btn-sm" ${!UI2.adminCoverInChecked ? "disabled" : ""} data-action="d2-admin-accept-coverin">Konfirmasi Terima Cover In Pagi (Buka Pengajuan)</button></div>
        </div>` : ""}

        ${m.coverInStatus === "BELUM" ? `<div class="alert alert-red">Belum ada Cover In dari GO. Minta GO menjalankan <strong>Tugas Pagi #1</strong> di Tablet GO.</div>` : ""}

        <div class="card">
          <h3 class="card-title" style="margin-bottom: 8px;">Aksi Harian Kas Kios</h3>
          <div class="actions-row">
            <button type="button" class="btn btn-sm ${UI2.adminCashPanel === "tambah" ? "btn-primary" : ""}" ${m.coverInStatus !== "DITERIMA" ? "disabled" : ""} data-action="d2-admin-panel" data-panel="tambah">Ajukan Tambah Kas Tengah Hari (FPCD)</button>
            <button type="button" class="btn btn-sm ${UI2.adminCashPanel === "setor" ? "btn-primary" : ""}" ${m.coverInStatus !== "DITERIMA" ? "disabled" : ""} data-action="d2-admin-panel" data-panel="setor">Terima Setor Tunai Khusus Gadai (+ Bukti A4)</button>
            <button type="button" class="btn btn-primary btn-sm" ${m.coverInStatus !== "DITERIMA" || c.coverOutDone ? "disabled" : ""} data-action="d2-admin-panel" data-panel="coverout">Cover Out Sore Hingga Rp 0 (Picu Tutup Hari GO)</button>
          </div>

          ${UI2.adminCashPanel === "tambah" ? `
            <form class="card-alt form-grid" style="margin-top: 10px;" data-form="d2-tambah-kas">
              <h4 class="card-title" style="font-size: 0.86rem;">Form Pengajuan Tambah Kas Tengah Hari (FPCD - Persetujuan GBM)</h4>
              <div class="form-grid form-grid-2">
                <div class="field"><label for="tk-amt">Nominal Tambah Kas (Rp) *</label><input id="tk-amt" type="number" step="500000" min="1000000" required value="${UI2.tambahKasAmount}" data-ra="tambahKasAmount"></div>
                <div class="field"><label for="tk-reason">Alasan Tambah Kas *</label><input id="tk-reason" type="text" required value="${escapeHtml(UI2.tambahKasReason)}" data-ra="tambahKasReason"></div>
              </div>
              <div class="actions-row">
                <button type="submit" class="btn btn-primary btn-sm">Kirim Pengajuan Tambah Kas ke GBM</button>
                <button type="button" class="btn btn-sm" data-action="d2-admin-panel" data-panel="">Batal</button>
              </div>
            </form>
          ` : ""}

          ${UI2.adminCashPanel === "setor" ? `
            <form class="card-alt form-grid" style="margin-top: 10px;" data-form="d2-setor-gadai">
              <h4 class="card-title" style="font-size: 0.86rem;">Form Terima Pembayaran Tunai Khusus Gadai Emas</h4>
              <div class="form-grid form-grid-2">
                <div class="field"><label for="st-sbr">No. Qardh / No. SBR Aktif *</label>
                  <select id="st-sbr" data-ra="setorSbr">
                    ${activeApps.map((a) => `<option value="${escapeHtml(a.sbrNo)}" ${UI2.setorSbr === a.sbrNo ? "selected" : ""}>${escapeHtml(a.sbrNo)} - ${escapeHtml(a.nama)}</option>`).join("")}
                  </select>
                </div>
                <div class="field"><label for="st-nama">Nama Nasabah Pembayar *</label><input id="st-nama" type="text" required value="${escapeHtml(UI2.setorNama)}" data-ra="setorNama"></div>
                <div class="field"><label for="st-jenis">Jenis Pembayaran Qardh *</label>
                  <select id="st-jenis" data-ra="setorJenis">
                    <option value="Pelunasan / Tebus Penuh" ${UI2.setorJenis === "Pelunasan / Tebus Penuh" ? "selected" : ""}>Pelunasan / Tebus Penuh</option>
                    <option value="Perpanjangan Akad (Bayar Mu'nah)" ${UI2.setorJenis === "Perpanjangan Akad (Bayar Mu'nah)" ? "selected" : ""}>Perpanjangan Akad (Bayar Mu'nah)</option>
                    <option value="Pelunasan Sebagian Pokok" ${UI2.setorJenis === "Pelunasan Sebagian Pokok" ? "selected" : ""}>Pelunasan Sebagian Pokok</option>
                  </select>
                </div>
                <div class="field"><label for="st-amt">Nominal Tunai Diterima (Rp) *</label><input id="st-amt" type="number" step="50000" min="50000" required value="${UI2.setorAmount}" data-ra="setorAmount"></div>
              </div>
              <label class="check-row" for="st-ktp-ok"><input id="st-ktp-ok" type="checkbox" ${UI2.setorKtpOk ? "checked" : ""} data-ra="setorKtpOk"><span>Identitas KTP / Nomor SBR nasabah sudah diverifikasi sesuai kontrak Qardh aktif.</span></label>
              <label class="check-row" for="st-uang-ok"><input id="st-uang-ok" type="checkbox" ${UI2.setorUangOk ? "checked" : ""} data-ra="setorUangOk"><span>Keaslian dan jumlah fisik uang tunai sebesar <strong>${rupiah(UI2.setorAmount)}</strong> telah diperiksa dan masuk Kotak Kas terkunci.</span></label>
              <div class="actions-row">
                <button type="submit" class="btn btn-primary btn-sm" ${!UI2.setorKtpOk || !UI2.setorUangOk ? "disabled" : ""}>Simpan Setoran &amp; Cetak Bukti Setor A4</button>
                <button type="button" class="btn btn-sm" data-action="d2-admin-panel" data-panel="">Batal</button>
              </div>
            </form>
          ` : ""}

          ${UI2.adminCashPanel === "coverout" && !c.coverOutDone ? `
            <form class="card-alt form-grid" style="margin-top: 10px;" data-form="d2-coverout">
              <h4 class="card-title" style="font-size: 0.86rem;">Form Cover Out Sore (Tutup Kotak Kas Hingga Rp 0)</h4>
              <div class="kv-list tabular">
                <div class="kv-row"><span class="kv-key">Saldo Sistem Buku Kas Digital</span><span class="kv-val"><strong>${rupiah(c.balance)}</strong></span></div>
              </div>
              <div class="form-grid form-grid-2">
                <div class="field"><label for="co-phys">Hasil Hitung Fisik Kotak Kas (Rp) *</label><input id="co-phys" type="number" step="1000" required value="${countedVal}" data-ra="coverOutCounted"></div>
                <div class="field"><label for="co-note">Catatan Tutup Kas Harian</label><input id="co-note" type="text" value="${escapeHtml(UI2.coverOutNote)}" data-ra="coverOutNote"></div>
              </div>
              ${diffCash !== 0 ? `<div class="alert alert-red"><strong>SELISIH KAS (${rupiah(diffCash)}):</strong> Hasil hitung fisik belum cocok dengan Saldo Buku Kas Digital (${rupiah(c.balance)}). Periksa ulang fisik uang sebelum Cover Out!</div>` : `<div class="alert alert-green">Fisik uang Kotak Kas cocok 100% dengan Saldo Buku Kas Digital (${rupiah(c.balance)}).</div>`}
              <div class="actions-row">
                <button type="submit" class="btn btn-primary btn-sm" ${diffCash !== 0 ? "disabled" : ""}>Serahkan Seluruh Sisa Kas ke GO (Kas = Rp 0)</button>
                <button type="button" class="btn btn-sm" data-action="d2-admin-panel" data-panel="">Batal</button>
              </div>
            </form>
          ` : ""}

          ${c.tambahKasPending ? `<div class="alert alert-blue" style="margin-top:8px;">Permintaan Tambah Kas ${rupiah(c.tambahKasPending.amount)} (${escapeHtml(c.tambahKasPending.reason)}): <strong>${escapeHtml(c.tambahKasPending.status)}</strong></div>` : ""}
          ${c.coverOutDone ? `<div class="alert alert-green" style="margin-top:8px;"><strong>Cover Out Sore Selesai (Diserahkan ${rupiah(c.coverOutAmount)} | Kas Kios = Rp 0).</strong> Layar Tutup Hari Terpadu di Tablet GO sudah aktif.</div>` : ""}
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
          <li>Cover In berstatus <em>Dalam Perjalanan</em> sampai Admin Kios mencentang hitung fisik dan menerima ke Kotak Kas.</li>
          <li>Form Tambah Kas (FPCD), Setor Tunai Khusus Gadai (+ Bukti A4), dan Cover Out Hitung Fisik Rp 0 dilengkapi validasi selisih otomatis.</li>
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
    const allBagsChecked = readyShip.every((a) => !!UI2.transitBagChecks[a.id]);
    const canShip = st.cash.coverOutDone && st.cash.goConfirmedCoverOut && allBagsChecked && !!(v.kendaraan || "").trim() && (!v.goPenggantiKirim || v.gbmApproveKurir);

    return {
      headerTitle: "Tablet GO - Tutup Hari Terpadu (Kas + Emas)",
      officerSwitch: `<span class="badge badge-green">Deploy 2: GDE-V2-11 (Terpisah dari Daftar Pengajuan)</span>`,
      content: `
        ${!st.cash.coverOutDone ? `<div class="alert alert-amber"><strong>Menunggu Cover Out Admin Kios:</strong> Minta Admin Kios menutup Kotak Kas hingga Rp 0 pada tab <strong>Kas Kios</strong> terlebih dahulu.</div>` : `
          <div class="card">
            <h3 class="card-title" style="margin-bottom: 8px;">Langkah 1: Konfirmasi Terima Sisa Kas Cover Out (${rupiah(st.cash.coverOutAmount)})</h3>
            ${st.cash.goConfirmedCoverOut ? `<div class="alert alert-green">Sisa kas Cover Out sebesar <strong>${rupiah(st.cash.coverOutAmount)}</strong> telah diterima GO. Kas Kios sah Rp 0.</div>` : `
              <button type="button" class="btn btn-primary btn-sm" data-action="d2-go-confirm-coverout">Konfirmasi Terima Fisik Sisa Kas ${rupiah(st.cash.coverOutAmount)} (Kas Kios = Rp 0)</button>
            `}
          </div>
        `}

        <div class="card">
          <div class="card-head">
            <h3 class="card-title">Langkah 2: Rekon Fisik &amp; Daftar Kirim Gabungan Emas ke KFO (${readyShip.length} Kantong)</h3>
          </div>
          ${readyShip.length === 0 ? `<div class="alert alert-blue">0 kantong emas siap kirim (tetap dapat menyelesaikan tutup hari bila tidak ada gadai baru).</div>` : `
            <div class="form-grid" style="margin-bottom: 8px;">
              ${readyShip.map((a) => `<label class="check-row" for="bag-${a.id}">
                <input id="bag-${a.id}" type="checkbox" ${UI2.transitBagChecks[a.id] ? "checked" : ""} data-action="d2-bag-chk" data-id="${a.id}">
                <span>Fisik kantong <strong>${escapeHtml(a.sbrNo)}</strong> - ${escapeHtml(a.nama)} (${a.beratBersih} gr, ${a.karat}K) cocok dengan catatan aplikasi.</span>
              </label>`).join("")}
            </div>
          `}

          <div class="form-grid form-grid-2" style="margin-top: 8px;">
            <div class="field"><label for="th-kend">Kendaraan Operasional Resmi Bank *</label><input id="th-kend" type="text" required value="${escapeHtml(v.kendaraan || "")}" data-vtext="kendaraan"></div>
            <div class="field"><label for="th-note">Catatan Keberangkatan GO (Opsional)</label><input id="th-note" type="text" placeholder="Contoh: Berangkat pukul 15.45 WIB menuju KFO Bogor" value="${escapeHtml(v.transitNote || "")}" data-vtext="transitNote"></div>
          </div>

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
      guide: `<h2>Tutup Hari Terpadu GO (Deploy 2)</h2><p class="muted">Menyatukan konfirmasi kas Rp 0, centang rekon fisik per kantong emas, kendaraan resmi bank, dan pengiriman sore agar tidak ada satu pun yang tertinggal di kios.</p>`,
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
              <div><h3 class="card-title">${escapeHtml(k.kios)}</h3><p class="muted">Petugas: ${escapeHtml(k.goId)}${i === 0 ? ` | Air Uji: ${st.morning.airUjiDays} hari` : ""}</p></div>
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
            <p class="muted" style="margin-bottom:8px;">Kendaraan: <strong>${escapeHtml(v.kendaraan || "-")}</strong>${v.transitNote ? ` | Catatan GO: ${escapeHtml(v.transitNote)}` : ""}</p>
            ${incoming.map((a) => `<div class="kv-row" style="padding:4px 0;"><span><strong>${escapeHtml(a.sbrNo)}</strong> - ${escapeHtml(a.nama)}</span><span class="badge badge-blue">Menunggu Terima</span></div>`).join("")}
            <div class="form-grid" style="margin-top: 10px;">
              <label class="check-row" for="gbm-cctv">
                <input id="gbm-cctv" type="checkbox" ${v.cctvOk ? "checked" : ""} data-action="d2-toggle-vault" data-key="cctvOk">
                <span><strong>CCTV Meja KFO Menyala Normal</strong> (hilangkan centang untuk uji kunci PIN Saksi Operasional)</span>
              </label>
              ${!v.cctvOk ? `<div class="card-alt form-grid">
                <div class="alert alert-red"><strong>CCTV Mati:</strong> Wajib input PIN Digital 6 Digit Saksi Unit Operasional sebelum serah terima dibuka.</div>
                <div class="form-grid form-grid-2">
                  <div class="field"><label for="pin-saksi-in">PIN Digital Saksi Unit Operasional (6 Digit) *</label><input id="pin-saksi-in" type="text" maxlength="6" placeholder="Contoh: 482910" value="${escapeHtml(UI2.pinSaksiInput)}" data-ra="pinSaksiInput"></div>
                  <div class="field" style="justify-content: flex-end;"><button type="button" class="btn btn-sm ${v.pinSaksiVerified ? "btn-success" : ""}" data-action="d2-verify-pin-saksi">${v.pinSaksiVerified ? "PIN Saksi Operasional Terverifikasi" : "Verifikasi PIN Saksi (6 Digit)"}</button></div>
                </div>
              </div>` : ""}
              <label class="check-row" for="gbm-teller">
                <input id="gbm-teller" type="checkbox" ${st.cash.tellerKfoConfirmed ? "checked" : ""} data-action="d2-toggle-teller-kfo">
                <span><strong>Wajib Konfirmasi:</strong> Saya telah mengonfirmasi kepada GO bahwa sisa kas Cover Out sebesar <strong>${rupiah(st.cash.coverOutAmount)}</strong> telah disetor ke <strong>Teller KFO</strong>.</span>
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
      guide: `<h2>Serah Terima Sore di KFO</h2><p class="muted">GBM tidak dapat menyelesaikan penerimaan sore bila CCTV mati tanpa PIN Saksi 6 digit atau bila konfirmasi setor kas ke Teller KFO belum dicentang.</p>`,
    };
  }

  /* GBM: Titipan Sementara, Blind Re-appraisal (Anti Self-Reappraisal) & Label QR A4 (GDE-V2-12) */
  function renderGbmReappraisal(st, actor) {
    const queue = st.applications.filter((a) => a.status === "MENUNGGU_REAPPRAISAL");
    const calcBeratBersih = Math.max(0, Number(UI2.reappBeratKotor || 0) - Number(UI2.reappPengurang || 0)).toFixed(2);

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
          const fpqOk = !!UI2.reappFpqChecks[a.id];
          return `<article class="card">
            <div class="card-head">
              <div><h3 class="card-title">${escapeHtml(a.sbrNo)} - ${escapeHtml(a.nama)}</h3><p class="muted">Penaksir Awal: <strong>${escapeHtml(a.appraisedByGo)}</strong> | STLE Terkunci Tanggal Cair (${rupiah(st.params.stle)})</p></div>
              <span class="badge badge-amber">Blind Re-appraisal</span>
            </div>
            ${selfBlocked ? `<div class="alert alert-red"><strong>BLOKIR ANTI SELF-REAPPRAISAL:</strong> Emas ini ditaksir oleh <strong>${escapeHtml(a.appraisedByGo)}</strong> sendiri. Ganti ke <strong>Alt GBM: ${a.appraisedByGo === "GO-1" ? "GO-2" : "GO-1"}</strong> atau GBM Utama!</div>` : !a.reappraisal ? `
              <div class="alert alert-blue"><strong>Angka Berat &amp; Kadar GO Disembunyikan 100%</strong> sampai Anda menyimpan hasil uji ulang. <button type="button" class="btn btn-sm" style="margin-top:6px;" data-action="open-audit" data-id="${a.id}">Lihat Foto TTD &amp; Jejak (Referensi)</button></div>
              <div class="form-grid" style="margin-top:8px;">
                <div class="field"><label for="ra-cond-${a.id}">Kondisi Fisik &amp; Keaslian Emas *</label>
                  <select id="ra-cond-${a.id}" data-ra="reappCond">
                    <option value="ASLI" ${UI2.reappCond === "ASLI" ? "selected" : ""}>Asli &amp; Sesuai</option>
                    <option value="RUSAK" ${UI2.reappCond === "RUSAK" ? "selected" : ""}>Fisik Rusak / Perlu Perbaikan</option>
                    <option value="INDIKASI_PALSU" ${UI2.reappCond === "INDIKASI_PALSU" ? "selected" : ""}>Indikasi Emas Palsu (Eskalasi Investigasi)</option>
                  </select>
                </div>
                <div class="form-grid form-grid-2">
                  <div class="field"><label for="ra-bk-${a.id}">Berat Kotor Uji GBM (gr) *</label><input id="ra-bk-${a.id}" type="number" step="0.1" value="${UI2.reappBeratKotor}" data-ra="reappBeratKotor"></div>
                  <div class="field"><label for="ra-pg-${a.id}">Pengurang GBM (gr)</label><input id="ra-pg-${a.id}" type="number" step="0.1" min="0" value="${UI2.reappPengurang}" data-ra="reappPengurang"></div>
                  <div class="field"><label for="ra-bb-${a.id}">Berat Bersih Uji GBM (Otomatis)</label><input id="ra-bb-${a.id}" type="text" disabled value="${calcBeratBersih} gram"></div>
                  <div class="field"><label for="ra-k-${a.id}">Karatase Hasil Uji Ulang GBM (8K-24K) *</label><input id="ra-k-${a.id}" type="number" min="8" max="24" value="${UI2.reappKarat}" data-ra="reappKarat"></div>
                </div>
                <div class="field"><label for="ra-note-${a.id}">Catatan Re-appraisal GBM (Opsional)</label><textarea id="ra-note-${a.id}" placeholder="Catatan hasil pengujian fisik, gosok batu uji, dan keaslian..." data-ra="reappNote">${escapeHtml(UI2.reappNote)}</textarea></div>
              </div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:8px;" data-action="d2-gbm-submit-reapp" data-id="${a.id}">Simpan Hasil Uji &amp; Buka Pembanding GO</button>
            ` : `
              <div class="alert ${a.reappraisal.selisihKarat > 2 || a.reappraisal.kondisi === "INDIKASI_PALSU" ? "alert-red" : "alert-green"}">
                <strong>Pembanding Terbuka (${escapeHtml(a.reappraisal.kondisi || "ASLI")}):</strong> GO (${a.beratBersih} gr / ${a.karat}K) vs GBM (${a.reappraisal.berat} gr bersih dari ${a.reappraisal.beratKotor || a.reappraisal.berat} gr kotor / ${a.reappraisal.karat}K) | Selisih: <strong>${a.reappraisal.selisihKarat} Karat</strong> (${escapeHtml(a.reappraisal.status)}).
              </div>
              <label class="check-row" for="ra-fpq-${a.id}" style="margin-top:8px;">
                <input id="ra-fpq-${a.id}" type="checkbox" ${fpqOk ? "checked" : ""} data-action="d2-reapp-fpq" data-id="${a.id}">
                <span><strong>1. Wajib:</strong> Asli FPQ dan Slip Custody (Kitir SBR) telah dimasukkan ke dalam kantong emas bersama fisik emas sebelum disegel permanen.</span>
              </label>
              <div class="actions-row">
                <button type="button" class="btn btn-sm ${a.qrPrinted ? "btn-success" : ""}" data-action="print-doc" data-doc="QR_A4" data-id="${a.id}">${a.qrPrinted ? "2. Label QR Kertas A4 Tercetak" : "2. Cetak Label QR Kertas A4 (Print Android)"}</button>
                <button type="button" class="btn btn-sm ${a.sealPhotoDone ? "btn-success" : ""}" data-action="d2-gbm-seal-photo" data-id="${a.id}">${a.sealPhotoDone ? "3. Foto Kantong Tersegel + Lakban OK" : "3. Ambil Foto Kantong Tersegel &amp; QR Berlakban"}</button>
              </div>
              <button type="button" class="btn btn-primary btn-block" style="margin-top:8px;" ${!fpqOk || !a.qrPrinted || !a.sealPhotoDone ? "disabled" : ""} data-action="d2-gbm-send-goo" data-id="${a.id}">Serahkan ke Antrean Simpan Brankas Tablet GOO</button>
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
          <li><strong>Formulir Lengkap:</strong> Kondisi fisik &amp; keaslian, Berat Kotor, Pengurang (Berat Bersih otomatis), Karatase, catatan, serta centang wajib masuk FPQ &amp; Slip Custody ke kantong.</li>
          <li><strong>Cetak QR A4 Tanpa Printer Stiker:</strong> Cetak Label QR ukuran &gt;= 3x3 cm koreksi error tinggi di kertas A4 KFO lalu lapisi lakban bening/doff.</li>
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
        const segelOk = !!UI2.gooSegelChecks[a.id];
        const saranRak = `2027-02 / K01 / ${a.sbrNo}`;
        return `<article class="card">
          <div class="card-head">
            <div><h3 class="card-title">Simpan &amp; Post-Audit: ${escapeHtml(a.sbrNo)}</h3><p class="muted">${escapeHtml(a.nama)} | Saran Rak: <strong>${escapeHtml(saranRak)}</strong></p></div>
            <span class="badge badge-orange">Pindai Kamera Tablet</span>
          </div>
          <div class="photo-grid" style="margin-bottom:8px;">
            <div class="photo-card">${svgProof("Pembanding Foto Segel GBM", `QR ${a.sbrNo} Berlakban`, "#1E293B")}<div class="photo-cap">Foto Segel Permanen GBM</div></div>
            <div class="photo-card" style="display:flex;align-items:center;justify-content:center;padding:8px;">${qrSvg(a.sbrNo)}</div>
          </div>
          <div class="actions-row" style="margin-bottom:8px;">
            <button type="button" class="btn btn-sm ${a.qrScannedGoo ? "btn-success" : ""}" data-action="d2-goo-scan-qr" data-id="${a.id}">${a.qrScannedGoo ? "QR Terpindai Kamera Tablet (Cocok)" : "Pindai QR Pakai Kamera Tablet"}</button>
            <button type="button" class="btn btn-sm" data-action="d2-goo-toggle-manual" data-id="${a.id}">${UI2.gooManualOpenId === a.id ? "Tutup Input Manual" : "Input Manual SBR (Cadangan Glare Lakban)"}</button>
          </div>
          ${UI2.gooManualOpenId === a.id ? `
            <div class="card-alt form-grid" style="margin-bottom: 8px;">
              <h4 class="card-title" style="font-size: 0.85rem;">Input Manual Cadangan Nomor SBR (Tercatat pada Jejak Audit)</h4>
              <div class="form-grid form-grid-2">
                <div class="field"><label for="gm-sbr-${a.id}">Ketik Nomor SBR Fisik *</label><input id="gm-sbr-${a.id}" type="text" placeholder="Contoh: ${escapeHtml(a.sbrNo)}" value="${escapeHtml(UI2.gooManualSbr)}" data-ra="gooManualSbr"></div>
                <div class="field"><label for="gm-al-${a.id}">Alasan Input Manual *</label>
                  <select id="gm-al-${a.id}" data-ra="gooManualReason">
                    <option value="Glare pantulan lakban bening" ${UI2.gooManualReason === "Glare pantulan lakban bening" ? "selected" : ""}>Glare pantulan lakban bening</option>
                    <option value="Pencahayaan ruang brankas redup" ${UI2.gooManualReason === "Pencahayaan ruang brankas redup" ? "selected" : ""}>Pencahayaan ruang brankas redup</option>
                    <option value="Label QR A4 terlipat sebagian" ${UI2.gooManualReason === "Label QR A4 terlipat sebagian" ? "selected" : ""}>Label QR A4 terlipat sebagian</option>
                  </select>
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-action="d2-goo-manual-qr" data-id="${a.id}">Cocokkan &amp; Catat Input Manual SBR</button>
            </div>
          ` : ""}

          <label class="check-row" for="goo-seg-${a.id}" style="margin-bottom: 8px;">
            <input id="goo-seg-${a.id}" type="checkbox" ${segelOk ? "checked" : ""} data-action="d2-goo-segel-chk" data-id="${a.id}">
            <span>Fisik kantong segel permanen cocok 100% dengan Foto Segel GBM dan ditempatkan ke rak <strong>${escapeHtml(saranRak)}</strong>.</span>
          </label>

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
            <button type="button" class="btn btn-primary btn-sm" ${altBlocked || !a.qrScannedGoo || !segelOk || !c1 || !c2 ? "disabled" : ""} data-action="d2-goo-submit-simpan" data-id="${a.id}" data-mode="LENGKAP">Post-Audit Lengkap &amp; Kirim Dual Custody GOS</button>
            <button type="button" class="btn btn-amber btn-sm" ${altBlocked || !a.qrScannedGoo || !segelOk ? "disabled" : ""} data-action="d2-goo-submit-simpan" data-id="${a.id}" data-mode="TEMUAN">Simpan Emas + Catat Temuan Post-Audit ke GDH</button>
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
        <div class="field" style="margin-top:10px;">
          <label for="opname-note">Catatan Berita Acara Stock Opname</label>
          <textarea id="opname-note" placeholder="Tuliskan kondisi lemari besi, segel kantong, atau catatan selisih..." data-vtext="stockOpnameNote">${escapeHtml(st.vault.stockOpnameNote || "")}</textarea>
        </div>
        ${st.vault.stockOpnameApprovedGos ? `<div class="alert alert-green" style="margin-top:8px;"><strong>Stock Opname Disahkan Dual Custody GOS.</strong> Berita Acara A4 siap cetak.</div>` : ""}
      </div>`;
    } else {
      const loan = st.vault.auditLoan;
      if (!UI2.auditSbr && inVault[0]) UI2.auditSbr = inVault[0].sbrNo;
      content += `<div class="card">
        <h3 class="card-title" style="margin-bottom:8px;">Peminjaman Emas Pemeriksaan Audit (Kunci Tutup Hari)</h3>
        ${!loan || loan.status === "SELESAI" ? `
          <div class="form-grid">
            <div class="field"><label for="aud-sbr">Pilih Kantong Emas Aktif di Brankas *</label>
              <select id="aud-sbr" data-ra="auditSbr">
                ${inVault.length === 0 ? `<option value="">Belum ada kantong tersimpan</option>` : inVault.map((x) => `<option value="${escapeHtml(x.sbrNo)}" ${UI2.auditSbr === x.sbrNo ? "selected" : ""}>${escapeHtml(x.sbrNo)} - ${escapeHtml(x.nama)} (${escapeHtml(x.rakAlamat)})</option>`).join("")}
              </select>
            </div>
            <div class="form-grid form-grid-2">
              <div class="field"><label for="aud-no">Nomor Surat Tugas Asli *</label><input id="aud-no" type="text" required value="${escapeHtml(UI2.auditSuratNo)}" data-ra="auditSuratNo"></div>
              <div class="field"><label for="aud-name">Nama Tim Audit / QA Pemeriksa *</label><input id="aud-name" type="text" required value="${escapeHtml(UI2.auditAuditor)}" data-ra="auditAuditor"></div>
            </div>
            <button type="button" class="btn btn-sm ${UI2.auditSuratOk ? "btn-success" : ""}" data-action="d2-audit-surat">${UI2.auditSuratOk ? "Foto Surat Tugas Asli Terunggah (Kamera Tablet)" : "Ambil Foto Surat Tugas Asli (Kamera Tablet)"}</button>
            <button type="button" class="btn btn-primary btn-sm" ${!UI2.auditSuratOk || !UI2.auditSbr || !UI2.auditSuratNo.trim() || inVault.length === 0 || altBlocked ? "disabled" : ""} data-action="d2-audit-request">Ajukan Pengeluaran Audit ke GOS (${escapeHtml(UI2.auditSbr || "-")})</button>
          </div>
        ` : `
          <div class="alert alert-red"><strong>Status Peminjaman Audit (${escapeHtml(loan.sbrNo)} | Surat Tugas ${escapeHtml(loan.suratNo || "-")}):</strong> ${escapeHtml(loan.status)}. Tutup Hari Brankas <strong>TERKUNCI MERAH</strong> sampai emas kembali di hari yang sama!</div>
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

        ${waitingStore.map((a) => {
          const g1 = !!UI2.gosDualChecks[`${a.id}_1`];
          const g2 = !!UI2.gosDualChecks[`${a.id}_2`];
          return `<article class="card">
            <div class="card-head">
              <div><h3 class="card-title">Pengesahan Simpan Brankas: ${escapeHtml(a.sbrNo)}</h3><p class="muted">${escapeHtml(a.nama)} | Rak ${escapeHtml(a.rakAlamat)}</p></div>
              <span class="badge badge-blue">Dual Custody</span>
            </div>
            <p class="muted" style="margin-bottom:8px;">Hasil Post-Audit TTD GOO: <strong>${escapeHtml(a.postAuditStatus)}</strong>${a.postAuditNote ? ` (${escapeHtml(a.postAuditNote)})` : ""}</p>
            <div class="form-grid">
              <label class="check-row" for="gos1-${a.id}"><input id="gos1-${a.id}" type="checkbox" ${g1 ? "checked" : ""} data-action="d2-gos-chk" data-id="${a.id}" data-num="1"><span>GOS memindai ulang Label QR A4 dan memverifikasi fisik kantong pada rak <strong>${escapeHtml(a.rakAlamat)}</strong>.</span></label>
              <label class="check-row" for="gos2-${a.id}"><input id="gos2-${a.id}" type="checkbox" ${g2 ? "checked" : ""} data-action="d2-gos-chk" data-id="${a.id}" data-num="2"><span>Otorisasi Kunci Lemari Besi dan PIN Dual Custody GOS aktif.</span></label>
            </div>
            <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" ${!g1 || !g2 ? "disabled" : ""} data-action="d2-gos-approve-simpan" data-id="${a.id}">Sahkan Dual Custody &amp; Kunci Lemari Besi</button>
          </article>`;
        }).join("")}

        ${opnameReady ? `<article class="card">
          <h3 class="card-title">Pengesahan Berita Acara Stock Opname</h3>
          <p class="muted">GOO telah memindai ${st.vault.stockOpnameScanned.length} kantong langsung di ruang brankas memakai kamera Tablet.</p>
          <p class="muted">Catatan BA: <strong>${escapeHtml(st.vault.stockOpnameNote || "-")}</strong></p>
          <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" data-action="d2-gos-approve-opname">Sahkan Dual Custody Stock Opname</button>
        </article>` : ""}

        ${loan && (loan.status === "MENUNGGU_GOS_KELUAR" || loan.status === "MENUNGGU_GOS_MASUK") ? `<article class="card">
          <h3 class="card-title">Dual Custody Peminjaman Audit (${escapeHtml(loan.sbrNo)})</h3>
          <p class="muted">Auditor: ${escapeHtml(loan.auditor)} | No. Surat Tugas: <strong>${escapeHtml(loan.suratNo || "-")}</strong> | Tahap: <strong>${escapeHtml(loan.status)}</strong></p>
          <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" data-action="d2-gos-approve-audit">${loan.status === "MENUNGGU_GOS_KELUAR" ? "Sahkan Pengeluaran Audit" : "Sahkan Pengembalian Audit (Buka Kunci Tutup Hari)"}</button>
        </article>` : ""}
      `,
      bottomNav: [{ id: "dual", label: "Antrean Dual Custody" }],
      guide: `<h2>Peran Tablet Android: GOS (Dual Custody Brankas)</h2>
        <p class="muted">Akun GOS terpisah dari GOO untuk menjaga pengamanan empat mata Lemari Besi KFO (penyimpanan dengan 2 centang wajib, Stock Opname, dan peminjaman audit).</p>`,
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
