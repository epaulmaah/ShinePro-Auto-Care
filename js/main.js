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

  // hold the hero video still for visitors who ask for less motion
  const heroVideo = document.querySelector(".hero-video");

  if (heroVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroVideo.removeAttribute("autoplay");
    heroVideo.pause();
  }

  // ---- appointments saved in the browser ----
  const STORAGE_KEY = "shineproAppointments";

  // a record must have every field we plan to show
  function isValidAppointment(appointment) {
    if (!appointment || typeof appointment !== "object") {
      return false;
    }

    const required = ["id", "package", "vehicle", "date", "time", "name", "phone", "email"];
    const hasEveryField = required.every(function (key) {
      return typeof appointment[key] === "string" && appointment[key].trim() !== "";
    });

    if (!hasEveryField) {
      return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointment.date)) {
      return false;
    }

    if (!/^\d{2}:\d{2}$/.test(appointment.time)) {
      return false;
    }

    const dateParts = appointment.date.split("-");
    const dateYear = Number(dateParts[0]);
    const dateMonth = Number(dateParts[1]);
    const dateDay = Number(dateParts[2]);
    const chosenDate = new Date(dateYear, dateMonth - 1, dateDay, 12);

    if (
      chosenDate.getFullYear() !== dateYear ||
      chosenDate.getMonth() !== dateMonth - 1 ||
      chosenDate.getDate() !== dateDay
    ) {
      return false;
    }

    const timeParts = appointment.time.split(":");
    const hours = Number(timeParts[0]);
    const minutes = Number(timeParts[1]);

    if (hours > 23 || minutes > 59) {
      return false;
    }

    if (appointment.name.trim().length < 2) {
      return false;
    }

    if (!/^[+()\-\s0-9]{7,}$/.test(appointment.phone)) {
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(appointment.email)) {
      return false;
    }

    return true;
  }

  // read the list & throw away anything incomplete
  function getAppointments() {
    let savedText = "";

    try {
      savedText = localStorage.getItem(STORAGE_KEY) || "";
    } catch (error) {
      return [];
    }

    if (!savedText) {
      return [];
    }

    let savedList = [];

    try {
      savedList = JSON.parse(savedText);
    } catch (error) {
      return [];
    }

    if (!Array.isArray(savedList)) {
      return [];
    }

    return savedList.filter(isValidAppointment);
  }

  // save the list & say if it worked
  function saveAppointments(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (error) {
      return false;
    }
  }

  // make a unique id for each appointment
  function makeAppointmentId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }

    return "appt-" + Date.now() + "-" + Math.floor(Math.random() * 1000000);
  }

  // format the date & time the same way everywhere
  function formatDate(dateText) {
    const date = new Date(dateText + "T12:00:00");

    if (Number.isNaN(date.getTime())) {
      return dateText;
    }

    return date.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatTime(timeText) {
    const time = new Date("2000-01-01T" + timeText);

    if (Number.isNaN(time.getTime())) {
      return timeText;
    }

    return time.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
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
      const fullName = nameInput.value.trim();

      document.querySelector("#confirm-name").textContent = fullName.split(" ")[0];
      document.querySelector("#confirm-package").textContent = packageField.options[packageField.selectedIndex].text;
      document.querySelector("#confirm-vehicle").textContent = vehicleCard.querySelector(".vehicle-card-name").textContent;
      document.querySelector("#confirm-date").textContent = formatDate(dateInput.value);
      document.querySelector("#confirm-time").textContent = formatTime(timeInput.value);
      document.querySelector("#confirm-fullname").textContent = fullName;
      document.querySelector("#confirm-phone").textContent = phoneInput.value.trim();
      document.querySelector("#confirm-email").textContent = emailInput.value.trim();

      // build the appointment we want to save
      const appointment = {
        id: "",
        package: packageField.value,
        packageLabel: packageField.options[packageField.selectedIndex].text,
        vehicle: vehicleChoice.value,
        vehicleLabel: vehicleCard.querySelector(".vehicle-card-name").textContent,
        date: dateInput.value,
        time: timeInput.value,
        name: fullName,
        phone: phoneInput.value.trim(),
        email: emailInput.value.trim(),
        createdAt: new Date().toISOString(),
      };

      const savedAppointments = getAppointments();
      let newId = makeAppointmentId();

      // make sure the id is not already used
      while (savedAppointments.some(function (saved) { return saved.id === newId; })) {
        newId = makeAppointmentId();
      }

      appointment.id = newId;

      let saved = false;

      // only save a complete record
      if (isValidAppointment(appointment)) {
        savedAppointments.push(appointment);
        saved = saveAppointments(savedAppointments);
      }

      const saveNote = document.querySelector("#confirm-save-note");

      if (saved) {
        saveNote.textContent = "saved in this browser.";
        saveNote.classList.remove("is-error");
      } else {
        saveNote.textContent = "could not save this appointment in this browser.";
        saveNote.classList.add("is-error");
      }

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

  // show the saved appointments on the appointments page
  const appointmentList = document.querySelector("#appointments");

  if (appointmentList) {
    const emptyState = document.querySelector("#appointments-empty");
    const template = document.querySelector("#appointment-template");

    // draw the whole list fresh from localstorage
    function renderAppointments() {
      appointmentList.innerHTML = "";
      const appointments = getAppointments();

      // show the next appointment first
      appointments.sort(function (a, b) {
        return (a.date + "T" + a.time).localeCompare(b.date + "T" + b.time);
      });

      if (appointments.length === 0) {
        emptyState.hidden = false;
        return;
      }

      emptyState.hidden = true;

      appointments.forEach(function (appointment) {
        const card = template.content.cloneNode(true);
        const chosenDate = new Date(appointment.date + "T12:00:00");
        const dateBlock = card.querySelector(".appointment-date");

        dateBlock.setAttribute("datetime", appointment.date);
        card.querySelector(".appointment-day").textContent = String(chosenDate.getDate());
        card.querySelector(".appointment-month").textContent = chosenDate
          .toLocaleDateString("en-GB", { month: "short" })
          .toLowerCase();
        card.querySelector(".appointment-year").textContent = String(chosenDate.getFullYear());
        card.querySelector(".appointment-package").textContent = appointment.packageLabel || appointment.package;
        card.querySelector(".appointment-time").textContent = formatTime(appointment.time);
        card.querySelector(".appointment-vehicle").textContent = appointment.vehicleLabel || appointment.vehicle;
        card.querySelector(".appointment-name").textContent = appointment.name;
        card.querySelector(".appointment-phone").textContent = appointment.phone;
        card.querySelector(".appointment-email").textContent = appointment.email;

        const reference = card.querySelector(".appointment-ref");
        reference.textContent = "ref " + appointment.id.slice(-8);
        reference.setAttribute("title", appointment.id);

        // take this appointment out of localstorage after a yes
        const cancelButton = card.querySelector(".appointment-cancel");

        cancelButton.addEventListener("click", function () {
          const confirmed = window.confirm(
            "cancel this appointment? this cannot be undone."
          );

          if (!confirmed) {
            return;
          }

          const remaining = getAppointments().filter(function (saved) {
            return saved.id !== appointment.id;
          });

          if (saveAppointments(remaining)) {
            renderAppointments();
          } else {
            window.alert("could not update your appointments. please try again.");
          }
        });

        appointmentList.appendChild(card);
      });
    }

    renderAppointments();
  }
});
