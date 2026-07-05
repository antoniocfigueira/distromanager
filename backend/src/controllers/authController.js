import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../services/db.js';

function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Nome, email e password sÃ£o obrigatÃ³rios.' });
    }

    const existingUsers = await query('SELECT id FROM users WHERE email = ?', [email]);

    if (existingUsers.length) {
      return res.status(409).json({ success: false, message: 'Este email jÃ¡ estÃ¡ registado.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRole = 'user';
    const result = await query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, userRole]
    );

    const users = await query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [result.insertId]);
    const user = users[0];

    res.status(201).json({
      success: true,
      token: createToken(user),
      user
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email e password sÃ£o obrigatÃ³rios.' });
    }

    const users = await query('SELECT * FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Credenciais invÃ¡lidas.' });
    }

    const user = users[0];
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Credenciais invÃ¡lidas.' });
    }

    const token = createToken(user);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const users = await query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [req.user.id]);

    if (!users.length) {
      return res.status(404).json({ success: false, message: 'Utilizador não encontrado.' });
    }

    res.json({
      success: true,
      user: users[0]
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: 'O nome Ã© obrigatÃ³rio.' });
    }

    await query('UPDATE users SET name = ? WHERE id = ?', [name.trim(), req.user.id]);

    const users = await query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
    const user = users[0];

    res.json({
      success: true,
      message: 'Username alterado com sucesso.',
      token: createToken(user),
      user
    });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Password atual e nova password sÃ£o obrigatÃ³rias.' });
    }

    if (newPassword.length < 4) {
      return res.status(400).json({ success: false, message: 'A nova password deve ter pelo menos 4 caracteres.' });
    }

    const users = await query('SELECT id, password_hash FROM users WHERE id = ?', [req.user.id]);

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Utilizador nÃ£o encontrado.' });
    }

    const isValid = await bcrypt.compare(currentPassword, users[0].password_hash);

    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Password atual incorreta.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, req.user.id]);

    res.json({ success: true, message: 'Password alterada com sucesso.' });
  } catch (error) {
    next(error);
  }
}



