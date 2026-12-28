const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)],
  menu = $(".menu"),
  mod = $("dialog");
menu.onclick = () => menu.setAttribute("aria-expanded", $("header").classList.toggle("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $(".open")) menu.click();
});
if (mod) {
  $(".close").onclick = () => mod.close();
  mod.onclick = (e) => {
    if (e.target === mod) mod.close();
  };
}
function browse(el, change) {
  $(".prev").onclick = () => change(-1);
  $(".next").onclick = () => change(1);
  document.addEventListener("keydown", (e) => {
    if (!!mod.open === el.matches("dialog") && ["ArrowLeft", "ArrowRight"].includes(e.key))
      change(e.key === "ArrowLeft" ? -1 : 1);
  });
  let x, y;
  el.addEventListener("touchstart", (e) => {
    x = e.touches[0].clientX;
    y = e.touches[0].clientY;
  });
  el.addEventListener("touchend", (e) => {
    let dx = x - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(y - e.changedTouches[0].clientY))
      change(Math.sign(dx));
  });
}
// Gallery filters and photo viewer
if ($(".grid")) {
  const items = all(".grid button");
  let list = items,
    i;
  function view(k) {
    i = (k + list.length) % list.length;
    let a = list[i].querySelector("img");
    $(".viewer img").src = a.src;
    $(".viewer img").alt = a.alt;
    $("output").textContent = a.alt;
    const route = a.dataset.trip;
    $(".viewer a").href = "plan.html?trip=" + route + "&subject=" + encodeURIComponent(a.alt);
    if (!mod.open) mod.showModal();
  }
  items.forEach((b) => (b.onclick = () => view(list.indexOf(b))));
  all(".filters button").forEach(
    (b) =>
      (b.onclick = () => {
        all(".filters button").forEach((c) => c.setAttribute("aria-pressed", b === c));
        list = items.filter(
          (c) => !(c.hidden = b.textContent !== "All" && c.dataset.category !== b.textContent),
        );
      }),
  );
  browse(mod, (d) => view(i + d));
}
// Trip planner and optional email handoff
if ($("form")) {
  const f = $("form"),
    r = $("#review"),
    q = new URLSearchParams(location.search);
  const journey = f.elements.Journey;
  journey.selectedIndex = Math.max(
    0,
    [...journey.options].findIndex((o) => o.dataset.id === q.get("trip")),
  );
  if (q.has("place")) f.elements.Preferences.value = "Interested in " + q.get("place").slice(0, 500);
  if (q.has("subject")) f.elements.Targets.value = q.get("subject").slice(0, 170);
  function hint() {
    $("#routeHint").textContent = journey.selectedOptions[0].dataset.note;
  }
  f.elements.Journey.onchange = hint;
  hint();
  const inbox = window.enquiryEmail?.trim();
  if (inbox) {
    $("#status").textContent = "Review your plan, then send it in your email app to " + inbox + ".";
    $("#review p").textContent =
      "Open your email app to send your request. Wait for confirmation before booking.";
    $(".actions").insertAdjacentHTML("afterbegin", '<a id="mail" class="btn">Open email app</a>');
  }
  f.onsubmit = (e) => {
    e.preventDefault();
    let msg =
      "Hello, I’d like a quote for a Wildlife in Kerala trip.\n\n" +
      Array.from(new FormData(f), ([k, v]) => k + ": " + v).join("\n");
    f.hidden = true;
    r.hidden = false;
    $("#review textarea").value = msg;
    if (inbox)
      $("#mail").href =
        "mailto:" + inbox + "?subject=Wildlife%20in%20Kerala%20enquiry&body=" + encodeURIComponent(msg);
    $("[download]").href = "data:text/plain;charset=utf-8," + encodeURIComponent(msg);
    let [edit, copy] = all("#review button");
    copy.textContent = "Copy";
    edit.onclick = () => {
      r.hidden = true;
      f.hidden = false;
      $("select").focus();
    };
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(msg);
        copy.textContent = "Copied";
      } catch {
        $("#review textarea").select();
        copy.textContent = "Select and copy";
      }
    };
    $("#review textarea").focus();
    r.scrollIntoView({ block: "center" });
  };
}
const io = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("arrive");
      io.unobserve(e.target);
    }
  }),
);
all(".cards a,.places>div,.split>img,.path").forEach((el) => io.observe(el));

// Package filters
if ($("#count")) {
  const tabs = all("[data-cat]"),
    links = all("[data-groups]");
  function showCategory() {
    const selected = new URLSearchParams(location.search).get("interest");
    const key = tabs.some((b) => b.dataset.cat === selected) ? selected : "all";
    tabs.forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === key));
    links.forEach((a) => (a.hidden = key !== "all" && !a.dataset.groups.split(" ").includes(key)));
    $("#count").textContent = links.filter((a) => !a.hidden).length + " packages";
  }
  tabs.forEach(
    (b) =>
      (b.onclick = () => {
        history.pushState(
          null,
          "",
          b.dataset.cat === "all" ? "journeys.html" : "?interest=" + b.dataset.cat,
        );
        showCategory();
      }),
  );
  window.addEventListener("popstate", showCategory);
  showCategory();
}
// Cover slideshow, bookmarks and search
if ($(".tiles")) {
  const row = $(".tiles"),
    cards = all(".tile"),
    pause = $(".pause"),
    keep = $("#keep"),
    output = $("output"),
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  const title = (c) => c.querySelector("span").firstChild.textContent.trim();
  let selected = 0,
    paused = motion.matches,
    over = false,
    timer,
    stored = [];
  try {
    stored = JSON.parse(localStorage.getItem("keralaSaved") || "[]").filter((path) =>
      cards.some(
        (c) =>
          c.pathname + c.search === path || new URL(c.dataset.cover, location.href).pathname === path,
      ),
    );
  } catch {}
  stored = stored.map((path) => {
    const c = cards.find((c) => new URL(c.dataset.cover, location.href).pathname === path);
    return c ? c.pathname + c.search : path;
  });
  function schedule() {
    clearTimeout(timer);
    pause.classList.toggle("off", paused);
    pause.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    if (!paused && !over && !document.hidden && !mod.open && !$("header.open"))
      timer = setTimeout(() => rotate(1), 5000);
  }
  function redraw() {
    const active = cards[selected];
    const descriptions = [
      "From a three-day Wayanad safari to ten days across Kerala, explore forests, grasslands and lakes.",
      "Listen for hornbills in Thattekkad and search Munnar’s shola forests for highland birds.",
      "Choose a short safari or a week in Wayanad with time to wait for the right light.",
      "Watch for lion-tailed macaques in the canopy and Nilgiri tahr on the rocky slopes above Munnar.",
      "Choose gentle walks, lake outings and time to rest between adventures with the children.",
    ];
    $(".copy p").textContent = descriptions[selected];
    $(".heroActions a").textContent = [
      "Explore safaris",
      "Explore birding",
      "Photography tours",
      "Mammal tours",
      "Family holidays",
    ][selected];
    $(".heroActions a").href = active.href;
    const saved = stored.includes(active.pathname + active.search);
    keep.setAttribute("aria-pressed", saved);
    keep.title = (saved ? "Remove from saved trips: " : "Save ") + title(active);
    keep.setAttribute("aria-label", keep.title);
    $("#saved").classList.toggle("filled", stored.length > 0);
    output.textContent = String(selected + 1).padStart(2, "0");
    $(".line i").style.width = ((selected + 1) * 100) / cards.length + "%";
    schedule();
  }
  function rotate(step) {
    selected = (selected + step + cards.length) % cards.length;
    if (step === 1) row.append(row.firstElementChild);
    else row.prepend(row.lastElementChild);
    if (!motion.matches)
      row.animate(
        [
          { opacity: 0.24, transform: "translateX(" + step * 22 + "px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 420, easing: "ease-out" },
      );
    if (!motion.matches) $(".copy p").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    redraw();
  }
  $(".prev").onclick = () => rotate(-1);
  $(".next").onclick = () => rotate(1);
  pause.onclick = () => {
    paused = !paused;
    over = false;
    schedule();
  };
  const panel = $(".packages");
  panel.onpointerenter = (e) => {
    if (e.pointerType === "mouse") {
      over = true;
      schedule();
    }
  };
  panel.onpointerleave = () => {
    over = false;
    schedule();
  };
  panel.onfocusin = (e) => {
    if (e.target.matches(":focus-visible") && e.target !== pause) {
      paused = true;
      schedule();
    }
  };
  panel.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      rotate(e.key === "ArrowRight" ? 1 : -1);
      if (e.target.matches(".tile")) row.firstElementChild.focus();
    }
  };
  let start;
  row.ontouchstart = (e) => {
    start = e.touches[0];
    clearTimeout(timer);
  };
  row.ontouchend = (e) => {
    const dx = start.clientX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(start.clientY - e.changedTouches[0].clientY)) {
      if (e.cancelable) e.preventDefault();
      rotate(Math.sign(dx));
    } else schedule();
  };
  keep.onclick = () => {
    const path = cards[selected].pathname + cards[selected].search;
    stored = stored.includes(path) ? stored.filter((p) => p !== path) : stored.concat(path);
    try {
      localStorage.setItem("keralaSaved", JSON.stringify(stored));
    } catch {}
    redraw();
    const tip = document.createElement("span");
    tip.className = "notice";
    tip.textContent = (stored.includes(path) ? "Saved · " : "Removed · ") + title(cards[selected]);
    $(".notice")?.remove();
    $(".heroActions").append(tip);
    setTimeout(() => tip.remove(), 2200);
  };
  const field = $(".finder input"),
    results = $("#matches");
  const choices = [
    [
      "Wild Kerala Expedition · 10 days",
      "wild-kerala.html",
      "Follow hornbill calls in the lowlands, look for tahr above the tea gardens and finish among the waterbirds of Kumarakom. Kochi|Thattekkad|Munnar|Chinnar Wildlife Sanctuary|Thekkady|Kumarakom|Kochi safaris birding mammals",
    ],
    [
      "Western Ghats Endemic Mammals · 8 days",
      "endemic-mammals.html",
      "Search the rainforest canopy for lion-tailed macaques and Nilgiri langurs before heading to the high grasslands for Nilgiri tahr. Palakkad|Mukkali|Munnar|Chinnar Wildlife Sanctuary|Kochi mammals photography",
    ],
    [
      "Kerala Birding Holidays · 8 days",
      "western-ghats.html",
      "Listen for hornbills in Thattekkad and search Munnar’s highland forests for the white-bellied sholakili. Kochi|Thattekkad|Munnar|Kochi birding photography",
    ],
    [
      "Wildlife Photography Expedition · 7 days",
      "photography.html",
      "Spend a week in Wayanad photographing forest birds, large mammals and the changing light along the forest edge. Kozhikode|Sulthan Bathery|Muthanga|Tholpetty|Mananthavady|Kozhikode photography safaris birding",
    ],
    [
      "Elephant Encounters · 4 days",
      "elephant-encounters.html",
      "Spend two full days in Periyar watching the shoreline for wild elephant herds and learning to recognise their tracks. Kochi|Thekkady|Kochi safaris mammals family",
    ],
    [
      "Kerala Family Wildlife Holiday · 6 days",
      "highlands.html",
      "Explore the hills and lake at a child-friendly pace with short outings, wildlife spotting games and afternoons to rest. Kochi|Munnar|Thekkady|Kochi family mammals",
    ],
    [
      "Wildlife & Backwaters · 9 days",
      "backwaters.html",
      "Combine rainforest birding and a Periyar lake outing with slow mornings on Vembanad Lake and a houseboat cruise. Kochi|Thattekkad|Thekkady|Kumarakom|Alappuzha|Kochi family birding safaris",
    ],
    [
      "Wayanad Wildlife Safari · 3 days",
      "wayanad.html",
      "Explore two sides of Wayanad with safari requests at Muthanga and Tholpetty and time for forest photography. Sulthan Bathery|Muthanga|Tholpetty|Mananthavady safaris photography mammals",
    ],
    [
      "Periyar Wilderness Experience · 3 days",
      "periyar.html",
      "Walk through the forest with a reserve guide and explore Periyar Lake by bamboo raft or boat. Kumily|Periyar Tiger Reserve|Kumily safaris birding",
    ],
    [
      "Custom Wildlife Holidays · Flexible",
      "custom.html",
      "Choose your dates, favourite species and preferred pace. Build a private route around the time you have. Kerala family photography birding mammals safaris",
    ],
  ].concat(
    cards.map((c) => [title(c), c.href]),
    [
      ["All packages", "journeys.html"],
      ["Gallery", "gallery.html"],
      ["Field notes", "field-notes.html"],
      ["About us", "about-us.html"],
      ["Plan your trip", "plan.html"],
    ],
    [
      "Munnar",
      "Periyar",
      "Thattekkad",
      "Wayanad",
      "Muthanga",
      "Eravikulam",
      "Silent Valley",
      "Parambikulam",
      "Chinnar",
      "Kumarakom",
      "Tholpetty",
    ].map((n) => [n, "destinations.html#" + n.toLowerCase().replace(" ", "-")]),
  );
  function render() {
    results.replaceChildren();
    const items = field.hidden
      ? cards.filter((c) => stored.includes(c.pathname + c.search)).map((c) => [title(c), c.href])
      : choices.filter(([n, , keywords = ""]) =>
          (n + " " + keywords).toLowerCase().includes(field.value.trim().toLowerCase()),
        );
    for (let [name, url] of items) {
      let a = document.createElement("a");
      a.textContent = name;
      a.href = url;
      results.append(a);
    }
    if (!items.length)
      results.textContent = field.hidden
        ? "Use the yellow bookmark to save the first package in the row."
        : "No matches. Try Munnar or birding.";
  }
  function openFinder(saved) {
    field.hidden = saved;
    field.value = "";
    $("#dialogTitle").textContent = saved ? "Saved packages" : "Search";
    render();
    mod.showModal();
    schedule();
    if (!saved) field.focus();
  }
  field.oninput = render;
  $("#search").onclick = () => openFinder(false);
  $("#saved").onclick = () => openFinder(true);
  mod.onclose = schedule;
  menu.addEventListener("click", schedule);
  document.addEventListener("visibilitychange", schedule);
  motion.onchange = () => {
    paused = motion.matches;
    schedule();
  };
  redraw();
}
