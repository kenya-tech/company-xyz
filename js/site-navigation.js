
// GOLDEN MARKETING
// Additional corporate navigation

document.addEventListener("DOMContentLoaded", () => {
    const nav = document.getElementById("navLinks");

    if (!nav) return;

    // Prevent duplicate insertion
    if (nav.querySelector(".nav-dropdown")) return;

    const companyMenu = document.createElement("details");
    companyMenu.className = "nav-dropdown";

    companyMenu.innerHTML = `
        <summary>Company</summary>
        <div class="dropdown-menu">
            <a href="leadership.html">Leadership & Governance</a>
            <a href="departments.html">Departments</a>
        </div>
    `;

    const workMenu = document.createElement("details");
    workMenu.className = "nav-dropdown";

    workMenu.innerHTML = `
        <summary>Our Work</summary>
        <div class="dropdown-menu">
            <a href="projects.html">Projects</a>
            <a href="portfolio.html">Portfolio</a>
        </div>
    `;

    const servicesLink = [...nav.querySelectorAll("a")]
        .find(link => link.getAttribute("href") === "services.html");

    const approachLink = [...nav.querySelectorAll("a")]
        .find(link => link.textContent.trim().includes("Our Approach"));

    if (servicesLink) {
        servicesLink.after(companyMenu);
    }

    if (approachLink) {
        approachLink.before(workMenu);
    }

    // Close dropdowns when another dropdown is opened
    nav.querySelectorAll(".nav-dropdown").forEach(menu => {
        menu.addEventListener("toggle", () => {
            if (menu.open) {
                nav.querySelectorAll(".nav-dropdown").forEach(other => {
                    if (other !== menu) other.open = false;
                });
            }
        });
    });
});
