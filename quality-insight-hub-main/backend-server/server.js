const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3001;

// Configuration PostgreSQL - modifier selon votre installation
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'survey_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'votre_mot_de_passe'
});

// Middleware
app.use(cors());
app.use(express.json());

// === SURVEYS ===

// Récupérer tous les sondages
app.get('/api/surveys', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        s.*,
        COALESCE(json_agg(
          json_build_object(
            'id', q.id,
            'type', q.type,
            'text', q.text,
            'required', q.required,
            'options', q.options
          ) ORDER BY q.order_index
        ) FILTER (WHERE q.id IS NOT NULL), '[]') as questions
      FROM surveys s
      LEFT JOIN questions q ON s.id = q.survey_id
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur récupération sondages:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les sondages actifs
app.get('/api/surveys/active', async (req, res) => {
  try {
    const now = new Date().toISOString();
    const result = await pool.query(`
      SELECT 
        s.*,
        COALESCE(json_agg(
          json_build_object(
            'id', q.id,
            'type', q.type,
            'text', q.text,
            'required', q.required,
            'options', q.options
          ) ORDER BY q.order_index
        ) FILTER (WHERE q.id IS NOT NULL), '[]') as questions
      FROM surveys s
      LEFT JOIN questions q ON s.id = q.survey_id
      WHERE s.is_active = true 
        AND s.start_date <= $1 
        AND s.end_date >= $1
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `, [now]);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur récupération sondages actifs:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer un sondage par ID
app.get('/api/surveys/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT 
        s.*,
        COALESCE(json_agg(
          json_build_object(
            'id', q.id,
            'type', q.type,
            'text', q.text,
            'required', q.required,
            'options', q.options
          ) ORDER BY q.order_index
        ) FILTER (WHERE q.id IS NOT NULL), '[]') as questions
      FROM surveys s
      LEFT JOIN questions q ON s.id = q.survey_id
      WHERE s.id = $1
      GROUP BY s.id
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sondage non trouvé' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erreur récupération sondage:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Créer ou mettre à jour un sondage
app.post('/api/surveys', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const { id, title, description, questions, startDate, endDate, isActive } = req.body;
    const surveyId = id || require('crypto').randomUUID();
    
    // Upsert du sondage
    await client.query(`
      INSERT INTO surveys (id, title, description, start_date, end_date, is_active, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        start_date = EXCLUDED.start_date,
        end_date = EXCLUDED.end_date,
        is_active = EXCLUDED.is_active
    `, [surveyId, title, description, startDate, endDate, isActive]);
    
    // Supprimer les anciennes questions
    await client.query('DELETE FROM questions WHERE survey_id = $1', [surveyId]);
    
    // Insérer les nouvelles questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      await client.query(`
        INSERT INTO questions (id, survey_id, type, text, required, options, order_index)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [q.id, surveyId, q.type, q.text, q.required, JSON.stringify(q.options || []), i]);
    }
    
    await client.query('COMMIT');
    res.json({ id: surveyId, success: true });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Erreur sauvegarde sondage:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  } finally {
    client.release();
  }
});

// Supprimer un sondage
app.delete('/api/surveys/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM surveys WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Erreur suppression sondage:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// === RESPONSES ===

// Récupérer toutes les réponses
app.get('/api/responses', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM responses ORDER BY submitted_at DESC
    `);
    res.json(result.rows.map(row => ({
      ...row,
      surveyId: row.survey_id,
      respondentName: row.respondent_name,
      respondentEmail: row.respondent_email,
      submittedAt: row.submitted_at
    })));
  } catch (error) {
    console.error('Erreur récupération réponses:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les réponses par sondage
app.get('/api/responses/survey/:surveyId', async (req, res) => {
  try {
    const { surveyId } = req.params;
    const result = await pool.query(`
      SELECT * FROM responses WHERE survey_id = $1 ORDER BY submitted_at DESC
    `, [surveyId]);
    res.json(result.rows.map(row => ({
      ...row,
      surveyId: row.survey_id,
      respondentName: row.respondent_name,
      respondentEmail: row.respondent_email,
      submittedAt: row.submitted_at
    })));
  } catch (error) {
    console.error('Erreur récupération réponses:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Sauvegarder une réponse
app.post('/api/responses', async (req, res) => {
  try {
    const { surveyId, respondentName, respondentEmail, answers } = req.body;
    const id = require('crypto').randomUUID();
    
    await pool.query(`
      INSERT INTO responses (id, survey_id, respondent_name, respondent_email, answers, submitted_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
    `, [id, surveyId, respondentName || null, respondentEmail || null, JSON.stringify(answers)]);
    
    res.json({ id, success: true });
  } catch (error) {
    console.error('Erreur sauvegarde réponse:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// === ADMIN AUTH ===

// Authentification admin simple (à améliorer en production)
const ADMIN_CREDENTIALS = {
  username: process.env.ADMIN_USER || 'admin',
  password: process.env.ADMIN_PASS || 'admin123'
};

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    res.json({ success: true, token: 'admin-session-token' });
  } else {
    res.status(401).json({ error: 'Identifiants invalides' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Démarrer le serveur
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                    SERVEUR DE SONDAGES                         ║
╠════════════════════════════════════════════════════════════════╣
║  Serveur démarré sur le port ${PORT}                               ║
║  URL locale: http://localhost:${PORT}                              ║
║  Les tablettes doivent accéder via l'IP du PC admin            ║
╚════════════════════════════════════════════════════════════════╝
  `);
});
