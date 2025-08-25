-- Create database (run from psql connected to 'postgres' default DB)
-- CREATE DATABASE todo_db;

-- Then connect:
-- \c todo_db

CREATE TABLE IF NOT EXISTS todos (
  id SERIAL PRIMARY KEY,
  task TEXT NOT NULL
);
