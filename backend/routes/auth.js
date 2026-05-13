const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../database');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secreto_super_seguro_temporario';

// Registro
router.post('/register', async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        db.run('INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, hashedPassword], function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ error: 'Email já cadastrado' });
                }
                return res.status(500).json({ error: 'Erro no servidor', details: err.message });
            }
            res.status(201).json({ message: 'Usuário registrado com sucesso', userId: this.lastID });
        });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao processar senha' });
    }
});

// Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err) return res.status(500).json({ error: 'Erro no banco de dados' });
        if (!user) return res.status(400).json({ error: 'Usuário não encontrado' });

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        const needsPasswordChange = password.length < 8;

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        
        res.json({
            message: 'Login bem sucedido',
            token,
            user: {
                id: user.id,
                email: user.email,
                points: user.points,
                streak: user.current_streak,
                role: user.role,
                needsPasswordChange
            }
        });

    });
});

// Trocar senha (Forçado)
router.patch('/change-password', async (req, res) => {
    // Validar token no cabeçalho (Mesma lógica do authMiddleware)
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Token não fornecido' });
    const token = authHeader.split(' ')[1];
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const { newPassword } = req.body;
        
        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({ error: 'A nova senha deve ter no mínimo 8 caracteres.' });
        }
        
        const salt = await bcrypt.genSalt(10);
        const newHash = await bcrypt.hash(newPassword, salt);
        
        db.run('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, decoded.id], function(err) {
            if (err) return res.status(500).json({ error: 'Erro ao atualizar a senha' });
            res.json({ message: 'Senha atualizada com sucesso!' });
        });
        
    } catch (err) {
        return res.status(401).json({ error: 'Token inválido' });
    }
});

module.exports = router;
