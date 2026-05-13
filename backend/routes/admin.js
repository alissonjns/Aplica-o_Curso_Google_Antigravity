const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../database');
const isAdmin = require('../middleware/admin');

const router = express.Router();

router.use(isAdmin);

// Estatísticas globais do sistema
router.get('/stats', (req, res) => {
    // Buscar total de usuários, total de tarefas e tarefas concluídas
    db.get('SELECT COUNT(*) as totalUsers FROM users', [], (err, usersRow) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar usuários' });
        
        db.get('SELECT COUNT(*) as totalTasks, SUM(CASE WHEN status = "Concluida" THEN 1 ELSE 0 END) as completedTasks FROM tasks', [], (err, tasksRow) => {
            if (err) return res.status(500).json({ error: 'Erro ao buscar tarefas' });
            
            res.json({
                totalUsers: usersRow.totalUsers,
                totalTasks: tasksRow.totalTasks || 0,
                completedTasks: tasksRow.completedTasks || 0
            });
        });
    });
});

// Listar todos os usuários
router.get('/users', (req, res) => {
    db.all('SELECT id, email, points, current_streak, role, last_completed_date FROM users ORDER BY id DESC', (err, rows) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar usuários' });
        res.json(rows);
    });
});

// Deletar um usuário
router.delete('/users/:id', (req, res) => {
    const userId = req.params.id;
    // Evitar deletar a si mesmo (opcional, mas boa prática)
    if (parseInt(userId) === req.user.id) {
        return res.status(400).json({ error: 'Você não pode deletar a si mesmo' });
    }

    db.run('DELETE FROM users WHERE id = ?', [userId], function(err) {
        if (err) return res.status(500).json({ error: 'Erro ao deletar usuário' });
        if (this.changes === 0) return res.status(404).json({ error: 'Usuário não encontrado' });
        res.json({ message: 'Usuário deletado com sucesso' });
    });
});

// Criar um usuário via painel
router.post('/users', async (req, res) => {
    const { email, password, role } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = role === 'admin' ? 'admin' : 'user';
        
        db.run('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)', [email, hashedPassword, userRole], function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ error: 'Email já cadastrado' });
                }
                return res.status(500).json({ error: 'Erro no servidor', details: err.message });
            }
            res.status(201).json({ message: 'Usuário criado com sucesso', id: this.lastID, email, role: userRole });
        });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao processar senha' });
    }
});

module.exports = router;
