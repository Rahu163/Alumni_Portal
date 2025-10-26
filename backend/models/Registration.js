const db = require('../config/database');

class Registration {
  static async create(eventId, userId) {
    const result = await db.query(
      'INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)',
      [eventId, userId]
    );
    return result.insertId;
  }

  static async findByUserAndEvent(userId, eventId) {
    const registrations = await db.query(
      'SELECT * FROM event_registrations WHERE user_id = ? AND event_id = ?',
      [userId, eventId]
    );
    return registrations[0];
  }

  static async findByUser(userId) {
    const registrations = await db.query(`
      SELECT er.*, e.title, e.description, e.event_date, e.location, e.event_type
      FROM event_registrations er
      JOIN events e ON er.event_id = e.id
      WHERE er.user_id = ?
      ORDER BY e.event_date DESC
    `, [userId]);
    return registrations;
  }

  static async delete(eventId, userId) {
    const result = await db.query(
      'DELETE FROM event_registrations WHERE event_id = ? AND user_id = ?',
      [eventId, userId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Registration;