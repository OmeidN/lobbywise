/* Lobbywise front-end
   - Mobile nav toggle
   - Hero call demo (scripted transcripts per industry)
   - Form handling for /api/contact (placeholder until backend is wired)
*/
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
      }
    });
  }

  /* ---------- Call demo ---------- */
  var SCRIPTS = {
    dental: {
      business: "Brightside Dental",
      lines: [
        ["ai", "Thanks for calling Brightside Dental, this is Ava. How can I help?"],
        ["caller", "Hi, I chipped a tooth last night. Can someone see me this week?"],
        ["ai", "I'm sorry, that sounds uncomfortable. Dr. Patel has an emergency slot tomorrow at 9:30 or Thursday at 2:15. Which works better?"],
        ["caller", "Tomorrow at 9:30, please."],
        ["ai", "Done. You're booked for 9:30 tomorrow. I'll text you a confirmation and our new-patient form now."]
      ],
      outcome: ["Booked", "Emergency visit · Tue 9:30 AM · confirmation texted"]
    },
    plumbing: {
      business: "Rapid Flow Plumbing",
      lines: [
        ["ai", "Rapid Flow Plumbing, this is Sam. What's going on?"],
        ["caller", "My water heater is leaking all over the garage."],
        ["ai", "Got it. First, turn the cold-water valve on top of the heater clockwise to shut it off. Is it still leaking?"],
        ["caller", "It slowed down a lot. Can someone come today?"],
        ["ai", "Yes. Marcus can be there between 3 and 5 today. I'm sending him your address and photos link now."]
      ],
      outcome: ["Dispatched", "Same-day job · 3–5 PM window · tech notified"]
    },
    salon: {
      business: "Juniper Hair Studio",
      lines: [
        ["ai", "Hi, you've reached Juniper Hair Studio. This is Mia. How can I help?"],
        ["caller", "Do you have anything Saturday for a cut and color with Jess?"],
        ["ai", "Jess has a 10:00 on Saturday. Cut and color runs about two and a half hours. Want me to hold it?"],
        ["caller", "Yes, perfect."],
        ["ai", "You're booked with Jess at 10:00 Saturday. Just a reminder, we ask for 24 hours' notice to cancel."]
      ],
      outcome: ["Booked", "Cut & color with Jess · Sat 10:00 AM"]
    },
    law: {
      business: "Hartwell Family Law",
      lines: [
        ["ai", "Hartwell Family Law, this is Claire. How can I help today?"],
        ["caller", "I need to talk to someone about a custody modification."],
        ["ai", "I can help set that up. May I have your name and the other party's name, so we can check for conflicts?"],
        ["caller", "I'm Dana Reyes. The other parent is Chris Reyes."],
        ["ai", "Thank you, Dana. No conflicts found. Attorney Hartwell has a free consultation Wednesday at 11. Shall I book it?"]
      ],
      outcome: ["Consult set", "Intake complete · Wed 11:00 AM · attorney notified"]
    }
  };

  var tabs = document.querySelectorAll(".call-tabs [role=tab]");
  var transcript = document.getElementById("transcript");
  var businessEl = document.getElementById("call-business");
  var timerEl = document.getElementById("call-timer");
  var outcomeEl = document.getElementById("call-outcome");
  var card = document.querySelector(".call-card");
  var replayBtn = document.getElementById("replay");
  var current = "dental";
  var timeouts = [];
  var clock = null;

  function clearRun() {
    timeouts.forEach(clearTimeout);
    timeouts = [];
    if (clock) clearInterval(clock);
    clock = null;
  }

  function addLine(line) {
    var li = document.createElement("li");
    li.className = line[0] === "ai" ? "ai" : "caller-line";
    var who = document.createElement("span");
    who.className = "who";
    who.textContent = line[0] === "ai" ? "Lobbywise receptionist" : "Caller";
    li.appendChild(who);
    li.appendChild(document.createTextNode(line[1]));
    transcript.appendChild(li);
  }

  function showOutcome(outcome) {
    outcomeEl.innerHTML = "";
    var s = document.createElement("strong");
    s.textContent = outcome[0];
    var t = document.createElement("span");
    t.textContent = outcome[1];
    outcomeEl.appendChild(s);
    outcomeEl.appendChild(t);
    outcomeEl.hidden = false;
  }

  function play(key) {
    if (!transcript) return;
    clearRun();
    var script = SCRIPTS[key];
    current = key;
    transcript.innerHTML = "";
    outcomeEl.hidden = true;
    businessEl.textContent = script.business;
    timerEl.textContent = "0:00";

    if (reduceMotion) {
      script.lines.forEach(addLine);
      showOutcome(script.outcome);
      timerEl.textContent = "0:48";
      return;
    }

    var seconds = 0;
    clock = setInterval(function () {
      seconds += 1;
      timerEl.textContent = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    }, 1000);

    var delay = 400;
    script.lines.forEach(function (line) {
      timeouts.push(setTimeout(function () {
        card.classList.toggle("speaking", line[0] === "ai");
        addLine(line);
      }, delay));
      delay += Math.min(3200, 900 + line[1].length * 22);
    });
    timeouts.push(setTimeout(function () {
      card.classList.remove("speaking");
      showOutcome(script.outcome);
      if (clock) clearInterval(clock);
    }, delay));
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", "false"); });
      tab.setAttribute("aria-selected", "true");
      play(tab.dataset.script);
    });
  });
  if (replayBtn) replayBtn.addEventListener("click", function () { play(current); });

  // Start the demo when it scrolls into view (it's above the fold on most screens).
  if (transcript) {
    if ("IntersectionObserver" in window) {
      var started = false;
      var io = new IntersectionObserver(function (entries) {
        if (!started && entries[0].isIntersecting) {
          started = true;
          play(current);
          io.disconnect();
        }
      }, { threshold: 0.3 });
      io.observe(card);
    } else {
      play(current);
    }
  }

  /* ---------- Plan buttons prefill the contact form ---------- */
  document.querySelectorAll("[data-plan]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var select = document.getElementById("ct-plan");
      if (select) select.value = btn.dataset.plan;
    });
  });

  /* ---------- Forms ---------- */
  var PHONE_RE = /^\+?[\d\s().-]{10,20}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validate(form) {
    var firstBad = null;
    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      if (el.closest(".hp")) return;
      var bad = false;
      var v = el.type === "checkbox" ? el.checked : el.value.trim();
      if (el.required && !v) bad = true;
      if (!bad && el.type === "email" && v && !EMAIL_RE.test(v)) bad = true;
      if (!bad && el.type === "tel" && v && !PHONE_RE.test(v)) bad = true;
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && !firstBad) firstBad = el;
    });
    return firstBad;
  }

  function setStatus(form, msg, isError) {
    var status = form.querySelector(".form-status");
    status.textContent = msg;
    status.classList.toggle("error", !!isError);
  }

  document.querySelectorAll("form[data-endpoint]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = validate(form);
      if (bad) {
        setStatus(form, "Please check the highlighted field.", true);
        bad.focus();
        return;
      }

      var data = {};
      new FormData(form).forEach(function (value, key) { data[key] = value; });
      data.page = window.location.pathname;
      data.submitted_at = new Date().toISOString();

      var button = form.querySelector("button[type=submit]");
      var label = button.textContent;
      button.disabled = true;
      button.textContent = "Sending…";
      setStatus(form, "");

      fetch(form.dataset.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) {
            if (!res.ok) throw new Error(body.error || "Request failed");
            return body;
          });
        })
        .then(function (body) {
          form.reset();
          setStatus(form, body.message || "Thanks! We'll be in touch shortly.");
        })
        .catch(function (err) {
          setStatus(form, (err && err.message && err.message !== "Failed to fetch")
            ? err.message
            : "We couldn't send that. Please email lobbywiseinquire@gmail.com instead.", true);
        })
        .finally(function () {
          button.disabled = false;
          button.textContent = label;
        });
    });
  });
})();
