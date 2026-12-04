import express from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "../config/config.js";
import { sequelize } from "../config/database.js";
import { User } from "./models/index.js";

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());

app.get("/api", (req, res) => {
    res.status(200).json({
        message: "Welcome to CodeCourt backend"
    });
});

const port = config.port;

const startServer = async () =>{
    try{
        await sequelize.authenticate();

        await sequelize.sync();
        console.log("Database tables syncronized");
        

        console.log("Database connected successfully");

        app.listen(port, () =>{
            console.log(`Backend running on port ${port}`);
        })
        
    }catch{
        console.log("Database connection failed");
    }
};

startServer();