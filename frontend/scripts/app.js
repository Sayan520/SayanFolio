// Popup message show/hide
function showPopup(message, isSuccess = true) {
  const popup = document.getElementById("popupMessage");
  popup.textContent = message;
  popup.className = "popup-message show " + (isSuccess ? "popup-success" : "popup-error");

  setTimeout(() => {
    popup.classList.remove("show");
  }, 3000); // Hide after 3 seconds
}

document.addEventListener("DOMContentLoaded", () => {
  // Highlight the active nav button
  const controls = document.querySelectorAll(".control");
  const currentPage = window.location.pathname.split("/").pop();

  controls.forEach((control) => {
    const href = control.getAttribute("href");
    if (href === currentPage) {
      control.classList.add("active-btn");
    } else {
      control.classList.remove("active-btn");
    }
  });

  // Theme toggle button
  const themeBtn = document.querySelector(".theme-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      document.body.classList.toggle("light-mode");
    });
  }

  // Contact Form Submission 
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const formData = new FormData(contactForm);
      const data = {
        name: formData.get("name"),
        email: formData.get("email"),
        subject: formData.get("subject"),
        message: formData.get("message"),
      };

      try {
        const res = await fetch("http://localhost:5000/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        const result = await res.json();
        showPopup(result.message || "Message sent successfully!", res.ok);
        if (res.ok) contactForm.reset();
      } catch (err) {
        showPopup("Server error. Please try again later.", false);
      }
    });
  }
});
