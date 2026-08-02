/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Infraction {
  id: string; // Unique ID (Auto de Infração)
  autoInfracao: string;
  orgao: string;
  dataLimite: string;
  infracao: string;
  local: string;
  data: string;
  placa: string;
  nomeCondutor: string;
  cpfCondutor: string;
  rgCondutor: string;
  enderecoCondutor: string;
  cep: string;
  municipio: string;
  numeroCedula: string;
  numeroRegistroCNH: string;
  uf: string;
  dataInfracaoFormatada: string;
  dataLimiteFormatada: string;
  hoje: string;
}

export interface DriverRecord {
  nome: string;
  cpf: string;
  rg: string;
  ufRg: string;
  orgaoExpeditor: string;
  dataNascimento: string;
  nomeMae: string;
  nomePai: string;
  cnhCat: string;
  cnhUf: string;
  cnhEmissao: string;
  cnhNumero: string;
  nCelulaCnh: string;
  cnhVencimento: string;
  bairro: string;
  rua: string;
  numero: string;
  cidade: string;
  cep: string;
  email: string;
}

export interface MergedFormData {
  autoInfracao: string;
  orgao: string;
  placa: string;
  dataInfracao: string;
  dataLimite: string;
  nomeCondutor: string;
  cpfCondutor: string;
  rgCondutor: string;
  ufRg: string;
  orgaoExpeditor: string;
  enderecoCondutor: string;
  municipio: string;
  cep: string;
  numeroCedula: string;
  numeroRegistroCNH: string;
  ufCnh: string;
  cnhVencimento: string;
  cnhCat: string;
  dataHoje: string;
}
