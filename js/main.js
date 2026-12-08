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

  // booking form: check the fields, then show a confirmation
  const bookingForm = document.querySelector("#booking-form");

  if (bookingForm) {
    const controls = bookingForm.querySelectorAll("input, select");
    const fields = bookingForm.querySelectorAll("input:not([type='radio']), select");
    const vehicleField = bookingForm.querySelector(".vehicle-field");
    const vehicleRadios = bookingForm.querySelectorAll('input[name="vehicle"]');
    const confirmation = document.querySelector("#booking-confirmation");
    const confirmationHeading = document.querySelector("#confirmation-heading");
    const dateInput = bookingForm.querySelector('input[name="date"]');
    const timeInput = bookingForm.querySelector('input[name="time"]');
    const nameInput = bookingForm.querySelector('input[name="name"]');
    const phoneInput = bookingForm.querySelector('input[name="phone"]');
    const emailInput = bookingForm.querySelector('input[name="email"]');
    const bookAnother = document.querySelector("#book-another");

    function getVehicle() {
      return bookingForm.querySelector('input[name="vehicle"]:checked');
    }

    // keep the selected card in sync with the radio group
    function markVehicle() {
      vehicleRadios.forEach(function (radio) {
        radio.closest(".vehicle-card").classList.toggle("is-selected", radio.checked);
      });
    }

    markVehicle();

    // today's date, so past days can't be picked
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const todayText = yyyy + "-" + mm + "-" + dd;
    dateInput.min = todayText;

    function showError(field, message) {
      const wrapper = field.closest(".field");
      wrapper.classList.add("has-error");
      wrapper.querySelector(".field-error").textContent = message;
      field.setAttribute("aria-invalid", "true");
    }

    function clearError(field) {
      const wrapper = field.closest(".field");
      wrapper.classList.remove("has-error");
      wrapper.querySelector(".field-error").textContent = "";
      field.removeAttribute("aria-invalid");
    }

    function checkField(field) {
      const value = field.value.trim();

      if (!value) {
        showError(field, field.tagName === "SELECT" ? "please choose an option." : "please fill this in.");
        return false;
      }

      if (field.name === "name" && value.length < 2) {
        showError(field, "please enter your name.");
        return false;
      }

      if (field.name === "phone" && !/^[+()\-\s0-9]{7,}$/.test(value)) {
        showError(field, "please enter a valid phone number.");
        return false;
      }

      if (field.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        showError(field, "please enter a valid email address.");
        return false;
      }

      if (field.name === "date" && value < todayText) {
        showError(field, "please choose today or a later date.");
        return false;
      }

      clearError(field);
      return true;
    }

    function checkVehicle() {
      if (getVehicle()) {
        vehicleField.classList.remove("has-error");
        vehicleField.querySelector(".field-error").textContent = "";
        vehicleField.removeAttribute("aria-invalid");
        return true;
      }

      vehicleField.classList.add("has-error");
      vehicleField.querySelector(".field-error").textContent = "please choose a vehicle.";
      vehicleField.setAttribute("aria-invalid", "true");
      return false;
    }

    // clear a field's error as soon as it is edited
    fields.forEach(function (field) {
      field.addEventListener("input", function () {
        clearError(field);
      });

      field.addEventListener("change", function () {
        clearError(field);
      });
    });

    // picking a vehicle clears the group error
    vehicleRadios.forEach(function (radio) {
      radio.addEventListener("change", function () {
        markVehicle();
        vehicleField.classList.remove("has-error");
        vehicleField.querySelector(".field-error").textContent = "";
        vehicleField.removeAttribute("aria-invalid");
      });
    });

    bookingForm.addEventListener("submit", function (event) {
      event.preventDefault();

      let firstInvalid = null;
      let vehicleChecked = false;

      controls.forEach(function (control) {
        // the vehicle radios are checked once, as a group
        if (control.type === "radio") {
          if (vehicleChecked) {
            return;
          }

          vehicleChecked = true;

          if (!checkVehicle() && firstInvalid === null) {
            firstInvalid = vehicleRadios[0];
          }

          return;
        }

        if (!checkField(control) && firstInvalid === null) {
          firstInvalid = control;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // fill in the confirmation from the form
      const packageField = bookingForm.querySelector('select[name="package"]');
      const vehicleChoice = getVehicle();
      const vehicleCard = vehicleChoice.closest(".vehicle-card");
      const chosenDate = new Date(dateInput.value + "T12:00:00");
      const chosenTime = new Date("2000-01-01T" + timeInput.value);
      const fullName = nameInput.value.trim();

      document.querySelector("#confirm-name").textContent = fullName.split(" ")[0];
      document.querySelector("#confirm-package").textContent = packageField.options[packageField.selectedIndex].text;
      document.querySelector("#confirm-vehicle").textContent = vehicleCard.querySelector(".vehicle-card-name").textContent;
      document.querySelector("#confirm-date").textContent = chosenDate.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      document.querySelector("#confirm-time").textContent = chosenTime.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
      document.querySelector("#confirm-fullname").textContent = fullName;
      document.querySelector("#confirm-phone").textContent = phoneInput.value.trim();
      document.querySelector("#confirm-email").textContent = emailInput.value.trim();

      bookingForm.hidden = true;
      confirmation.hidden = false;
      confirmationHeading.focus();
    });

    // go back to a blank form
    if (bookAnother) {
      bookAnother.addEventListener("click", function () {
        bookingForm.reset();
        fields.forEach(clearError);
        markVehicle();
        vehicleField.classList.remove("has-error");
        vehicleField.querySelector(".field-error").textContent = "";
        vehicleField.removeAttribute("aria-invalid");
        confirmation.hidden = true;
        bookingForm.hidden = false;
        bookingForm.querySelector("select").focus();
      });
    }
  }
});
