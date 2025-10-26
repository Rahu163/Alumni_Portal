const db = require("../config/database");

class News {
  static async create(newsData) {
    const { title, content, category, author_id, school_id } = newsData;

    const result = await db.query(
      `INSERT INTO news (title, content, category, author_id, school_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [title, content, category, author_id, school_id || 1]
    );

    return result.insertId;
  }

  static async findAll() {
    const news = await db.query(`
      SELECT n.*, u.first_name, u.last_name 
      FROM news n 
      LEFT JOIN users u ON n.author_id = u.id 
      ORDER BY n.created_at DESC
    `);
    return news;
  }

  static async findLatest(limit = 15, page = 1) {
    const news = await db.query(`
      SELECT n.*, u.first_name, u.last_name 
      FROM news n 
      LEFT JOIN users u ON n.author_id = u.id 
      ORDER BY n.created_at DESC 
      LIMIT 10 OFFSET 0
    `);

    return news;
  }

  static async findById(id) {
    const news = await db.query(
      `
      SELECT n.*, u.first_name, u.last_name 
      FROM news n 
      LEFT JOIN users u ON n.author_id = u.id 
      WHERE n.id = ?
    `,
      [id]
    );

    return news[0];
  }

  static async delete(id) {
    const result = await db.query("DELETE FROM news WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }
}

module.exports = News;
