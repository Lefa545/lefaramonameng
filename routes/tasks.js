const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');
const verifyToken = require('../middleware/auth');

// GET all tasks for logged in user
router.get('/', verifyToken, async (req, res) => {
    try {
        const db = getDB();
        const tasks = db.prepare('SELECT * FROM Tasks WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);

        res.json(tasks);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Failed to fetch tasks' });
    }
});

// GET single task by id
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const db = getDB();
        const task = db.prepare('SELECT * FROM Tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json(task);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Error fetching task' });
    }
});

// POST - create new task
router.post('/', verifyToken, async (req, res) => {
    const { title, description, priority, due_date } = req.body;

    // validate
    if (!title) {
        return res.status(400).json({ message: 'Task title is required' });
    }

    try {
        const db = getDB();
        const insert = db.prepare(`INSERT INTO Tasks (title, description, priority, due_date, is_completed, user_id, created_at) 
                                   VALUES (?, ?, ?, ?, 0, ?, datetime('now'))`);
        const result = insert.run(title, description || '', priority || 'medium', due_date || null, req.user.id);

        // Get the inserted task
        const task = db.prepare('SELECT * FROM Tasks WHERE id = ?').get(result.lastInsertRowid);

        res.status(201).json(task);
    } catch (err) {
        console.log('Error creating task:', err);
        res.status(500).json({ message: 'Failed to create task' });
    }
});

// PUT - update task
router.put('/:id', verifyToken, async (req, res) => {
    const { title, description, priority, due_date, is_completed } = req.body;

    try {
        const db = getDB();

        // first check if task belongs to user
        const check = db.prepare('SELECT * FROM Tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);

        if (!check) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // update it
        const update = db.prepare(`UPDATE Tasks 
                                   SET title = ?, description = ?, priority = ?, 
                                       due_date = ?, is_completed = ? 
                                   WHERE id = ? AND user_id = ?`);
        update.run(title, description, priority, due_date || null, is_completed ? 1 : 0, req.params.id, req.user.id);

        // Get updated task
        const task = db.prepare('SELECT * FROM Tasks WHERE id = ?').get(req.params.id);

        res.json(task);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Failed to update task' });
    }
});

// PATCH - toggle task complete/incomplete
router.patch('/:id/toggle', verifyToken, async (req, res) => {
    try {
        const db = getDB();

        const update = db.prepare(`UPDATE Tasks 
                                   SET is_completed = CASE WHEN is_completed = 1 THEN 0 ELSE 1 END 
                                   WHERE id = ? AND user_id = ?`);
        const result = update.run(req.params.id, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Get updated task
        const task = db.prepare('SELECT * FROM Tasks WHERE id = ?').get(req.params.id);

        res.json(task);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Something went wrong' });
    }
});

// DELETE task
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const db = getDB();

        const deleteStmt = db.prepare('DELETE FROM Tasks WHERE id = ? AND user_id = ?');
        const result = deleteStmt.run(req.params.id, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Failed to delete task' });
    }
});

module.exports = router;
