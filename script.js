document.addEventListener("DOMContentLoaded", () => {
  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyCzVi_VqgxZqRmWpwwUNxWfWssKJyusAXE-s-ka7EUdCih8DmpQG4g6AJVr9mVrmYe/exec";

  const form = document.getElementById("intake-form");
  const successMessage = document.getElementById("success-message");
  const submitBtn = document.getElementById("submit-btn");
  const btnText = submitBtn.querySelector(".btn-text");
  const spinner = submitBtn.querySelector(".spinner");

  const fields = {
    fullName: document.getElementById("full-name"),
    email: document.getElementById("email"),
    service: document.getElementById("service"),
    message: document.getElementById("message"),
  };

  const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const validators = {
    fullName: (val) => (!val.trim() ? "Full name is required." : val.trim().length < 2 ? "Name must be at least 2 characters." : ""),
    email: (val) => (!val.trim() ? "Email address is required." : !EMAIL_REGEX.test(val.trim()) ? "Please enter a valid email address." : ""),
    service: (val) => (!val ? "Please select a service." : ""),
    message: (val) => (!val.trim() ? "Project details are required." : val.trim().length < 10 ? "Details must be at least 10 characters." : "")
  };

  function updateFieldState(fieldKey, error) {
    const input = fields[fieldKey];
    if (!input) return;

    const group = input.closest(".form-group");
    const errorDiv = document.getElementById(`${input.id}-error`);

    if (error) {
      if (group) {
        group.classList.add("has-error");
        group.classList.remove("is-valid");
      }
      if (errorDiv) errorDiv.textContent = error;
      input.setAttribute("aria-invalid", "true");
    } else {
      if (group) {
        group.classList.remove("has-error");
        if (input.value.trim().length > 0) group.classList.add("is-valid");
      }
      if (errorDiv) errorDiv.textContent = "";
      input.removeAttribute("aria-invalid");
    }
  }

  // Handles auto-selecting the dropdown option on card link clicks
  document.querySelectorAll('.card-link').forEach(link => {
    link.addEventListener('click', () => {
      const targetService = link.getAttribute('data-service');
      const serviceSelect = document.getElementById('service');
      
      if (targetService && serviceSelect) {
        serviceSelect.value = targetService;
        serviceSelect.dispatchEvent(new Event('change'));
      }
    });
  });

  // Real-time dynamic updates on blur and typing
  Object.keys(fields).forEach((key) => {
    const input = fields[key];
    if (!input) return;

    input.addEventListener("blur", () => {
      const error = validators[key](input.value);
      updateFieldState(key, error);
    });

    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") {
        const error = validators[key](input.value);
        updateFieldState(key, error);
      }
    });
  });

  // Handle Form Submission
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (successMessage) successMessage.hidden = true;

    let isValid = true;
    let firstErrorField = null;

    Object.keys(fields).forEach((key) => {
      const input = fields[key];
      if (!input) return;

      const error = validators[key](input.value);
      updateFieldState(key, error);

      if (error) {
        isValid = false;
        if (!firstErrorField) firstErrorField = input;
      }
    });

    if (!isValid) {
      if (firstErrorField) firstErrorField.focus();
      return;
    }

    // Activate Loading UI State
    submitBtn.disabled = true;
    if (btnText) btnText.textContent = "Submitting...";
    if (spinner) spinner.hidden = false;

    // Build form data payload
    const formData = new FormData(form);

    // Send data to Google Apps Script
    fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      body: formData
    })
    .then((response) => response.json())
    .then((data) => {
      if (data.result === "success") {
        form.reset();

        document.querySelectorAll(".form-group").forEach((g) => {
          g.classList.remove("has-error", "is-valid");
        });

        if (successMessage) {
          successMessage.hidden = false;
          successMessage.focus();
        }
      } else {
        alert("Submission error: " + (data.error || "Please try again."));
      }
    })
    .catch((error) => {
      console.error("Submission failed:", error);
      alert("Network error. Could not save submission. Please check your connection.");
    })
    .finally(() => {
      submitBtn.disabled = false;
      if (btnText) btnText.textContent = "Request Free Consultation";
      if (spinner) spinner.hidden = true;
    });
  });
});