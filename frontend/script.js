const API_URL = "http://localhost:4000";

/* ---------- REGISTER ---------- */
function register() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const msg = document.getElementById("msg");

    if (name === "" || email === "" || password === "") {
        msg.style.color = "red";
        msg.innerText = "All fields are required";
        return;
    }

    fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
    })
    .then(res => res.text())
    .then(data => {
        msg.innerText = data;
        msg.style.color = data.includes("successful") ? "green" : "red";
    });
}

/* ---------- LOGIN ---------- */
function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const msg = document.getElementById("msg");

    if (email === "" || password === "") {
        msg.style.color = "red";
        msg.innerText = "All fields are required";
        return;
    }

    fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(res => res.text())
    .then(data => {
        if (data === "Invalid credentials") {
            msg.style.color = "red";
            msg.innerText = data;
        } else {
            // Save user info
            const user = JSON.parse(data);
            localStorage.setItem("user", JSON.stringify(user));
            window.location.href = "vote.html";
        }
    });
}

/* ---------- LOAD CANDIDATES ---------- */
function loadCandidates() {
    const userStr = localStorage.getItem("user");

    if (!userStr) {
        window.location.href = "login.html";
        return;
    }

    const user = JSON.parse(userStr);

    const welcome = document.getElementById("welcome");
    const msg = document.getElementById("msg");
    const list = document.getElementById("candidates");

    if (welcome) {
    welcome.innerHTML = `Welcome, ${user.name} <span>👋</span>`;

}

    list.innerHTML = "";
    msg.innerText = "";

    fetch(`${API_URL}/candidates`)
    .then(res => res.json())
    .then(data => {
        data.forEach(c => {
            list.innerHTML += `
                <li>
                    ${c.name} (${c.party})
                    <button 
                        onclick="vote(${c.id})"
                        ${user.has_voted === 1 ? "disabled" : ""}
                    >
                        Vote
                    </button>
                </li>
            `;
        });

        if (user.has_voted === 1) {
            msg.innerText = "You have already voted. View results below.";
            msg.style.color = "green";
        }
    });
}



/* ---------- VOTE ---------- */
function vote(candidateId) {
    const user = JSON.parse(localStorage.getItem("user"));

    fetch(`${API_URL}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            user_id: user.id,
            candidate_id: candidateId
        })
    })
    .then(res => res.text())
    .then(data => {
        const msg = document.getElementById("msg");
        msg.innerText = data;
        msg.style.color = data.includes("successfully") ? "green" : "red";
    });
}

/* ---------- LOGOUT ---------- */
function logout() {
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

/* ---------- AUTO LOAD CANDIDATES ---------- */
if (window.location.pathname.includes("vote.html")) {
    loadCandidates();
}

/* ---------- LOAD RESULTS ---------- */
function loadResults() {
    fetch(`${API_URL}/results`)
    .then(res => res.json())
    .then(data => {

        const container = document.getElementById("results");

        if (!container) {
            console.error("Results container not found");
            return;
        }

        container.innerHTML = "";

        if (data.length === 0) {
            container.innerHTML = "<p>No votes cast yet</p>";
            return;
        }

        const totalVotes = data.reduce((sum, r) => sum + r.votes, 0);

        data.forEach(r => {
            const percent = totalVotes === 0
                ? 0
                : Math.round((r.votes / totalVotes) * 100);

            const div = document.createElement("div");
            div.className = "result-card";

            div.innerHTML = `
                <strong>${r.name} (${r.party})</strong>
                <div class="progress-container">
                    <div class="progress-bar"></div>
                </div>
                <div class="vote-count">
                    Votes: ${r.votes} (${percent}%)
                </div>
            `;

            container.appendChild(div);

            setTimeout(() => {
                div.querySelector(".progress-bar").style.width = percent + "%";
            }, 100);
        });
    })
    .catch(err => {
        console.error("Error loading results:", err);
    });
}

/* ---------- AUTO LOAD RESULTS ---------- */
if (window.location.pathname.includes("results.html")) {
    loadResults();
}

function goBack() {
    window.location.href = "vote.html";
}
