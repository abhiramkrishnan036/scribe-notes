const db = require('./db');

const sampleNotes = [
  {
    title: 'Welcome to Scribe',
    body: 'Scribe is a lightweight full-stack notes app built with Node.js, Express, SQLite, and EJS. Use + Create Note to add your own ideas.'
  },
  {
    title: 'Grocery List',
    body: 'Coffee beans, oat milk, sourdough bread, avocados, spinach, and dark chocolate.'
  },
  {
    title: 'Weekend Project Ideas',
    body: 'Organize desk cables, back up photos to external drive, and test a new sourdough recipe.'
  },
  {
    title: 'Book Recommendations',
    body: '1. Designing Data-Intensive Applications\n2. The Pragmatic Programmer\n3. Atomic Habits'
  },
  {
    title: 'Meeting Notes: Sprint Planning',
    body: 'Prioritize CRUD polish, review SQLite queries, and prepare demo for Friday afternoon.'
  }
];

const findByTitle = db.prepare('SELECT id FROM notes WHERE title = ?');
const insertNote = db.prepare('INSERT INTO notes (title, body) VALUES (?, ?)');

let insertedCount = 0;

for (const note of sampleNotes) {
  const existing = findByTitle.get(note.title);
  if (!existing) {
    insertNote.run(note.title, note.body);
    insertedCount += 1;
  }
}

console.log(`Seed complete: ${insertedCount} note(s) inserted (${sampleNotes.length - insertedCount} already present).`);

if (typeof db.close === 'function') {
  db.close();
}
