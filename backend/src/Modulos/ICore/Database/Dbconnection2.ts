import mysql from "mysql2/promise";
import { getDbPoolLimit, getMysqlServerConfig } from "../config/databaseEnv.js";

export const createPool = (database: string) => {
  const server = getMysqlServerConfig();
  return mysql.createPool({
    ...server,
    database,
    waitForConnections: true,
    connectionLimit: getDbPoolLimit(),
    queueLimit: 0,
    // Scripts multi-statement (provisionamento tenant) usam `createConnection` dedicado em UsuariosRepository.
    multipleStatements: false,
  });
};
