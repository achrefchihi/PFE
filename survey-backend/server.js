const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// 🔹 Connexion PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'survey_db',
  password: 'aazz55@@',
  port: 5432,
});

// ===============================
// HEALTH CHECK
// ===============================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ===============================
// SURVEYS
// ===============================
app.get('/api/surveys', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM surveys');
  res.json(rows);
});

app.get('/api/surveys/active', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM surveys WHERE is_active = true'
  );
  res.json(rows);
});

app.get('/api/surveys/:id', async (req, res) => {
  const { id } = req.params;
  const { rows } = await pool.query(
    'SELECT * FROM surveys WHERE id = $1',
    [id]
  );
  res.json(rows[0]);
});

app.post('/api/surveys', async (req, res) => {
  const {
    id,
    title,
    description,
    questions,
    startDate,
    endDate,
    isActive,
  } = req.body;

  await pool.query(
    `
    INSERT INTO surveys (id, title, description, questions, start_date, end_date, is_active)
    VALUES ($1,$2,$3,$4,$5,$6,$7)
    ON CONFLICT (id)
    DO UPDATE SET
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      questions = EXCLUDED.questions,
      start_date = EXCLUDED.start_date,
      end_date = EXCLUDED.end_date,
      is_active = EXCLUDED.is_active
    `,
    [
      id,
      title,
      description,
      JSON.stringify(questions),
      startDate,
      endDate,
      isActive,
    ]
  );

  res.json({ success: true });
});

app.delete('/api/surveys/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM surveys WHERE id = $1', [id]);
  res.json({ success: true });
});

// ===============================
// RESPONSES
// ===============================
app.get('/api/responses', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM responses');
  res.json(rows);
});

app.get('/api/responses/survey/:surveyId', async (req, res) => {
  const { surveyId } = req.params;
  const { rows } = await pool.query(
    'SELECT * FROM responses WHERE survey_id = $1',
    [surveyId]
  );
  res.json(rows);
});

app.post('/api/responses', async (req, res) => {
  const { surveyId, questionId, answer } = req.body;

  await pool.query(
    `
    INSERT INTO responses (survey_id, question, answer)
    VALUES ($1,$2,$3)
    `,
    [surveyId, questionId, answer]
  );

  res.json({ success: true });
});

// ===============================
// ADMIN AUTH (simple)
// ===============================
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  if (username === 'admin' && password === 'admin123') {
    return res.json({ success: true });
  }

  res.status(401).json({ success: false });
});

// ===============================
// START SERVER
// ===============================
app.listen(3001, () => {
  console.log('✅ Backend prêt sur http://localhost:3001');
});
