import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
interface cadastrouser {
  nome: unknown;
  cpf: unknown;
  telefone: unknown;
  tempo: unknown;
  placa: unknown;
  modelo: unknown;
  cor: unknown;
  preco: unknown;
  saida_prevista: unknown;
}

import {
  cadastrarCliente,
  encontrarMotorista as encontrarMotoristaService,
  obterInformacoesDaVaga,
  removerMotorista,
} from "../services/clientes.service.js";

export async function cadastrar(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const {
      nome,
      cpf,
      telefone,
      tempo: duracao,
      placa,
      modelo,
      cor,
      preco,
    } = (req.body ?? {}) as cadastrouser;

    if (
      typeof nome !== "string" ||
      typeof cpf !== "string" ||
      typeof telefone !== "string" ||
      typeof duracao !== "number" ||
      typeof placa !== "string" ||
      typeof modelo !== "string" ||
      typeof cor !== "string" ||
      typeof preco !== "number" ||
      preco <= 0
    ) {
      throw new AppError("Todos os campos são obrigatórios", 400);
    }
    // criar uma funcao que verificar o estados do campos


    if (
  nome.trim() === "" ||
  cpf.trim() === "" ||
  telefone.trim() === "" ||
  placa.trim() === "" ||
  modelo.trim() === "" ||
  cor.trim() === ""
) {
  throw new AppError("Preencha todos os campos obrigatórios", 400);
}

 if (preco <= 0) {
  throw new AppError("O preço deve ser maior que zero", 400);
}

if (typeof duracao !== "number" || !Number.isFinite(duracao) || duracao <= 0) {
    throw new AppError("A duração deve ser um número maior que zero.", 400);
}

    const vaga = await cadastrarCliente({
      nome,
      cpf,
      telefone,
      duracao,
      placa,
      modelo,
      cor,
      preco,
    });

   
    res.json({
      mensagem: "Cadastro realizado com sucesso",
      status: true,
      vaga,
    });
  } catch (erro: unknown) {
    console.error("ERRO REAL no cadastro:", erro);

    if (erro instanceof Error) {
      if (erro.message === "LOTADO") {
        return res.status(409).json({ erro: "Estacionamento lotado" });
      }

      if (
        ("code" in erro && erro.code === "ER_DUP_ENTRY") ||
        erro.message.includes("UNIQUE")
      ) {
        const detalhes = `${erro.message} ${erro.message ?? ""}`.toLowerCase();
        if (detalhes.includes("cpf")) {
          throw new AppError("CPF já cadastrado", 409);
        }
        if (detalhes.includes("telefone")) {
          throw new AppError("Telefone já cadastrado", 409);
        }
        if (detalhes.includes("placa")) {
          throw new AppError("Placa já cadastrada", 409);
        }

        return res.status(409).json({ erro: "Registro duplicado" });
      }
    }
    return next(erro);
  }
}

export async function encontrarMotorista(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const nomeDoCliente = String(req.query.nomeDoCliente ?? "").trim();

    if (!nomeDoCliente) {
      throw new AppError("Nome é obrigatório", 400);
    }

    const motorista = await encontrarMotoristaService(nomeDoCliente);

    if (!motorista) {
      throw new AppError("Motorista não encontrado", 404);
    }

    res.json(motorista);
  } catch (erro) {
    console.error("ERRO REAL ao buscar motorista:", erro);
    return next(erro);
  }
}

export async function deletarMotorista(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const idRaw = req.params.id;
    const id = Number(idRaw);

    if (!/^[1-9]\d*$/.test(idRaw) || !Number.isSafeInteger(id)) {
      throw new AppError("ID do cliente inválido", 400);
    }

    const resultado = await removerMotorista(id);

    if (resultado.affectedRows === 0) {
      throw new AppError("Motorista não encontrado", 404);
    }

    res.json({ status: true, mensagem: "Motorista removido" });
  } catch (erro: unknown) {
    console.error("ERRO REAL ao deletar:", erro);
    return next(erro);
  }
}

export async function dadosCliente(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const numero = req.params.numero;
    console.log("dados recebido" + numero);
    if (!numero) {
      throw new AppError("Valor não existe", 400);
    }

    const resultadodados = await obterInformacoesDaVaga(Number(numero));
    console.log("RESULTADO DO BANCO:", resultadodados);

    if (!resultadodados) {
      throw new AppError("Nenhum cliente encontrado nessa vaga", 404);
    }

    res.status(200).json({
      mensagem: "Informações encontradas",
      informacoes: resultadodados,
    });
  } catch (erro) {
    console.log("ERRO REAL:", erro);
    return next(erro);
  }
}
