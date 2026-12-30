import { Request, Response } from "express";

interface cadastrouser {
  nome: unknown;
  cpf: unknown;
  telefone: unknown;
  tempo: unknown;
  placa: unknown;
  modelo: unknown;
  cor: unknown;
}

import {
  cadastrarCliente,
  encontrarMotorista as encontrarMotoristaService,
  obterInformacoesDaVaga,
  removerMotorista,
} from "../services/clientes.service.js";

export async function cadastrar(req: Request, res: Response) {
  try {
    const {
      nome,
      cpf,
      telefone,
      tempo: duracao,
      placa,
      modelo,
      cor,
    } = (req.body ?? {}) as cadastrouser;

    if (
      typeof nome !== "string" ||
      typeof cpf !== "string" ||
      typeof telefone !== "string" ||
      typeof duracao !== "number" ||
      typeof placa !== "string" ||
    typeof modelo  !== "string" ||
     typeof cor !== "string"
    ) {
      return res.status(400).json({ erro: "Todos os campos são obrigatórios" });
    }

    const vaga = await cadastrarCliente({
      nome,
      cpf,
      telefone,
      duracao,
      placa,
      modelo,
      cor,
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
          return res.status(409).json({ erro: "CPF já cadastrado" });
        }
        if (detalhes.includes("telefone")) {
          return res.status(409).json({ erro: "Telefone já cadastrado" });
        }
        if (detalhes.includes("placa")) {
          return res.status(409).json({ erro: "Placa já cadastrada" });
        }
        return res.status(409).json({ erro: "Registro duplicado" });
      }
    }
    res.status(500).json({ erro: "Erro ao cadastrar" });
  }
}

export async function encontrarMotorista(req: Request, res: Response) {
  try {
    const nomeDoCliente = String(req.query.nomeDoCliente ?? "").trim();

    if (!nomeDoCliente) {
      return res.status(400).json({ erro: "Nome é obrigatório" });
    }

    const motorista = await encontrarMotoristaService(nomeDoCliente);

    if (!motorista) {
      return res.status(404).json({ erro: "Motorista não encontrado" });
    }

    res.json(motorista);
  } catch (erro) {
    console.error("ERRO REAL ao buscar motorista:", erro);
    res.status(500).json({ erro: "Erro ao buscar motorista" });
  }
}

export async function deletarMotorista(
  req: Request<{ nomedomotorista: string }>,
  res: Response,
) {
  try {
    const nome = req.params.nomedomotorista.trim();
    console.log("Nome recebido:", JSON.stringify(nome));
    const resultado = await removerMotorista(nome);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: "Motorista não encontrado" });
    }

    res.json({ status: true, mensagem: "Motorista removido" });
  } catch (erro: unknown) {
    console.error("ERRO REAL ao deletar:", erro);
    res.status(500).json({ erro: "Erro ao deletar motorista" });
  }
}

export async function dadosCliente(req: Request, res: Response) {
  try {
    const numero = req.params.numero;
    console.log("dados recebido" + numero);
    if (!numero) {
      return res.status(400).json({ mensagem: "Valor não existe" });
    }

    const resultadodados = await obterInformacoesDaVaga(Number(numero));
    console.log("RESULTADO DO BANCO:", resultadodados);

    if (!resultadodados) {
      return res
        .status(404)
        .json({ mensagem: "Nenhum cliente encontrado nessa vaga" });
    }

    res.status(200).json({
      mensagem: "Informações encontradas",
      informacoes: resultadodados,
    });
  } catch (erro) {
    console.log("ERRO REAL:", erro);
    res.status(500).json({ erro: "Erro interno do servidor" });
  }
}
