const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(userData) {
    const { first_name, last_name, email, password, graduation_year, school_id } = userData;
    
    if (!first_name || !last_name || !email || !password || !graduation_year) {
      throw new Error('All required fields must be provided');
    }

    const existingUser = await this.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    
    const result = await db.query(
      `INSERT INTO users (first_name, last_name, email, password, graduation_year, school_id, is_verified) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [first_name.trim(), last_name.trim(), email.toLowerCase().trim(), hashedPassword, graduation_year, school_id || 1, true]
    );

    return result.insertId;
  }

  static async findByEmail(email) {
    const users = await db.query(
      'SELECT * FROM users WHERE email = ?', 
      [email.toLowerCase().trim()]
    );
    return users[0];
  }

  static async findById(id) {
    const users = await db.query(
      `SELECT id, first_name, last_name, email, phone, graduation_year, school_id, school_name, 
              current_position, company, bio, profile_picture, is_verified, is_admin, created_at, updated_at 
       FROM users WHERE id = ?`,
      [id]
    );
    return users[0];
  }
  static async updateProfile(userId, updateData) {
    const { first_name, last_name, phone, current_position, company, bio } = updateData;
    
    const user = await this.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const result = await db.query(
      `UPDATE users 
       SET first_name = ?, last_name = ?, phone = ?, current_position = ?, company = ?, bio = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [
        first_name?.trim() || user.first_name,
        last_name?.trim() || user.last_name,
        phone?.trim() || user.phone,
        current_position?.trim() || user.current_position,
        company?.trim() || user.company,
        bio?.trim() || user.bio,
        userId
      ]
    );

    return result.affectedRows > 0;
  }

  static async changePassword(userId, newPassword) {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    const result = await db.query(
      'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, userId]
    );

    return result.affectedRows > 0;
  }

  static async getAllUsers(page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    
    const users = await db.query(
      `SELECT id, first_name, last_name, email, phone, graduation_year, school_id, school_name, 
              current_position, company, is_verified, is_admin, created_at 
       FROM users 
       ORDER BY created_at DESC 
       LIMIT 10 OFFSET 0`,
    );

    const totalResult = await db.query('SELECT COUNT(*) as total FROM users');
    const total = totalResult[0].total;

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  static async getAlumniBySchool(schoolId, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    
    const alumni = await db.query(
      `SELECT id, first_name, last_name, email, phone, graduation_year, school_id, school_name, 
              current_position, company, bio, is_verified, is_admin, created_at 
       FROM users 
       WHERE school_id = ? AND is_verified = TRUE AND is_admin = FALSE 
       ORDER BY graduation_year DESC, first_name ASC 
       LIMIT 10 OFFSET 0`,
      [schoolId]
    );

    const totalResult = await db.query(
      'SELECT COUNT(*) as total FROM users WHERE school_id = ? AND is_verified = TRUE AND is_admin = FALSE',
      [schoolId]
    );
    const total = totalResult[0].total;

    return {
      alumni,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  static async updateUser(userId, updateData) {
    const { is_verified, is_admin } = updateData;
    
    const result = await db.query(
      'UPDATE users SET is_verified = ?, is_admin = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [is_verified, is_admin, userId]
    );

    return result.affectedRows > 0;
  }

  static async searchUsers(query, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const searchTerm = `%${query}%`;
    
    const users = await db.query(
      `SELECT id, first_name, last_name, email, phone, graduation_year, school_id, school_name, 
              current_position, company, is_verified, is_admin, created_at 
       FROM users 
       WHERE (first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR company LIKE ? OR current_position LIKE ?)
       AND is_verified = TRUE 
       ORDER BY first_name, last_name 
       LIMIT 10 OFFSET 0`,
      [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]
    );

    const totalResult = await db.query(
      `SELECT COUNT(*) as total FROM users 
       WHERE (first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR company LIKE ? OR current_position LIKE ?)
       AND is_verified = TRUE`,
      [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]
    );
    const total = totalResult[0].total;

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

module.exports = User;