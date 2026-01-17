const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Connected to the database.');
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT,
        content TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Posts table created or already exists.');
    });
});

app.get('/api/posts', (req, res) => {
    const searchTerm = req.query.search;
    let sql = 'SELECT * FROM posts ORDER BY createdAt DESC';
    const params = [];

    if (searchTerm) {
        sql = 'SELECT * FROM posts WHERE title LIKE ? ORDER BY createdAt DESC';
        params.push(`%${searchTerm}%`);
    }

    db.all(sql, params, (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

app.post('/api/posts', (req, res) => {
    const { title, author, content } = req.body;
    const sql = 'INSERT INTO posts (title, author, content) VALUES (?, ?, ?)';
    const params = [title, author, content];
    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": { id: this.lastID, title, author, content }
        });
    });
});

app.put('/api/posts/:id', (req, res) => {
    const { title, author, content } = req.body;
    const sql = 'UPDATE posts SET title = ?, author = ?, content = ? WHERE id = ?';
    const params = [title, author, content, req.params.id];
    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            message: "success",
            data: { id: req.params.id, title, author, content },
            changes: this.changes
        });
    });
});

app.delete('/api/posts/:id', (req, res) => {
    const sql = 'DELETE FROM posts WHERE id = ?';
    const params = [req.params.id];
    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({ "message": "deleted", changes: this.changes });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(3000, () => {
    console.log(`Server is running on port 3000.`);
});
