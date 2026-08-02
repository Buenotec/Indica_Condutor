/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  AlignmentType,
  BorderStyle,
  WidthType
} from "docx";
import { MergedFormData } from "./types";

/**
 * Função para gerar um arquivo Word (.docx) de indicação de condutor de forma profissional.
 * Cria um formulário estruturado utilizando tabelas do Word para simular os campos de preenchimento.
 */
export async function generateWordDoc(data: MergedFormData): Promise<Blob> {
  // Criar uma borda preta fina padrão para os campos do formulário
  const thinBorder = {
    style: BorderStyle.SINGLE,
    size: 4, // 0.5 pt
    color: "000000",
  };

  const noBorder = {
    style: BorderStyle.NONE,
    size: 0,
    color: "FFFFFF",
  };

  // Linhas e células auxiliares para criar o formulário estruturado
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440, // 1 polegada (2.54 cm)
              bottom: 1440,
              left: 1440,
              right: 1440,
            }
          }
        },
        children: [
          // Título do Órgão e Header
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: "IDENTIFICAÇÃO DO CONDUTOR INFRATOR",
                bold: true,
                size: 28, // 14pt
                font: "Arial",
              }),
            ],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            children: [
              new TextRun({
                text: `ÓRGÃO AUTUADOR: ${data.orgao.toUpperCase()}`,
                bold: true,
                size: 24, // 12pt
                font: "Arial",
                color: "444444",
              }),
            ],
          }),

          // Seção 1: Dados da Infração (Auto e Placa)
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "1. DADOS DA INFRAÇÃO",
                bold: true,
                size: 20, // 10pt
                font: "Arial",
              }),
            ],
          }),

          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Auto de Infração:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.autoInfracao, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Placa do Veículo:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.placa, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // Parágrafo espaçador para dar espaço após a tabela
          new Paragraph({ spacing: { before: 200, after: 100 } }),

          // Seção 2: Dados do Condutor Infrator
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "2. DADOS DO CONDUTOR INFRATOR",
                bold: true,
                size: 20, // 10pt
                font: "Arial",
              }),
            ],
          }),

          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              // Linha 1: Nome Completo
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    columnSpan: 3,
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Nome Completo do Condutor:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.nomeCondutor, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              // Linha 2: CPF e RG/UF/Órgão
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    columnSpan: 1,
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "CPF:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.cpfCondutor, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    columnSpan: 2,
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "RG / UF / Expeditor:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({
                            text: `${data.rgCondutor} ${data.ufRg ? `(${data.ufRg})` : ""} ${data.orgaoExpeditor ? `- ${data.orgaoExpeditor}` : ""}`,
                            bold: true,
                            size: 22,
                            font: "Arial"
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              // Linha 3: Endereço
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    columnSpan: 3,
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Endereço:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.enderecoCondutor, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              // Linha 4: CEP, Município e UF do endereço
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 30, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "CEP:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.cep, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 55, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Município:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.municipio, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 15, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "UF:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.ufRg || "SP", bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // Parágrafo espaçador para dar espaço após a tabela
          new Paragraph({ spacing: { before: 200, after: 100 } }),

          // Seção 3: Dados da Habilitação (CNH)
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "3. CARTEIRA DE HABILITAÇÃO OU PERMISSÃO DO CONDUTOR INFRATOR",
                bold: true,
                size: 20, // 10pt
                font: "Arial",
              }),
            ],
          }),

          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 35, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Número da Cédula (CNH):\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.numeroCedula, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Número de Registro CNH:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.numeroRegistroCNH, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 15, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "UF CNH:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.ufCnh, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // Parágrafo espaçador para dar espaço após a tabela
          new Paragraph({ spacing: { before: 200, after: 100 } }),

          // Seção 4: Datas de Controle
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Data de Preenchimento:\n", size: 16, font: "Arial", color: "666666" }),
                          new TextRun({ text: data.dataHoje, bold: true, size: 22, font: "Arial" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Data Limite para Indicação:\n", size: 16, font: "Arial", color: "e11d48" }),
                          new TextRun({ text: data.dataLimite, bold: true, size: 22, font: "Arial", color: "e11d48" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // Parágrafo espaçador para dar espaço após a tabela
          new Paragraph({ spacing: { before: 200, after: 200 } }),

          // Seção 5: Termo de Declaração e Assinaturas
          new Paragraph({
            spacing: { after: 300 },
            alignment: AlignmentType.JUSTIFIED,
            children: [
              new TextRun({
                text: "DECLARAÇÃO: O proprietário do veículo e o condutor identificado declaram que as informações acima são verdadeiras, assumindo total responsabilidade administrativa, cível e criminal por elas, bem como quanto à autenticidade dos documentos apresentados, no que lhes couber.",
                italics: true,
                size: 16, // 8pt
                font: "Arial",
                color: "555555",
              }),
            ],
          }),

          // Campos de Assinatura
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 45, type: WidthType.PERCENTAGE },
                    borders: { top: thinBorder, bottom: noBorder, left: noBorder, right: noBorder },
                    margins: { top: 400 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: "Assinatura do Proprietário\n", bold: true, size: 18, font: "Arial" }),
                          new TextRun({ text: "Nome: _____________________________", size: 16, font: "Arial", color: "777777" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 10, type: WidthType.PERCENTAGE },
                    borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
                    children: [],
                  }),
                  new TableCell({
                    width: { size: 45, type: WidthType.PERCENTAGE },
                    borders: { top: thinBorder, bottom: noBorder, left: noBorder, right: noBorder },
                    margins: { top: 400 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: "Assinatura do Condutor Infrator\n", bold: true, size: 18, font: "Arial" }),
                          new TextRun({ text: `Nome: ${data.nomeCondutor}`, size: 16, font: "Arial", color: "777777" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  // Empacotar o documento e retornar o Blob
  const blob = await Packer.toBlob(doc);
  return blob;
}
