// Shared UI behavior for the Campus Services prototype
(function () {
  "use strict";

  // Mobile sidebar toggle
  var menuToggle = document.getElementById("menuToggle");
  var sidebar = document.getElementById("sidebar");
  var overlay = document.getElementById("sidebarOverlay");

  function openSidebar() {
    if (sidebar) sidebar.classList.add("open");
    if (overlay) overlay.classList.add("open");
  }
  function closeSidebar() {
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("open");
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      if (sidebar && sidebar.classList.contains("open")) closeSidebar();
      else openSidebar();
    });
  }
  if (overlay) overlay.addEventListener("click", closeSidebar);

  // Close sidebar when a nav link is clicked on mobile
  document.querySelectorAll(".sidebar .nav-item").forEach(function (link) {
    link.addEventListener("click", function () {
      if (window.innerWidth <= 1024) closeSidebar();
    });
  });

  // Generic modal handling (data-modal-open / data-modal-close)
  document.querySelectorAll("[data-modal-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-modal-open");
      var modal = document.getElementById(id);
      if (modal) modal.classList.add("open");
    });
  });
  document.querySelectorAll("[data-modal-close]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var modal = btn.closest(".modal");
      if (modal) modal.classList.remove("open");
    });
  });
  document.querySelectorAll(".modal").forEach(function (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) modal.classList.remove("open");
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal.open").forEach(function (m) { m.classList.remove("open"); });
      closeSidebar();
    }
  });

  // Password visibility toggles
  document.querySelectorAll("[data-toggle-password]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-toggle-password");
      var input = document.getElementById(id);
      if (!input) return;
      var isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    });
  });

  // Simple client-side demo validation for forms with [data-demo-form]
  document.querySelectorAll("[data-demo-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      form.querySelectorAll("[required]").forEach(function (field) {
        var empty = !String(field.value || "").trim();
        field.classList.toggle("is-invalid", empty);
        var err = field.closest(".form-group") ? field.closest(".form-group").querySelector(".form-error") : null;
        if (err) err.style.display = empty ? "block" : "none";
        if (empty) valid = false;
      });
      // Basic email check
      var email = form.querySelector('input[type="email"]');
      if (email && email.value.trim()) {
        var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
        email.classList.toggle("is-invalid", !ok);
        var errE = email.closest(".form-group") ? email.closest(".form-group").querySelector(".form-error") : null;
        if (errE && !ok) { errE.textContent = "Please enter a valid email address."; errE.style.display = "block"; valid = false; }
      }
      // Password confirmation
      var pass = form.querySelector("#password");
      var confirm = form.querySelector("#confirmPassword");
      if (pass && confirm && confirm.value) {
        var match = pass.value === confirm.value;
        confirm.classList.toggle("is-invalid", !match);
        var errC = confirm.closest(".form-group") ? confirm.closest(".form-group").querySelector(".form-error") : null;
        if (errC && !match) { errC.textContent = "Passwords do not match."; errC.style.display = "block"; valid = false; }
      }
      var feedback = form.querySelector("[data-form-feedback]");
      if (feedback) {
        feedback.style.display = "block";
        feedback.className = "alert " + (valid ? "alert-success" : "alert-warning");
        feedback.textContent = valid
          ? (form.getAttribute("data-success-message") || "Form submitted successfully. This is a demo interface.")
          : "Please complete the required fields highlighted below.";
        if (valid) {
          // For auth pages, follow the configured redirect
          var redirect = form.getAttribute("data-redirect");
          if (redirect) {
            setTimeout(function () { window.location.href = redirect; }, 700);
          }
        }
      } else if (valid) {
        var redirect2 = form.getAttribute("data-redirect");
        if (redirect2) window.location.href = redirect2;
      }
    });

    // Clear invalid state on input
    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      field.addEventListener("input", function () {
        field.classList.remove("is-invalid");
        var err = field.closest(".form-group") ? field.closest(".form-group").querySelector(".form-error") : null;
        if (err) err.style.display = "none";
      });
      field.addEventListener("change", function () {
        field.classList.remove("is-invalid");
        var err = field.closest(".form-group") ? field.closest(".form-group").querySelector(".form-error") : null;
        if (err) err.style.display = "none";
      });
    });
  });

  // Simple table search (data-table-search targets a table by id)
  document.querySelectorAll("[data-table-search]").forEach(function (input) {
    input.addEventListener("input", function () {
      var tableId = input.getAttribute("data-table-search");
      var table = document.getElementById(tableId);
      if (!table) return;
      var q = input.value.toLowerCase().trim();
      table.querySelectorAll("tbody tr").forEach(function (row) {
        var text = row.textContent.toLowerCase();
        row.style.display = !q || text.indexOf(q) !== -1 ? "" : "none";
      });
    });
  });

  // Filter selects (data-filter-table, data-filter-col)
  function applyFilters(tableId) {
    var table = document.getElementById(tableId);
    if (!table) return;
    var filters = document.querySelectorAll('[data-filter-table="' + tableId + '"]');
    table.querySelectorAll("tbody tr").forEach(function (row) {
      var show = true;
      filters.forEach(function (sel) {
        var val = sel.value.toLowerCase();
        if (!val) return;
        var col = parseInt(sel.getAttribute("data-filter-col"), 10);
        var cell = row.children[col];
        if (!cell) return;
        var cellText = cell.textContent.toLowerCase().trim();
        if (cellText.indexOf(val) === -1) show = false;
      });
      // Also respect active search if present
      var search = document.querySelector('[data-table-search="' + tableId + '"]');
      if (show && search && search.value.trim()) {
        var q = search.value.toLowerCase().trim();
        if (row.textContent.toLowerCase().indexOf(q) === -1) show = false;
      }
      row.style.display = show ? "" : "none";
    });
  }
  document.querySelectorAll("[data-filter-table]").forEach(function (sel) {
    sel.addEventListener("change", function () {
      applyFilters(sel.getAttribute("data-filter-table"));
    });
  });

  // Notification filter tabs
  var notifTabs = document.querySelectorAll("[data-notif-filter]");
  if (notifTabs.length) {
    notifTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        notifTabs.forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        var filter = tab.getAttribute("data-notif-filter");
        document.querySelectorAll(".notification-item[data-notif-type]").forEach(function (item) {
          var type = item.getAttribute("data-notif-type");
          var unread = item.classList.contains("unread");
          var show = filter === "all" || (filter === "unread" && unread) || type === filter;
          item.style.display = show ? "" : "none";
        });
      });
    });
  }

  // Mark all notifications as read (demo)
  var markAll = document.getElementById("markAllRead");
  if (markAll) {
    markAll.addEventListener("click", function () {
      document.querySelectorAll(".notification-item.unread").forEach(function (item) {
        item.classList.remove("unread");
        var dot = item.querySelector(".unread-dot");
        if (dot) dot.remove();
      });
      var badge = document.querySelector(".nav-badge");
      if (badge) badge.textContent = "0";
      var topDot = document.querySelector(".notification-dot");
      if (topDot) topDot.style.display = "none";
    });
  }

  // "Mark read" per item
  document.querySelectorAll("[data-mark-read]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var item = btn.closest(".notification-item");
      if (!item) return;
      item.classList.remove("unread");
      var dot = item.querySelector(".unread-dot");
      if (dot) dot.remove();
    });
  });
})();
