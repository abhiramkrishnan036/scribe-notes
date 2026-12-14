const path = require('node:path');
const express = require('express');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

function validateNoteInput(body) {
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const content = typeof body?.body === 'string' ? body.body.trim() : '';
  if (!title || !content) {
    return { error: 'Both title and body are required.' };
  }
  return { title, body: content };
}

app.get('/', async (req, res) => {
  try {
    const response = await fetch(`${req.protocol}://${req.get('host')}/api/notes`);
    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }
    const notes = await response.json();
    res.render('index', { notes, error: null });
  } catch (err) {
    console.error('Failed to load notes page:', err);
    res.status(500).render('index', { notes: [], error: 'Unable to load notes right now.' });
  }
});

app.get('/notes/new', (req, res) => {
  res.render('new');
});

app.get('/notes/:id/edit', async (req, res) => {
  try {
    const response = await fetch(`${req.protocol}://${req.get('host')}/api/notes/${req.params.id}`);
    if (response.status === 404) {
      return res.status(404).render('edit', { note: null, error: 'The requested note does not exist.' });
    }
    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }
    const note = await response.json();
    res.render('edit', { note, error: null });
  } catch (err) {
    console.error('Failed to load edit note page:', err);
    res.status(500).render('edit', { note: null, error: 'Unable to load note right now.' });
  }
});

app.get('/hello', (req, res) => {
  res.send('Hello from Scribe!');
});

app.get('/api/notes', (req, res) => {
  try {
    const notes = db
      .prepare('SELECT id, title, body, created_at FROM notes ORDER BY created_at DESC, id DESC')
      .all();
    res.json(notes);
  } catch (err) {
    console.error('Failed to list notes:', err);
    res.status(500).json({ error: 'Database error while fetching notes.' });
  }
});

app.post('/api/notes', (req, res) => {
  const validated = validateNoteInput(req.body);
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }

  try {
    const result = db
      .prepare('INSERT INTO notes (title, body) VALUES (?, ?)')
      .run(validated.title, validated.body);
    const created = db
      .prepare('SELECT id, title, body, created_at FROM notes WHERE id = ?')
      .get(result.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    console.error('Failed to create note:', err);
    res.status(500).json({ error: 'Database error while creating note.' });
  }
});

app.get('/api/notes/:id', (req, res) => {
  try {
    const note = db
      .prepare('SELECT id, title, body, created_at FROM notes WHERE id = ?')
      .get(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }
    res.json(note);
  } catch (err) {
    console.error('Failed to get note:', err);
    res.status(500).json({ error: 'Database error while fetching note.' });
  }
});

app.put('/api/notes/:id', (req, res) => {
  const validated = validateNoteInput(req.body);
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }

  try {
    const result = db
      .prepare('UPDATE notes SET title = ?, body = ? WHERE id = ?')
      .run(validated.title, validated.body, req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Note not found.' });
    }
    const updated = db
      .prepare('SELECT id, title, body, created_at FROM notes WHERE id = ?')
      .get(req.params.id);
    res.json(updated);
  } catch (err) {
    console.error('Failed to update note:', err);
    res.status(500).json({ error: 'Database error while updating note.' });
  }
});

app.delete('/api/notes/:id', (req, res) => {
  try {
    const result = db
      .prepare('DELETE FROM notes WHERE id = ?')
      .run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Note not found.' });
    }
    res.json({ message: 'Note deleted.' });
  } catch (err) {
    console.error('Failed to delete note:', err);
    res.status(500).json({ error: 'Database error while deleting note.' });
  }
});

app.listen(PORT, () => {
  console.log(`Scribe server running at http://localhost:${PORT}`);
});
