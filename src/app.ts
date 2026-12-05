import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/error.middleware.js";

const app: Express = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.send("Frage API is running");
});

// Feature routes are mounted here as each module is added, e.g.
// app.use("/api/v1/perfumes", perfumeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
