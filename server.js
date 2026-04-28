const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const path = require('path');

// Ініціалізація Firebase
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// --- МАРШРУТИ АРІ ---

app.post('/api/trips', async (req, res) => {
    try {
        const docRef = await db.collection('planned_trips').add(req.body);
        res.status(201).json({ message: "Подорож успішно збережено!", id: docRef.id });
    } catch (error) {
        console.error("Помилка збереження:", error);
        res.status(500).json({ error: "Не вдалося зберегти подорож" });
    }
});

app.get('/api/trips', async (req, res) => {
    try {
        const snapshot = await db.collection('planned_trips').get();
        let trips = [];
        snapshot.forEach(doc => trips.push({ id: doc.id, ...doc.data() }));
        trips.sort((a, b) => (a.duration || 0) - (b.duration || 0));
        res.status(200).json(trips);
    } catch (error) {
        console.error("Помилка отримання:", error);
        res.status(500).json({ error: "Не вдалося отримати подорожі" });
    }
});

// --- ХОСТИНГ СТАТИЧНИХ ФАЙЛІВ (REACT) ---
const buildPath = path.join(__dirname, 'build');

// 1. Роздаємо статичні файли (CSS, JS, картинки)
app.use(express.static(buildPath));

// 2. Універсальний перехоплювач для React Router
// Не вказуємо жодного шляху взагалі! Express 5 сюди не доколупається.
// Цей блок зловить всі запити, які не є API і не є файлами з папки build.
app.use((req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер успішно запущено на порту ${PORT}`);
});