/* Page logic for all pages: theme, mobile nav, project cards, feedback form. */
(function () {
  "use strict";

  var root = document.documentElement;
  var SITE = window.SITE || {};

  /* ---------- Theme: the design is dark only ---------- */
  root.classList.remove("light");
  root.classList.add("dark");
  try {
    localStorage.removeItem("theme");
  } catch (error) {
    /* private mode: nothing to clear */
  }

  /* ---------- Helpers ---------- */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function externalAttrs() {
    return 'target="_blank" rel="noopener"';
  }

  var ACCENTS = {
    primary: {
      border: "border-b-primary/20",
      hover: "hover:border-primary/50",
      title: "group-hover:text-primary",
      iconBox: "bg-primary/10 text-primary"
    },
    secondary: {
      border: "border-b-secondary/20",
      hover: "hover:border-secondary/50",
      title: "group-hover:text-secondary",
      iconBox: "bg-secondary/10 text-secondary"
    },
    tertiary: {
      border: "border-b-tertiary/20",
      hover: "hover:border-tertiary/50",
      title: "group-hover:text-tertiary",
      iconBox: "bg-tertiary/10 text-tertiary"
    }
  };

  function accentOf(project) {
    return ACCENTS[project.accent] || ACCENTS.primary;
  }

  function projectLinks(project, extraClass) {
    var parts = [];
    if (project.demo) {
      parts.push(
        '<a href="' + esc(project.demo) + '" ' + externalAttrs() + ' class="quick-link">Live Demo</a>'
      );
    }
    if (project.repo) {
      parts.push(
        '<a href="' + esc(project.repo) + '" ' + externalAttrs() + ' class="quick-link">Source Code</a>'
      );
    }
    if (!parts.length) return "";
    return '<div class="flex flex-wrap gap-4 mt-4 ' + (extraClass || "") + '">' + parts.join("") + "</div>";
  }

  /* ---------- Projects page ---------- */
  function featuredMarkup(project, accent) {
    var image = project.image
      ? '<div class="aspect-video w-full overflow-hidden rounded-xl border border-outline-variant/30 mb-6 relative bg-surface-container shadow-xl">' +
        '<img alt="' + esc(project.title) + ' preview" class="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 opacity-90 group-hover:opacity-100" src="' +
        esc(project.image) + '">' +
        '<div class="absolute top-4 left-4"><span class="bg-primary backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-on-primary uppercase tracking-widest shadow-lg">Featured Project</span></div>' +
        "</div>"
      : "";

    var tags = (project.tags || [])
      .map(function (tag) {
        return '<span class="px-3 py-1 bg-surface-container border border-outline-variant/50 text-[10px] font-bold rounded uppercase text-primary">' + esc(tag) + "</span>";
      })
      .join("");

    return (
      '<div class="lg:col-span-7 group relative">' +
      image +
      '<h4 class="text-2xl font-bold mb-3 text-on-surface">' + esc(project.title) + "</h4>" +
      '<p class="text-on-surface-variant mb-6 text-base leading-relaxed">' + esc(project.blurb) + "</p>" +
      '<div class="flex flex-wrap gap-2">' + tags + "</div>" +
      projectLinks(project, "mt-6") +
      "</div>"
    );
  }

  function projectCardMarkup(project) {
    var accent = accentOf(project);
    var tech = (project.tech || [])
      .map(function (name, index) {
        var dot = index === 0 ? "bg-[#3572A5]" : "bg-primary";
        var color = index === 0 ? "text-on-surface-variant" : "text-primary";
        return (
          '<div class="flex items-center gap-1"><div class="w-2 h-2 rounded-full ' + dot + '"></div>' +
          '<span class="' + color + ' font-bold text-[10px] uppercase">' + esc(name) + "</span></div>"
        );
      })
      .join('<span class="text-outline-variant opacity-30">&bull;</span>');

    return (
      '<div class="glass-card p-6 rounded-xl flex gap-6 items-start">' +
      '<div class="w-14 h-14 flex-shrink-0 ' + accent.iconBox + ' rounded-lg flex items-center justify-center border border-primary/20">' +
      '<span class="material-symbols-outlined text-3xl">' + esc(project.icon || "code") + "</span></div>" +
      '<div class="flex-grow">' +
      '<h4 class="text-lg font-bold mb-1 text-on-surface">' + esc(project.title) + "</h4>" +
      '<p class="text-on-surface-variant text-sm mb-4">' + esc(project.blurb) + "</p>" +
      '<div class="flex flex-wrap gap-3 items-center">' + tech + "</div>" +
      projectLinks(project) +
      "</div></div>"
    );
  }

  function emptyMarkup() {
    return (
      '<div class="lg:col-span-12 p-10 rounded-xl border border-dashed border-outline-variant/60 text-center">' +
      '<p class="text-on-surface-variant">No projects yet.</p>' +
      '<p class="text-on-surface-variant text-sm">Open <code class="text-primary">assets/js/data.js</code> and add your first project.</p>' +
      "</div>"
    );
  }

  function renderProjectsPage() {
    var grid = document.getElementById("project-grid");
    if (!grid) return;
    var list = window.PROJECTS || [];
    if (!list.length) {
      grid.innerHTML = emptyMarkup();
      return;
    }
    var featured = list.filter(function (project) {
      return project.featured;
    })[0] || list[0];
    var rest = list.filter(function (project) {
      return project !== featured;
    });
    grid.innerHTML =
      featuredMarkup(featured, accentOf(featured)) +
      '<div class="lg:col-span-5 space-y-6">' + rest.map(projectCardMarkup).join("") + "</div>";
  }

  /* ---------- Home page teasers ---------- */
  function teaserMarkup(project) {
    var accent = accentOf(project);
    return (
      '<div class="glass-panel p-6 rounded-xl ' + accent.hover + " hover:shadow-lg transition-all group border-b-4 " +
      accent.border + ' border-t border-x border-outline-variant/30">' +
      '<div class="flex justify-between items-start mb-4">' +
      '<div class="p-2 ' + accent.iconBox + ' rounded-lg"><span class="material-symbols-outlined">' + esc(project.icon || "code") + "</span></div>" +
      '<span class="font-label-sm text-on-surface-variant bg-surface-container px-2 py-1 rounded">' + esc(project.year || "") + "</span>" +
      "</div>" +
      '<h4 class="font-headline-md text-on-surface mb-2 ' + accent.title + ' transition-colors">' + esc(project.title) + "</h4>" +
      '<p class="font-label-sm text-on-surface-variant">' + esc(project.blurb) + "</p>" +
      projectLinks(project) +
      "</div>"
    );
  }

  function renderTeasers() {
    var wrap = document.getElementById("project-teasers");
    if (!wrap) return;
    var list = (window.PROJECTS || []).slice(0, 3);
    if (!list.length) {
      wrap.innerHTML = "";
      return;
    }
    wrap.innerHTML = list.map(teaserMarkup).join("");
  }

  renderProjectsPage();
  renderTeasers();

  /* ---------- Feedback form ---------- */
  var form = document.getElementById("feedback-form");
  if (form) {
    var statusBox = document.getElementById("form-status");
    var submitButton = form.querySelector('button[type="submit"]');
    var settings = SITE.feedback || {};

    function showStatus(message, kind) {
      if (!statusBox) return;
      statusBox.textContent = message;
      statusBox.className = "form-status is-visible " + (kind === "success" ? "is-success" : "is-error");
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        showStatus("Please check the email address or the fields.", "error");
        return;
      }

      var data = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        company: form.elements.company.value.trim(),
        role: form.elements.role.value.trim(),
        message: form.elements.message.value.trim()
      };

      if (!settings.accessKey) {
        var body = ["Name: " + data.name, "Email: " + data.email, "Company: " + data.company, "Role: " + data.role, "", data.message].join("\n");
        window.location.href =
          "mailto:" + (SITE.email || "") + "?subject=" + encodeURIComponent("Portfolio feedback from " + (data.name || "a visitor")) + "&body=" + encodeURIComponent(body);
        showStatus("The form service is not set up yet. Your email app will open with this message.", "error");
        return;
      }

      submitButton.disabled = true;
      var originalLabel = submitButton.textContent;
      submitButton.textContent = "TRANSMITTING...";
      statusBox.className = "form-status";

      fetch(settings.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(
          Object.assign(
            {
              access_key: settings.accessKey,
              subject: "Portfolio feedback from " + (data.name || "a visitor"),
              from_name: data.name || "Portfolio visitor",
              name: data.name,
              company: data.company,
              role: data.role,
              message: data.message
            },
            data.email ? { email: data.email } : {}
          )
        )
      })
        .then(function (response) {
          return response.json().catch(function () {
            return { success: response.ok };
          });
        })
        .then(function (result) {
          if (result && result.success) {
            form.reset();
            showStatus("Feedback received. Thank you. I will reply to you soon.", "success");          } else {
            showStatus("The message did not send. Please try again, or email me directly.", "error");
          }
        })
        .catch(function () {
          showStatus("Network error. Please try again, or email me directly.", "error");
        })
        .then(function () {
          submitButton.disabled = false;
          submitButton.textContent = originalLabel;
        });
    });
  }

  /* ---------- Skills page status ticker ---------- */
  var statusEl = document.getElementById("system-status");
  if (statusEl) {
    var statuses = ["OPTIMIZED", "LEARNING", "SCANNING", "SYNCING"];
    var index = 0;
    setInterval(function () {
      index = (index + 1) % statuses.length;
      statusEl.textContent = "SYSTEM STATUS: " + statuses[index];
    }, 3000);
  }

  /* ---------- Called-out panels on the experience page ---------- */
  var cards = document.querySelectorAll(".terminal-card");
  if (cards.length) {
    cards.forEach(function (card) {
      card.classList.add("transition-all", "duration-1000", "opacity-100", "translate-y-0");
    });
  }
})();
