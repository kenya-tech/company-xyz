
// GOLDEN MARKETING
// Contact page functionality

const enquiryForm = document.getElementById("enquiryForm");

if (enquiryForm) {

    enquiryForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const organisation = document.getElementById("organisation").value.trim();
        const enquiryType = document.getElementById("enquiryType").value;
        const message = document.getElementById("message").value.trim();

        if (!fullName || !email || !enquiryType || !message) {
            alert("Please complete all required fields.");
            return;
        }

        const recipient = "info@goldenmarketing.co.ke";

        const subject = encodeURIComponent(
            "Golden Marketing Website Enquiry: " + enquiryType
        );

        const body = encodeURIComponent(
            "Name: " + fullName + "\n" +
            "Email: " + email + "\n" +
            "Organisation: " + (organisation || "Not provided") + "\n" +
            "Enquiry: " + enquiryType + "\n\n" +
            "Message:\n" + message
        );

        const mailtoLink =
            "mailto:" + recipient +
            "?subject=" + subject +
            "&body=" + body;

        window.location.href = mailtoLink;

    });

}
