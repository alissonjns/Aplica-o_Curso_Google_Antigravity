const express = require('express');
const db = require('../database');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', (req, res) => {
    const userId = req.user.id;

    // Busca status geral das tarefas
    db.all('SELECT status, COUNT(*) as count FROM tasks WHERE user_id = ? GROUP BY status', [userId], (err, taskCounts) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar status' });

        const stats = {
            total: 0,
            concluidas: 0,
            pendentes: 0,
            atrasadas: 0 // Será calculado via data
        };

        taskCounts.forEach(row => {
            stats.total += row.count;
            if (row.status === 'Concluida') stats.concluidas = row.count;
            if (row.status === 'Pendente') stats.pendentes = row.count;
        });

        // Busca número de atrasadas (apenas pendentes e com data menor que hoje)
        const today = new Date().toISOString().split('T')[0];
        db.get('SELECT COUNT(*) as atrasadas FROM tasks WHERE user_id = ? AND status = "Pendente" AND due_date < ?', [userId, today], (err, row) => {
            if (!err && row) stats.atrasadas = row.atrasadas;

            // Busca pontos e streak
            db.get('SELECT points, current_streak FROM users WHERE id = ?', [userId], (err, user) => {
                if (err) return res.status(500).json({ error: 'Erro ao buscar dados do usuário' });
                
                stats.points = user ? user.points : 0;
                stats.streak = user ? user.current_streak : 0;

                res.json(stats);
            });
        });
    });
});

module.exports = router;
