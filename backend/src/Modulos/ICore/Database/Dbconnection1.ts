import mysql from "mysql2/promise";
import {
  getDbPoolLimit,
  getDbPrimaryDatabaseName,
  getMysqlServerConfig,
} from "../config/databaseEnv.js";

const server = getMysqlServerConfig();
const database = getDbPrimaryDatabaseName();

const pool = mysql.createPool({
  ...server,
  database,
  waitForConnections: true,
  connectionLimit: getDbPoolLimit(),
  queueLimit: 0,
});

export { pool };
