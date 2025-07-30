
import { setGlobalOptions } from "firebase-functions";
import { onRequest } from "firebase-functions/https";
import express from "express";
import cors from "cors";
import { registerRoutes } from "../routes";
import * as functions from "firebase-functions/v1";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

registerRoutes(app); // Register all your routes

app.get("/", (req, res) => {
  res.send("Welcome to the Firebase Functions API!");
});

app.get("/health", (req, res) => {
  res.send("Heal`th check OK!");
});

setGlobalOptions({ maxInstances: 10 });

exports.everyMinute = functions.pubsub
  .schedule("every 1 minutes")
  .onRun((context) => {
    console.log("This will be run every minute!", context);
    return null;
  });


export const api = onRequest(app); 



