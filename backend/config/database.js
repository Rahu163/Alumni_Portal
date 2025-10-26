const mysql = require("mysql2/promise");
require("dotenv").config();

class Database {
  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "alumni_portal",
      waitForConnections: true,
      connectionLimit: 20,
      queueLimit: 0,
    });

    this.testConnection();
  }

  async testConnection() {
    try {
      const connection = await this.pool.getConnection();
      console.log("Connected to MySQL database as id " + connection.threadId);
      connection.release();
    } catch (err) {
      console.error("Database connection failed: " + err.message);
    }
  }

  async query(sql, params = []) {
    try {
      const formattedParams = params.map((param) => {
        if (param === undefined || param === null) return null;
        return param;
      });

      const [rows] = await this.pool.execute(sql, formattedParams);
      return rows;
    } catch (error) {
      console.error("Database query error:", error);
      console.error("SQL:", sql);
      console.error("Params:", params);
      throw error;
    }
  }

  async transaction(callback) {
    const connection = await this.pool.getConnection();
    await connection.beginTransaction();

    try {
      const result = await callback(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async getConnection() {
    return await this.pool.getConnection();
  }
}

const db = new Database();
module.exports = db;
