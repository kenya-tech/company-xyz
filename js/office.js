
import { auth, db } from "./firebase-config.js";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
  where
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $ = id => document.getElementById(id);

const state = {
  user: null,
  role: null,
  permissions: [],
  employees: [],
  departments: [],
  page: "overview"
};

const roleNames = {
  founder: "Founder",
  ceo: "Chief Executive Officer",
  hr: "Human Resources",
  finance: "Finance",
  manager: "Department Manager",
  staff: "Employee"
};

const can = permission =>
  state.role === "founder" || state.permissions.includes(permission);

function notify(message, error = false) {
  const el = $("notice");
  el.textContent = message;
  el.style.background = error ? "#fff0f0" : "";
  el.classList.add("show");

  window.setTimeout(() => {
    el.classList.remove("show");
  }, 5500);
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function requirePermission(permission) {
  if (!can(permission)) {
    notify("Your account does not have permission to perform this action.", true);
    return false;
  }

  return true;
}

async function addRecord(name, data) {
  await addDoc(collection(db, name), {
    ...data,
    createdAt: serverTimestamp(),
    createdBy: state.user.uid
  });
}

async function loadCollection(name, sort = "createdAt") {
  const q = query(
    collection(db, name),
    orderBy(sort, "desc")
  );

  const snap = await getDocs(q);

  return snap.docs.map(d => ({
    id: d.id,
    ...d.data()
  }));
}

function showPage(page) {
  state.page = page;

  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("active", p.id === `page-${page}`);
  });

  document.querySelectorAll(".nav-item").forEach(b => {
    b.classList.toggle("active", b.dataset.page === page);
  });

  const labels = {
    overview: "Executive overview",
    employees: "People & HR",
    departments: "Departments",
    leave: "Leave & requests",
    payroll: "Payroll register",
    tasks: "Tasks & operations",
    recruitment: "Recruitment",
    policies: "Policies & governance"
  };

  $("pageTitle").textContent = labels[page] || "Company office";
}

function applyRoleUI() {
  document.querySelectorAll(".nav-item").forEach(b => {
    const p = b.dataset.page;

    const map = {
      employees: "hr_view",
      departments: "department_view",
      leave: "leave_view",
      payroll: "payroll_view",
      tasks: "task_view",
      recruitment: "recruitment_view",
      policies: "policy_view"
    };

    b.hidden = Boolean(
      map[p] &&
      !can(map[p]) &&
      !(p === "leave" && can("leave_create"))
    );
  });

  $("sideRole").textContent = roleNames[state.role] || "Employee";
}

function renderRecords(containerId, items, kind) {
  const root = $(containerId);
  root.replaceChildren();

  if (!items.length) {
    root.innerHTML = '<p class="muted">No records available.</p>';
    return;
  }

  for (const item of items) {
    const div = document.createElement("article");
    div.className = "record";

    const main = document.createElement("div");

    const h = document.createElement("h3");
    h.textContent =
      item.fullName ||
      item.name ||
      item.title ||
      item.position ||
      item.employeeName ||
      item.type ||
      "Record";

    const p = document.createElement("p");

    const details = {
      employee: [
        item.jobTitle,
        item.department,
        item.email,
        item.status
      ].filter(Boolean).join(" · "),

      department:
        item.purpose || `Department head: ${item.head || "Not assigned"}`,

      leave: [
        item.type,
        item.startDate,
        item.endDate,
        item.reason
      ].filter(Boolean).join(" · "),

      payroll: [
        item.period,
        `Gross KES ${item.gross}`,
        `Deductions KES ${item.deductions}`,
        `Net KES ${item.net}`
      ].join(" · "),

      task: [
        item.department,
        item.assignee,
        item.dueDate,
        item.description
      ].filter(Boolean).join(" · "),

      recruitment: [
        item.department,
        item.type,
        item.summary
      ].filter(Boolean).join(" · "),

      policy: [
        item.category,
        `Version ${item.version}`,
        item.summary
      ].filter(Boolean).join(" · ")
    };

    p.textContent = details[kind] || "";

    const meta = document.createElement("small");
    meta.textContent =
      item.status ||
      item.createdAt?.toDate?.().toLocaleDateString?.() ||
      "Recorded";

    main.append(h, p, meta);
    div.append(main);

    if (kind === "task" && can("task_manage")) {
      const actions = document.createElement("div");
      actions.className = "record-actions";

      ["Open", "In progress", "Completed"].forEach(status => {
        const b = document.createElement("button");
        b.textContent = status;
        b.onclick = () => changeStatus("tasks", item.id, status);
        actions.append(b);
      });

      div.append(actions);
    }

    if (
      kind === "leave" &&
      can("leave_approve") &&
      item.status === "Pending"
    ) {
      const actions = document.createElement("div");
      actions.className = "record-actions";

      ["Approved", "Declined"].forEach(status => {
        const b = document.createElement("button");
        b.textContent = status;
        b.onclick = () =>
          changeStatus("leaveRequests", item.id, status);

        actions.append(b);
      });

      div.append(actions);
    }

    root.append(div);
  }
}

async function changeStatus(collectionName, id, status) {
  try {
    await updateDoc(doc(db, collectionName, id), {
      status,
      reviewedBy: state.user.uid,
      reviewedAt: serverTimestamp()
    });

    notify(`Record updated: ${status}.`);
    await refreshPage(state.page);

  } catch (e) {
    console.error(e);
    notify("Could not update this record. Check permissions.", true);
  }
}

async function refreshPage(page) {
  try {
    if (page === "overview") {
      const jobs = [
        can("hr_view")
          ? loadCollection("employees")
          : Promise.resolve(null),

        can("department_view")
          ? loadCollection("departments")
          : Promise.resolve(null),

        can("task_view")
          ? loadCollection("tasks")
          : Promise.resolve(null),

        can("leave_view")
          ? loadCollection("leaveRequests")
          : Promise.resolve(null)
      ];

      const [employees, depts, tasks, leaves] =
        await Promise.all(jobs);

      $("statEmployees").textContent =
        employees ? employees.length : "—";

      $("statDepartments").textContent =
        depts ? depts.length : "—";

      $("statTasks").textContent =
        tasks ? tasks.filter(x => x.status !== "Completed").length : "—";

      $("statRequests").textContent =
        leaves ? leaves.filter(x => x.status === "Pending").length : "—";

      if (employees) state.employees = employees;
      if (depts) state.departments = depts;
    }

    if (page === "employees") {
      if (!can("hr_view")) {
        return notify("HR access is restricted.", true);
      }

      state.employees = await loadCollection("employees");

      renderRecords("employeeList", state.employees, "employee");

      $("employeeDepartment").innerHTML =
        state.departments.map(x =>
          `<option>${safe(x.name)}</option>`
        ).join("");
    }

    if (page === "departments") {
      if (!can("department_view")) {
        return notify("Department access is restricted.", true);
      }

      state.departments = await loadCollection("departments");

      renderRecords(
        "departmentList",
        state.departments,
        "department"
      );
    }

    if (page === "leave") {
      if (!can("leave_view") && !can("leave_create")) {
        return notify("Leave access is restricted.", true);
      }

      let items;

      if (can("leave_view")) {
        items = await loadCollection("leaveRequests");
      } else {
        const mine = await getDocs(
          query(
            collection(db, "leaveRequests"),
            where("requesterUid", "==", state.user.uid)
          )
        );

        items = mine.docs.map(d => ({
          id: d.id,
          ...d.data()
        }));
      }

      renderRecords("leaveList", items, "leave");
    }

    if (page === "payroll") {
      if (!can("payroll_view")) {
        return notify("Payroll access is restricted.", true);
      }

      const [items, employees] = await Promise.all([
        loadCollection("payrollRecords"),
        loadCollection("employees")
      ]);

      $("payrollEmployee").innerHTML =
        employees.map(e =>
          `<option value="${safe(e.id)}">${safe(e.fullName)}</option>`
        ).join("");

      renderRecords(
        "payrollList",
        items.map(x => ({
          ...x,
          employeeName:
            employees.find(e => e.id === x.employeeId)?.fullName ||
            "Employee"
        })),
        "payroll"
      );
    }

    if (page === "tasks") {
      if (!can("task_view")) {
        return notify("Task access is restricted.", true);
      }

      const items = await loadCollection("tasks");

      renderRecords("taskList", items, "task");

      $("taskDepartment").innerHTML =
        state.departments.map(x =>
          `<option>${safe(x.name)}</option>`
        ).join("");
    }

    if (page === "recruitment") {
      if (!can("recruitment_view")) {
        return notify("Recruitment access is restricted.", true);
      }

      const items = await loadCollection("vacancies");

      renderRecords("recruitmentList", items, "recruitment");

      $("vacancyDepartment").innerHTML =
        state.departments.map(x =>
          `<option>${safe(x.name)}</option>`
        ).join("");
    }

    if (page === "policies") {
      if (!can("policy_view")) {
        return notify("Governance access is restricted.", true);
      }

      renderRecords(
        "policyList",
        await loadCollection("policies"),
        "policy"
      );
    }

  } catch (e) {
    console.error(e);

    notify(
      "Unable to load this section. Check Firebase configuration and Firestore rules.",
      true
    );
  }
}

function bindForm(
  id,
  collectionName,
  permission,
  transform = x => x,
  success = "Record saved."
) {
  const form = $(id);

  form.addEventListener("submit", async ev => {
    ev.preventDefault();

    if (!requirePermission(permission)) return;

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;

    try {
      const data = transform(formData(form));

      await addRecord(collectionName, data);

      form.reset();

      notify(success);

      await refreshPage(state.page);

    } catch (e) {
      console.error(e);

      notify(
        "Could not save the record. Check your access and Firestore rules.",
        true
      );

    } finally {
      button.disabled = false;
    }
  });
}

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function bindForms() {
  bindForm(
    "employeeForm",
    "employees",
    "employee_manage",
    x => ({
      ...x,
      employmentStatus: x.status,
      status: x.status
    }),
    "Employee record created."
  );

  bindForm(
    "departmentForm",
    "departments",
    "department_manage",
    x => x,
    "Department created."
  );

  bindForm(
    "leaveForm",
    "leaveRequests",
    "leave_create",
    x => ({
      ...x,
      status: "Pending",
      requesterUid: state.user.uid,
      requesterEmail: state.user.email
    }),
    "Your request has been submitted."
  );

  bindForm(
    "payrollForm",
    "payrollRecords",
    "payroll_manage",
    x => ({
      ...x,
      gross: Number(x.gross),
      deductions: Number(x.deductions),
      net: Number(x.net)
    }),
    "Payroll record saved."
  );

  bindForm(
    "taskForm",
    "tasks",
    "task_manage",
    x => ({
      ...x,
      status: "Open"
    }),
    "Task created."
  );

  bindForm(
    "recruitmentForm",
    "vacancies",
    "recruitment_manage",
    x => x,
    "Vacancy record saved."
  );

  bindForm(
    "policyForm",
    "policies",
    "policy_manage",
    x => x,
    "Policy record saved."
  );

  $("employeeSearch").addEventListener("input", e => {
    const term = e.target.value.toLowerCase();

    renderRecords(
      "employeeList",
      state.employees.filter(x =>
        [
          x.fullName,
          x.email,
          x.jobTitle,
          x.department
        ].join(" ").toLowerCase().includes(term)
      ),
      "employee"
    );
  });
}

function startApp(profile) {
  state.role = profile.role;
  state.permissions = profile.permissions || [];

  $("loginView").classList.add("hidden");
  $("appView").classList.remove("hidden");

  const label =
    state.user.displayName ||
    state.user.email ||
    "Team member";

  $("sideUser").textContent = label;
  $("topUser").textContent = label;

  $("avatar").textContent =
    label.charAt(0).toUpperCase();

  $("topRole").textContent =
    roleNames[state.role] || state.role;

  $("year").textContent = new Date().getFullYear();

  applyRoleUI();
  bindForms();

  document.querySelectorAll(".nav-item").forEach(b => {
    b.addEventListener("click", () => {
      showPage(b.dataset.page);
      refreshPage(b.dataset.page);
    });
  });

  showPage("overview");
  refreshPage("overview");
}

$("loginForm").addEventListener("submit", async e => {
  e.preventDefault();

  const button = e.target.querySelector("button");

  button.disabled = true;
  $("loginMessage").textContent = "Signing in…";

  try {
    await signInWithEmailAndPassword(
      auth,
      $("loginEmail").value.trim(),
      $("loginPassword").value
    );

  } catch (err) {
    console.error(err);

    $("loginMessage").textContent =
      "Sign-in failed. Check your email, password and connection.";

  } finally {
    button.disabled = false;
  }
});

$("logoutButton").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async user => {
  if (!user) {
    state.user = null;

    $("appView").classList.add("hidden");
    $("loginView").classList.remove("hidden");

    return;
  }

  state.user = user;

  try {
    const snap = await getDoc(doc(db, "roles", user.uid));

    if (!snap.exists() || snap.data().active !== true) {
      await signOut(auth);

      $("loginMessage").textContent =
        "This account has not been assigned an active company role. Contact the founder.";

      return;
    }

    startApp(snap.data());

  } catch (e) {
    console.error(e);

    await signOut(auth);

    $("loginMessage").textContent =
      "Could not verify your company access. Check Firestore setup.";
  }
});
