/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from "xlsx";
import { Infraction, DriverRecord } from "./types";

/**
 * Normaliza strings para facilitar a busca de cabeçalhos das planilhas.
 */
function normalizeHeader(str: string): string {
  return str
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove acentos
    .replace(/[^a-z0-9]/g, "") // Remove espaços e caracteres especiais
    .trim();
}

/**
 * Encontra o valor de um objeto dado um cabeçalho aproximado.
 */
function getApproximateValue(row: any, keys: string[], possibleNames: string[]): any {
  const normPossibles = possibleNames.map(normalizeHeader);
  for (const k of keys) {
    if (normPossibles.includes(normalizeHeader(k))) {
      return row[k];
    }
  }
  return undefined;
}

/**
 * Lê e analisa o arquivo Excel carregado pelo usuário.
 */
export function parseExcelFile(arrayBuffer: ArrayBuffer): {
  infractions: Infraction[];
  drivers: DriverRecord[];
} {
  const workbook = XLSX.read(new Uint8Array(arrayBuffer), { type: "array" });

  let infractions: Infraction[] = [];
  let drivers: DriverRecord[] = [];

  // 1. Procurar aba de infrações (pode se chamar 'Plan1', 'Autos', 'Infrações', etc.)
  const sheetNames = workbook.SheetNames;
  const infractionSheetName = sheetNames.find(
    (name) =>
      name.toLowerCase().includes("plan1") ||
      name.toLowerCase().includes("infra") ||
      name.toLowerCase().includes("auto") ||
      name.toLowerCase().includes("base") === false
  );

  if (infractionSheetName) {
    const ws = workbook.Sheets[infractionSheetName];
    const rawData = XLSX.utils.sheet_to_json<any>(ws);

    if (rawData.length > 0) {
      const keys = Object.keys(rawData[0]);
      infractions = rawData.map((row: any, index: number) => {
        const auto = getApproximateValue(row, keys, ["Auto de Infração", "Auto", "Infracao Numero"]) || `AUTO-${index + 1}`;
        const orgao = getApproximateValue(row, keys, ["Orgão", "Orgao", "Orgao Autuador"]) || "DNIT";
        const dataLimite = getApproximateValue(row, keys, ["Data Limite Formatada", "Data Limite", "Dt Limite"]) || "31/12/2026";
        const infracao = getApproximateValue(row, keys, ["Infração", "Infracao", "Descricao"]) || "TRANSITAR VELOCIDADE SUPERIOR";
        const local = getApproximateValue(row, keys, ["Local", "Rodovia", "Km"]) || "BR070";
        const data = getApproximateValue(row, keys, ["Data", "Data Infracao", "Data Infração Formatada"]) || "01/01/2026";
        const placa = getApproximateValue(row, keys, ["Placa", "Placa do Veiculo"]) || "AAA0000";
        const nomeCondutor = getApproximateValue(row, keys, ["Nome do Condutor", "Nome Condutor", "Condutor"]) || "";
        const cpfCondutor = getApproximateValue(row, keys, ["CPF Condutor", "CPF"]) || "";
        const rgCondutor = getApproximateValue(row, keys, ["RG Condutor", "RG"]) || "";
        const enderecoCondutor = getApproximateValue(row, keys, ["Endereço Condutor", "Endereco Condutor", "Endereço", "Endereco"]) || "";
        const cep = getApproximateValue(row, keys, ["CEP", "Cep Condutor"]) || "";
        const municipio = getApproximateValue(row, keys, ["Municipio", "Município", "Cidade"]) || "";
        const numeroCedula = getApproximateValue(row, keys, ["Número da Cédula", "Numero da Cedula", "Celula CNH"]) || "";
        const numeroRegistroCNH = getApproximateValue(row, keys, ["Número Registro CNH", "Numero Registro CNH", "CNH Numero"]) || "";
        const uf = getApproximateValue(row, keys, ["UF", "Estado"]) || "";

        return {
          id: auto,
          autoInfracao: auto,
          orgao,
          dataLimite,
          infracao,
          local,
          data,
          placa: placa.toString().replace(/[^A-Za-z0-9]/g, "").toUpperCase(), // Limpa caracteres não alfanuméricos da placa
          nomeCondutor: nomeCondutor.toString().trim(),
          cpfCondutor: cpfCondutor.toString().trim(),
          rgCondutor: rgCondutor.toString().trim(),
          enderecoCondutor: enderecoCondutor.toString().trim(),
          cep: cep.toString().trim(),
          municipio: municipio.toString().trim(),
          numeroCedula: numeroCedula.toString().trim(),
          numeroRegistroCNH: numeroRegistroCNH.toString().trim(),
          uf: uf.toString().trim(),
          dataInfracaoFormatada: data,
          dataLimiteFormatada: dataLimite,
          hoje: "03/07/2026",
        };
      });
    }
  }

  // 2. Procurar aba de cadastro dos condutores (se chamar 'Base de Dados' ou similar)
  const driverSheetName = sheetNames.find(
    (name) =>
      name.toLowerCase().includes("base de dados") ||
      name.toLowerCase().includes("condutor") ||
      name.toLowerCase().includes("cadastro") ||
      name.toLowerCase().includes("motorista")
  );

  if (driverSheetName) {
    const ws = workbook.Sheets[driverSheetName];
    const rawData = XLSX.utils.sheet_to_json<any>(ws);

    if (rawData.length > 0) {
      const keys = Object.keys(rawData[0]);
      drivers = rawData.map((row: any) => {
        const nome = getApproximateValue(row, keys, ["NOME", "Nome Completo"]) || "";
        const cpf = getApproximateValue(row, keys, ["CPF", "CPF Condutor"]) || "";
        const rg = getApproximateValue(row, keys, ["RG", "RG Condutor"]) || "";
        const ufRg = getApproximateValue(row, keys, ["UF RG", "UF"]) || "SP";
        const orgaoExpeditor = getApproximateValue(row, keys, ["ORGÃO EXPEDITOR", "ORGAO EXPEDITOR", "Emissor"]) || "SSP";
        const dataNascimento = getApproximateValue(row, keys, ["DATA NASCIMENTO", "Nascimento"]) || "";
        const nomeMae = getApproximateValue(row, keys, ["NOME MÃE", "NOME MAE", "Mae"]) || "";
        const nomePai = getApproximateValue(row, keys, ["NOME PAI", "Pai"]) || "";
        const cnhCat = getApproximateValue(row, keys, ["CNH CAT", "Categoria"]) || "";
        const cnhUf = getApproximateValue(row, keys, ["CNH UF", "UF CNH"]) || "SP";
        const cnhEmissao = getApproximateValue(row, keys, ["CNH EMISSSÃO", "CNH EMISSAO", "Emissao CNH"]) || "";
        const cnhNumero = getApproximateValue(row, keys, ["CNH NUMERO", "Numero Registro CNH", "Registro"]) || "";
        const nCelulaCnh = getApproximateValue(row, keys, ["N. DA CELULA CNH", "Célula CNH", "Celula CNH"]) || "";
        const cnhVencimento = getApproximateValue(row, keys, ["CNH VENCIMENTO", "Vencimento CNH"]) || "";
        const bairro = getApproximateValue(row, keys, ["BAIRRO", "Bairro"]) || "";
        const rua = getApproximateValue(row, keys, ["RUA", "Logradouro"]) || "";
        const numero = getApproximateValue(row, keys, ["NUMERO", "Número", "Nº"]) || "";
        const cidade = getApproximateValue(row, keys, ["CIDADE", "Cidade", "Municipio"]) || "";
        const cep = getApproximateValue(row, keys, ["CEP", "Cep"]) || "";
        const email = getApproximateValue(row, keys, ["E-MAIL", "EMAIL", "Correio Eletrônico"]) || "";

        return {
          nome: nome.toString().trim(),
          cpf: cpf.toString().trim(),
          rg: rg.toString().trim(),
          ufRg: ufRg.toString().trim(),
          orgaoExpeditor: orgaoExpeditor.toString().trim(),
          dataNascimento: dataNascimento.toString().trim(),
          nomeMae: nomeMae.toString().trim(),
          nomePai: nomePai.toString().trim(),
          cnhCat: cnhCat.toString().trim(),
          cnhUf: cnhUf.toString().trim(),
          cnhEmissao: cnhEmissao.toString().trim(),
          cnhNumero: cnhNumero.toString().trim(),
          nCelulaCnh: nCelulaCnh.toString().trim(),
          cnhVencimento: cnhVencimento.toString().trim(),
          bairro: bairro.toString().trim(),
          rua: rua.toString().trim(),
          numero: numero.toString().trim(),
          cidade: cidade.toString().trim(),
          cep: cep.toString().trim(),
          email: email.toString().trim(),
        };
      });
    }
  }

  return { infractions, drivers };
}
