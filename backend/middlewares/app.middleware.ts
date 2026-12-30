import express from "express";
import type {Express} from "express"
import cors from "cors";
export function configurarMiddlewares(app:Express) {
    app.use(express.json());
    app.use(express.static("public"));
    app.use(express.static("dist"));
    app.use(cors());
}
