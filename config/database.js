import { Sequelize } from "sequelize";
import { config } from "./config.js";

export const sequelize = new Sequelize(
    config.database.db_name,
    config.database.db_user,
    config.database.db_password,
    {
        host: config.database.db_host,
        port: Number(config.database.db_port) || 5432,
        dialect: "postgres",
        logging: false
    }
);