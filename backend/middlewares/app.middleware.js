import express from "express";
import cors from "cors";
export function configurarMiddlewares(app) {
    app.use(express.json());
    app.use(express.static("public"));
    app.use(express.static("dist"));
    app.use(cors());
}
