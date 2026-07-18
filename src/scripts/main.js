/* SAGRADA — main.js
   Nav, lead-capture (MailerLite), analytics events, offers chooser.
   No frameworks. Content never depends on JS to be visible. */

/* ============================================================
   CONFIG — fill these in before launch (see README-DEPLOY.md)
   ============================================================ */
const ML_ACCOUNT = "TODO_MAILERLITE_ACCOUNT_ID"; // MailerLite → Forms → embedded form snippet contains this
const ML_FORMS = {
  // path tag        -> MailerLite form ID (each form is tied to ONE group in MailerLite)
  "sage":            "TODO_FORM_ID_SAGE_WAITLIST",   // group: sage-waitlist
  "story-medicine":  "TODO_FORM_ID_SM_INQUIRY",      // group: sm-inquiry (also used for First Signal / In Connection interest)
  "newsletter":      "TODO_FORM_ID_NEWSLETTER"       // group: newsletter
};

/* ---------- Stripe checkout ----------
   Live Payment Links go here; while a value is empty the button keeps its
   legacy Stan href. Sandbox links are already built in the Stripe account
   (test mode — cannot take real payments until business verification):
     first-signal:   https://buy.stripe.com/test_5kQdRb5E86qe9iNesQ5gc04
     held:           https://buy.stripe.com/test_8x2cN78QkdSGbqVgAY5gc05
     story-medicine: https://buy.stripe.com/test_6oU4gBeaE6qegLfacA5gc06
   After verifying the business in Stripe, recreate each link in live mode,
   paste the live URLs below, rebuild, push. */
const STRIPE_CHECKOUT = {
  "first-signal":   "",
  "held":           "",
  "story-medicine": ""
};

/* ---------- analytics helper (Umami; no-ops if not installed) ---------- */
function track(event, props) {
  if (window.umami && typeof window.umami.track === "function") {
    window.umami.track(event, props || {});
  }
}

/* ---------- nav ---------- */
const toggle = document.querySelector(".nav-toggle");
if (toggle) {
  toggle.addEventListener("click", () => {
    const links = document.querySelector(".nav-links");
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

/* ---------- swap checkout buttons to Stripe when links are configured ---------- */
document.querySelectorAll("[data-checkout]").forEach((el) => {
  const url = STRIPE_CHECKOUT[el.dataset.checkout];
  if (url) {
    el.href = url;
    el.addEventListener("click", () => {
      track("outbound_stripe", { product: el.dataset.checkout, page: location.pathname });
    });
  }
});

/* ---------- primary CTA + outbound Stan tracking ---------- */
document.querySelectorAll("[data-cta]").forEach((el) => {
  el.addEventListener("click", () => {
    track("cta_primary", { cta: el.dataset.cta, page: location.pathname });
  });
});
document.querySelectorAll('a[href*="stan.store"]').forEach((el) => {
  el.addEventListener("click", () => {
    track("outbound_stan", { product: el.href.split("/p/")[1] || "storefront", page: location.pathname });
  });
});

/* ---------- lead-capture forms (MailerLite) ----------
   Markup contract:
   <form class="capture" data-path="sage|story-medicine|newsletter"> with
   input[name=email], optional input[name=name], optional textarea[name=note],
   hidden .hp honeypot, and a .form-msg element.                      */
document.querySelectorAll("form.capture[data-path]").forEach((form) => {
  const path = form.dataset.path;
  let started = false;
  form.addEventListener("focusin", () => {
    if (!started) { started = true; track("form_start", { form: path, page: location.pathname }); }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = form.querySelector(".form-msg");
    const email = (form.querySelector("[name=email]") || {}).value || "";
    const name = (form.querySelector("[name=name]") || {}).value || "";
    const note = (form.querySelector("[name=note]") || {}).value || "";
    const honeypot = (form.querySelector(".hp input") || {}).value || "";

    if (honeypot) return; // bot
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      msg.textContent = "That email doesn't look complete.";
      msg.className = "form-msg err";
      track("form_error", { form: path, reason: "invalid_email" });
      return;
    }
    const formId = ML_FORMS[path];
    if (!formId || formId.startsWith("TODO")) {
      msg.textContent = "This form isn't connected yet. Email hello@sagradaintegration.com and it will be handled directly.";
      msg.className = "form-msg err";
      track("form_error", { form: path, reason: "unconfigured" });
      return;
    }

    const body = new URLSearchParams();
    body.append("fields[email]", email);
    if (name) body.append("fields[name]", name);
    if (note) body.append("fields[note]", note);           // custom field "note" in MailerLite
    body.append("fields[path]", path);                      // custom field "path" in MailerLite
    body.append("fields[source_page]", location.pathname);  // custom field "source_page"
    body.append("ml-submit", "1");
    body.append("anticsrf", "true");

    try {
      const res = await fetch(
        `https://assets.mailerlite.com/jsonp/${ML_ACCOUNT}/forms/${formId}/subscribe`,
        { method: "POST", body }
      );
      const data = await res.json();
      if (data && data.success) {
        form.querySelectorAll("input:not([type=hidden]), textarea").forEach((i) => (i.value = ""));
        msg.textContent = form.dataset.ok || "Received. You'll hear from me.";
        msg.className = "form-msg ok";
        track("form_submit", { form: path, page: location.pathname });
      } else { throw new Error("ml_rejected"); }
    } catch (err) {
      msg.textContent = "Something interrupted that. Try once more, or email hello@sagradaintegration.com.";
      msg.className = "form-msg err";
      track("form_error", { form: path, reason: "network" });
    }
  });
});

/* ---------- contact form: analytics only (submits to contact.php) ---------- */
const contactForm = document.querySelector("form.contact-form");
if (contactForm) {
  let started = false;
  contactForm.addEventListener("focusin", () => {
    if (!started) { started = true; track("form_start", { form: "contact", page: location.pathname }); }
  });
  contactForm.addEventListener("submit", () => {
    track("form_submit", { form: "contact", topic: (contactForm.querySelector("[name=topic]") || {}).value });
  });
}
if (new URLSearchParams(location.search).get("sent") === "1") {
  const ok = document.querySelector(".contact-sent");
  if (ok) ok.hidden = false;
}

/* ---------- offers page: entry-point chooser ---------- */
const chooser = document.querySelector(".chooser");
if (chooser) {
  const answers = {};
  chooser.querySelectorAll("[data-answer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [q, val] = btn.dataset.answer.split(":");
      answers[q] = val;
      const current = btn.closest(".chooser-q");
      const next = current.nextElementSibling;
      current.classList.remove("active");
      if (next && next.classList.contains("chooser-q")) {
        next.classList.add("active");
      } else {
        // Routing logic: daily/low-commitment -> Sage; relational -> In Connection;
        // ready for 1:1 depth -> Story Medicine; wants a first concrete step -> First Signal
        let target = "first-signal";
        if (answers.mode === "daily") target = "sage";
        else if (answers.mode === "relational") target = "in-connection";
        else if (answers.depth === "ready") target = "story-medicine";
        chooser.querySelectorAll(".chooser-result").forEach((r) => (r.style.display = "none"));
        const el = chooser.querySelector(`.chooser-result[data-offer="${target}"]`);
        if (el) el.style.display = "block";
        track("chooser_result", { offer: target });
      }
    });
  });
}
