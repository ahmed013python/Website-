// 1. Real Persistent Dark / Light Mode Toggle (Works across all pages)
const themeToggle = document.getElementById("theme-toggle");

function applySavedTheme() {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
        if (themeToggle) themeToggle.checked = true;
    } else {
        document.body.classList.remove("light-mode");
        if (themeToggle) themeToggle.checked = false;
    }
}

// Run immediately on page load
applySavedTheme();

if (themeToggle) {
    themeToggle.addEventListener("change", () => {
        if (themeToggle.checked) {
            document.body.classList.add("light-mode");
            localStorage.setItem("theme", "light");
        } else {
            document.body.classList.remove("light-mode");
            localStorage.setItem("theme", "dark");
        }
    });
}

// 2. Typing Effect (Only runs on index.html where #typed-text exists)
const typedTextEl = document.getElementById("typed-text");

if (typedTextEl) {
    const phrases = [
        "13-year-old Python Developer",
        "Python Basics Certified (85%)",
        "Building cool things with Python..."
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeEffect() {
        const currentPhrase = phrases[phraseIndex];

        if (isDeleting) {
            typedTextEl.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typedTextEl.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 40 : 80;

        if (!isDeleting && charIndex === currentPhrase.length) {
            speed = 1800;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            speed = 400;
        }

        setTimeout(typeEffect, speed);
    }

    document.addEventListener("DOMContentLoaded", typeEffect);
}

// 3. Copy Code Button (Works on projects.html)
const copyButtons = document.querySelectorAll(".copy-btn");

copyButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const targetId = button.getAttribute("data-target");
        const codeElement = document.getElementById(targetId);

        if (codeElement) {
            navigator.clipboard.writeText(codeElement.textContent).then(() => {
                button.textContent = "Copied!";
                button.classList.add("copied");
                setTimeout(() => {
                    button.textContent = "Copy Code";
                    button.classList.remove("copied");
                }, 1800);
            });
        }
    });
});

// 4. Certificate Image Zoom Modal (Only runs on certificates.html)
const modal = document.getElementById("cert-modal");
const openModalBtn = document.getElementById("open-cert-modal");
const closeModalBtn = document.querySelector(".close-modal");

if (modal && openModalBtn && closeModalBtn) {
    openModalBtn.addEventListener("click", () => {
        modal.style.display = "block";
    });

    closeModalBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (event) => {
        if (event.target === modal) {
            modal.style.display = "none";
        }
    });
}