const express = require('express');
const router = express.Router();
const { sql } = require('../config/db');
const verifyToken = require('../middleware/auth');

// GET all tasks for logged in user
router.get('/', verifyToken, async (req, res) => {
    try {
        const pool = await sql.connect();
        const result = await pool.request()
            .input('userId', sql.Int, req.user.id)
            .query('SELECT * FROM Tasks WHERE user_id = @userId ORDER BY created_at DESC');

        res.json(result.recordset);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Failed to fetch tasks' });
    }
});

// GET single task by id
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const pool = await sql.connect();
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('userId', sql.Int, req.user.id)
            .query('SELECT * FROM Tasks WHERE id = @id AND user_id = @userId');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json(result.recordset[0]);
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
        const pool = await sql.connect();
        const result = await pool.request()
            .input('title', sql.VarChar, title)
            .input('description', sql.Text, description || '')
            .input('priority', sql.VarChar, priority || 'medium')
            .input('dueDate', sql.Date, due_date || null)
            .input('userId', sql.Int, req.user.id)
            .query(`INSERT INTO Tasks (title, description, priority, due_date, is_completed, user_id, created_at) 
                    OUTPUT INSERTED.* 
                    VALUES (@title, @description, @priority, @dueDate, 0, @userId, GETDATE())`);

        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.log('Error creating task:', err);
        res.status(500).json({ message: 'Failed to create task' });
    }
});

// PUT - update task
router.put('/:id', verifyToken, async (req, res) => {
    const { title, description, priority, due_date, is_completed } = req.body;

    try {
        const pool = await sql.connect();

        // first check if task belongs to user
        const check = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('userId', sql.Int, req.user.id)
            .query('SELECT * FROM Tasks WHERE id = @id AND user_id = @userId');

        if (check.recordset.length === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // update it
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('title', sql.VarChar, title)
            .input('description', sql.Text, description)
            .input('priority', sql.VarChar, priority)
            .input('dueDate', sql.Date, due_date || null)
            .input('completed', sql.Bit, is_completed ? 1 : 0)
            .input('userId', sql.Int, req.user.id)
            .query(`UPDATE Tasks 
                    SET title = @title, description = @description, priority = @priority, 
                        due_date = @dueDate, is_completed = @completed 
                    OUTPUT INSERTED.*
                    WHERE id = @id AND user_id = @userId`);

        res.json(result.recordset[0]);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Failed to update task' });
    }
});

// PATCH - toggle task complete/incomplete
router.patch('/:id/toggle', verifyToken, async (req, res) => {
    try {
        const pool = await sql.connect();

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('userId', sql.Int, req.user.id)
            .query(`UPDATE Tasks 
                    SET is_completed = CASE WHEN is_completed = 1 THEN 0 ELSE 1 END 
                    OUTPUT INSERTED.*
                    WHERE id = @id AND user_id = @userId`);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json(result.recordset[0]);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Something went wrong' });
    }
});

// DELETE task
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const pool = await sql.connect();

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('userId', sql.Int, req.user.id)
            .query('DELETE FROM Tasks OUTPUT DELETED.* WHERE id = @id AND user_id = @userId');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Failed to delete task' });
    }
});

module.exports = router;
