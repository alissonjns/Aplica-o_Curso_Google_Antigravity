const express = require('express');
const db = require('../database');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// Aplica o middleware de autenticação em todas as rotas de tarefas
router.use(authenticateToken);

// Listar tarefas do usuário
router.get('/', (req, res) => {
    const userId = req.user.id;
    db.all('SELECT * FROM tasks WHERE user_id = ? ORDER BY due_date ASC, due_time ASC', [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar tarefas' });
        res.json(rows);
    });
});

// Criar tarefa
router.post('/', (req, res) => {
    const { title, description, due_date, due_time, priority, category_id } = req.body;
    const userId = req.user.id;

    if (!title) return res.status(400).json({ error: 'Título é obrigatório' });

    const sql = `INSERT INTO tasks (user_id, title, description, due_date, due_time, priority, category_id) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(sql, [userId, title, description, due_date, due_time || null, priority || 'Media', category_id || null], function(err) {
        if (err) return res.status(500).json({ error: 'Erro ao criar tarefa' });
        res.status(201).json({ message: 'Tarefa criada', id: this.lastID });
    });
});

// Editar tarefa (Adiar, alterar título, prioridade)
router.patch('/:id/edit', (req, res) => {
    const taskId = req.params.id;
    const userId = req.user.id;
    const { title, due_date, due_time, priority } = req.body;

    const sql = `UPDATE tasks SET title = ?, due_date = ?, due_time = ?, priority = ? WHERE id = ? AND user_id = ?`;
    
    db.run(sql, [title, due_date, due_time || null, priority, taskId, userId], function(err) {
        if (err) return res.status(500).json({ error: 'Erro ao editar tarefa' });
        if (this.changes === 0) return res.status(404).json({ error: 'Tarefa não encontrada' });
        res.json({ message: 'Tarefa atualizada com sucesso' });
    });
});

// Marcar tarefa como concluída (Gamificação!)
router.patch('/:id/complete', (req, res) => {
    const taskId = req.params.id;
    const userId = req.user.id;

    db.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId], (err, task) => {
        if (err) return res.status(500).json({ error: 'Erro no servidor' });
        if (!task) return res.status(404).json({ error: 'Tarefa não encontrada' });
        if (task.status === 'Concluida') return res.status(400).json({ error: 'Tarefa já concluída' });

        // Calcula pontos baseados na prioridade
        let pointsEarned = 10; // Padrão
        if (task.priority === 'Alta') pointsEarned = 50;
        else if (task.priority === 'Media') pointsEarned = 25;

        // Atualiza a tarefa para concluída
        db.run('UPDATE tasks SET status = ? WHERE id = ?', ['Concluida', taskId], (err) => {
            if (err) return res.status(500).json({ error: 'Erro ao concluir tarefa' });

            // Busca os dados atuais do usuário para atualizar streak e pontos
            db.get('SELECT points, current_streak, last_completed_date FROM users WHERE id = ?', [userId], (err, user) => {
                if (err) return res.status(500).json({ error: 'Erro ao buscar dados do usuário' });

                const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
                let newStreak = user.current_streak || 0;
                let newPoints = (user.points || 0) + pointsEarned;

                // Verifica lógica de Streak
                if (user.last_completed_date !== today) {
                    const lastDate = new Date(user.last_completed_date || 0);
                    const currentDate = new Date(today);
                    const diffTime = Math.abs(currentDate - lastDate);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

                    if (diffDays === 1) {
                        // Dia seguinte, aumenta streak
                        newStreak += 1;
                    } else if (diffDays > 1) {
                        // Perdeu um dia, zera o streak, mas ganha +1 por hoje
                        newStreak = 1;
                    } else if (!user.last_completed_date) {
                         newStreak = 1; // Primeira tarefa!
                    }
                }

                // Atualiza o usuário
                db.run('UPDATE users SET points = ?, current_streak = ?, last_completed_date = ? WHERE id = ?', 
                    [newPoints, newStreak, today, userId], 
                    (err) => {
                        if (err) return res.status(500).json({ error: 'Erro ao atualizar pontos' });
                        
                        res.json({
                            message: 'Tarefa concluída com sucesso!',
                            pointsEarned,
                            totalPoints: newPoints,
                            currentStreak: newStreak
                        });
                    }
                );
            });
        });
    });
});

// Deletar Tarefa
router.delete('/:id', (req, res) => {
    const taskId = req.params.id;
    const userId = req.user.id;

    db.run('DELETE FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId], function(err) {
        if (err) return res.status(500).json({ error: 'Erro ao deletar' });
        if (this.changes === 0) return res.status(404).json({ error: 'Tarefa não encontrada' });
        res.json({ message: 'Tarefa deletada' });
    });
});

module.exports = router;
