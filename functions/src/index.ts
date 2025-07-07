
import { setGlobalOptions } from "firebase-functions";
import { onRequest } from "firebase-functions/https";
import express from "express";
import cors from "cors";
import { registerRoutes } from "../routes";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

registerRoutes(app); // Register all your routes

app.get("/", (req, res) => {
  res.send("Welcome to the Firebase Functions API!");
});

setGlobalOptions({ maxInstances: 10 });


export const api = onRequest(app); // ✅ Export Express app as HTTPS function
