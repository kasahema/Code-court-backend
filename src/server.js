
import app from "./app.js";
import { config } from "../config/config.js";
import {sequelize} from "../config/database.js";
import { User } from "./models/User.js";

const startServer = async () => {
    try {
        await sequelize.authenticate();
        await sequelize.sync();

        console.log("Database connected successfully");

        app.listen(config.port, () => {
            console.log(`CodeCourt server running on port ${config.port}`);
        });

    } catch (error) {
        console.error("Failed to start server:", error.message);
    }
};

startServer();

export default startServer;
