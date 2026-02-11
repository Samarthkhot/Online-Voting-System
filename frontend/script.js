const API_URL = "http://localhost:4000";

// 🔴 Change to false when backend is deployed
const DEMO_MODE = true;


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

    if (DEMO_MODE) {
        let users = JSON.parse(localStorage.getItem("users")) || [];

        if (users.find(u => u.email === email)) {
            msg.style.color = "red";
            msg.innerText = "User already exists";
            return;
        }

        users.push({
            id: Date.now(),
            name,
            email,
            password,
            has_voted: 0
        });

        localStorage.setItem("users", JSON.stringify(users));
        msg.style.color = "green";
        msg.innerText = "Registration successful (Demo Mode)";
        return;
    }

    /*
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
    */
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

    if (DEMO_MODE) {
        const users = JSON.parse(localStorage.getItem("users")) || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            msg.style.color = "red";
            msg.innerText = "Invalid credentials";
            return;
        }

        localStorage.setItem("user", JSON.stringify(user));
        window.location.href = "vote.html";
        return;
    }

    /*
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
            const user = JSON.parse(data);
            localStorage.setItem("user", JSON.stringify(user));
            window.location.href = "vote.html";
        }
    });
    */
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
        welcome.innerHTML = `Welcome, ${user.name} 👋`;
    }

    list.innerHTML = "";
    msg.innerText = "";

    if (DEMO_MODE) {
        const candidates = [
            { id: 1, name: "Alice", party: "Party A" },
            { id: 2, name: "Bob", party: "Party B" },
            { id: 3, name: "Charlie", party: "Party C" }
        ];

        candidates.forEach(c => {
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
            msg.innerText = "You have already voted.";
            msg.style.color = "green";
        }

        return;
    }

    /*
    fetch(`${API_URL}/candidates`)
    .then(res => res.json())
    .then(data => { ... });
    */
}


/* ---------- VOTE ---------- */
function vote(candidateId) {
    const user = JSON.parse(localStorage.getItem("user"));

    if (DEMO_MODE) {
        let votes = JSON.parse(localStorage.getItem("votes")) || {};
        votes[candidateId] = (votes[candidateId] || 0) + 1;
        localStorage.setItem("votes", JSON.stringify(votes));

        user.has_voted = 1;
        localStorage.setItem("user", JSON.stringify(user));

        let users = JSON.parse(localStorage.getItem("users")) || [];
        users = users.map(u => u.id === user.id ? user : u);
        localStorage.setItem("users", JSON.stringify(users));

        const msg = document.getElementById("msg");
        msg.innerText = "Vote submitted successfully (Demo Mode)";
        msg.style.color = "green";
        loadCandidates();
        return;
    }

    /*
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
    */
}


/* ---------- LOAD RESULTS ---------- */
function loadResults() {

    if (DEMO_MODE) {
        const votes = JSON.parse(localStorage.getItem("votes")) || {};
        const container = document.getElementById("results");
        container.innerHTML = "";

        const candidates = [
            { id: 1, name: "Alice", party: "Party A" },
            { id: 2, name: "Bob", party: "Party B" },
            { id: 3, name: "Charlie", party: "Party C" }
        ];

        const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0);

        candidates.forEach(c => {
            const voteCount = votes[c.id] || 0;
            const percent = totalVotes === 0 ? 0 : Math.round((voteCount / totalVotes) * 100);

            container.innerHTML += `
                <div class="result-card">
                    <strong>${c.name} (${c.party})</strong>
                    <div>Votes: ${voteCount} (${percent}%)</div>
                </div>
            `;
        });

        return;
    }

    /*
    fetch(`${API_URL}/results`)
    .then(res => res.json())
    .then(data => { ... });
    */
}


/* ---------- LOGOUT ---------- */
function logout() {
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

if (window.location.pathname.includes("vote.html")) {
    loadCandidates();
}

if (window.location.pathname.includes("results.html")) {
    loadResults();
}

function goBack() {
    window.location.href = "vote.html";
}
