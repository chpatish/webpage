const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path'); // ДОБАВЛЕНО: модуль для работы с путями файлов
require('dotenv').config();

const app = express();

// Разрешаем фронтенду отправлять запросы на бэкенд
app.use(cors());
// Разрешаем серверу читать данные из формы в формате JSON
app.use(express.json());

// --- ДОБАВЛЕННЫЙ БЛОК: Раздача фронтенда из папки ---
// Указываем серверу, что папка frontend теперь статичная
app.use(express.static(path.join(__dirname, 'frontend')));

// При переходе на главную страницу сайта (/) отдаем наш HTML-файл
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'sighup.html'));
});
// ----------------------------------------------------

// Подключаемся к базе данных PostgreSQL по нашей ссылке из .env
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Функция, которая сама создаст таблицу пользователей в базе данных при первом запуске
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
    console.log('--- База данных успешно подключена! ---');
    console.log('--- Таблица "users" проверена и готова к работе. ---');
  } catch (err) {
    console.error('Ошибка подключения к базе данных:', err);
  }
};
initDb();

// Маршрут (Эндпоинт), куда фронтенд будет отправлять данные для регистрации
app.post('/api/signup', async (req, res) => {
  const { firstname, email, password } = req.body;

  // Проверяем, все ли поля пришли от фронтенда
  if (!firstname || !email || !password) {
    return res.status(400).json({ error: 'Все поля обязательны для заполнения' });
  }

  try {
    // Проверяем в БД, не занят ли email другим пользователем
    const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: 'Этот email уже зарегистрирован в системе' });
    }

    // Сохраняем нового пользователя в базу данных
    const newUser = await pool.query(
      'INSERT INTO users (firstname, email, password) VALUES ($1, $2, $3) RETURNING id, firstname, email',
      [firstname, email, password]
    );

    // Возвращаем фронтенду успешный ответ
    res.status(201).json({ message: 'Регистрация прошла успешно!', user: newUser.rows[0] });
  } catch (err) {
    console.error('Ошибка на сервере:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера при регистрации' });
  }
});

// Запускаем сервер на 3000 порту
// ИЗМЕНЕНО: Переменная PORT теперь строго передается внутрь app.listen
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`--- Бэкенд-сервер успешно запущен на порту ${PORT} ---`);
});
