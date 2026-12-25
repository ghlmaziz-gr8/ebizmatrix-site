// EBIZMATRIX contact form: three guided steps (about you, your project, review), validation,
// a spam trap, then sends the enquiry to the contact Worker.
(function () {
  var form = document.getElementById("contact-form");
  if (!form) { return; }

  var endpoint = window.CONTACT_ENDPOINT || "";
  var MAX = 1200;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var steps = [].slice.call(form.querySelectorAll("[data-step]"));
  var LAST = steps.length - 1;
  var current = 0;

  var progress = document.getElementById("progress");
  var fill = document.getElementById("progress-fill");
  var dots = [].slice.call(document.querySelectorAll(".steps li"));
  var alertBox = document.getElementById("form-alert");
  var status = document.getElementById("form-status");
  var backBtn = form.querySelector(".btn-back");
  var nextBtn = form.querySelector(".btn-next");
  var sendBtn = form.querySelector(".btn-send");
  var msg = document.getElementById("message");
  var count = document.getElementById("msg-count");
  var serviceErr = document.getElementById("service-err");
  var review = document.getElementById("review");

  function fieldOf(el) { return el.closest(".field"); }

  function setError(el, text) {
    var f = fieldOf(el);
    if (!f) { return; }
    var e = f.querySelector(".err-msg");
    if (text) {
      f.classList.add("is-invalid");
      el.setAttribute("aria-invalid", "true");
    } else {
      f.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    }
    if (e) { e.textContent = text || ""; }
  }

  function validate(el) {
    var v = el.value.trim();
    if (el.required && !v) { return "Please fill in this field."; }
    if (el.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { return "Enter an email like name@company.com."; }
    if (el.type === "tel" && v && !/^[0-9+()\-.\s]{7,}$/.test(v)) { return "Enter a phone number, for example (732) 555-0100."; }
    if (el === msg && v.length > MAX) { return "Please keep your message under " + MAX + " characters."; }
    return "";
  }

  // Live feedback: check a field on leaving it, and clear its error as the visitor types.
  [].slice.call(form.querySelectorAll(".field input, .field textarea")).forEach(function (el) {
    if (el.type === "checkbox") { return; }
    el.addEventListener("blur", function () { setError(el, validate(el)); });
    el.addEventListener("input", function () {
      if (fieldOf(el).classList.contains("is-invalid")) { setError(el, validate(el)); }
    });
  });

  msg.addEventListener("input", function () {
    var n = msg.value.length;
    count.textContent = n + " / " + MAX;
    count.classList.toggle("over", n > MAX);
  });

  function serviceGroup() { return form.querySelector(".choice-grid"); }

  function clearServiceError() {
    serviceErr.textContent = "";
    serviceGroup().classList.remove("is-invalid");
  }

  [].forEach.call(form.querySelectorAll('input[name="service"]'), function (r) {
    r.addEventListener("change", clearServiceError);
  });

  function checkedVal(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function showAlert(text) { alertBox.textContent = text; alertBox.classList.add("show"); }
  function hideAlert() { alertBox.textContent = ""; alertBox.classList.remove("show"); }

  function validateStep(i) {
    var bad = null;
    if (i === LAST) { return true; }

    [].forEach.call(steps[i].querySelectorAll(".field input, .field textarea"), function (el) {
      if (el.type === "checkbox") { return; }
      var t = validate(el);
      setError(el, t);
      if (t && !bad) { bad = el; }
    });

    if (i === 1 && !checkedVal("service")) {
      serviceErr.textContent = "Choose the service that fits best.";
      serviceGroup().classList.add("is-invalid");
      if (!bad) { bad = form.querySelector('input[name="service"]'); }
    }

    if (bad) { bad.focus(); }
    return !bad;
  }

  function buildReview() {
    var rows = [
      ["Name", val("name"), 0],
      ["Work email", val("email"), 0],
      ["Company", val("company") || "Not provided", 0],
      ["Phone", val("phone") || "Not provided", 0],
      ["Service", checkedVal("service") || "Not selected", 1],
      ["Organisation size", checkedVal("size") || "Not specified", 1],
      ["Message", val("message") || "Not provided", 1]
    ];
    review.textContent = "";
    rows.forEach(function (row) {
      var wrap = document.createElement("div");
      wrap.className = "review-row";

      var dt = document.createElement("dt");
      dt.textContent = row[0];

      var dd = document.createElement("dd");
      dd.textContent = row[1];

      var edit = document.createElement("button");
      edit.type = "button";
      edit.className = "edit-btn";
      edit.textContent = "Edit";
      edit.setAttribute("aria-label", "Edit " + row[0].toLowerCase());
      edit.addEventListener("click", function () { show(row[2]); });

      wrap.appendChild(dt);
      wrap.appendChild(dd);
      wrap.appendChild(edit);
      review.appendChild(wrap);
    });
  }

  function show(i, noScroll) {
    current = i;
    steps.forEach(function (fs, idx) {
      var on = idx === i;
      fs.hidden = !on;
      if (on) {
        fs.classList.remove("enter");
        void fs.offsetWidth; // restart the entrance animation
        fs.classList.add("enter");
      }
    });
    backBtn.hidden = i === 0;
    nextBtn.hidden = i === LAST;
    sendBtn.hidden = i !== LAST;
    dots.forEach(function (li, idx) {
      li.classList.toggle("done", idx < i);
      li.classList.toggle("current", idx === i);
    });
    fill.style.width = (i / LAST * 100) + "%";
    if (i === LAST) { buildReview(); }

    if (!noScroll) {
      var top = form.getBoundingClientRect().top + window.pageYOffset - 120;
      window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
      steps[i].querySelector("h3").focus({ preventScroll: true });
    }
  }

  nextBtn.addEventListener("click", function () {
    hideAlert();
    if (validateStep(current)) { show(current + 1); }
  });

  backBtn.addEventListener("click", function () {
    hideAlert();
    show(current - 1);
  });

  function showSuccess(name, email) {
    document.getElementById("success-name").textContent = name ? ", " + name.split(/\s+/)[0] : "";
    document.getElementById("success-email").textContent = email || "your inbox";
    form.hidden = true;
    progress.hidden = true;
    status.hidden = false;
    status.focus({ preventScroll: true });
    status.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }

  function resetForm() {
    form.reset();
    count.textContent = "0 / " + MAX;
    count.classList.remove("over");
    status.hidden = true;
    form.hidden = false;
    progress.hidden = false;
    show(0, true);
    document.getElementById("name").focus();
  }
  status.querySelector("[data-again]").addEventListener("click", resetForm);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    hideAlert();

    // Enter on an earlier step moves forward instead of sending.
    if (current < LAST) {
      if (validateStep(current)) { show(current + 1); }
      return;
    }

    if (!validateStep(0)) { show(0); showAlert("Please check the highlighted fields."); return; }
    if (!validateStep(1)) { show(1); showAlert("Please check the highlighted fields."); return; }

    // Spam trap: a hidden box that people never tick. If it is ticked, pretend success and send nothing.
    var trap = form.querySelector("input[name=botcheck]");
    if (trap && trap.checked) { showSuccess("", ""); return; }

    if (!endpoint) {
      showAlert("The form is not connected yet. Please email ebizmatrix@gmail.com or call (732) 47 000 33.");
      return;
    }

    var payload = {
      name: val("name"), email: val("email"), company: val("company"), phone: val("phone"),
      service: checkedVal("service"), size: checkedVal("size"), message: val("message")
    };

    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) { throw new Error(data.error || "failed"); }
          return data;
        });
      })
      .then(function () { showSuccess(payload.name, payload.email); })
      .catch(function (err) {
        var text = err && err.message && err.message !== "failed"
          ? err.message
          : "Your request did not send. Check your connection and try again, or call (732) 47 000 33.";
        showAlert(text);
      })
      .then(function () {
        sendBtn.disabled = false;
        sendBtn.textContent = "Send request";
      });
  });

  show(0, true);
})();
