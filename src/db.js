const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { hashPassword } = require('./utils/auth');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'taskflow.db');
const db = new DatabaseSync(dbPath);

// Enable foreign key constraints
db.exec('PRAGMA foreign_keys = ON;');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    projectId INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    dueDate TEXT DEFAULT NULL,
    imagePath TEXT DEFAULT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    taskId INTEGER NOT NULL,
    authorName TEXT NOT NULL,
    body TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE CASCADE
  );
`);

// Seed demo user if users table is empty
const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get();
if (userCount.count === 0) {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (name, email, passwordHash, role, createdAt)
     VALUES (?, ?, ?, ?, ?)`
  ).run('Demo User', 'demo@taskflow.dev', hashPassword('password123'), 'member', now);
}

// Seed sample projects if the table is empty
const projectCount = db.prepare('SELECT COUNT(*) AS count FROM projects').get();
if (projectCount.count === 0) {
  const now = new Date().toISOString();
  const insertProject = db.prepare(`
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
    insertProject.run(...project);
  }
}

// Seed sample tasks if the table is empty
const taskCount = db.prepare('SELECT COUNT(*) AS count FROM tasks').get();
if (taskCount.count === 0) {
  const now = new Date().toISOString();
  const insertTask = db.prepare(`
    INSERT INTO tasks (projectId, title, description, status, priority, dueDate, imagePath, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedTasks = [
    [
      1,
      'Build Projects List Component',
      'Call GET /api/projects with HttpParams for search and pagination.',
      'done',
      'high',
      '2026-12-10',
      null,
      now,
      now,
    ],
    [
      1,
      'Create Task Form with Image Upload',
      'Use FormData to POST a task with an image attachment and validate file size/type.',
      'in_progress',
      'high',
      '2026-12-15',
      null,
      now,
      now,
    ],
    [
      2,
      'Design Product Card Layout',
      'Display product images fetched from the API.',
      'todo',
      'medium',
      '2026-12-20',
      null,
      now,
      now,
    ],
  ];

  for (const task of seedTasks) {
    insertTask.run(...task);
  }
}

// Seed sample comments if the table is empty
const commentCount = db.prepare('SELECT COUNT(*) AS count FROM comments').get();
if (commentCount.count === 0) {
  const now = new Date().toISOString();
  const insertComment = db.prepare(`
    INSERT INTO comments (taskId, authorName, body, createdAt)
    VALUES (?, ?, ?, ?)
  `);

  insertComment.run(1, 'Demo User', 'Pagination and search filters are working great!', now);
  insertComment.run(2, 'Demo User', 'Remember to validate file type and 2 MB limit in Angular too.', now);
}

module.exports = db;
