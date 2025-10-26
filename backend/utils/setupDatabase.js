const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const setupDatabase = async () => {
  // Create connection without database
  const connection = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
  });

  try {
    console.log("Starting database setup...");

    // Read SQL file
    const sqlPath = path.join(__dirname, "database.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");

    console.log("Executing SQL script...");

    connection.query(sql, (err, results) => {
      if (err) {
        console.error("Database setup failed:", err);
        connection.end();
        return;
      }

      console.log("Database setup completed successfully!");
      console.log("Sample data inserted:");
      console.log(`   ${results[results.length - 1][0].schools_count} schools`);
      console.log(
        `   ${results[results.length - 1][0].users_count} users (1 admin, ${
          results[results.length - 1][0].users_count - 1
        } alumni)`
      );
      console.log(`   ${results[results.length - 1][0].events_count} events`);
      console.log(
        `   ${results[results.length - 1][0].news_count} news articles`
      );
      console.log(
        `    ${
          results[results.length - 1][0].registrations_count
        } event registrations`
      );
      console.log("\n Default login credentials:");
      console.log("   Email: admin@alumni.com");
      console.log("   Password: password123");
      console.log("\nDatabase is ready for use!");

      connection.end();
    });
  } catch (error) {
    console.error(" Setup failed:", error);
    connection.end();
  }
};

if (require.main === module) {
  setupDatabase();
}

module.exports = setupDatabase;
