const authenticateToken = require('./auth');

function isAdmin(req, res, next) {
    // First ensure the user is authenticated
    authenticateToken(req, res, () => {
        if (req.user && req.user.role === 'admin') {
            next();
        } else {
            res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
        }
    });
}

module.exports = isAdmin;
