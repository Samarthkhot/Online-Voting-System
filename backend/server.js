const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Test route
app.get("/", (req, res) => {
    res.send("Online Voting System server running");
});

app.listen(4000, () => {
    console.log("Server running on port 4000");
});

// User Registration
app.post("/register", (req, res) => {
    const { name, email, password } = req.body;

    const checkUser = "SELECT * FROM users WHERE email = ?";
    db.query(checkUser, [email], (err, result) => {
        if (result.length > 0) {
            res.send("User already exists");
        } else {
            const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
            db.query(sql, [name, email, password], (err) => {
                if (err) {
                    res.send("Registration failed");
                } else {
                    res.send("Registration successful");
                }
            });
        }
    });
});

// User Login
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ? AND password = ?";
    db.query(sql, [email, password], (err, result) => {
        if (result.length > 0) {
            res.send(result[0]); // send user data
        } else {
            res.send("Invalid credentials");
        }
    });
});

// Get all candidates
app.get("/candidates", (req, res) => {
    db.query("SELECT * FROM candidates", (err, result) => {
        if (err) {
            res.send("Error");
        } else {
            res.send(result);
        }
    });
});

// Vote API (one vote only) - FIXED
app.post("/vote", (req, res) => {
    const { user_id, candidate_id } = req.body;

    const checkVote = "SELECT has_voted FROM users WHERE id = ?";
    db.query(checkVote, [user_id], (err, result) => {

        if (err || result.length === 0) {
            res.send("User not found");
            return;
        }

        if (result[0].has_voted === 1) {
            res.send("You have already voted");
        } else {
            const insertVote =
                "INSERT INTO votes (user_id, candidate_id) VALUES (?, ?)";

            db.query(insertVote, [user_id, candidate_id], (err) => {
                if (err) {
                    console.error(err);
                    res.send("Vote failed");
                } else {
                    const updateUser =
                        "UPDATE users SET has_voted = 1 WHERE id = ?";

                    db.query(updateUser, [user_id], () => {
                        res.send("Vote submitted successfully");
                    });
                }
            });
        }
    });
});


// Get election results
app.get("/results", (req, res) => {
    const sql = `
        SELECT c.name, c.party, COUNT(v.id) AS votes
        FROM candidates c
        LEFT JOIN votes v ON c.id = v.candidate_id
        GROUP BY c.id
    `;

    db.query(sql, (err, result) => {
        if (err) {
            res.send("Error");
        } else {
            res.send(result);
        }
    });
});
