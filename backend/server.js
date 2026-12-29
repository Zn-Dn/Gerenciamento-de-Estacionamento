import express from "express";
import "dotenv/config";
import { configurarMiddlewares } from "./middlewares/app.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import clientesRoutes from "./routes/clientes.routes.js";
import vagasRoutes from "./routes/vagas.routes.js";
import { verificarAvisos } from "./services/avisos.service.js";

const app = express();

configurarMiddlewares(app);
// app.use("/dist/frontend", express.static("dist/frontend"));
app.use("/dist/ts", express.static("dist/ts"));
app.use(authRoutes);
app.use(clientesRoutes);
app.use(vagasRoutes);

setInterval(verificarAvisos, 60 * 60 * 1000);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
