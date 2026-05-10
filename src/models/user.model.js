const pool = require('../config/db');

/**
 * Tìm user theo email (include password_hash cho auth)
 * @param {string} email
 * @returns {Promise<object|null>}
 */
exports.findByEmail = async (email) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  } catch (error) {
    console.error('[Model findByEmail]', error.message);
    throw error;
  }
};

/**
 * Tìm user theo username
 * @param {string} username
 * @returns {Promise<object|null>}
 */
exports.findByUsername = async (username) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    return rows[0] || null;
  } catch (error) {
    console.error('[Model findByUsername]', error.message);
    throw error;
  }
};

/**
 * Tìm user theo id (KHÔNG include password_hash)
 * @param {number} id
 * @returns {Promise<object|null>}
 */
exports.findById = async (id) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, username, email, phone, avatar_url, bio, role, is_active, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );
    if (!rows[0]) return null;
    
    // Map snake_case to camelCase for response
    const user = rows[0];
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatar_url,
      bio: user.bio,
      role: user.role,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    };
  } catch (error) {
    console.error('[Model findById]', error.message);
    throw error;
  }
};

/**
 * Tạo user mới
 * @param {object} data - { username, email, passwordHash }
 * @returns {Promise<number>} insertId
 */
exports.create = async ({ username, email, passwordHash }) => {
  try {
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, passwordHash]
    );
    return result.insertId;
  } catch (error) {
    console.error('[Model create]', error.message);
    throw error;
  }
};

/**
 * Kích hoạt tài khoản (set is_active = 1)
 * @param {string} email
 * @returns {Promise<boolean>}
 */
exports.activate = async (email) => {
  try {
    const [result] = await pool.execute(
      'UPDATE users SET is_active = 1 WHERE email = ?',
      [email]
    );
    return result.affectedRows > 0;
  } catch (error) {
    console.error('[Model activate]', error.message);
    throw error;
  }
};

/**
 * Cập nhật mật khẩu
 * @param {string} email
 * @param {string} newHash
 * @returns {Promise<boolean>}
 */
exports.updatePassword = async (email, newHash) => {
  try {
    const [result] = await pool.execute(
      'UPDATE users SET password_hash = ? WHERE email = ?',
      [newHash, email]
    );
    return result.affectedRows > 0;
  } catch (error) {
    console.error('[Model updatePassword]', error.message);
    throw error;
  }
};

/**
 * Cập nhật profile user
 * @param {number} id
 * @param {object} data - { username, phone, avatarUrl, bio }
 * @returns {Promise<boolean>}
 */
exports.updateProfile = async (id, { username, phone, avatarUrl = null, bio }) => {
  try {
    const [result] = await pool.execute(
      'UPDATE users SET username = ?, phone = ?, avatar_url = ?, bio = ? WHERE id = ?',
      [username, phone, avatarUrl, bio, id]
    );
    return result.affectedRows > 0;
  } catch (error) {
    console.error('[Model updateProfile]', error.message);
    throw error;
  }
};
