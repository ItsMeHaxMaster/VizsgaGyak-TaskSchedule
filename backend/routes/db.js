import mysql, { createPool } from "mysql2/promise";
import "dotenv/config";

const conn = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB,
});

export default conn;
