// Rearview — getrearview.app. No cookies, no analytics, no third-party requests.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SUPPORT = "support@getrearview.app";

  // ---- header border on scroll
  const head = document.querySelector(".site-head");
  const onScroll = () => head && head.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---- reveal on scroll
  const items = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
  } else {
    items.forEach((el) => el.classList.add("in"));
  }

  // ---- waitlist
  const endpoint = (document.querySelector('meta[name="rv-waitlist"]')?.content || "").trim();
  const emailOk = (v) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(v) && v.length <= 254;

  for (const form of document.querySelectorAll("[data-signup]")) {
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector(".status");
    const say = (text, kind) => { status.textContent = text; status.className = `status ${kind || ""}`; };

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const email = input.value.trim();
      if (!emailOk(email)) { say("That doesn't look like an email address.", "err"); input.focus(); return; }
      const terms = form.querySelector('input[name="terms"]');
      if (!terms.checked) { say("Please accept the Waitlist Terms and the Waitlist Privacy Notice first.", "err"); terms.focus(); return; }
      if (form.querySelector(".hp").value) { done(); return; } // a bot filled the hidden field

      if (!endpoint) {
        say("", "");
        status.innerHTML = `The list opens shortly. Until then, write to <a href="mailto:${SUPPORT}?subject=Rearview%20early%20access">${SUPPORT}</a> and we'll add you.`;
        status.className = "status";
        return;
      }

      button.disabled = true;
      say("Adding you…", "");
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, source: form.id === "join" ? "hero" : "footer" }),
        });
        if (res.ok) { done(); return; }
        if (res.status === 429) say("Too many tries. Please wait a minute and try again.", "err");
        else if (res.status === 422) say("That doesn't look like an email address.", "err");
        else throw new Error(String(res.status));
      } catch {
        status.innerHTML = `Something went wrong on our side. Please try again, or write to <a href="mailto:${SUPPORT}">${SUPPORT}</a>.`;
        status.className = "status err";
      } finally {
        button.disabled = false;
      }
    });

    function done() {
      form.classList.add("done");
      say("You're on the Rearview waitlist. We'll email you when Rearview is ready for you to try on iPhone. Nothing else to do for now.", "ok");
    }
  }

  // ---- the phone: a session in progress
  const wave = document.querySelector("[data-wave]");
  const horizon = document.querySelector("[data-horizon]");
  const stateEl = document.querySelector("[data-state]");
  const qEl = document.querySelector("[data-question]");
  const heardEl = document.querySelector("[data-heard]");
  const clockEl = document.querySelector("[data-clock]");
  if (!wave || reduce) return;

  const script = [
    { q: "What was the hardest conversation you had today?",
      a: "Telling a customer we couldn't hit their date. I thought they'd walk, but they just wanted the real plan." },
    { q: "What did they ask that you didn't expect?",
      a: "Who to call if it slips again. Not a discount, not an apology. A name." },
    { q: "So what will you do differently tomorrow?",
      a: "Send the plan before the bad news. One page, with an owner on every line." },
  ];

  let mode = "listening"; // or "speaking"
  let t = 0;
  let seconds = 252;

  function path(width, height, amp, freq, phase, bars) {
    const mid = height / 2;
    let d = `M0 ${mid}`;
    if (bars) {
      d = "";
      for (let x = 6; x < width; x += 9) {
        const h = Math.max(1, Math.abs(Math.sin(x * 0.13 + phase * 3.1) * Math.sin(x * 0.031 + phase)) * amp);
        d += `M${x} ${mid - h} L${x} ${mid + h} `;
      }
      return d;
    }
    for (let x = 0; x <= width; x += 4) {
      const env = Math.sin((x / width) * Math.PI);
      const y = mid + Math.sin(x * freq + phase) * amp * env * (0.6 + 0.4 * Math.sin(phase * 0.7 + x * 0.01));
      d += ` L${x} ${y.toFixed(2)}`;
    }
    return d;
  }

  function frame() {
    t += 0.045;
    const talking = mode === "speaking";
    wave.setAttribute("d", path(320, 30, talking ? 9 : 10, 0.06, t * 2.2, !talking));
    wave.setAttribute("stroke", talking ? "#7CCFE6" : "#FFB547");
    wave.setAttribute("stroke-width", talking ? "1.8" : "2.4");
    if (horizon) horizon.setAttribute("d", path(1200, 60, 7, 0.012, t * 0.6, false));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  setInterval(() => {
    seconds += 1;
    const m = Math.floor(seconds / 60), s = String(seconds % 60).padStart(2, "0");
    clockEl.textContent = `${m}:${s} of 10 min`;
  }, 1000);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function type(el, text, speed) {
    el.textContent = "";
    for (const word of text.split(" ")) {
      el.textContent += (el.textContent ? " " : "") + word;
      await sleep(speed + Math.random() * speed);
    }
  }

  (async function loop() {
    let i = 0;
    await sleep(2600);
    for (;;) {
      const next = script[(i + 1) % script.length];
      // Nadia speaks the next question
      mode = "speaking"; stateEl.textContent = "Speaking"; stateEl.style.color = "#7CCFE6";
      heardEl.textContent = "";
      await type(qEl, next.q, 70);
      await sleep(900);
      // you answer
      mode = "listening"; stateEl.textContent = "Listening"; stateEl.style.color = "#FFB547";
      await type(heardEl, next.a, 130);
      await sleep(3200);
      i++;
    }
  })();
})();
