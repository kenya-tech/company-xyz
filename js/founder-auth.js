
import { auth, db } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const loginForm = document.getElementById("founderLoginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

function showMessage(message, success = false) {
    loginMessage.textContent = message;
    loginMessage.style.color = success ? "#087b54" : "#b23b3b";
}

async function isAuthorisedFounder(user) {
    const founderRef = doc(db, "founders", user.uid);
    const founderSnapshot = await getDoc(founderRef);

    return founderSnapshot.exists() &&
        founderSnapshot.data().role === "founder";
}

onAuthStateChanged(auth, async (user) => {
    if (!user) return;

    try {
        const authorised = await isAuthorisedFounder(user);

        if (authorised) {
            window.location.replace("founder-dashboard.html");
        } else {
            await signOut(auth);
            showMessage("This account is not authorised for founder access.");
        }
    } catch (error) {
        console.error(error);
        showMessage("Unable to verify founder access. Check your connection.");
    }
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("founderEmail").value.trim();
    const password = document.getElementById("founderPassword").value;

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";
    showMessage("");

    try {
        const credentials = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        const authorised = await isAuthorisedFounder(credentials.user);

        if (!authorised) {
            await signOut(auth);
            showMessage("Access denied. This account is not an authorised founder.");
            return;
        }

        window.location.replace("founder-dashboard.html");

    } catch (error) {
        console.error(error);

        const messages = {
            "auth/invalid-credential":
                "Incorrect email or password.",
            "auth/too-many-requests":
                "Too many attempts. Please try again later.",
            "auth/invalid-email":
                "Enter a valid email address.",
            "auth/network-request-failed":
                "Network error. Check your internet connection."
        };

        showMessage(
            messages[error.code] ||
            "Sign-in failed. Please check your details and try again."
        );

    } finally {
        loginButton.disabled = false;
        loginButton.innerHTML = "Sign In <span>↗</span>";
    }
});
