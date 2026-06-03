const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const crypto = require('crypto'); // Для генерації токенів
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Сховище токенів
const activeTokens = new Map(); // token -> userId
const messageQueue = [];

const db = mysql.createConnection({
    host: '127.0.1.26',
    user: 'root',
    password: '',
    database: 'job_portal',
    port: 3306
});

db.connect(err => {
    if (err) console.error('Помилка підключення:', err.message);
    else console.log('Підключено до бази даних!');
});

// 1. Message Logger
app.use((req, res, next) => {
    console.log(`[LOGGER] Request: ${req.method} ${req.url} | Body:`, req.body);
    const oldSend = res.send;
    res.send = function(data) {
        console.log(`[LOGGER] Response for ${req.url}: Status ${res.statusCode}`);
        oldSend.apply(res, arguments);
    };
    next();
});

// 2. Авторизація з генерацією токена
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.query('SELECT id, username FROM users WHERE username = ? AND password = ?', [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) {
            const user = results[0];
            const token = crypto.randomBytes(16).toString('hex');
            activeTokens.set(token, user.id);
            
            res.json({ token, user });
        } else {
            res.status(401).json({ error: "Невірні дані" });
        }
    });
});

// Middleware для перевірки токена
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (activeTokens.has(token)) {
        req.userId = activeTokens.get(token);
        next();
    } else {
        res.status(403).json({ error: "Неавторизований доступ. Токен недійсний." });
    }
};

// --- 3. Створення відгуку
app.post('/api/applications', verifyToken, (req, res) => {
    const task = { 
        type: 'INSERT_APPLICATION', 
        data: req.body, 
        userId: req.userId 
    };

    // Додаємо в чергу (Message Queue)
    messageQueue.push(task);
    console.log(`[Queue] Task added. Queue length: ${messageQueue.length}`);

    setTimeout(() => {
        const currentTask = messageQueue.shift();
        if (currentTask) {
            const { vacancy_id, full_name, phone, email } = currentTask.data;
            const sql = 'INSERT INTO applications (vacancy_id, candidate_id, full_name, phone, email) VALUES (?, ?, ?, ?, ?)';
            db.query(sql, [vacancy_id, currentTask.userId, full_name, phone, email], (err) => {
                if (err) console.error("[Worker Error]", err.message);
                else console.log(`[Worker] Application for ${full_name} processed and saved to DB.`);
            });
        }
    }, 2000);

    res.json({ message: "Запит прийнято в обробку (Queue)" });
});

// 4. Сповіщення
app.get('/api/my-notifications/:authorId', verifyToken, (req, res) => {
    const sql = `
        SELECT v.title, u.username AS login, a.full_name, a.phone, a.email, a.applied_at 
        FROM applications a 
        JOIN vacancies v ON a.vacancy_id = v.id 
        JOIN users u ON a.candidate_id = u.id 
        WHERE v.author_id = ?
        ORDER BY a.applied_at DESC`;
    db.query(sql, [req.params.authorId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Отримання вакансій
app.get('/api/vacancies', (req, res) => {
    const sql = `SELECT v.*, c.name AS company FROM vacancies v JOIN companies c ON v.company_id = c.id ORDER BY v.created_at DESC`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.listen(3000, () => console.log('Сервер запущено: http://localhost:3000'));