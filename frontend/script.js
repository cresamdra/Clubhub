let currentRole = null;
const ADMIN_PASSWORD = "12345678";

/* CALENDAR STATE */
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

/* LOGIN USER */
function loginUser() {
  const email = document.getElementById("userEmail").value;

  if (!email) {
    alert("Enter email");
    return;
  }

  currentRole = "user";

  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  document.getElementById("userName").textContent = email;

  updateNotifBadge();
  loadActivities();
}

/* ADMIN */
function loginAdmin() {
  const pass = document.getElementById("adminPass").value;

  if (pass !== ADMIN_PASSWORD) {
    alert("Wrong admin password");
    return;
  }

  currentRole = "admin";

  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  const btn = document.querySelector(".request-btn");
if (btn) btn.remove();
  updateNotifBadge();
  loadActivities();
}

/* LOGOUT */
function logout() {
  location.reload();
}

/* STORAGE */
function getActivities() {
  return JSON.parse(localStorage.getItem("activities")) || [];
}

function saveActivities(data) {
  localStorage.setItem("activities", JSON.stringify(data));
}

/* SUBMIT */
let editId = null; // 🔥 ADD SA TAAS NG FILE

function submitActivity() {
  const title = document.getElementById("title").value;
  const date = document.getElementById("date").value;
  const location = document.getElementById("location").value;
  const description = document.getElementById("description").value;

  if (!title || !date || !location || !description) {
    alert("Fill all fields");
    return;
  }

  let acts = getActivities();

  if (editId) {
    // 🔥 UPDATE EXISTING
    acts = acts.map(a =>
      a.id === editId
        ? { ...a, title, date, location, description, status: "pending" }
        : a
    );

    addNotif("✏️ Activity updated");
    editId = null;

  } else {
    // 🔥 NEW
    acts.push({
      id: Date.now(),
      title,
      date,
      location,
      description,
      status: "pending"
    });

    addNotif("✏️ New activity request submitted");
  }

  saveActivities(acts);

  // CLEAR
  document.getElementById("title").value = "";
  document.getElementById("date").value = "";
  document.getElementById("location").value = "";
  document.getElementById("description").value = "";

  closeRequestForm();
  loadActivities();
}
/* LOAD ACTIVITIES (FIXED) */
function loadActivities() {
  const pending = document.getElementById("pendingList");
  const approved = document.getElementById("approvedList");

  pending.innerHTML = "";
  approved.innerHTML = "";

  const acts = getActivities();

  acts.forEach(a => {

    const div = document.createElement("div");
    div.className = "activity-card";

    div.innerHTML = `
      <b>${a.title}</b><br>
      ${a.date}<br>
      ${a.location}<br>
      ${a.description}<br>
      ${a.status === "revision" ? `<span style="color:orange;">(For Revision)</span><br>` : ""}
      ${a.comment ? `<i>Admin: ${a.comment}</i><br>` : ""}
    `;

    // 🔥 USER CAN EDIT IF REVISION
    if (currentRole === "user" && a.status === "revision") {
      div.innerHTML += `
        <button onclick="editActivity(${a.id})">✏️ Edit</button>
      `;
    }

    // 🔥 ADMIN CONTROLS
    if (currentRole === "admin" && a.status === "pending") {
      div.innerHTML += `
        <textarea id="comment-${a.id}" placeholder="Write comment..."></textarea>
        <div class="admin-actions">
          <button onclick="approve(${a.id})">✔ Accept</button>
          <button onclick="reject(${a.id})">❌ Reject</button>
          <button onclick="revision(${a.id})">✏️ Revision</button>
        </div>
      `;
    }

    // 🔥 FIX: pending + revision BOTH SHOW HERE
    if (a.status === "pending" || a.status === "revision") {
      pending.appendChild(div);
    }

    if (a.status === "approved") {

  // 🔥 ADMIN DELETE BUTTON
  if (currentRole === "admin") {
    div.innerHTML += `
      <button onclick="deleteActivity(${a.id})" style="background:red;color:white;">
        🗑 Delete
      </button>
    `;
  }

  approved.appendChild(div);
}

  });
}

/* STATUS UPDATE */
function updateStatus(id, status, notifMsg) {
  let acts = getActivities();

  acts = acts.map(a => {
    if (a.id === id) {
      const comment = document.getElementById(`comment-${id}`).value;
      return { ...a, status, comment };
    }
    return a;
  });

  saveActivities(acts);
  addNotif(notifMsg);
  loadActivities();
}

function approve(id) {
  updateStatus(id, "approved", "✔️ Approved");
}

function reject(id) {
  updateStatus(id, "rejected", "❌ Rejected");
}

function revision(id) {
  updateStatus(id, "revision", "✏️ Needs revision");
}

/* NOTIFICATIONS */
function getNotifications() {
  return JSON.parse(localStorage.getItem("notifications")) || [];
}

function saveNotifications(data) {
  localStorage.setItem("notifications", JSON.stringify(data));
}

function addNotif(message) {
  let notif = getNotifications();

  notif.push({
    message,
    time: timeAgo(new Date()),
    seen: false // 🔥 FIXED (may comma na)
  });

  saveNotifications(notif);
  updateNotifBadge();
}

function updateNotifBadge() {
  const badge = document.getElementById("notifBadge");
  const notif = getNotifications();

  const unread = notif.filter(n => !n.seen).length;

  badge.textContent = unread > 0 ? unread : "";
}

function toggleNotifications() {
  const list = document.getElementById("notifList");
  const notifications = getNotifications();

  list.innerHTML = `
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
    <strong>Notifications</strong>
    <button onclick="clearNotifications()" style="background:#ef4444;color:white;border:none;padding:4px 8px;border-radius:6px;cursor:pointer;">
      Clear
    </button>
  </div>
`;

  if (notifications.length === 0) {
    list.innerHTML = "<p>No notifications</p>";
  } else {
    notifications.slice().reverse().forEach(n => {
      const div = document.createElement("div");
      div.className = "notif-item";

      div.innerHTML = `
        <div>${n.message}</div>
        <small>${n.time}</small>
      `;

      list.appendChild(div);
    });
  }

  list.classList.toggle("hidden");

// 🔥 MARK ALL AS SEEN PAG BINUKSAN
if (!list.classList.contains("hidden")) {
  let notif = getNotifications();

  notif = notif.map(n => ({ ...n, seen: true }));

  saveNotifications(notif);
  updateNotifBadge();
}
}

/* TIME */
function timeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return Math.floor(seconds / 60) + " mins ago";
  if (seconds < 86400) return Math.floor(seconds / 3600) + " hrs ago";

  return Math.floor(seconds / 86400) + " days ago";
}

/* CLICK OUTSIDE */
document.addEventListener("click", function(e) {
  const notif = document.getElementById("notifList");
  const btn = document.querySelector(".notification-container");

  if (!btn.contains(e.target)) {
    notif.classList.add("hidden");
  }
});

/* CALENDAR */
function toggleCalendar() {
  const modal = document.getElementById("calendarModal");
  modal.classList.toggle("hidden");
  loadCalendar();
}

function loadCalendar() {
  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  const header = document.createElement("div");
  header.style.gridColumn = "span 7";
  header.style.textAlign = "center";
  header.style.fontWeight = "bold";

  header.innerHTML = `
    <button onclick="prevMonth()">⬅</button>
    ${currentMonth + 1} / ${currentYear}
    <button onclick="nextMonth()">➡</button>
  `;

  grid.appendChild(header);

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const days = new Date(currentYear, currentMonth + 1, 0).getDate();

  const acts = getActivities();

  for (let i = 0; i < firstDay; i++) {
    grid.appendChild(document.createElement("div"));
  }

  for (let d = 1; d <= days; d++) {
    const cell = document.createElement("div");
    cell.className = "calendar-cell";
    cell.innerHTML = `<b>${d}</b>`;

    acts.forEach(a => {
      if (
        new Date(a.date).toDateString() ===
        new Date(currentYear, currentMonth, d).toDateString() &&
        a.status === "approved"
      ) {
        const e = document.createElement("div");
e.className = "calendar-event";
e.textContent = "• " + a.title;

// 👉 ITO YUNG IMPORTANT PART
e.onclick = () => {
  showEventDetails(a);
};

cell.appendChild(e);
      }
    });

    grid.appendChild(cell);
  }
}

function prevMonth() {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  loadCalendar();
}

function nextMonth() {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  loadCalendar();
}

/* HISTORY */
function toggleHistory() {
  const modal = document.getElementById("historyModal");
  modal.classList.toggle("hidden");
  loadHistory();
}

function loadHistory() {
  const list = document.getElementById("historyList");
  list.innerHTML = "";

  const acts = getActivities();

  const history = acts.filter(a =>
  isPast(a.date) ||
  a.status === "rejected" ||
  a.status === "revision" ||
  a.status === "deleted"
);
  if (history.length === 0) {
    list.innerHTML = "<p>No history yet</p>";
    return;
  }

  history.forEach(a => {
    const div = document.createElement("div");
    div.className = "activity-card";

    let statusText = "";

    if (a.status === "approved") statusText = "✔ Finished";
    if (a.status === "rejected") statusText = "❌ Rejected";
    if (a.status === "revision") statusText = "✏️ For Revision";
    if (a.status === "deleted") statusText = "🗑 Deleted by Admin";

    div.innerHTML = `
      <b>${a.title}</b><br>
      ${a.date}<br>
      ${a.location}<br>
      <span style="font-weight:bold;">${statusText}</span><br>
      ${a.comment ? `<i>Admin: ${a.comment}</i>` : ""}
    `;

    list.appendChild(div);
  });
}

/* DATE CHECK */
function isPast(date) {
  const today = new Date();
  const eventDate = new Date(date);

  today.setHours(0,0,0,0);
  eventDate.setHours(0,0,0,0);

  return eventDate < today;
}
/* MODAL */
function openRequestForm() {
  document.getElementById("requestModal").classList.remove("hidden");
}

function closeRequestForm() {
  document.getElementById("requestModal").classList.add("hidden");
}

/* SWITCH */
function switchToAdmin() {
  document.getElementById("userLogin").classList.add("hidden");
  document.getElementById("adminLogin").classList.remove("hidden");
}

function switchToUser() {
  document.getElementById("adminLogin").classList.add("hidden");
  document.getElementById("userLogin").classList.remove("hidden");
}

function editActivity(id) {
  const acts = getActivities();
  const act = acts.find(a => a.id === id);

  document.getElementById("title").value = act.title;
  document.getElementById("date").value = act.date;
  document.getElementById("location").value = act.location;
  document.getElementById("description").value = act.description;

  editId = id;

  openRequestForm();
}

function deleteActivity(id) {
  let acts = getActivities();

  acts = acts.map(a =>
    a.id === id ? { ...a, status: "deleted" } : a
  );

  saveActivities(acts);

  addNotif("🗑 Activity deleted by admin");

  loadActivities();
}

function showEventDetails(a) {
  document.getElementById("eventTitle").textContent = a.title;
  document.getElementById("eventDate").textContent = "📅 " + a.date;
  document.getElementById("eventLocation").textContent = "📍 " + a.location;
  document.getElementById("eventDesc").textContent = "📝 " + a.description;

  document.getElementById("eventModal").classList.remove("hidden");
}

function closeEventModal() {
  document.getElementById("eventModal").classList.add("hidden");
}

function clearNotifications() {
  localStorage.removeItem("notifications");
  updateNotifBadge();

  const list = document.getElementById("notifList");
  list.innerHTML = "<p>No notifications</p>";
}

fetch('http://localhost:3000/api/message')
  .then(res => res.json())
  .then(data => {
    console.log(data);
    // Display sa page
    const messageDiv = document.getElementById('message');
    if(messageDiv) messageDiv.textContent = data.message;
  })
  .catch(err => console.error(err));