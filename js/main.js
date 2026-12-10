// small behaviours for the shinepro site

document.addEventListener("DOMContentLoaded", function () {
  // open & close the mobile menu
  const menuButton = document.querySelector(".menu-button");
  const menu = document.querySelector("#site-menu");

  if (menuButton && menu) {
    menuButton.addEventListener("click", function () {
      const isOpen = menu.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", isOpen);
    });

    // close the menu after a link is tapped
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menu.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  // fade & lift blocks in as they scroll into view
  const blocks = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window) {
    const watcher = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            watcher.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    blocks.forEach(function (block) {
      block.classList.add("reveal");
      watcher.observe(block);
    });
  }

  // pre-select a package when the visitor comes from a package card
  const packageSelect = document.querySelector('select[name="package"]');
  const wantedPackage = new URLSearchParams(window.location.search).get("package");

  if (packageSelect && wantedPackage) {
    const match = [...packageSelect.options].find(function (option) {
      return option.value === wantedPackage;
    });

    if (match) {
      packageSelect.value = wantedPackage;
    }
  }

  // before & after sliders on the gallery page
  const compares = document.querySelectorAll(".compare");

  compares.forEach(function (compare) {
    const range = compare.querySelector(".compare-range");
    const after = compare.querySelector(".compare-after");
    const line = compare.querySelector(".compare-line");

    function update() {
      const value = Number(range.value);
      after.style.clipPath = "inset(0 0 0 " + value + "%)";
      line.style.left = value + "%";
      range.setAttribute("aria-valuetext", value + "% after");
    }

    range.addEventListener("input", update);
    update();
  });
});
