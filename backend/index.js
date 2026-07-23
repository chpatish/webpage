const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();

// Разрешаем фронтенду отправлять запросы на бэкенд
app.use(cors());
// Разрешаем серверу читать JSON-данные от фронтенда
app.use(express.json());

// Подключаемся к базе данных через переменную окружения
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Автоматически проверяем и создаем таблицу пользователей при старте
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        firstname VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL
      );
    `);
    console.log('--- База данных подключена! Таблица users готова. ---');
  } catch (err) {
    console.error('Ошибка подключения к базе данных:', err);
  }
};
initDb();

// Маршрут для регистрации пользователей
app.post('/api/signup', async (req, res) => {
  const { firstname, email, password } = req.body;

  if (!firstname || !email || !password) {
    return res.status(400).json({ error: 'Все поля обязательны для заполнения' });
  }

  try {
    // Проверяем, не занят ли email
    const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: 'Этот email уже зарегистрирован' });
    }

    // Сохраняем пользователя в БД
    await pool.query(
      'INSERT INTO users (firstname, email, password) VALUES ($1, $2, $3)',
      [firstname, email, password]
    );

    res.status(201).json({ message: 'Регистрация прошла успешно!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// Запуск сервера на порту, который выделит Railway (или 3000 локально)
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`--- Бэкенд-сервер успешно запущен на порту ${PORT} ---`);
});
