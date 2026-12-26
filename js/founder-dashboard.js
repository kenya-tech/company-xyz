import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp,
    getDoc,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $ = (id) => document.getElementById(id);

$("dashboardYear").textContent = new Date().getFullYear();

let currentUser = null;
let unsubscribeListeners = [];

function showError(message) {
    alert(message);
}

function clearListeners() {
    unsubscribeListeners.forEach(unsubscribe => unsubscribe());
    unsubscribeListeners = [];
}

function listenToRecords(collectionName, containerId, countId) {
    const recordsRef = collection(db, collectionName);
    const recordsQuery = query(recordsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(recordsQuery, (snapshot) => {
        const container = $(containerId);

        container.replaceChildren();

        $(countId).textContent = snapshot.size;

        if (snapshot.empty) {
            const empty = document.createElement("div");
            empty.className = "empty-record";
            empty.textContent = "No records added yet.";
            container.appendChild(empty);
            return;
        }

        snapshot.forEach((record) => {
            const data = record.data();

            const card = document.createElement("article");
            card.className = "record-card";

            const content = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent = data.name || data.title || "Untitled";

            const description = document.createElement("p");
            description.textContent = data.description || data.content || "";

            content.appendChild(heading);
            content.appendChild(description);

            if (data.status) {
                const status = document.createElement("span");
                status.className = "record-meta";
                status.textContent = data.status;
                content.appendChild(status);
            }

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-record";
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async () => {
                const confirmed = window.confirm(
                    "Are you sure you want to delete this record?"
                );

                if (!confirmed) return;

                try {
                    await deleteDoc(doc(db, collectionName, record.id));
                } catch (error) {
                    console.error(error);
                    showError("Could not delete this record.");
                }
            });

            card.appendChild(content);
            card.appendChild(deleteButton);

            container.appendChild(card);
        });

    }, (error) => {
        console.error(`Error loading ${collectionName}:`, error);
        $(containerId).textContent = "Unable to load records.";
    });

    unsubscribeListeners.push(unsubscribe);
}

async function saveRecord(collectionName, data) {
    try {
        await addDoc(collection(db, collectionName), {
            ...data,
            createdAt: serverTimestamp(),
            createdBy: currentUser.uid
        });

        return true;

    } catch (error) {
        console.error(error);
        showError("Unable to save. Check your Firebase setup and security rules.");
        return false;
    }
}

function connectForm(formId, collectionName, getData) {
    $(formId).addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = event.submitter;
        const originalText = button.textContent;

        button.disabled = true;
        button.textContent = "Saving...";

        try {
            const data = getData();

            const saved = await saveRecord(collectionName, data);

            if (saved) {
                event.target.reset();
            }

        } finally {
            button.disabled = false;
            button.textContent = originalText;
        }
    });
}

function startDashboard() {
    listenToRecords("services", "servicesList", "serviceCount");
    listenToRecords("projects", "projectsList", "projectCount");
    listenToRecords("portfolio", "portfolioList", "portfolioCount");
    listenToRecords("companyNotes", "notesList", "noteCount");

    connectForm("serviceForm", "services", () => ({
        name: $("serviceName").value.trim(),
        description: $("serviceDescription").value.trim()
    }));

    connectForm("projectForm", "projects", () => ({
        name: $("projectName").value.trim(),
        description: $("projectDescription").value.trim(),
        status: $("projectStatus").value
    }));

    connectForm("portfolioForm", "portfolio", () => ({
        name: $("portfolioName").value.trim(),
        description: $("portfolioDescription").value.trim(),
        status: $("portfolioStatus").value
    }));

    connectForm("noteForm", "companyNotes", () => ({
        title: $("noteTitle").value.trim(),
        content: $("noteContent").value.trim()
    }));
}

onAuthStateChanged(auth, async (user) => {
    clearListeners();

    if (!user) {
        window.location.replace("founder-login.html");
        return;
    }

    try {
        const founderRef = doc(db, "founders", user.uid);
        const founderSnapshot = await getDoc(founderRef);

        if (
            !founderSnapshot.exists() ||
            founderSnapshot.data().role !== "founder"
        ) {
            await signOut(auth);
            window.location.replace("founder-login.html");
            return;
        }

        currentUser = user;
        $("founderEmailDisplay").textContent = user.email || "Founder";

        startDashboard();

    } catch (error) {
        console.error(error);
        alert("Could not verify founder access. Please try again.");
        await signOut(auth);
        window.location.replace("founder-login.html");
    }
});

$("logoutButton").addEventListener("click", async () => {
    clearListeners();

    try {
        await signOut(auth);
        window.location.replace("founder-login.html");
    } catch (error) {
        console.error(error);
        showError("Unable to sign out. Please try again.");
    }
});
