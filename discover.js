(() => {
  const el = (id) => document.getElementById(id);
  const animals = [
    [
      "Bengal tiger",
      "tiger",
      "Wayanad · Forest and grassland",
      "A pugmark in the dust may be the closest you come to this elusive cat. Ask your guide how to read the signs along a safari track.",
      "wayanad",
      "Wayanad Wildlife Safari",
      "53%",
    ],
    [
      "Asian elephant",
      "elephants-cover",
      "Periyar · Lake margins",
      "Watch the shoreline from a boat. A moving patch of grey among the trees might be the first glimpse of a herd.",
      "elephant-encounters",
      "Elephant Encounters",
      "62%",
    ],
    [
      "Indian leopard",
      "leopard",
      "Wayanad · Wooded slopes",
      "Look for a silhouette on a rock or a branch. Even in daylight, a leopard’s rosettes blend into dappled shade. Sightings are rare.",
      "photography",
      "Wildlife Photography Expedition",
      "33%",
    ],
    [
      "Nilgiri tahr",
      "nilgiri-tahr",
      "Eravikulam · Mountain grasslands",
      "Scan steep ridges for small groups grazing on the slopes. The curve of a horn can give away an animal against the skyline.",
      "endemic-mammals",
      "Western Ghats Endemic Mammals",
      "78%",
    ],
    [
      "Great hornbill",
      "hornbill",
      "Thattekkad · Evergreen canopy",
      "Listen for the heavy beat of wings and watch the crowns of fruiting trees for a flash of yellow.",
      "western-ghats",
      "Kerala Birding Holidays",
      "50%",
    ],
    [
      "Lion-tailed macaque",
      "lion-tailed-macaque",
      "Silent Valley · Rainforest",
      "Spend time looking up into the canopy. A silver mane frames the dark face of this primate found only in the Western Ghats.",
      "endemic-mammals",
      "Western Ghats Endemic Mammals",
      "50%",
    ],
  ];
  const places = [
    [
      "Wayanad",
      211,
      132,
      285,
      118,
      "wayanad-elephants",
      "Look for gaur, deer and elephants on reserve outings at Muthanga or Tholpetty.",
      "wayanad",
      "Wayanad Wildlife Safari",
    ],
    [
      "Silent Valley",
      263,
      205,
      308,
      173,
      "lion-tailed-macaque",
      "Start at Mukkali for a guided rainforest visit. Watch the treetops for lion-tailed macaques.",
      "endemic-mammals",
      "Western Ghats Endemic Mammals",
    ],
    [
      "Parambikulam",
      277,
      269,
      160,
      236,
      "periyar-elephant",
      "Plan a quiet stay near the reservoir and ask about guided walks to look for elephants and langurs.",
      "custom",
      "Custom Wildlife Holidays",
    ],
    [
      "Thattekkad",
      281,
      321,
      125,
      304,
      "hornbill",
      "Join a local birder for a lowland morning in search of hornbills, trogons and the Sri Lanka frogmouth.",
      "western-ghats",
      "Kerala Birding Holidays",
    ],
    [
      "Munnar",
      337,
      331,
      386,
      331,
      "munnar-tea-hills",
      "Explore shola forest edges for highland birds and visit nearby Eravikulam for Nilgiri tahr when open.",
      "highlands",
      "Kerala Family Wildlife Holiday",
    ],
    [
      "Chinnar",
      339,
      298,
      380,
      265,
      "nilgiri-tahr",
      "Cross the rain shadow to a drier forest. Look for grizzled giant squirrels in trees along the river.",
      "wild-kerala",
      "Wild Kerala Expedition",
    ],
    [
      "Periyar",
      347,
      385,
      384,
      396,
      "periyar-lake",
      "Choose a forest walk or a boat trip to watch the shore for elephants and waterbirds.",
      "periyar",
      "Periyar Wilderness Experience",
    ],
    [
      "Kumarakom",
      253,
      378,
      158,
      419,
      "kingfisher",
      "Follow the wetland trails by Vembanad Lake and scan the shallows for herons and egrets.",
      "backwaters",
      "Wildlife & Backwaters",
    ],
  ];
  const photo = (name, width) => "images/fast/" + name + "-" + width + ".webp";
  const go = (url, label) =>
    '<a class="go" href="' + url + '.html">' + label + '<span aria-hidden="true">↗</span></a>';
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function swap(id, html) {
    const box = el(id);
    box.innerHTML = html;
    if (!motion.matches)
      box.animate(
        [
          { opacity: 0.35, transform: "translateY(5px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 380 },
      );
  }
  function group(id, data, make, show, initial = 0) {
    const buttons = data.map((row, i) => {
      const b = document.createElement("button");
      b.type = "button";
      make(b, row, i);
      el(id).append(b);
      b.onclick = () => select(i);
      return b;
    });
    function select(i) {
      buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
      show(data[i], i);
    }
    select(initial);
  }
  group(
    "animals",
    animals,
    (b, [name, pic, , , , , pos]) => {
      b.innerHTML =
        '<img loading="lazy" alt="" style="object-position:' +
        pos +
        ' center" src="' +
        photo(pic, 200) +
        '"><span>' +
        name +
        "</span>";
    },
    ([name, pic, habitat, copy, url, tour, pos], i) => {
      const im = new Image();
      im.alt = "";
      im.style.objectPosition = pos + " center";
      im.loading = "lazy";
      im.onload = () => {
        if (el("backdrop").lastChild !== im) return;
        im.classList.add("loaded");
        setTimeout(() => {
          if (im.parentNode) while (im.previousSibling) im.previousSibling.remove();
        }, 720);
      };
      el("backdrop").append(im);
      im.decoding = "async";
      const wide = pic === "elephants-cover" ? 1344 : 1440;
      im.sizes = "(max-width:760px) 100vw, 71vw";
      im.srcset = photo(pic,800) + " 800w, " + photo(pic,wide) + " " + wide + "w";
      im.src = photo(pic,800);
      swap(
        "profile",
        "<h2>" + name + "</h2><strong>" + habitat + "</strong><p>" + copy + "</p>" + go(url, tour),
      );
    },
  );
  group(
    "map",
    places,
    (b, [name, x, y, l, t]) => {
      const left = x > l;
      b.textContent = name;
      b.className = left ? "west" : "east";
      b.style.left = l / 5 + "%";
      b.style.top = t / 5.4 + "%";
      const pin = document.createElement("button");
      pin.className = "pin";
      pin.type = "button";
      pin.tabIndex = -1;
      pin.setAttribute("aria-label", name + " marker");
      pin.style.left = x / 5 + "%";
      pin.style.top = y / 5.4 + "%";
      pin.onclick = () => b.click();
      el("map").append(pin);
      el("leaders").insertAdjacentHTML(
        "beforeend",
        '<path d="M' + x + " " + y + " L" + l + " " + t + '"/>',
      );
    },
    ([name, x, y, l, t, pic, copy, url, tour], i) => {
      document.querySelectorAll(".pin").forEach((b, k) => b.classList.toggle("chosen", i === k));
      swap(
        "place",
        '<img loading="lazy" src="' +
          photo(pic, 800) +
          '" alt=""><small>Destination 0' +
          (i + 1) +
          " / 08</small><h3>" +
          name +
          "</h3><p>" +
          copy +
          "</p>" +
          go(url, tour),
      );
    },
    4,
  );
  if (!motion.matches) {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("arrive");
          observer.unobserve(e.target);
        }
      }),
    );
    document
      .querySelectorAll(".arrival>div,.values>div>div,.photos a,.heading,#map")
      .forEach((n) => observer.observe(n));
  }
})();
