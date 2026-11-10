const fs = require("fs");
const path = require("path");
require("dotenv").config();

let dbType = process.env.DATABASE_URL ? "postgres" : "sqlite";
let pgPool = null;
let sqliteDb = null;

const SQLITE_FILE = path.join(__dirname, "..", "data", "fitforge.db");

function getDbType() {
  return dbType;
}

async function initDatabase() {
  fs.mkdirSync(path.join(__dirname, "..", "data"), { recursive: true });

  if (process.env.DATABASE_URL) {
    try {
      const { Pool } = require("pg");
      pgPool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
      });

      // Test connection
      await pgPool.query("SELECT 1;");
      const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
      await pgPool.query(schemaSql);
      dbType = "postgres";
      console.log("Connected to PostgreSQL database successfully.");
      return;
    } catch (err) {
      console.warn("PostgreSQL connection failed, falling back to SQLite:", err.message);
      dbType = "sqlite";
    }
  }

  // SQLite setup
  const sqlite3 = require("sqlite3").verbose();
  return new Promise((resolve, reject) => {
    sqliteDb = new sqlite3.Database(SQLITE_FILE, (err) => {
      if (err) return reject(err);
      
      const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sqlite.sql"), "utf8");
      sqliteDb.exec(schemaSql, (schemaErr) => {
        if (schemaErr) return reject(schemaErr);
        console.log(`Connected to SQLite database at ${SQLITE_FILE}`);
        resolve();
      });
    });
  });
}

function query(sql, params = []) {
  if (dbType === "postgres" && pgPool) {
    return pgPool.query(sql, params);
  }

  return new Promise((resolve, reject) => {
    if (!sqliteDb) {
      return reject(new Error("Database not initialized. Call initDatabase() first."));
    }

    // Convert PostgreSQL $1, $2 param placeholders to ? if SQLite is used
    let convertedSql = sql;
    let index = 1;
    while (convertedSql.includes(`$${index}`)) {
      convertedSql = convertedSql.replace(new RegExp(`\\$${index}\\b`, "g"), "?");
      index++;
    }

    const trimmed = convertedSql.trim().toUpperCase();
    if (trimmed.startsWith("SELECT") || trimmed.startsWith("PRAGMA")) {
      sqliteDb.all(convertedSql, params, (err, rows) => {
        if (err) return reject(err);
        resolve({ rows: rows || [] });
      });
    } else {
      sqliteDb.run(convertedSql, params, function (err) {
        if (err) return reject(err);
        resolve({
          rows: [],
          rowCount: this.changes,
          lastID: this.lastID,
        });
      });
    }
  });
}

module.exports = {
  initDatabase,
  query,
  getDbType,
};
