/* =====================================================================
   PAWSCURA – CONFIGURATION
   Paste your Expo .apk link (e.g. "https://expo.dev/artifacts/eas/xxxx.apk")
   or a local file path (e.g. "./PawsCura.apk") below.
   ===================================================================== */
const APK_DOWNLOAD_URL = "./PawsCura.apk";
const APP_VERSION = "v1.0.0";
const AD_CONTACT_EMAIL = "shojilicious6@gmail.com";
const AD_FORM_ENDPOINT = "https://formsubmit.co/ajax/shojilicious6@gmail.com";
/* ===================================================================== */

(function () {
  "use strict";

  /* ---------- Icons ---------- */
  if (window.lucide) lucide.createIcons();

  /* ---------- Version + year ---------- */
  document.querySelectorAll(".js-version").forEach((el) => (el.textContent = APP_VERSION));
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- APK links ---------- */
  document.querySelectorAll(".js-apk-link").forEach((a) => {
    if (a.dataset.direct === "true") {
      // Hero CTA: scroll to the download section (guide + QR).
      return;
    }
    a.href = APK_DOWNLOAD_URL;
    a.setAttribute("download", "PawsCura.apk");
  });

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById("hamburger");
  const links = document.getElementById("navLinks");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    links.classList.toggle("open", open);
    burger.classList.toggle("open", open);
  };
  burger.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  /* ---------- Navbar shadow on scroll ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Active link highlighting ---------- */
  const sections = [...document.querySelectorAll("main section[id]")];
  const navAnchors = [...document.querySelectorAll(".nav-links a[href^='#']")];
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            navAnchors.forEach((a) =>
              a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id)
            );
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- 3D phone tilt ---------- */
  const stage = document.getElementById("phoneStage");
  const phone = document.getElementById("phone");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (stage && phone && !reduceMotion) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      phone.style.transform = `rotateY(${-14 + x * 18}deg) rotateX(${6 - y * 14}deg) rotateZ(2deg)`;
    });
    stage.addEventListener("pointerleave", () => (phone.style.transform = ""));
  }

  /* ---------- Cycling scan result (Safe → Mild → Moderate → Urgent) ---------- */
  const results = [
    { level: "safe", label: "Safe", img: "Images/DogCheck.png", cond: "Healthy skin & coat",
      tip: "No concerning signs detected. Keep up the regular grooming routine.", conf: 94 },
    { level: "mild", label: "Mild", img: "Images/DogGlass.png", cond: "Minor skin irritation",
      tip: "Likely a mild allergy. Monitor for 48 hrs and keep the area clean.", conf: 87 },
    { level: "moderate", label: "Moderate", img: "Images/CatQuestion.png", cond: "Possible eye infection",
      tip: "Schedule a vet visit within a few days if discharge continues.", conf: 82 },
    { level: "urgent", label: "Urgent", img: "Images/CatSad.png", cond: "Severe skin lesion",
      tip: "Red flag detected. See a veterinarian as soon as possible.", conf: 91 },
  ];
  const card = document.getElementById("scanCard");
  if (card) {
    const $ = (id) => document.getElementById(id);
    let i = 0;
    const render = (r) => {
      card.dataset.level = r.level;
      $("statusBadge").textContent = r.label;
      $("scanMascot").src = r.img;
      $("scanCondition").textContent = r.cond;
      $("scanTip").textContent = r.tip;
      $("confFill").style.width = r.conf + "%";
      $("confVal").textContent = r.conf + "%";
    };
    results.forEach((r) => ((new Image()).src = r.img));
    if (!reduceMotion) {
      setInterval(() => {
        i = (i + 1) % results.length;
        render(results[i]);
      }, 3200);
    }
  }

  /* ---------- FAQ: only one open at a time ---------- */
  const faqs = document.querySelectorAll(".faq details");
  faqs.forEach((d) =>
    d.addEventListener("toggle", () => {
      if (d.open) faqs.forEach((o) => o !== d && (o.open = false));
    })
  );

  /* ---------- QR code for APK ---------- */
  const qrEl = document.getElementById("qrCode");
  if (qrEl && typeof qrcode === "function") {
    try {
      const absolute = new URL(APK_DOWNLOAD_URL, window.location.href).href;
      const qr = qrcode(0, "M");
      qr.addData(absolute);
      qr.make();
      qrEl.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      const svg = qrEl.querySelector("svg");
      if (svg) {
        svg.setAttribute("role", "img");
        svg.querySelectorAll("[fill]").forEach((p) => {
          if (p.getAttribute("fill") === "black") p.setAttribute("fill", "#302B29");
        });
      }
    } catch (err) {
      /* keep placeholder */
    }
  }

  /* ---------- Advertise contact & inquiry form ---------- */
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  };

  document.querySelectorAll(".js-partner-email").forEach((el) => (el.textContent = AD_CONTACT_EMAIL));
  document.querySelectorAll(".js-partner-mailto").forEach((a) => (a.href = `mailto:${AD_CONTACT_EMAIL}`));

  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    const labelEl = copyEmailBtn.querySelector("span");
    let copyTimer;
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await copyText(AD_CONTACT_EMAIL);
        if (labelEl) labelEl.textContent = "Copied!";
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          if (labelEl) labelEl.textContent = "Copy";
        }, 2000);
      } catch (err) {
        /* ignore copy error */
      }
    });
  }

  const partnerForm = document.getElementById("partnerForm");
  const partnerStatus = document.getElementById("partnerStatus");
  const partnerSubmitBtn = document.getElementById("partnerSubmitBtn");

  if (partnerForm && partnerStatus && partnerSubmitBtn) {
    const requiredIds = ["partnerName", "partnerEmail", "partnerCompany", "partnerMessage"];
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    requiredIds.forEach((id) => {
      const field = document.getElementById(id);
      if (field) {
        field.addEventListener("input", () => field.classList.remove("is-invalid"));
        field.addEventListener("change", () => field.classList.remove("is-invalid"));
      }
    });

    const escapeHtml = (str) =>
      String(str).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

    const showStatus = (type, messageHtml, actions = []) => {
      partnerStatus.className = `form-status ${type === "success" ? "is-success" : "is-error"}`;
      partnerStatus.innerHTML = `<p>${messageHtml}</p>`;

      if (actions.length) {
        const wrap = document.createElement("div");
        wrap.className = "status-actions";
        actions.forEach((act) => {
          if (act.href) {
            const link = document.createElement("a");
            link.className = "status-btn";
            link.href = act.href;
            link.innerHTML = `${act.icon ? `<i data-lucide="${act.icon}"></i>` : ""}<span>${escapeHtml(act.label)}</span>`;
            wrap.appendChild(link);
          } else if (act.onClick) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "status-btn";
            btn.innerHTML = `${act.icon ? `<i data-lucide="${act.icon}"></i>` : ""}<span>${escapeHtml(act.label)}</span>`;
            btn.addEventListener("click", () => act.onClick(btn));
            wrap.appendChild(btn);
          }
        });
        partnerStatus.appendChild(wrap);
      }

      partnerStatus.hidden = false;
      if (window.lucide) lucide.createIcons();
    };

    partnerForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const honeypot = partnerForm.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value.trim()) return;

      let firstInvalid = null;
      requiredIds.forEach((id) => {
        const field = document.getElementById(id);
        if (!field) return;
        const val = field.value.trim();
        const valid = id === "partnerEmail" ? emailPattern.test(val) : val.length > 0;
        field.classList.toggle("is-invalid", !valid);
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        showStatus("error", "Please fill in all required fields with a valid business email.");
        firstInvalid.focus();
        return;
      }

      const data = {
        name: document.getElementById("partnerName").value.trim(),
        email: document.getElementById("partnerEmail").value.trim(),
        company: document.getElementById("partnerCompany").value.trim(),
        website: document.getElementById("partnerWebsite").value.trim(),
        message: document.getElementById("partnerMessage").value.trim(),
      };

      const subject = `[PawsCura Ad Inquiry] ${data.company}`;
      const body = [
        `Name: ${data.name}`,
        `Business Email: ${data.email}`,
        `Brand / Company: ${data.company}`,
        `Website / Product Link: ${data.website || "Not provided"}`,
        "",
        "Campaign Details:",
        data.message,
      ].join("\n");
      const mailtoHref = `mailto:${AD_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      const copyAction = {
        label: "Copy inquiry text",
        icon: "copy",
        onClick: async (btn) => {
          try {
            await copyText(`To: ${AD_CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`);
            const span = btn.querySelector("span");
            if (span) span.textContent = "Copied!";
            setTimeout(() => {
              if (span) span.textContent = "Copy inquiry text";
            }, 2000);
          } catch (err) {
            /* ignore copy error */
          }
        },
      };

      if (AD_FORM_ENDPOINT) {
        const submitLabel = partnerSubmitBtn.querySelector("span");
        partnerSubmitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = "Sending...";

        try {
          const res = await fetch(AD_FORM_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              name: data.name,
              email: data.email,
              company: data.company,
              website: data.website || "Not provided",
              message: data.message,
              _subject: subject,
              _replyto: data.email,
              _captcha: "false",
              _template: "table",
            }),
          });
          const result = await res.json().catch(() => ({}));
          if (!res.ok || result.success === "false" || result.success === false) {
            throw new Error(result.message || "Request failed");
          }
          partnerForm.reset();
          showStatus("success", "Thanks! Your advertising inquiry has been sent. We'll reach out shortly.");
        } catch (err) {
          showStatus(
            "error",
            `We couldn't submit the form right now. Please email <strong>${escapeHtml(AD_CONTACT_EMAIL)}</strong> directly or copy your inquiry below.`,
            [
              { label: "Send via email app", icon: "mail", href: mailtoHref },
              copyAction,
            ]
          );
        } finally {
          partnerSubmitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = "Send Advertising Inquiry";
        }
        return;
      }

      const tempLink = document.createElement("a");
      tempLink.href = mailtoHref;
      tempLink.style.display = "none";
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);

      showStatus(
        "success",
        `Your email app was opened to send this inquiry to <strong>${escapeHtml(AD_CONTACT_EMAIL)}</strong>. Using webmail instead? Copy the message or open your email app below.`,
        [
          copyAction,
          { label: "Open email app again", icon: "mail", href: mailtoHref },
        ]
      );
    });
  }
})();

