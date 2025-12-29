-- Script d'initialisation de la base de données PostgreSQL
-- Exécuter ce script une fois pour créer les tables

-- Créer la base de données (exécuter séparément si nécessaire)
-- CREATE DATABASE survey_db;

-- Table des sondages
CREATE TABLE IF NOT EXISTS surveys (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des questions
CREATE TABLE IF NOT EXISTS questions (
    id VARCHAR(255) PRIMARY KEY,
    survey_id VARCHAR(255) REFERENCES surveys(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    text TEXT NOT NULL,
    required BOOLEAN DEFAULT false,
    options JSONB DEFAULT '[]',
    order_index INTEGER DEFAULT 0
);

-- Table des réponses
CREATE TABLE IF NOT EXISTS responses (
    id VARCHAR(255) PRIMARY KEY,
    survey_id VARCHAR(255) REFERENCES surveys(id) ON DELETE CASCADE,
    respondent_name VARCHAR(255),
    respondent_email VARCHAR(255),
    answers JSONB NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_questions_survey_id ON questions(survey_id);
CREATE INDEX IF NOT EXISTS idx_responses_survey_id ON responses(survey_id);
CREATE INDEX IF NOT EXISTS idx_surveys_active ON surveys(is_active, start_date, end_date);

-- Données de démonstration (optionnel)
INSERT INTO surveys (id, title, description, start_date, end_date, is_active)
VALUES 
    ('1', 'Évaluation de la Visite', 'Nous aimerions connaître votre avis sur votre visite à l''Académie Militaire.', '2024-01-01', '2025-12-31', true),
    ('2', 'Satisfaction Globale', 'Une enquête rapide pour évaluer votre satisfaction générale.', '2024-01-01', '2025-12-31', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO questions (id, survey_id, type, text, required, options, order_index)
VALUES 
    ('q1', '1', 'rating', 'Comment évaluez-vous l''accueil reçu ?', true, '[]', 0),
    ('q2', '1', 'rating', 'Comment évaluez-vous les installations visitées ?', true, '[]', 1),
    ('q3', '1', 'multiple_choice', 'Quel aspect de la visite avez-vous le plus apprécié ?', true, 
     '[{"id": "o1", "label": "L''accueil et l''hospitalité"}, {"id": "o2", "label": "Les infrastructures"}, {"id": "o3", "label": "Les présentations"}, {"id": "o4", "label": "La propreté et l''organisation"}]', 2),
    ('q4', '1', 'comment', 'Avez-vous des suggestions pour améliorer nos services ?', false, '[]', 3),
    ('q5', '2', 'rating', 'Note globale de votre expérience', true, '[]', 0),
    ('q6', '2', 'text', 'Que retenez-vous de cette visite ?', false, '[]', 1)
ON CONFLICT (id) DO NOTHING;

-- Message de confirmation
SELECT 'Base de données initialisée avec succès!' as message;
