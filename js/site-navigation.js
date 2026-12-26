
// GOLDEN MARKETING
// Corporate Navigation System

document.addEventListener("DOMContentLoaded", () => {

    const nav = document.getElementById("navLinks");

    if (!nav) return;

    // Helper: Check whether a navigation link already exists
    function linkExists(container, href) {
        return [...container.querySelectorAll("a")]
            .some(link => link.getAttribute("href") === href);
    }

    // Helper: Create a navigation link
    function createLink(href, text) {
        const link = document.createElement("a");
        link.href = href;
        link.textContent = text;
        return link;
    }

    // 1. COMPANY DROPDOWN
    let companyMenu = nav.querySelector(".company-dropdown");

    if (!companyMenu) {
        companyMenu = document.createElement("details");
        companyMenu.className = "nav-dropdown company-dropdown";

        companyMenu.innerHTML = `
            <summary>Company</summary>
            <div class="dropdown-menu">
                <a href="leadership.html">Leadership & Governance</a>
                <a href="departments.html">Departments</a>
            </div>
        `;

        const servicesLink = [...nav.querySelectorAll("a")]
            .find(link => link.getAttribute("href") === "services.html");

        if (servicesLink) {
            servicesLink.after(companyMenu);
        } else {
            nav.appendChild(companyMenu);
        }
    }

    // 2. OUR WORK DROPDOWN
    let workMenu = nav.querySelector(".work-dropdown");

    if (!workMenu) {
        workMenu = document.createElement("details");
        workMenu.className = "nav-dropdown work-dropdown";

        workMenu.innerHTML = `
            <summary>Our Work</summary>
            <div class="dropdown-menu">
                <a href="projects.html">Projects</a>
                <a href="portfolio.html">Portfolio</a>
            </div>
        `;

        const approachLink = [...nav.querySelectorAll("a")]
            .find(link =>
                link.textContent.trim().includes("Our Approach")
            );

        if (approachLink) {
            approachLink.before(workMenu);
        } else {
            nav.appendChild(workMenu);
        }
    }

    // 3. CAREERS LINK
    if (!linkExists(nav, "careers.html")) {
        const careersLink = createLink("careers.html", "Careers");

        const faqLink = [...nav.querySelectorAll("a")]
            .find(link => link.getAttribute("href") === "faq.html");

        if (faqLink) {
            faqLink.before(careersLink);
        } else {
            nav.appendChild(careersLink);
        }
    }

    // 4. FAQs LINK
    if (!linkExists(nav, "faq.html")) {
        nav.appendChild(createLink("faq.html", "FAQs"));
    }

    // 5. CLOSE OTHER DROPDOWNS WHEN ONE OPENS
    nav.querySelectorAll(".nav-dropdown").forEach(menu => {

        if (menu.dataset.listenerAdded === "true") return;

        menu.dataset.listenerAdded = "true";

        menu.addEventListener("toggle", () => {

            if (menu.open) {
                nav.querySelectorAll(".nav-dropdown").forEach(other => {
                    if (other !== menu) {
                        other.open = false;
                    }
                });
            }

        });
    });

    // 6. FOOTER LEGAL LINKS
    const footer = document.querySelector("footer");

    if (footer) {

        let footerLinks = footer.querySelector(".footer-legal-links");

        if (!footerLinks) {
            footerLinks = document.createElement("div");
            footerLinks.className = "footer-legal-links";

            footerLinks.style.display = "flex";
            footerLinks.style.flexWrap = "wrap";
            footerLinks.style.justifyContent = "center";
            footerLinks.style.gap = "18px";
            footerLinks.style.padding = "15px 10px";

            footer.appendChild(footerLinks);
        }

        const legalPages = [
            { href: "faq.html", text: "FAQs" },
            { href: "careers.html", text: "Careers" },
            { href: "privacy-policy.html", text: "Privacy Policy" },
            { href: "terms-of-use.html", text: "Terms of Use" }
        ];

        legalPages.forEach(page => {

            if (!linkExists(footerLinks, page.href)) {
                footerLinks.appendChild(
                    createLink(page.href, page.text)
                );
            }

        });
    }

});
