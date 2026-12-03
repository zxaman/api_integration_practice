const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'taskflow.db');
const db = new DatabaseSync(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
`);

// Seed sample projects if the table is empty
const countRow = db.prepare('SELECT COUNT(*) AS count FROM projects').get();
if (countRow.count === 0) {
  const now = new Date().toISOString();
  const insert = db.prepare(`
    INSERT INTO projects (name, description, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?)
  `);

  const seedProjects = [
    [
      'Angular Learning Portal',
      'Practice HttpClient, Observables, Interceptors, and Reactive Forms.',
      'active',
      now,
      now,
    ],
    [
      'E-Commerce Storefront',
      'Product catalog, shopping cart, and checkout flow integration.',
      'active',
      now,
      now,
    ],
    [
      'Legacy CRM Migration',
      'Old customer dashboard archived after migrating to v2.',
      'archived',
      now,
      now,
    ],
  ];

  for (const project of seedProjects) {
    insert.run(...project);
  }
}

module.exports = db;
