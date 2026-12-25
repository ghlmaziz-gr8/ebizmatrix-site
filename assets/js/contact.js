// EBIZMATRIX contact form: two guided steps, validation, spam trap, then sends to the contact Worker.
(function () {
  var form = document.getElementById("contact-form");
  if (!form) { return; }

  var endpoint = window.CONTACT_ENDPOINT || "";
  var MAX = 1200;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var steps = [].slice.call(form.querySelectorAll("[data-step]"));
  var LAST = steps.length - 1;
  var current = 0;

  var fill = document.getElementById("progress-fill");
  var dots = [].slice.call(document.querySelectorAll(".progress-steps li"));
  var alertBox = document.getElementById("form-alert");
  var status = document.getElementById("form-status");
  var backBtn = form.querySelector(".btn-back");
  var nextBtn = form.querySelector(".btn-next");
  var sendBtn = form.querySelector(".btn-send");
  var msg = document.getElementById("message");
  var count = document.getElementById("msg-count");

  function fieldOf(el) { return el.closest(".field"); }

  function setError(el, text) {
    var f = fieldOf(el);
    var e = f && f.querySelector(".err-msg");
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
    if (el.type === "tel" && v && !/^[0-9+()\-.\s]{7,}$/.test(v)) { return "Enter a phone number, for example (732) 470-0033."; }
    if (el === msg && v.length > MAX) { return "Please keep your message under " + MAX + " characters."; }
    return "";
  }

  var checked = [].slice.call(form.querySelectorAll("input[required], input[type=email], input[type=tel], select[required], textarea"));
  checked.forEach(function (el) {
    el.addEventListener("blur", function () { setError(el, validate(el)); });
    el.addEventListener("input", function () {
      if (fieldOf(el).classList.contains("is-invalid")) { setError(el, validate(el)); }
    });
    el.addEventListener("change", function () {
      if (fieldOf(el).classList.contains("is-invalid")) { setError(el, validate(el)); }
    });
  });

  msg.addEventListener("input", function () {
    var n = msg.value.length;
    count.textContent = n + " / " + MAX;
    count.classList.toggle("over", n > MAX);
  });

  function showAlert(text) { alertBox.textContent = text; alertBox.classList.add("show"); }
  function hideAlert() { alertBox.textContent = ""; alertBox.classList.remove("show"); }

  function validateStep(i) {
    var bad = null;
    [].forEach.call(steps[i].querySelectorAll("input, select, textarea"), function (el) {
      if (el.type === "checkbox") { return; }
      var t = validate(el);
      setError(el, t);
      if (t && !bad) { bad = el; }
    });
    if (bad) { bad.focus(); }
    return !bad;
  }

  function show(i, noScroll) {
    current = i;
    steps.forEach(function (fs, idx) { fs.hidden = idx !== i; });
    backBtn.hidden = i === 0;
    nextBtn.hidden = i === LAST;
    sendBtn.hidden = i !== LAST;
    dots.forEach(function (li, idx) {
      li.classList.toggle("done", idx < i);
      li.classList.toggle("current", idx === i);
    });
    fill.style.width = ((i) / LAST * 100) + "%";
    if (!noScroll) {
      var top = form.getBoundingClientRect().top + window.pageYOffset - 120;
      window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
    }
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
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
    document.querySelector(".progress").hidden = true;
    status.hidden = false;
    status.focus({ preventScroll: true });
    status.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }

  function resetForm() {
    form.reset();
    count.textContent = "0 / " + MAX;
    status.hidden = true;
    form.hidden = false;
    document.querySelector(".progress").hidden = false;
    show(0, true);
    form.querySelector("input").focus();
  }
  status.querySelector("[data-again]").addEventListener("click", resetForm);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    hideAlert();

    // Enter on the first step moves forward instead of sending.
    if (current < LAST) {
      if (validateStep(current)) { show(current + 1); }
      return;
    }
    if (!validateStep(0) || !validateStep(1)) {
      showAlert("Please check the highlighted fields.");
      return;
    }

    // Spam trap: a hidden box that people never tick. If it is ticked, pretend success and send nothing.
    var trap = form.querySelector("input[name=botcheck]");
    if (trap && trap.checked) { showSuccess("", ""); return; }

    if (!endpoint) {
      showAlert("The form is not connected yet. Please email ebizmatrix@gmail.com or call (732) 47 000 33.");
      return;
    }

    var payload = {
      name: val("name"), email: val("email"), company: val("company"), phone: val("phone"),
      service: val("service"), size: val("size"), message: val("message")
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
