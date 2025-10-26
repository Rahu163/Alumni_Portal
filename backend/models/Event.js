const db = require("../config/database");

class Event {
  static async create(eventData) {
    const {
      title,
      description,
      event_date,
      location,
      event_type,
      school_id,
      created_by,
    } = eventData;

    const result = await db.query(
      `INSERT INTO events (title, description, event_date, location, event_type, school_id, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description,
        event_date,
        location,
        event_type,
        school_id || 1,
        created_by,
      ]
    );

    return result.insertId;
  }

  static async findAll(userId = null) {
    let query = `
      SELECT e.*, 
             COUNT(er.id) as registered_count
    `;

    if (userId) {
      query += `,
             EXISTS(SELECT 1 FROM event_registrations er2 WHERE er2.event_id = e.id AND er2.user_id = ?) as is_registered
      `;
    }

    query += `
      FROM events e
      LEFT JOIN event_registrations er ON e.id = er.event_id
      GROUP BY e.id 
      ORDER BY e.event_date DESC
    `;

    const params = userId ? [userId] : [];
    const events = await db.query(query, params);
    return events;
  }

  static async findUpcoming(limit = 20, page = 1, userId = null) {
    let query = `
      SELECT e.*, 
             COUNT(er.id) as registered_count
    `;

    if (userId) {
      query += `,
             EXISTS(SELECT 1 FROM event_registrations er2 WHERE er2.event_id = e.id AND er2.user_id = ?) as is_registered
      `;
    }

    query += `
      FROM events e
      LEFT JOIN event_registrations er ON e.id = er.event_id
      WHERE e.event_date >= NOW()
      GROUP BY e.id 
      ORDER BY e.event_date ASC 
      LIMIT 10 OFFSET 0
    `;

    const params = userId ? [userId] : [];
    const events = await db.query(query, params);
    return events;
  }

  static async findById(id, userId = null) {
    let query = `
      SELECT e.*, 
             COUNT(er.id) as registered_count
    `;

    if (userId) {
      query += `,
             EXISTS(SELECT 1 FROM event_registrations er2 WHERE er2.event_id = e.id AND er2.user_id = ?) as is_registered
      `;
    }

    query += `
      FROM events e
      LEFT JOIN event_registrations er ON e.id = er.event_id
      WHERE e.id = ?
      GROUP BY e.id
    `;

    const params = userId ? [id, userId] : [id];
    const events = await db.query(query, params);
    return events[0];
  }

  static async delete(id) {
    const result = await db.query("DELETE FROM events WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Event;
