/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import {
  Upload,
  Download,
  Search,
  FileText,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Printer,
  Archive,
  BookOpen,
  Sparkles,
  Info,
  Layers,
  ChevronRight,
  ShieldCheck,
  UserCheck,
  Bus,
  Sun
} from "lucide-react";
import { initialInfractions, initialDrivers } from "./data";
import { Infraction, DriverRecord, MergedFormData } from "./types";
import { parseExcelFile } from "./excelParser";
import { generateWordDoc } from "./documentGenerator";
import { FormPreview } from "./components/FormPreview";
import { ReportView } from "./components/ReportView";
import { ViacaoUniCover } from "./components/ViacaoUniCover";
import JSZip from "jszip";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const LOGO_UNI_URL = "https://raw.githubusercontent.com/Buenotec/Logo_UNI/refs/heads/main/logo_uni.png";

export default function App() {
  const [themeMode, setThemeMode] = useState<"dark" | "light">("dark");
  const isDark = themeMode === "dark";

  const [infractions, setInfractions] = useState<Infraction[]>(initialInfractions);
  const [drivers, setDrivers] = useState<DriverRecord[]>(initialDrivers);
  const [activeInfractionId, setActiveInfractionId] = useState<string>(initialInfractions[0]?.id || "");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedOrgao, setSelectedOrgao] = useState<string>("Todos");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Dicionário de edições customizadas por ID de infração para reter alterações temporárias do usuário
  const [editedData, setEditedData] = useState<Record<string, Partial<MergedFormData>>>({});
  
  const [activeTab, setActiveTab] = useState<"cover" | "workspace" | "documentation">("cover");
  const [isGeneratingBatch, setIsGeneratingBatch] = useState<boolean>(false);
  const [isGeneratingSingle, setIsGeneratingSingle] = useState<boolean>(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState<boolean>(false);
  const [isInIframe, setIsInIframe] = useState<boolean>(false);

  React.useEffect(() => {
    try {
      setIsInIframe(window.self !== window.top);
    } catch (e) {
      setIsInIframe(true);
    }
  }, []);

  // Restaurar dados originais de exemplo
  const handleRestoreDefaults = () => {
    setInfractions(initialInfractions);
    setDrivers(initialDrivers);
    setEditedData({});
    setActiveInfractionId(initialInfractions[0]?.id || "");
    setUploadError(null);
    setSuccessMessage("Dados de exemplo carregados com sucesso!");
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Gerenciador de upload de arquivo Excel (.xlsx)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setSuccessMessage(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result as ArrayBuffer;
        const { infractions: parsedInfractions, drivers: parsedDrivers } = parseExcelFile(data);
        
        if (parsedInfractions.length === 0) {
          setUploadError("Nenhuma infração identificada. Verifique se o arquivo possui a aba 'Plan1' com as colunas necessárias.");
          return;
        }

        setInfractions(parsedInfractions);
        if (parsedDrivers.length > 0) {
          setDrivers(parsedDrivers);
        } else {
          setUploadError(
            "Alerta: Nenhuma aba correspondente a 'Base de Dados' de motoristas foi encontrada. Você poderá editar os dados manualmente."
          );
        }
        
        setEditedData({}); // Resetar edições ao carregar nova planilha
        setActiveInfractionId(parsedInfractions[0].id);
        setSuccessMessage(`Planilha carregada! ${parsedInfractions.length} autuações e ${parsedDrivers.length} motoristas cadastrados.`);
        setTimeout(() => setSuccessMessage(null), 5000);
      } catch (err: any) {
        setUploadError(`Erro ao ler o arquivo Excel: ${err.message || err}`);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Encontra o registro de motorista de uma infração específica
  const getDriverForInfraction = (infraction: Infraction): DriverRecord | undefined => {
    return drivers.find(
      (d) => d.nome.trim().toUpperCase() === infraction.nomeCondutor.trim().toUpperCase()
    );
  };

  // Consolida os dados reais e as edições manuais feitas pelo usuário
  const getMergedData = (infraction: Infraction): MergedFormData => {
    const driver = getDriverForInfraction(infraction);
    const custom = editedData[infraction.id] || {};

    // Formatar endereço consolidado
    let address = "";
    if (driver) {
      const rua = driver.rua || "";
      const num = driver.numero || "";
      const bairro = driver.bairro || "";
      address = `${rua}${num ? `, ${num}` : ""}${bairro ? ` - ${bairro}` : ""}`;
    } else {
      address = infraction.enderecoCondutor || "";
    }

    return {
      autoInfracao: custom.autoInfracao ?? infraction.autoInfracao,
      orgao: custom.orgao ?? infraction.orgao,
      placa: custom.placa ?? infraction.placa,
      dataInfracao: custom.dataInfracao ?? infraction.dataInfracaoFormatada,
      dataLimite: custom.dataLimite ?? infraction.dataLimiteFormatada,
      nomeCondutor: custom.nomeCondutor ?? (driver ? driver.nome : infraction.nomeCondutor),
      cpfCondutor: custom.cpfCondutor ?? (driver ? driver.cpf : infraction.cpfCondutor),
      rgCondutor: custom.rgCondutor ?? (driver ? driver.rg : infraction.rgCondutor),
      ufRg: custom.ufRg ?? (driver ? driver.ufRg : "SP"),
      orgaoExpeditor: custom.orgaoExpeditor ?? (driver ? driver.orgaoExpeditor : "SSP"),
      enderecoCondutor: custom.enderecoCondutor ?? address,
      municipio: custom.municipio ?? (driver ? driver.cidade : infraction.municipio),
      cep: custom.cep ?? (driver ? driver.cep : infraction.cep),
      numeroCedula: custom.numeroCedula ?? (driver ? driver.nCelulaCnh : infraction.numeroCedula),
      numeroRegistroCNH: custom.numeroRegistroCNH ?? (driver ? driver.cnhNumero : infraction.numeroRegistroCNH),
      ufCnh: custom.ufCnh ?? (driver ? driver.cnhUf : "SP"),
      cnhVencimento: custom.cnhVencimento ?? (driver ? driver.cnhVencimento : ""),
      cnhCat: custom.cnhCat ?? (driver ? driver.cnhCat : ""),
      dataHoje: custom.dataHoje ?? infraction.hoje,
    };
  };

  // Atualiza um campo específico da infração ativa
  const handleFieldChange = (field: keyof MergedFormData, value: string) => {
    if (!activeInfractionId) return;
    setEditedData((prev) => ({
      ...prev,
      [activeInfractionId]: {
        ...prev[activeInfractionId],
        [field]: value,
      },
    }));
  };

  // Filtra as infrações com base na busca e no órgão selecionado
  const filteredInfractions = useMemo(() => {
    return infractions.filter((inf) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        inf.placa.toLowerCase().includes(query) ||
        inf.autoInfracao.toLowerCase().includes(query) ||
        inf.nomeCondutor.toLowerCase().includes(query);

      const matchesOrgao = selectedOrgao === "Todos" || inf.orgao === selectedOrgao;

      return matchesSearch && matchesOrgao;
    });
  }, [infractions, searchQuery, selectedOrgao]);

  // Lista única de órgãos autuadores para o filtro dropdown
  const listOrgaos = useMemo(() => {
    const list = new Set(infractions.map((i) => i.orgao));
    return ["Todos", ...Array.from(list)];
  }, [infractions]);

  // Infração atualmente ativa para edição e visualização
  const activeInfraction = useMemo(() => {
    return infractions.find((i) => i.id === activeInfractionId) || infractions[0];
  }, [infractions, activeInfractionId]);

  // Dados consolidados da infração ativa
  const activeMergedData = useMemo(() => {
    if (!activeInfraction) return null;
    return getMergedData(activeInfraction);
  }, [activeInfraction, editedData, drivers]);

  // Quantidade de registros que possuem condutor cruzado com sucesso
  const statsSummary = useMemo(() => {
    let matchedCount = 0;
    let incompleteCount = 0;

    infractions.forEach((inf) => {
      const driver = getDriverForInfraction(inf);
      if (driver) {
        matchedCount++;
        // Se falta CPF ou CNH
        if (!driver.cpf || !driver.cnhNumero || !driver.nCelulaCnh) {
          incompleteCount++;
        }
      } else {
        incompleteCount++;
      }
    });

    return {
      total: infractions.length,
      matched: matchedCount,
      unmatchedOrIncomplete: incompleteCount,
      driversCount: drivers.length,
    };
  }, [infractions, drivers]);

  // Baixa o documento Word individual preenchido
  const downloadSingleDocx = async () => {
    if (!activeMergedData) return;
    setIsGeneratingSingle(true);
    try {
      const blob = await generateWordDoc(activeMergedData);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `FORMULARIO_INDICAR_${activeMergedData.placa}_${activeMergedData.autoInfracao}.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Ocorreu um erro ao gerar o arquivo de Word.");
    } finally {
      setIsGeneratingSingle(false);
    }
  };

  // Imprime o formulário atual utilizando a janela de impressão do navegador
  const handlePrint = () => {
    window.print();
  };

  // Gera e faz download do formulário atual como um PDF real em alta resolução
  const downloadPDF = async () => {
    if (!activeMergedData) return;
    const element = document.getElementById("physical-form-preview");
    if (!element) {
      alert("Erro: O formulário de visualização não foi encontrado.");
      return;
    }

    setIsGeneratingPDF(true);
    try {
      // Configurar opções do html2canvas para obter alta qualidade
      const canvas = await html2canvas(element, {
        scale: 2, // Aumenta a densidade de pixels para que o texto do PDF não fique embaçado
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      
      // Criar um documento PDF em tamanho A4
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = 210; // Largura do A4 em mm
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Adiciona a imagem gerada ao PDF
      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight, undefined, "FAST");
      
      // Salva o PDF gerado
      const fileName = `FORMULARIO_INDICACAO_${activeMergedData.placa}_${activeMergedData.autoInfracao}.pdf`;
      pdf.save(fileName);
      
      setSuccessMessage("PDF gerado e baixado com sucesso!");
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      console.error("Erro ao gerar PDF:", err);
      alert(`Ocorreu um erro ao gerar o arquivo PDF: ${err.message || err}`);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Gera e baixa todos os formulários ativos filtrados dentro de um arquivo .ZIP
  const downloadBatchZip = async () => {
    if (filteredInfractions.length === 0) {
      alert("Nenhuma multa encontrada no filtro atual para exportar.");
      return;
    }
    
    setIsGeneratingBatch(true);
    try {
      const zip = new JSZip();
      
      for (const inf of filteredInfractions) {
        const merged = getMergedData(inf);
        const blob = await generateWordDoc(merged);
        const fileName = `FORMULARIO_INDICAR_${merged.placa}_${merged.autoInfracao}.docx`;
        zip.file(fileName, blob);
      }
      
      const zipContent = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipContent);
      const a = document.createElement("a");
      a.href = url;
      a.download = `LOTE_FORMULARIOS_INDICACAO_${filteredInfractions.length}_ITENS.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error(err);
      alert(`Erro ao gerar o lote comprimido: ${err.message || err}`);
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 antialiased ${
      isDark ? "bg-slate-950 text-slate-100" : "bg-slate-50/70 text-slate-800"
    }`}>
      {/* Header Principal */}
      <header className={`sticky top-0 z-50 backdrop-blur-md border-b px-6 py-3.5 flex flex-col md:flex-row justify-between items-center gap-4 transition-all duration-300 print:hidden ${
        isDark
          ? "bg-slate-950/90 border-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.6)]"
          : "bg-white/95 border-slate-100 shadow-xs"
      }`}>
        <div className="flex items-center gap-3">
          <div className="relative cursor-pointer group" onClick={() => setActiveTab("cover")}>
            <div className={`p-2 rounded-xl border flex items-center justify-center transition-all ${
              isDark
                ? "bg-white/95 border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                : "bg-white border-slate-200/80 shadow-xs"
            }`}>
              <img
                src={LOGO_UNI_URL}
                alt="Logo Viação UNI"
                className="h-8 md:h-9 w-auto object-contain"
              />
            </div>
          </div>
          <div>
            <h1 className={`text-base md:text-lg font-bold tracking-tight flex items-center gap-2 ${
              isDark ? "text-white" : "text-slate-900"
            }`}>
              <span>Viação UNI</span>
              <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                isDark
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/30 shadow-[0_0_8px_rgba(6,182,212,0.2)]"
                  : "bg-orange-50 text-orange-700 border-orange-100/80"
              }`}>
                <Sparkles className={`w-2.5 h-2.5 ${isDark ? "text-cyan-400" : "text-orange-500"}`} /> Portal Oficial
              </span>
            </h1>
            <p className={`text-[11px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>Gestão Corporativa de Frota e Automação de Indicação de Condutores</p>
          </div>
        </div>

        {/* Controles do Header: Toggle de Tema Global e Toggle de Abas */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          
          {/* Botão Global de Alternância de Tema */}
          <button
            onClick={() => setThemeMode(isDark ? "light" : "dark")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
              isDark
                ? "bg-slate-900 hover:bg-slate-800 text-cyan-300 border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                : "bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200 shadow-xs"
            }`}
            title="Alternar Tema Visual (Dark Neon x Light Corporativo)"
          >
            {isDark ? (
              <>
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span className="hidden sm:inline">Visual Neon</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-orange-500" />
                <span className="hidden sm:inline">Visual Light</span>
              </>
            )}
          </button>

          {/* Toggle de Abas */}
          <div className={`flex p-1 rounded-xl border w-full md:w-auto ${
            isDark ? "bg-slate-900 border-slate-800" : "bg-slate-100 border-slate-200/60"
          }`}>
            <button
              onClick={() => setActiveTab("cover")}
              className={`flex-1 md:flex-initial px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "cover"
                  ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm"
                  : isDark
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Bus className="w-3.5 h-3.5" />
              Portal UNI
            </button>
            <button
              onClick={() => setActiveTab("workspace")}
              className={`flex-1 md:flex-initial px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "workspace"
                  ? isDark
                    ? "bg-slate-800 text-cyan-300 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.3)]"
                    : "bg-white text-slate-900 shadow-sm"
                  : isDark
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Layers className={`w-3.5 h-3.5 ${isDark ? "text-cyan-400" : "text-indigo-600"}`} />
              Painel de Indicações
            </button>
            <button
              onClick={() => setActiveTab("documentation")}
              className={`flex-1 md:flex-initial px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "documentation"
                  ? isDark
                    ? "bg-slate-800 text-cyan-300 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.3)]"
                    : "bg-white text-slate-900 shadow-sm"
                  : isDark
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <BookOpen className={`w-3.5 h-3.5 ${isDark ? "text-cyan-400" : "text-indigo-600"}`} />
              Manual Técnico
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Banner de Mensagens de Erro ou Sucesso */}
        {uploadError && (
          <div className={`border rounded-xl p-4 flex gap-3 text-xs items-start shadow-sm print:hidden ${
            isDark
              ? "bg-amber-950/60 border-amber-500/40 text-amber-200"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}>
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5 animate-bounce" />
            <div className="space-y-1">
              <span className="font-bold">Aviso / Inconsistência Encontrada:</span>
              <p className={isDark ? "text-amber-300 leading-relaxed" : "text-amber-700 leading-relaxed"}>{uploadError}</p>
            </div>
          </div>
        )}

        {successMessage && (
          <div className={`border rounded-xl p-4 flex gap-3 text-xs items-center shadow-sm print:hidden animate-fade-in ${
            isDark
              ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-200"
              : "bg-emerald-50 border-emerald-200 text-emerald-900"
          }`}>
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}

        {/* TAB 0: CAPA & PORTAL VIAÇÃO UNI */}
        {activeTab === "cover" && (
          <ViacaoUniCover
            infractions={infractions}
            drivers={drivers}
            onGoToWorkspace={() => setActiveTab("workspace")}
            onGoToDocs={() => setActiveTab("documentation")}
            onSelectInfraction={(id) => {
              setActiveInfractionId(id);
            }}
            onOpenInWorkspace={(id) => {
              setActiveInfractionId(id);
              setActiveTab("workspace");
            }}
            themeMode={themeMode}
            onThemeChange={(mode) => setThemeMode(mode)}
          />
        )}

        {/* TAB 1: PAINEL DE GERAÇÃO */}
        {activeTab === "workspace" && (
          <div className="space-y-6">
            
            {/* Bloco de Upload e Resumo Estatístico */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch print:hidden">
              
              {/* Painel de Upload */}
              <div className={`lg:col-span-4 border rounded-2xl p-5 flex flex-col justify-between transition-all ${
                isDark
                  ? "bg-slate-900/90 border-slate-800 shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                  : "bg-white border-slate-100 shadow-xs"
              }`}>
                <div>
                  <h3 className={`text-sm font-bold flex items-center gap-2 ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}>
                    <Upload className={`w-4 h-4 ${isDark ? "text-cyan-400" : "text-indigo-600"}`} />
                    Carregar Planilha do Excel
                  </h3>
                  <p className={`text-[11px] mt-1 leading-relaxed ${
                    isDark ? "text-slate-400" : "text-slate-400"
                  }`}>
                    Carregue seu arquivo <code className={`font-mono px-1 rounded border ${
                      isDark
                        ? "bg-slate-950 text-cyan-300 border-slate-800"
                        : "bg-slate-50 text-indigo-700 border-slate-100"
                    }`}>1.0_Base Dados.xlsx</code> para cruzar as multas e condutores.
                  </p>
                </div>

                <div className="mt-4 flex gap-3">
                  <label className={`flex-1 border border-dashed rounded-xl p-3 text-center cursor-pointer transition-colors flex flex-col items-center justify-center ${
                    isDark
                      ? "border-slate-700 hover:border-cyan-500 bg-slate-950/80 hover:bg-slate-950 text-slate-300"
                      : "border-slate-300 hover:border-indigo-500 bg-slate-50/50 hover:bg-slate-50 text-slate-600"
                  }`}>
                    <input
                      type="file"
                      accept=".xlsx, .xls"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Download className={`w-5 h-5 mb-1 ${isDark ? "text-cyan-400" : "text-slate-400"}`} />
                    <span className="text-[11px] font-semibold">Escolher Arquivo</span>
                  </label>

                  <button
                    onClick={handleRestoreDefaults}
                    className={`border rounded-xl px-3 text-center transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      isDark
                        ? "border-slate-800 hover:bg-slate-800/80 text-slate-300"
                        : "border-slate-200 hover:bg-slate-50 text-slate-500"
                    }`}
                    title="Restaurar dados padrões de exemplo para demonstração"
                  >
                    <RefreshCw className="w-4 h-4 text-slate-400" />
                    <span className="text-[10px] font-medium">Exemplo</span>
                  </button>
                </div>
              </div>

              {/* Estatísticas de Cruzamento */}
              <div className={`lg:col-span-8 border rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 transition-all ${
                isDark
                  ? "bg-slate-900/90 border-slate-800 shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                  : "bg-white border-slate-100 shadow-xs"
              }`}>
                <div className={`rounded-xl p-3 border ${
                  isDark ? "bg-slate-950/80 border-slate-800/80" : "bg-slate-50/50 border-slate-100"
                }`}>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Total de Multas</span>
                  <div className={`text-2xl font-black mt-1 font-mono ${isDark ? "text-white" : "text-slate-900"}`}>
                    {statsSummary.total}
                  </div>
                  <span className="text-[9px] text-slate-400">Na aba Plan1</span>
                </div>

                <div className={`rounded-xl p-3 border ${
                  isDark ? "bg-slate-950/80 border-slate-800/80" : "bg-slate-50/50 border-slate-100"
                }`}>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Condutores Base</span>
                  <div className={`text-2xl font-black mt-1 font-mono ${isDark ? "text-white" : "text-slate-900"}`}>
                    {statsSummary.driversCount}
                  </div>
                  <span className="text-[9px] text-slate-400">Na Base de Dados</span>
                </div>

                <div className={`rounded-xl p-3 border ${
                  isDark
                    ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-200"
                    : "bg-emerald-50/30 border-emerald-100/50 text-emerald-900"
                }`}>
                  <span className="text-[10px] uppercase font-bold text-emerald-500">Cruzados (Ok)</span>
                  <div className="text-2xl font-black text-emerald-400 mt-1 font-mono flex items-center gap-1.5">
                    {statsSummary.matched}
                    <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  </div>
                  <span className="text-[9px] text-emerald-500/80">Vínculo perfeito</span>
                </div>

                <div className={`rounded-xl p-3 border ${
                  isDark
                    ? "bg-amber-950/30 border-amber-500/30 text-amber-200"
                    : "bg-amber-50/30 border-amber-100/50 text-amber-900"
                }`}>
                  <span className="text-[10px] uppercase font-bold text-amber-500">Incompletos / S/ Base</span>
                  <div className="text-2xl font-black text-amber-400 mt-1 font-mono flex items-center gap-1.5">
                    {statsSummary.unmatchedOrIncomplete}
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  </div>
                  <span className="text-[9px] text-amber-500/80">Exige ajuste manual</span>
                </div>
              </div>
            </div>

            {/* Espaço de Trabalho Dual (Lista e Edição / Preview Real) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Esquerda: Lista de Multas e Form de Edição */}
              <div className="lg:col-span-6 space-y-6 print:hidden">
                
                {/* Lista e Filtros */}
                <div className={`border rounded-2xl p-5 space-y-4 transition-all ${
                  isDark
                    ? "bg-slate-900/90 border-slate-800 shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                    : "bg-white border-slate-100 shadow-xs"
                }`}>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h3 className={`font-bold text-sm flex items-center gap-1.5 ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}>
                      <Layers className={`w-4 h-4 ${isDark ? "text-cyan-400" : "text-indigo-600"}`} />
                      Selecione uma Autuação
                    </h3>
                    
                    {/* Botão para Gerar em Lote */}
                    <button
                      onClick={downloadBatchZip}
                      disabled={isGeneratingBatch || filteredInfractions.length === 0}
                      className={`w-full sm:w-auto text-xs font-semibold px-3 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50 ${
                        isDark
                          ? "bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                          : "bg-slate-900 hover:bg-black text-white"
                      }`}
                    >
                      {isGeneratingBatch ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Archive className="w-3.5 h-3.5 text-cyan-200" />
                      )}
                      Gerar Lote (ZIP)
                    </button>
                  </div>

                  {/* Filtros */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Campo de Busca */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Buscar placa, auto ou condutor..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 border rounded-xl text-xs outline-none transition-all ${
                          isDark
                            ? "bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                            : "bg-slate-50/50 border-slate-200 text-slate-900 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                        }`}
                      />
                    </div>

                    {/* Dropdown de Órgão */}
                    <div className="relative">
                      <select
                        value={selectedOrgao}
                        onChange={(e) => setSelectedOrgao(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-xs outline-none transition-all appearance-none cursor-pointer ${
                          isDark
                            ? "bg-slate-950 border-slate-800 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                            : "bg-slate-50/50 border-slate-200 text-slate-900 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                        }`}
                      >
                        {listOrgaos.map((org) => (
                          <option key={org} value={org} className={isDark ? "bg-slate-900 text-white" : ""}>
                            Filtro Órgão: {org}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                    </div>
                  </div>

                  {/* Tabela / Lista das Multas */}
                  <div className={`border rounded-xl overflow-hidden max-h-56 overflow-y-auto ${
                    isDark ? "border-slate-800" : "border-slate-100"
                  }`}>
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className={`sticky top-0 font-medium ${
                        isDark ? "bg-slate-950 text-slate-400 border-b border-slate-800" : "bg-slate-50 text-slate-500"
                      }`}>
                        <tr>
                          <th className="p-3">Auto / Órgão</th>
                          <th className="p-3">Placa</th>
                          <th className="p-3">Condutor Vinculado</th>
                          <th className="p-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${isDark ? "divide-slate-800/60" : "divide-slate-100"}`}>
                        {filteredInfractions.map((inf) => {
                          const driver = getDriverForInfraction(inf);
                          const isActive = inf.id === activeInfractionId;
                          const hasIncomplete = !driver || !driver.cpf || !driver.nCelulaCnh || !driver.cnhNumero;

                          return (
                            <tr
                              key={inf.id}
                              onClick={() => setActiveInfractionId(inf.id)}
                              className={`cursor-pointer transition-colors ${
                                isActive
                                  ? isDark
                                    ? "bg-cyan-950/60 hover:bg-cyan-950/80 text-cyan-200 font-semibold"
                                    : "bg-indigo-50/60 hover:bg-indigo-50 text-slate-900"
                                  : isDark
                                    ? "hover:bg-slate-800/80 text-slate-300"
                                    : "hover:bg-slate-50 text-slate-700"
                              }`}
                            >
                              <td className="p-3">
                                <div className={`font-bold ${isDark ? "text-white" : "text-slate-800"}`}>{inf.autoInfracao}</div>
                                <div className="text-[10px] text-slate-400 mt-0.5 max-w-[120px] truncate">{inf.orgao}</div>
                              </td>
                              <td className="p-3">
                                <span className={`px-1.5 py-0.5 rounded font-mono font-bold border ${
                                  isDark
                                    ? "bg-slate-950 text-cyan-300 border-cyan-500/30"
                                    : "bg-slate-100 text-slate-700 border-slate-200"
                                }`}>
                                  {inf.placa}
                                </span>
                              </td>
                              <td className="p-3">
                                <div className={`font-semibold truncate max-w-[150px] ${isDark ? "text-slate-200" : "text-slate-700"}`}>
                                  {inf.nomeCondutor}
                                </div>
                                <div className="text-[10px] text-slate-400 mt-0.5">
                                  {driver ? `CNH: ${driver.cnhNumero || "Sem CNH"}` : "Sem cadastro na Base"}
                                </div>
                              </td>
                              <td className="p-3 text-right">
                                {hasIncomplete ? (
                                  <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] border ${
                                    isDark
                                      ? "bg-amber-950/50 text-amber-300 border-amber-500/30"
                                      : "bg-amber-50 text-amber-700 border-amber-200"
                                  }`}>
                                    <AlertTriangle className="w-2.5 h-2.5 text-amber-500" />
                                    Ajustar
                                  </span>
                                ) : (
                                  <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] border ${
                                    isDark
                                      ? "bg-emerald-950/50 text-emerald-300 border-emerald-500/30"
                                      : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  }`}>
                                    <CheckCircle className="w-2.5 h-2.5 text-emerald-500" />
                                    Ok
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                        {filteredInfractions.length === 0 && (
                          <tr>
                            <td colSpan={4} className="p-8 text-center text-slate-400 text-xs">
                              Nenhuma infração corresponde aos termos de busca aplicados.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Editor de Formulário Ativo */}
                {activeMergedData && (
                  <div className={`border rounded-2xl p-5 space-y-4 transition-all ${
                    isDark
                      ? "bg-slate-900/90 border-slate-800 shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                      : "bg-white border-slate-100 shadow-xs"
                  }`}>
                    <div className={`border-b pb-3 flex justify-between items-center ${
                      isDark ? "border-slate-800" : "border-slate-100"
                    }`}>
                      <div>
                        <h3 className={`font-bold text-sm flex items-center gap-1.5 ${
                          isDark ? "text-white" : "text-slate-900"
                        }`}>
                          <Info className={`w-4 h-4 ${isDark ? "text-cyan-400" : "text-indigo-600"}`} />
                          Edição Rápida de Dados
                        </h3>
                        <p className="text-[10px] text-slate-400">
                          Edite os campos abaixo caso falte alguma informação na Base de Dados.
                        </p>
                      </div>
                      
                      {/* Alerta de dado vazio ou zerado */}
                      {(!getDriverForInfraction(activeInfraction) || activeMergedData.enderecoCondutor === "0") && (
                        <span className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded font-medium border border-red-100 flex items-center gap-1 animate-pulse">
                          <AlertTriangle className="w-3 h-3" /> Incompleto
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Dados da Autuação */}
                      <div className={`sm:col-span-2 p-3 rounded-xl space-y-3 border ${
                        isDark ? "bg-slate-950/80 border-slate-800" : "bg-slate-50/50 border-slate-100"
                      }`}>
                        <span className="text-[10px] uppercase font-bold text-slate-400">1. Dados do Auto de Infração</span>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">Código do Auto</label>
                            <input
                              type="text"
                              value={activeMergedData.autoInfracao}
                              onChange={(e) => handleFieldChange("autoInfracao", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">Placa do Carro</label>
                            <input
                              type="text"
                              value={activeMergedData.placa}
                              onChange={(e) => handleFieldChange("placa", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none font-mono font-bold ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-cyan-300 focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-[10px] text-slate-400 mb-1">Órgão Autuador</label>
                            <input
                              type="text"
                              value={activeMergedData.orgao}
                              onChange={(e) => handleFieldChange("orgao", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Dados Pessoais do Condutor */}
                      <div className={`sm:col-span-2 p-3 rounded-xl space-y-3 border ${
                        isDark ? "bg-slate-950/80 border-slate-800" : "bg-slate-50/50 border-slate-100"
                      }`}>
                        <span className="text-[10px] uppercase font-bold text-slate-400">2. Identificação do Condutor Infrator</span>
                        <div className="space-y-2.5">
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">Nome Completo</label>
                            <input
                              type="text"
                              value={activeMergedData.nomeCondutor}
                              onChange={(e) => handleFieldChange("nomeCondutor", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-1">CPF</label>
                              <input
                                type="text"
                                value={activeMergedData.cpfCondutor}
                                onChange={(e) => handleFieldChange("cpfCondutor", e.target.value)}
                                className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none ${
                                  isDark
                                    ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                    : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                                }`}
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-1">RG</label>
                              <input
                                type="text"
                                value={activeMergedData.rgCondutor}
                                onChange={(e) => handleFieldChange("rgCondutor", e.target.value)}
                                className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none ${
                                  isDark
                                    ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                    : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                                }`}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Endereço */}
                      <div className={`sm:col-span-2 p-3 rounded-xl space-y-3 border ${
                        isDark ? "bg-slate-950/80 border-slate-800" : "bg-slate-50/50 border-slate-100"
                      }`}>
                        <span className="text-[10px] uppercase font-bold text-slate-400">3. Endereço</span>
                        <div className="space-y-2.5">
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">Rua, Número e Bairro</label>
                            <input
                              type="text"
                              value={activeMergedData.enderecoCondutor}
                              onChange={(e) => handleFieldChange("enderecoCondutor", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-2.5">
                            <div className="col-span-2">
                              <label className="block text-[10px] text-slate-400 mb-1">Município</label>
                              <input
                                type="text"
                                value={activeMergedData.municipio}
                                onChange={(e) => handleFieldChange("municipio", e.target.value)}
                                className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none ${
                                  isDark
                                    ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                    : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                                }`}
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-1">CEP</label>
                              <input
                                type="text"
                                value={activeMergedData.cep}
                                onChange={(e) => handleFieldChange("cep", e.target.value)}
                                className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none font-mono ${
                                  isDark
                                    ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                    : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                                }`}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Habilitação (CNH) */}
                      <div className={`sm:col-span-2 p-3 rounded-xl space-y-3 border ${
                        isDark ? "bg-slate-950/80 border-slate-800" : "bg-slate-50/50 border-slate-100"
                      }`}>
                        <span className="text-[10px] uppercase font-bold text-slate-400">4. Detalhes de Habilitação (CNH)</span>
                        <div className="grid grid-cols-3 gap-2.5">
                          <div className="col-span-2">
                            <label className="block text-[10px] text-slate-400 mb-1">Registro CNH</label>
                            <input
                              type="text"
                              value={activeMergedData.numeroRegistroCNH}
                              onChange={(e) => handleFieldChange("numeroRegistroCNH", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none font-mono ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">Cédula CNH</label>
                            <input
                              type="text"
                              value={activeMergedData.numeroCedula}
                              onChange={(e) => handleFieldChange("numeroCedula", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none font-mono ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">UF CNH</label>
                            <input
                              type="text"
                              value={activeMergedData.ufCnh}
                              onChange={(e) => handleFieldChange("ufCnh", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">Data Hoje</label>
                            <input
                              type="text"
                              value={activeMergedData.dataHoje}
                              onChange={(e) => handleFieldChange("dataHoje", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-white focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">Data Limite</label>
                            <input
                              type="text"
                              value={activeMergedData.dataLimite}
                              onChange={(e) => handleFieldChange("dataLimite", e.target.value)}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none font-semibold ${
                                isDark
                                  ? "bg-slate-900 border-slate-700 text-red-400 focus:border-cyan-500"
                                  : "bg-white border-slate-200 text-red-600 focus:ring-1 focus:ring-indigo-500"
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </div>

              {/* Direita: Live Form Preview e Painel de Exportação */}
              <div className="lg:col-span-6 space-y-4">
                
                {/* Aviso Informativo sobre Iframe / Sandbox do AI Studio */}
                {isInIframe && activeMergedData && (
                  <div className={`border rounded-2xl p-4 text-xs flex gap-3 shadow-xs print:hidden ${
                    isDark
                      ? "bg-amber-950/60 border-amber-500/40 text-amber-200"
                      : "bg-amber-50 border-amber-200/80 text-amber-950"
                  }`}>
                    <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="font-bold">Aviso do Visualizador (Iframe Sandbox):</span>
                      <p className={isDark ? "text-amber-300 leading-relaxed" : "text-amber-700 leading-relaxed"}>
                        Navegadores de internet costumam bloquear download de PDFs e impressão dentro de quadros de visualização do AI Studio. 
                        Se os botões abaixo não funcionarem, clique em <strong className={isDark ? "text-cyan-300" : "text-indigo-600"}>"Abrir em Nova Aba"</strong> (ícone no topo direito da janela do AI Studio) para usá-los normalmente!
                      </p>
                    </div>
                  </div>
                )}

                {/* Botões de Ação para o Item Selecionado */}
                {activeMergedData && (
                  <div className={`border rounded-2xl p-5 shadow-xs flex flex-wrap gap-3 items-center justify-between transition-all print:hidden ${
                    isDark
                      ? "bg-slate-900/90 border-slate-800"
                      : "bg-white border-slate-100"
                  }`}>
                    <div className="space-y-0.5">
                      <h4 className={`text-xs font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                        Ações para a Placa {activeMergedData.placa}
                      </h4>
                      <p className="text-[10px] text-slate-400">Gere e salve os documentos preenchidos em Word ou PDF.</p>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={downloadSingleDocx}
                        disabled={isGeneratingSingle}
                        className={`flex-1 sm:flex-initial text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50 ${
                          isDark
                            ? "bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                            : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100"
                        }`}
                      >
                        {isGeneratingSingle ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Download className="w-4 h-4 text-indigo-200" />
                        )}
                        Word (.docx)
                      </button>

                      <button
                        onClick={downloadPDF}
                        disabled={isGeneratingPDF}
                        className={`flex-1 sm:flex-initial text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50 ${
                          isDark
                            ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100"
                        }`}
                      >
                        {isGeneratingPDF ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <FileText className="w-4 h-4 text-emerald-200" />
                        )}
                        Salvar PDF
                      </button>

                      <button
                        onClick={handlePrint}
                        className={`flex-1 sm:flex-initial border text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          isDark
                            ? "border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-200"
                            : "border-slate-200 hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <Printer className="w-4 h-4 text-slate-400" />
                        Imprimir
                      </button>
                    </div>
                  </div>
                )}

                {/* Formulário Virtual */}
                {activeMergedData ? (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2 print:hidden">
                      Visualização em Tempo Real (A4)
                    </h3>
                    <div className={`rounded-2xl transition-all ${
                      isDark ? "bg-slate-900/80 border border-slate-800 p-4 shadow-[0_0_30px_rgba(0,0,0,0.7)]" : ""
                    }`}>
                      <FormPreview data={activeMergedData} themeMode={themeMode} />
                    </div>
                  </div>
                ) : (
                  <div className={`border rounded-2xl p-16 text-center shadow-xs flex flex-col justify-center items-center gap-3 ${
                    isDark ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-100"
                  }`}>
                    <FileText className="w-12 h-12 text-slate-400" />
                    <p className="text-slate-400 text-sm font-medium">Carregue ou selecione uma infração para visualizar o formulário.</p>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: MANUAL E ESTUDO TÉCNICO */}
        {activeTab === "documentation" && (
          <div className="animate-fade-in print:hidden">
            <ReportView themeMode={themeMode} />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className={`border-t py-6 text-center text-xs mt-auto print:hidden transition-all ${
        isDark ? "bg-slate-950 border-slate-900 text-slate-400" : "bg-white border-slate-100 text-slate-400"
      }`}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>
            © 2026 <strong className={isDark ? "text-cyan-400" : "text-slate-800"}>Portal Viação UNI</strong>. Automação de Indicação de Condutor Infrator de Alta Performance.
          </span>
          <span className={`flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-full border ${
            isDark
              ? "bg-slate-900 text-slate-300 border-slate-800"
              : "bg-slate-50 text-slate-500 border-slate-100"
          }`}>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            Processamento local e seguro • Sem upload de segredos
          </span>
        </div>
      </footer>
    </div>
  );
}
