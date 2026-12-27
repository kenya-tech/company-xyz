
/* =========================================================
   GOLDEN MARKETING
   CORPORATE NAVIGATION SYSTEM
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const nav = document.getElementById("navLinks");

    if (!nav) return;

    function linkExists(container, href) {
        return [...container.querySelectorAll("a")]
            .some(link => link.getAttribute("href") === href);
    }

    function createLink(href, text) {
        const link = document.createElement("a");

        link.href = href;
        link.textContent = text;

        return link;
    }

    function createDropdown(className, label, links) {

        let menu = nav.querySelector("." + className);

        if (menu) return menu;

        menu = document.createElement("details");
        menu.className = "nav-dropdown " + className;

        const summary = document.createElement("summary");
        summary.textContent = label;

        const dropdown = document.createElement("div");
        dropdown.className = "dropdown-menu";

        links.forEach(item => {
            dropdown.appendChild(
                createLink(item.href, item.text)
            );
        });

        menu.append(summary, dropdown);

        return menu;
    }

    /* COMPANY MENU */

    const companyMenu = createDropdown(
        "company-dropdown",
        "Company",
        [
            {
                href: "about.html",
                text: "About Us"
            },
            {
                href: "leadership.html",
                text: "Leadership & Governance"
            },
            {
                href: "departments.html",
                text: "Departments"
            }
        ]
    );

    if (!companyMenu.parentElement) {

        const servicesLink = [
            ...nav.querySelectorAll("a")
        ].find(link =>
            link.getAttribute("href") === "services.html"
        );

        if (servicesLink) {
            servicesLink.after(companyMenu);
        } else {
            nav.appendChild(companyMenu);
        }
    }

    /* OUR WORK MENU */

    const workMenu = createDropdown(
        "work-dropdown",
        "Our Work",
        [
            {
                href: "projects.html",
                text: "Projects"
            },
            {
                href: "portfolio.html",
                text: "Portfolio"
            }
        ]
    );

    if (!workMenu.parentElement) {

        const approachLink = [
            ...nav.querySelectorAll("a")
        ].find(link =>
            link.textContent.trim().includes("Our Approach")
        );

        if (approachLink) {
            approachLink.before(workMenu);
        } else {
            nav.appendChild(workMenu);
        }
    }

    /* ADDITIONAL NAVIGATION LINKS */

    const additionalLinks = [
        {
            href: "careers.html",
            text: "Careers"
        },
        {
            href: "faq.html",
            text: "FAQs"
        }
    ];

    additionalLinks.forEach(item => {

        if (!linkExists(nav, item.href)) {
            nav.appendChild(
                createLink(item.href, item.text)
            );
        }

    });

    /* CLOSE OTHER DROPDOWNS */

    nav.querySelectorAll(".nav-dropdown").forEach(menu => {

        menu.addEventListener("toggle", () => {

            if (!menu.open) return;

            nav.querySelectorAll(".nav-dropdown").forEach(other => {

                if (other !== menu) {
                    other.open = false;
                }

            });

        });

    });

    /* FOOTER LINKS */

    const footer = document.querySelector("footer");

    if (footer) {

        let footerLinks = footer.querySelector(
            ".footer-legal-links"
        );

        if (!footerLinks) {

            footerLinks = document.createElement("div");
            footerLinks.className = "footer-legal-links";

            footerLinks.style.display = "flex";
            footerLinks.style.flexWrap = "wrap";
            footerLinks.style.justifyContent = "center";
            footerLinks.style.gap = "18px";
            footerLinks.style.padding = "18px 10px";

            footer.appendChild(footerLinks);

        }

        const legalPages = [
            {
                href: "faq.html",
                text: "FAQs"
            },
            {
                href: "careers.html",
                text: "Careers"
            },
            {
                href: "privacy-policy.html",
                text: "Privacy Policy"
            },
            {
                href: "terms-of-use.html",
                text: "Terms of Use"
            }
        ];

        legalPages.forEach(item => {

            if (!linkExists(footerLinks, item.href)) {

                footerLinks.appendChild(
                    createLink(item.href, item.text)
                );

            }

        });

    }

});
