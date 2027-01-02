/* NN Today - portal behaviour (nav, search, filters, share, progress) */
(function () {
  "use strict";

  var body = document.body;
  var base = body.getAttribute("data-base") || "";

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var mainnav = document.querySelector(".mainnav");
  if (navToggle && mainnav) {
    navToggle.addEventListener("click", function () {
      var open = mainnav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- Search ---------- */
  var searchForms = document.querySelectorAll("[data-search-form]");
  Array.prototype.forEach.call(searchForms, function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var input = form.querySelector("input[type='search'], input[name='q']");
      var q = input ? input.value.trim() : "";
      var target = base + "kategori.html";
      if (q) {
        target += "?q=" + encodeURIComponent(q);
      }
      window.location.href = target;
    });
  });

  /* ---------- Category / search filtering ---------- */
  var filterRoot = document.querySelector("[data-filter-root]");
  if (filterRoot) {
    var params = new URLSearchParams(window.location.search);
    var q = (params.get("q") || "").trim();
    var kategori = (params.get("kategori") || "").trim().toLowerCase();

    var names = {
      nasional: "Nasional",
      bisnis: "Bisnis",
      teknologi: "Teknologi",
      olahraga: "Olahraga",
      hiburan: "Hiburan",
      gaya: "Gaya Hidup"
    };
    var descs = {
      nasional: "Kabar dan analisis seputar negeri: kebijakan publik, kota, transportasi, dan kehidupan warga.",
      bisnis: "Dunia usaha, UMKM, karier, dan ide yang membantu Anda mengambil keputusan lebih baik.",
      teknologi: "AI, produk digital, dan cara teknologi mengubah pekerjaan serta kebiasaan sehari-hari.",
      olahraga: "Cerita di balik lapangan: disiplin, kebugaran, komunitas, dan gaya hidup aktif.",
      hiburan: "Musik, film, dan kreator yang sedang membentuk cara kita menikmati waktu luang.",
      gaya: "Gaya hidup, produktivitas, ruang kerja kreatif, dan hal-hal kecil yang membuat hari lebih baik."
    };

    var titleEl = document.querySelector("[data-cat-title]");
    var descEl = document.querySelector("[data-cat-desc]");
    var noteEl = document.querySelector("[data-filter-note]");
    var emptyEl = document.querySelector("[data-empty]");
    var countEl = document.querySelector("[data-count]");
    var items = document.querySelectorAll("[data-article]");

    var label = "";
    if (kategori && names[kategori]) {
      label = names[kategori];
      if (titleEl) { titleEl.textContent = label; }
      if (descEl) { descEl.textContent = descs[kategori] || ""; }
      document.title = label + " - NN Today";
    }

    if (q) {
      if (titleEl) { titleEl.textContent = "Hasil pencarian: \u201c" + q + "\u201d"; }
      if (descEl) { descEl.textContent = "Menampilkan berita yang cocok dengan kata kunci Anda."; }
      document.title = "Pencarian: " + q + " - NN Today";
    }

    var shown = 0;
    Array.prototype.forEach.call(items, function (item) {
      var text = (item.getAttribute("data-title") || "") + " " + (item.getAttribute("data-kategori") || "");
      var matchCategory = !kategori || (item.getAttribute("data-kategori") || "").toLowerCase() === kategori;
      var matchQuery = !q || text.toLowerCase().indexOf(q.toLowerCase()) !== -1;
      var visible = matchCategory && matchQuery;
      item.classList.toggle("hidden", !visible);
      if (visible) { shown++; }
    });

    if (countEl) {
      countEl.textContent = shown + " berita";
    }

    if (noteEl && (q || kategori)) {
      noteEl.classList.add("show");
      var text = [];
      if (label) { text.push("Kategori: " + label); }
      if (q) { text.push("Kata kunci: " + q); }
      var span = noteEl.querySelector("[data-filter-text]");
      if (span) { span.textContent = text.join(" \u00b7 "); }
    }

    if (emptyEl) {
      emptyEl.classList.toggle("show", shown === 0);
    }
  }

  /* ---------- Reading progress ---------- */
  var progress = document.querySelector("[data-progress]");
  var articleBody = document.querySelector("[data-article-body]");
  if (progress && articleBody) {
    var updateProgress = function () {
      var rect = articleBody.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var passed = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      progress.style.width = (total > 0 ? (passed / total) * 100 : 0) + "%";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  /* ---------- Share links ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-share]"), function (link) {
    var type = link.getAttribute("data-share");
    var url = encodeURIComponent(window.location.href);
    var title = encodeURIComponent(document.title);
    if (type === "wa") { link.href = "https://wa.me/?text=" + title + "%20" + url; }
    if (type === "x") { link.href = "https://twitter.com/intent/tweet?text=" + title + "&url=" + url; }
    if (type === "fb") { link.href = "https://www.facebook.com/sharer/sharer.php?u=" + url; }
    if (type === "mail") { link.href = "mailto:?subject=" + title + "&body=" + url; }
    if (type === "copy") {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(window.location.href).then(function () {
            var old = link.getAttribute("aria-label");
            link.setAttribute("aria-label", "Tautan disalin");
            setTimeout(function () { link.setAttribute("aria-label", old); }, 1800);
          });
        }
      });
    }
  });

  /* ---------- Forms that compose an email ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("form[data-mailto]"), function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var to = form.getAttribute("data-mailto");
      var subject = form.getAttribute("data-subject") || "Pesan dari situs NN Today";
      var lines = [];
      Array.prototype.forEach.call(form.elements, function (field) {
        if (!field.name) { return; }
        if (field.type === "submit" || field.type === "button") { return; }
        var value = (field.value || "").trim();
        var label = field.getAttribute("data-label") || field.name;
        if (value) { lines.push(label + ": " + value); }
      });
      var href = "mailto:" + to +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      window.location.href = href;
      var status = form.querySelector("[data-form-status]");
      if (status) {
        status.textContent = "Membuka aplikasi email Anda...";
      }
    });
  });

  /* ---------- Newsletter ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("form[data-newsletter]"), function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var input = form.querySelector("input[type='email']");
      var email = input ? input.value.trim() : "";
      var subject = encodeURIComponent("Berlangganan newsletter NN Today");
      var bodyText = encodeURIComponent("Halo NN Today, saya ingin berlangganan newsletter.\nEmail saya: " + email);
      window.location.href = "mailto:" + form.getAttribute("data-newsletter") + "?subject=" + subject + "&body=" + bodyText;
    });
  });

  /* ---------- Topbar date (auto, local visitor time) ---------- */
  (function () {
    var el = document.querySelector(".topbar-left span:nth-child(3)");
    if (!el) { return; }
    try {
      var d = new Date();
      var hari = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"][d.getDay()];
      var bulan = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][d.getMonth()];
      el.textContent = hari + ", " + d.getDate() + " " + bulan + " " + d.getFullYear();
    } catch (e) {}
  })();

  /* ---------- Year ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
