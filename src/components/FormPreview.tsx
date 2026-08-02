/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { MergedFormData } from "../types";

interface FormPreviewProps {
  data: MergedFormData;
  themeMode?: "dark" | "light";
}

export function FormPreview({ data, themeMode = "dark" }: FormPreviewProps) {
  return (
    <div 
      className="bg-white border border-slate-300 rounded-lg p-6 font-sans text-slate-800 leading-snug w-full max-w-[700px] mx-auto shadow-md relative"
      id="physical-form-preview"
      style={{ minHeight: "880px" }}
    >
      {/* Marca d'água / Marcador para Impressão */}
      <div 
        className="absolute top-2 right-2 text-[10px] font-mono text-slate-400 select-none print:hidden"
        data-html2canvas-ignore="true"
      >
        Visualização de Impressão A4
      </div>

      {/* Box Superior para Anexar/Escanear (Representado na imagem por uma área vazia alta) */}
      <div className="border border-dashed border-slate-300 rounded p-8 mb-6 bg-slate-50/50 text-center flex flex-col justify-center items-center h-48">
        <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">Espaço para digitalização / Anexo da Autuação</span>
        <span className="text-[10px] text-slate-300 mt-1">Cole aqui a guia da multa se necessário</span>
      </div>

      {/* Conteúdo Principal do Formulário */}
      <div className="border-2 border-slate-800 p-4 bg-[#e8eae9] rounded">
        
        {/* Bloco 1: Título e Identificação de Infração */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b-2 border-slate-800 pb-3 mb-3">
          <div>
            <h4 className="text-sm font-black text-slate-900 tracking-tight uppercase">
              Identificação do Condutor Infrator
            </h4>
            <span className="text-xs font-bold text-slate-700">{data.orgao || "ÓRGÃO AUTUADOR"}</span>
          </div>
          <div className="text-right text-xs mt-2 md:mt-0 font-mono">
            <div><span className="font-bold">Auto:</span> {data.autoInfracao || "---"}</div>
            <div><span className="font-bold">Placa:</span> <span className="bg-white px-1.5 py-0.5 border border-slate-400 rounded text-xs font-bold font-mono">{data.placa || "---"}</span></div>
          </div>
        </div>

        {/* Bloco 2: Campos do Condutor */}
        <div className="space-y-2.5">
          {/* Nome do Condutor */}
          <div className="bg-white p-2 border border-slate-600 rounded">
            <label className="block text-[9px] uppercase font-bold text-slate-500">Nome do Condutor Infrator</label>
            <div className="text-sm font-semibold text-slate-900 min-h-[20px]">{data.nomeCondutor || "---"}</div>
          </div>

          {/* CPF e RG */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div className="bg-white p-2 border border-slate-600 rounded">
              <label className="block text-[9px] uppercase font-bold text-slate-500">CPF do Condutor Infrator</label>
              <div className="text-sm font-semibold text-slate-900 min-h-[20px]">{data.cpfCondutor || "---"}</div>
            </div>
            <div className="bg-white p-2 border border-slate-600 rounded">
              <label className="block text-[9px] uppercase font-bold text-slate-500">RG / UF / Expeditor</label>
              <div className="text-sm font-semibold text-slate-900 min-h-[20px]">
                {data.rgCondutor || "---"} {data.ufRg ? `(${data.ufRg})` : ""} {data.orgaoExpeditor ? `/ ${data.orgaoExpeditor}` : ""}
              </div>
            </div>
          </div>

          {/* Endereço */}
          <div className="bg-white p-2 border border-slate-600 rounded">
            <label className="block text-[9px] uppercase font-bold text-slate-500">Endereço do Condutor</label>
            <div className="text-sm font-semibold text-slate-900 min-h-[20px]">{data.enderecoCondutor || "---"}</div>
          </div>

          {/* CEP e Município */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <div className="bg-white p-2 border border-slate-600 rounded md:col-span-1">
              <label className="block text-[9px] uppercase font-bold text-slate-500">CEP</label>
              <div className="text-sm font-semibold text-slate-900 min-h-[20px]">{data.cep || "---"}</div>
            </div>
            <div className="bg-white p-2 border border-slate-600 rounded md:col-span-2">
              <label className="block text-[9px] uppercase font-bold text-slate-500">Município / UF</label>
              <div className="text-sm font-semibold text-slate-900 min-h-[20px]">{data.municipio || "---"}</div>
            </div>
          </div>
        </div>

        {/* Divisor Habilitação */}
        <h5 className="text-[10px] font-black uppercase text-slate-800 tracking-wider mt-4 mb-2 border-t border-slate-400 pt-3">
          Carteira de Habilitação ou Permissão para Dirigir do Condutor Infrator
        </h5>

        {/* Grid de Habilitação */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-4 space-y-2.5">
            {/* Número da Cédula */}
            <div className="bg-white p-2 border border-slate-600 rounded">
              <label className="block text-[9px] uppercase font-bold text-slate-500">Número da Cédula</label>
              <div className="text-sm font-semibold text-slate-900 min-h-[20px]">{data.numeroCedula || "---"}</div>
            </div>
            {/* Data de Hoje */}
            <div className="bg-white p-2 border border-slate-600 rounded">
              <label className="block text-[9px] uppercase font-bold text-slate-500">Data de Hoje</label>
              <div className="text-sm font-semibold text-slate-900 min-h-[20px]">{data.dataHoje || "---"}</div>
            </div>
            {/* Data Limite */}
            <div className="bg-white p-2 border border-red-400 rounded">
              <label className="block text-[9px] uppercase font-bold text-red-500">Dt. Término Ind. Cond.</label>
              <div className="text-sm font-bold text-red-600 min-h-[20px]">{data.dataLimite || "---"}</div>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            {/* Número de Registro */}
            <div className="bg-white p-2 border border-slate-600 rounded">
              <label className="block text-[9px] uppercase font-bold text-slate-500">Número Registro CNH</label>
              <div className="text-sm font-semibold text-slate-900 min-h-[20px]">{data.numeroRegistroCNH || "---"}</div>
            </div>
            {/* Assinatura Proprietário */}
            <div className="bg-white p-2 border border-slate-600 rounded flex flex-col justify-between h-[96px]">
              <label className="block text-[9px] uppercase font-bold text-slate-500">Assinatura do Proprietário</label>
              <div className="border-t border-dashed border-slate-400 mt-8 w-full"></div>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5 flex flex-col">
            {/* UF CNH */}
            <div className="bg-white p-2 border border-slate-600 rounded h-[46px]">
              <label className="block text-[9px] uppercase font-bold text-slate-500">UF SP</label>
              <div className="text-sm font-semibold text-slate-900">{data.ufCnh || "SP"}</div>
            </div>
            {/* Assinatura Condutor */}
            <div className="bg-white p-2 border border-slate-600 rounded flex flex-col justify-between h-[96px] flex-grow">
              <label className="block text-[9px] uppercase font-bold text-slate-500">Assinatura do Condutor</label>
              <div className="border-t border-dashed border-slate-400 mt-8 w-full"></div>
            </div>
          </div>
        </div>

        {/* Box Exclusivo Órgão de Trânsito */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 mt-3">
          <div className="md:col-span-7 flex items-center">
            <p className="text-[8px] leading-tight text-slate-600 italic">
              O proprietário do veículo e o condutor identificado declaram que as informações acima são verdadeiras assumindo total responsabilidade administrativa, cível e criminal por elas, bem como quanto à autenticidade dos documentos apresentados, no que lhes couber.
            </p>
          </div>
          <div className="md:col-span-5 border border-slate-400 rounded p-2 bg-white flex flex-col justify-between h-16">
            <span className="text-[8px] font-bold text-slate-400 uppercase">Para uso exclusivo do órgão de trânsito</span>
            <div className="h-4"></div>
          </div>
        </div>

      </div>
    </div>
  );
}
