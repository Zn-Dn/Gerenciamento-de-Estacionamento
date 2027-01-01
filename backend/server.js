import express from "express";
import "dotenv/config";
import { configurarMiddlewares } from "./middlewares/app.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import clientesRoutes from "./routes/clientes.routes.js";
import vagasRoutes from "./routes/vagas.routes.js";
import contatoMotorista from "./routes/contato.route.js"
import cadastraFuncionario from "./routes/adicionarFuncionario.route.js"
import { verificarAvisos } from "./services/avisos.service.js";
import historicoRoutes from "./routes/historico.route.js";
import path from 'path';
import { fileURLToPath } from 'url';
const app = express();

configurarMiddlewares(app);
app.use("/dist/ts", express.static("dist/ts"));
app.use(authRoutes);
app.use(clientesRoutes);
app.use(vagasRoutes);
app.use(contatoMotorista)
app.use(cadastraFuncionario)
app.use(historicoRoutes)
setInterval(verificarAvisos, 60 * 60 * 1000);

const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, '..', 'public', 'html')));
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});





