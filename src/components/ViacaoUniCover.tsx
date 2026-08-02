import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bus,
  ShieldCheck,
  Zap,
  Users,
  Award,
  ChevronRight,
  Sparkles,
  FileText,
  Activity,
  Gauge,
  MapPin,
  Clock,
  CheckCircle2,
  Play,
  Pause,
  ArrowRight,
  TrendingUp,
  Cpu,
  BookmarkCheck,
  Compass,
  Radio,
  BarChart3,
  AlertTriangle,
  FileSpreadsheet,
  Car,
  Search,
  Eye,
  Sun,
  Moon,
  Palette,
  Layers,
  Sliders,
  Check
} from "lucide-react";
import { Infraction, DriverRecord } from "../types";

interface ViacaoUniCoverProps {
  infractions: Infraction[];
  drivers: DriverRecord[];
  onGoToWorkspace: () => void;
  onGoToDocs: () => void;
  onSelectInfraction?: (id: string) => void;
  onOpenInWorkspace?: (id: string) => void;
  themeMode?: ThemeMode;
  onThemeChange?: (mode: ThemeMode) => void;
}

const LOGO_URL = "https://raw.githubusercontent.com/Buenotec/Logo_UNI/refs/heads/main/logo_uni.png";

export type ThemeMode = "dark" | "light";

export const ViacaoUniCover: React.FC<ViacaoUniCoverProps> = ({
  infractions,
  drivers,
  onGoToWorkspace,
  onGoToDocs,
  onSelectInfraction,
  onOpenInWorkspace,
  themeMode: controlledThemeMode,
  onThemeChange
}) => {
  const [internalThemeMode, setInternalThemeMode] = useState<ThemeMode>("dark");
  const themeMode = controlledThemeMode ?? internalThemeMode;

  const handleSetThemeMode = (mode: ThemeMode) => {
    setInternalThemeMode(mode);
    if (onThemeChange) {
      onThemeChange(mode);
    }
  };
  const [isPlayingAnimation, setIsPlayingAnimation] = useState<boolean>(true);
  const [selectedInfractionId, setSelectedInfractionId] = useState<string>(
    infractions.length > 0 ? infractions[0].id : ""
  );

  // Mapeamento de estatísticas REAIS calculadas a partir dos dados do sistema
  const realStats = useMemo(() => {
    const totalInfractions = infractions.length;
    const totalDrivers = drivers.length;
    
    // Placas únicas na lista de infrações da frota
    const uniquePlates = Array.from(
      new Set(infractions.map((i) => i.placa).filter(Boolean))
    );

    // Órgãos autuadores únicos
    const uniqueOrgaos = Array.from(
      new Set(infractions.map((i) => i.orgao).filter(Boolean))
    );

    // Cruzamento real de condutores vinculados
    const matchedCount = infractions.filter((inf) =>
      drivers.some(
        (d) =>
          (d.cpf && inf.cpfCondutor && d.cpf.replace(/\D/g, "") === inf.cpfCondutor.replace(/\D/g, "")) ||
          (d.nome && inf.nomeCondutor && d.nome.trim().toUpperCase() === inf.nomeCondutor.trim().toUpperCase())
      )
    ).length;

    const matchPercentage = totalInfractions > 0 ? Math.round((matchedCount / totalInfractions) * 100) : 0;

    return {
      totalInfractions,
      totalDrivers,
      uniquePlatesCount: uniquePlates.length,
      uniquePlatesList: uniquePlates,
      uniqueOrgaosCount: uniqueOrgaos.length,
      uniqueOrgaosList: uniqueOrgaos,
      matchedCount,
      matchPercentage
    };
  }, [infractions, drivers]);

  // Infração atualmente selecionada para alimentar a animação do Ônibus
  const selectedInfraction = useMemo(() => {
    return (
      infractions.find((i) => i.id === selectedInfractionId) ||
      infractions[0] ||
      null
    );
  }, [infractions, selectedInfractionId]);

  // Determina o TIPO e ESTILO de Animação com base na Infração selecionada
  const animationMode = useMemo(() => {
    if (!selectedInfraction) {
      return {
        type: "speed",
        title: "Modo Padrão • Rodovia",
        speedKmh: "72 km/h",
        badgeColorDark: "border-amber-500/40 text-amber-400 bg-amber-500/10 shadow-[0_0_12px_rgba(245,158,11,0.2)]",
        badgeColorLight: "border-amber-300 text-amber-800 bg-amber-50 font-bold",
        duration: 3.5,
        themeColor: "amber"
      };
    }

    const infracaoUpper = (selectedInfraction.infracao || "").toUpperCase();
    const orgaoUpper = (selectedInfraction.orgao || "").toUpperCase();

    if (infracaoUpper.includes("VELOCIDADE")) {
      return {
        type: "speed",
        title: "Modo 1: Radar & Alerta de Velocidade Excedida",
        speedKmh: "88 km/h",
        badgeColorDark: "border-amber-500/50 text-amber-300 bg-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.3)]",
        badgeColorLight: "border-amber-300 text-amber-900 bg-amber-100/80 font-bold",
        duration: 2.0, // animação rápida
        themeColor: "amber"
      };
    } else if (infracaoUpper.includes("CINTO")) {
      return {
        type: "safety",
        title: "Modo 2: Inspeção de Segurança & Telemetria do Cinto",
        speedKmh: "55 km/h",
        badgeColorDark: "border-emerald-500/50 text-emerald-300 bg-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.3)]",
        badgeColorLight: "border-emerald-300 text-emerald-900 bg-emerald-100/80 font-bold",
        duration: 4.5, // animação suave e constante
        themeColor: "emerald"
      };
    } else if (infracaoUpper.includes("TOXICOLOGICO") || infracaoUpper.includes("EXAME")) {
      return {
        type: "cnh_check",
        title: "Modo 3: Blitze de Regularidade & Prontuário CNH",
        speedKmh: "40 km/h",
        badgeColorDark: "border-indigo-500/50 text-indigo-300 bg-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.3)]",
        badgeColorLight: "border-indigo-300 text-indigo-900 bg-indigo-100/80 font-bold",
        duration: 6.0, // animação de patrulha/blitz
        themeColor: "indigo"
      };
    }

    return {
      type: "highway",
      title: "Modo 4: Trânsito em Rodovia " + (orgaoUpper.includes("DER") ? "Estadual (DER)" : "Federal (PRF/DNIT)"),
      speedKmh: "68 km/h",
      badgeColorDark: "border-cyan-500/50 text-cyan-300 bg-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.3)]",
      badgeColorLight: "border-cyan-300 text-cyan-900 bg-cyan-100/80 font-bold",
      duration: 3.2,
      themeColor: "cyan"
    };
  }, [selectedInfraction]);

  const isDark = themeMode === "dark";

  return (
    <div className={`space-y-10 animate-fade-in pb-12 transition-colors duration-300 ${
      isDark ? "text-slate-100" : "text-slate-900"
    }`}>
      
      {/* SELETOR SUPERIOR DE TEMA VISUAL (DARK NEON x LIGHT CORPORATIVO) */}
      <div className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col sm:flex-row items-center justify-between gap-4 ${
        isDark
          ? "bg-slate-950/90 border-slate-800 shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-xl"
          : "bg-white border-slate-200/90 shadow-md"
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
            isDark ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.3)]" : "bg-orange-50 text-orange-600 border border-orange-200"
          }`}>
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                isDark ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "bg-orange-100 text-orange-800"
              }`}>
                Visual do Portal
              </span>
              <span className="text-xs text-slate-400">
                Alterne entre os modos de apresentação
              </span>
            </div>
            <h3 className={`text-sm md:text-base font-extrabold mt-0.5 ${isDark ? "text-white" : "text-slate-900"}`}>
              Tema Ativo: <span className={isDark ? "text-cyan-400 font-mono" : "text-orange-600 font-mono"}>
                {isDark ? "Dark Cyber Neon" : "Light Corporativo"}
              </span>
            </h3>
          </div>
        </div>

        {/* BOTOES INDIVIDUAIS DE SELEÇÃO DE VISUAL */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          
          {/* Botão para o Visual DARK NEON */}
          <button
            onClick={() => handleSetThemeMode("dark")}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              isDark
                ? "bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 text-cyan-300 border border-cyan-500/60 shadow-[0_0_20px_rgba(6,182,212,0.4)] ring-1 ring-cyan-400/50"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300"
            }`}
          >
            <Sparkles className={`w-4 h-4 ${isDark ? "text-cyan-400 animate-pulse" : "text-slate-500"}`} />
            <span>Modo Dark Neon</span>
            {isDark && <Check className="w-3.5 h-3.5 text-cyan-400 ml-1" />}
          </button>

          {/* Botão para o Visual LIGHT CORPORATIVO */}
          <button
            onClick={() => handleSetThemeMode("light")}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              !isDark
                ? "bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white border border-orange-400 shadow-md shadow-orange-500/20 ring-1 ring-orange-500/50"
                : "bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
            }`}
          >
            <Sun className={`w-4 h-4 ${!isDark ? "text-white" : "text-amber-400"}`} />
            <span>Modo Light Corporativo</span>
            {!isDark && <Check className="w-3.5 h-3.5 text-white ml-1" />}
          </button>

        </div>
      </div>


      {/* HERO SECTION - PORTAL UNI */}
      <section className={`relative overflow-hidden rounded-3xl transition-all duration-300 ${
        isDark
          ? "bg-slate-950 text-white shadow-[0_0_50px_rgba(0,0,0,0.9)] border border-cyan-500/30"
          : "bg-gradient-to-br from-white via-slate-50 to-orange-50/30 text-slate-900 shadow-xl border border-slate-200/90"
      }`}>
        
        {/* Efeitos de Iluminação de Fundo conforme o Tema */}
        {isDark ? (
          <>
            <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-gradient-to-br from-cyan-500/20 via-orange-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-gradient-to-tr from-purple-600/20 via-indigo-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.08] pointer-events-none" />
          </>
        ) : (
          <>
            <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-blue-50/50 rounded-full blur-3xl pointer-events-none" />
          </>
        )}

        <div className="relative z-10 p-6 md:p-10 lg:p-12 space-y-8">
          
          {/* Cabeçalho com Logo Oficial da UNI */}
          <div className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b ${
            isDark ? "border-slate-800/80" : "border-slate-200"
          }`}>
            <div className="flex items-center gap-5">
              <div className="relative group cursor-pointer" onClick={onGoToWorkspace}>
                <div className={`absolute -inset-1 rounded-2xl blur-md opacity-75 group-hover:opacity-100 transition duration-500 ${
                  isDark
                    ? "bg-gradient-to-r from-cyan-500 via-orange-500 to-purple-500"
                    : "bg-gradient-to-r from-orange-500 to-amber-500"
                }`}></div>
                <div className="relative bg-white p-3.5 rounded-2xl shadow-lg border border-slate-100 flex items-center justify-center">
                  <img
                    src={LOGO_URL}
                    alt="Logo Viação UNI"
                    className="h-12 md:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full border ${
                    isDark
                      ? "text-cyan-400 bg-cyan-500/10 border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                      : "text-orange-700 bg-orange-100 border-orange-200"
                  }`}>
                    VIAÇÃO UNI
                  </span>
                  <span className={`text-[11px] px-2.5 py-0.5 rounded-full border flex items-center gap-1 font-semibold ${
                    isDark
                      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                      : "text-emerald-700 bg-emerald-50 border-emerald-200"
                  }`}>
                    <Radio className="w-3 h-3 animate-pulse text-emerald-500" /> Sistema Corporativo Conectado
                  </span>
                </div>
                <h1 className={`text-lg sm:text-xl md:text-2xl font-bold tracking-tight mt-1 sm:whitespace-nowrap ${
                  isDark ? "text-white" : "text-slate-900"
                }`}>
                  SIA – Sistema de Indicação de Autuados
                </h1>
                <p className={`text-xs md:text-sm mt-1 max-w-xl ${
                  isDark ? "text-slate-400" : "text-slate-600"
                }`}>
                  Mobilidade Urbana e Rural inteligente, segurança máxima de trânsito e automação corporativa de indicação de condutores.
                </p>
              </div>
            </div>

            {/* Ações de Acesso Direto */}
            <div className="flex flex-wrap gap-3 w-full md:w-auto">
              <button
                onClick={onGoToWorkspace}
                className={`flex-1 md:flex-initial font-bold text-xs md:text-sm px-5 py-3 rounded-xl transition-all duration-200 shadow-lg flex items-center justify-center gap-2 group cursor-pointer ${
                  isDark
                    ? "bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600"
                    : "bg-slate-900 hover:bg-black text-white shadow-slate-900/20"
                }`}
              >
                <Zap className="w-4 h-4 text-amber-200 group-hover:rotate-12 transition-transform" />
                <span>Painel de Indicações ({realStats.totalInfractions})</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onGoToDocs}
                className={`flex-1 md:flex-initial font-semibold text-xs md:text-sm px-4 py-3 rounded-xl border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isDark
                    ? "bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700/80"
                    : "bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-xs"
                }`}
              >
                <FileText className="w-4 h-4 text-orange-500" />
                <span>Manual Técnico</span>
              </button>
            </div>
          </div>


          {/* ANIMAÇÃO INTERATIVA DO ÔNIBUS REAGINDO À LINHA SELECIONADA */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full animate-ping ${isDark ? "bg-cyan-400" : "bg-orange-500"}`} />
                  <h2 className={`text-sm md:text-base font-bold flex items-center gap-2 ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}>
                    <Bus className={`w-5 h-5 ${isDark ? "text-cyan-400" : "text-orange-600"}`} />
                    Simulação Visual de Frota • Ônibus UNI em Operação
                  </h2>
                </div>
                <p className={`text-[11px] mt-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Clique nas infrações registradas abaixo para alterar o modo de animação, letreiro LED, velocidade e alertas.
                </p>
              </div>

              {/* Status do Modo de Animação Ativo */}
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                  isDark ? animationMode.badgeColorDark : animationMode.badgeColorLight
                }`}>
                  <Activity className="w-3.5 h-3.5 animate-pulse" />
                  <span>{animationMode.title}</span>
                </span>

                <button
                  onClick={() => setIsPlayingAnimation(!isPlayingAnimation)}
                  className={`p-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    isPlayingAnimation
                      ? isDark ? "bg-orange-500/20 text-orange-400 border-orange-500/30" : "bg-orange-100 text-orange-800 border-orange-200"
                      : isDark ? "bg-slate-900 text-slate-400 border-slate-800 hover:text-white" : "bg-slate-100 text-slate-600 border-slate-300"
                  }`}
                  title={isPlayingAnimation ? "Pausar Animação" : "Play Animação"}
                >
                  {isPlayingAnimation ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* PALCO DE ANIMAÇÃO DINÂMICA DO ÔNIBUS */}
            <div className={`relative min-h-60 md:min-h-64 h-auto rounded-2xl overflow-hidden flex flex-col justify-between p-4 transition-all duration-300 gap-3 ${
              isDark
                ? "bg-gradient-to-b from-slate-950 via-slate-900 to-black border border-cyan-500/30 shadow-[0_0_30px_rgba(0,0,0,0.9)]"
                : "bg-gradient-to-b from-sky-50 via-slate-100 to-slate-200 border border-slate-300 shadow-lg"
            }`}>
              
              {/* Efeitos de Iluminação e Filtros de Acordo com o Modo da Infração */}
              {isDark && animationMode.type === "speed" && (
                <div className="absolute top-0 right-1/4 w-40 h-full bg-gradient-to-b from-red-500/20 via-amber-500/10 to-transparent pointer-events-none blur-xl animate-pulse" />
              )}
              {isDark && animationMode.type === "safety" && (
                <div className="absolute top-0 left-1/3 w-48 h-full bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent pointer-events-none blur-xl" />
              )}
              {isDark && animationMode.type === "cnh_check" && (
                <div className="absolute top-0 right-10 w-32 h-full bg-gradient-to-b from-indigo-500/30 via-blue-500/10 to-transparent pointer-events-none blur-xl" />
              )}

              {/* Informações da Telemetria no Topo do Palco */}
              <div className="flex justify-between items-center text-[11px] font-mono z-10">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${
                  isDark ? "bg-slate-900/90 border-slate-800 text-slate-300" : "bg-white/90 border-slate-200 text-slate-700 shadow-xs"
                }`}>
                  <Car className="w-3.5 h-3.5 text-orange-500" />
                  <span>PLACA: <strong className={isDark ? "text-white" : "text-slate-900"}>{selectedInfraction?.placa || "FROTA UNI"}</strong></span>
                  <span className="text-slate-400">•</span>
                  <span>AUTO: <strong className="text-amber-500 font-bold">{selectedInfraction?.autoInfracao || "---"}</strong></span>
                </div>

                <div className="flex items-center gap-3">
                  <div className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                    isDark ? "bg-slate-900/90 border-slate-800 text-slate-300" : "bg-white/90 border-slate-200 text-slate-700 shadow-xs"
                  }`}>
                    <Gauge className="w-3.5 h-3.5 text-amber-500" />
                    <span>{animationMode.speedKmh}</span>
                  </div>
                  <div className={`hidden sm:flex px-2.5 py-1.5 rounded-xl border items-center gap-1.5 ${
                    isDark ? "bg-slate-900/90 border-slate-800 text-slate-300" : "bg-white/90 border-slate-200 text-slate-700 shadow-xs"
                  }`}>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{selectedInfraction?.orgao || "ÓRGÃO AUTUADOR"}</span>
                  </div>
                </div>
              </div>

              {/* RODOVIA COM LINHAS DE VELOCIDADE EM MOVIMENTO */}
              <div className={`relative mt-auto h-28 flex items-center overflow-hidden border-t-2 ${
                isDark ? "bg-slate-950 border-slate-800" : "bg-slate-800 border-slate-700"
              }`}>
                
                {/* Asfalto da Pista */}
                <div className={`absolute bottom-0 inset-x-0 h-3 border-t ${
                  isDark ? "bg-black border-slate-900" : "bg-slate-900 border-slate-800"
                }`} />

                {/* Radar / Scanner Visual overhead para o modo de Velocidade */}
                {animationMode.type === "speed" && (
                  <div className="absolute top-0 right-1/3 z-10 flex flex-col items-center">
                    <div className="bg-red-500 text-white text-[9px] font-bold font-mono px-2 py-0.5 rounded-t animate-bounce shadow-md">
                      RADAR FISCALIZADOR 80km/h
                    </div>
                    <div className="w-1 h-12 bg-gradient-to-b from-red-500/80 to-transparent blur-xs" />
                  </div>
                )}

                {/* Scanner Laser para o modo de Segurança/Telemetria */}
                {animationMode.type === "safety" && (
                  <motion.div
                    className="absolute inset-y-0 w-1 bg-gradient-to-b from-emerald-400 via-teal-300 to-transparent z-10 shadow-[0_0_12px_#10b981]"
                    animate={{ left: ["10%", "90%", "10%"] }}
                    transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  />
                )}

                {/* Giroscópio de Patrulha / Checkpoint CNH */}
                {animationMode.type === "cnh_check" && (
                  <div className="absolute top-2 left-10 z-10 flex items-center gap-2 bg-indigo-950/90 border border-indigo-700/80 px-2.5 py-1 rounded-lg text-[10px] text-indigo-300 font-mono">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                    <span>VERIFICAÇÃO CNH: {selectedInfraction?.numeroRegistroCNH || "VALIDADA"}</span>
                  </div>
                )}

                {/* Faixas Asfálticas Animadas */}
                <motion.div
                  className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex gap-10 w-[200%]"
                  animate={isPlayingAnimation ? { x: ["0%", "-50%"] } : {}}
                  transition={{
                    repeat: Infinity,
                    ease: "linear",
                    duration: animationMode.duration / 3
                  }}
                >
                  {Array.from({ length: 28 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-10 h-1.5 rounded-full shrink-0 shadow-xs ${
                        isDark
                          ? animationMode.type === "speed"
                            ? "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]"
                            : animationMode.type === "safety"
                            ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]"
                            : "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]"
                          : "bg-amber-400"
                      }`}
                    />
                  ))}
                </motion.div>

                {/* O ÔNIBUS DA VIAÇÃO UNI EM MOVIMENTO */}
                <motion.div
                  className="absolute bottom-4 left-0 z-20 flex items-end"
                  animate={isPlayingAnimation ? { x: ["-25%", "110%"] } : { x: "35%" }}
                  transition={{
                    repeat: isPlayingAnimation ? Infinity : 0,
                    ease: "linear",
                    duration: animationMode.duration
                  }}
                >
                  <div className="relative group">
                    
                    {/* Farol de Luz Noturna na Frente */}
                    <div className="absolute right-0 top-3 w-36 h-14 bg-gradient-to-r from-amber-200/40 via-amber-100/10 to-transparent blur-md transform translate-x-14 pointer-events-none" />

                    {/* Estrutura Principal do Ônibus da Viação UNI */}
                    <div className={`relative w-48 md:w-56 h-16 md:h-20 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 rounded-xl rounded-tr-2xl p-2 flex flex-col justify-between ${
                      isDark
                        ? "shadow-[0_0_25px_rgba(249,115,22,0.4)] border border-orange-400/60"
                        : "shadow-xl border border-orange-400"
                    }`}>
                      
                      {/* Ar Condicionado no Teto com Status do Órgão */}
                      <div className="absolute -top-2.5 left-6 right-8 h-2.5 bg-slate-800 rounded-t-md border-t border-slate-700 flex items-center justify-between px-2">
                        <span className="text-[7px] text-amber-400 uppercase font-mono font-bold truncate">
                          {selectedInfraction?.orgao || "VIAÇÃO UNI"}
                        </span>
                        <span className="text-[7px] text-emerald-400 font-mono">EURO VI</span>
                      </div>

                      {/* Letreiro LED e Logo Oficial UNI */}
                      <div className="flex justify-between items-center px-1.5 pt-0.5">
                        <div className="bg-white/95 px-2 py-0.5 rounded flex items-center shadow-xs">
                          <img src={LOGO_URL} alt="UNI Logo" className="h-3.5 md:h-4 w-auto" />
                        </div>

                        {/* Display Digital Rotativo de Informações Reais */}
                        <div className="bg-slate-950 px-2 py-0.5 rounded border border-amber-500/50 flex items-center gap-1 max-w-[130px] overflow-hidden">
                          <span className="text-[8px] font-mono text-amber-400 font-bold truncate">
                            AUTO: {selectedInfraction?.autoInfracao || "UNI-2026"}
                          </span>
                        </div>
                      </div>

                      {/* Janelas com Animação Interna de Passageiros / Sensores */}
                      <div className="flex justify-between items-center gap-1 px-1 my-1">
                        {Array.from({ length: 6 }).map((_, windowIdx) => (
                          <div
                            key={windowIdx}
                            className="flex-1 h-5 md:h-6 bg-slate-900/90 rounded-sm border border-slate-700/80 flex items-center justify-center overflow-hidden"
                          >
                            <div className={`w-full h-1 animate-pulse ${
                              animationMode.type === "speed" ? "bg-amber-400" : animationMode.type === "safety" ? "bg-emerald-400" : "bg-cyan-400"
                            }`} />
                          </div>
                        ))}
                      </div>

                      {/* Placa do Veículo da UNI Estampada na Parate Inferior do Ônibus */}
                      <div className="absolute bottom-1 right-2 bg-slate-900 border border-slate-700 px-1.5 py-0.2 rounded text-[8px] font-mono font-bold text-white shadow-xs">
                        {selectedInfraction?.placa || "UNI-2026"}
                      </div>

                      {/* Rodas em Rotação Contínua */}
                      <div className="absolute -bottom-2.5 inset-x-6 flex justify-between items-center">
                        <motion.div
                          className="w-6 h-6 rounded-full bg-slate-950 border-2 border-slate-700 flex items-center justify-center shadow-md"
                          animate={isPlayingAnimation ? { rotate: 360 } : {}}
                          transition={{ repeat: Infinity, ease: "linear", duration: 0.4 }}
                        >
                          <div className="w-2 h-2 rounded-full bg-slate-400 border border-slate-200" />
                        </motion.div>

                        <motion.div
                          className="w-6 h-6 rounded-full bg-slate-950 border-2 border-slate-700 flex items-center justify-center shadow-md"
                          animate={isPlayingAnimation ? { rotate: 360 } : {}}
                          transition={{ repeat: Infinity, ease: "linear", duration: 0.4 }}
                        >
                          <div className="w-2 h-2 rounded-full bg-slate-400 border border-slate-200" />
                        </motion.div>
                      </div>

                    </div>
                  </div>
                </motion.div>

              </div>

              {/* Rodapé do Palco com Detalhe do Condutor Atual */}
              <div className={`pt-2.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left border-t text-xs ${
                isDark ? "border-slate-800 text-slate-300" : "border-slate-200 text-slate-700"
              }`}>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11px] shrink-0">
                  <span className={isDark ? "text-slate-400" : "text-slate-500 font-semibold"}>Condutor Vinculado:</span>
                  <strong className={isDark ? "text-orange-400 font-bold" : "text-orange-700 font-bold"}>
                    {selectedInfraction?.nomeCondutor || "Aguardando Vínculo"}
                  </strong>
                  <span className="text-slate-400">•</span>
                  <span className="font-mono">CPF: {selectedInfraction?.cpfCondutor || "---"}</span>
                </div>

                <div className="text-[11px] flex flex-wrap items-center justify-center sm:justify-end gap-1.5 font-mono">
                  <span className={isDark ? "text-slate-400" : "text-slate-500 font-semibold"}>Infracao:</span>
                  <span className={`font-bold ${isDark ? "text-amber-300" : "text-amber-800"}`} title={selectedInfraction?.infracao}>
                    {selectedInfraction?.infracao || "---"}
                  </span>
                </div>
              </div>

            </div>
          </div>


          {/* TABELA DE SELEÇÃO DE LINHAS DE INFRAÇÕES REAIS */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                isDark ? "text-slate-400" : "text-slate-600"
              }`}>
                <FileSpreadsheet className={`w-4 h-4 ${isDark ? "text-cyan-400" : "text-orange-600"}`} />
                Selecione um Registro Real de Infração para Interagir na Animação:
              </h3>
              <span className="text-xs font-mono font-semibold">
                {infractions.length} registros no sistema
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {infractions.map((inf) => {
                const isSelected = inf.id === selectedInfractionId;
                return (
                  <div
                    key={inf.id}
                    onClick={() => {
                      setSelectedInfractionId(inf.id);
                      if (onSelectInfraction) onSelectInfraction(inf.id);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedInfractionId(inf.id);
                        if (onSelectInfraction) onSelectInfraction(inf.id);
                      }
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all duration-300 flex flex-col justify-between gap-2.5 cursor-pointer group ${
                      isSelected
                        ? isDark
                          ? "bg-slate-950 border-cyan-400 text-white shadow-[0_0_20px_rgba(34,211,238,0.3)] ring-1 ring-cyan-400/60"
                          : "bg-orange-50/90 border-orange-500 text-slate-900 shadow-md ring-2 ring-orange-500/40"
                        : isDark
                          ? "bg-slate-900/70 hover:bg-slate-900 border-slate-800 text-slate-300"
                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-xs"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                          isSelected
                            ? isDark ? "text-cyan-300 bg-cyan-500/20 border-cyan-500/40" : "text-orange-800 bg-orange-200 border-orange-300"
                            : isDark ? "text-orange-400 bg-orange-500/10 border-orange-500/20" : "text-slate-700 bg-slate-100 border-slate-200"
                        }`}>
                          Auto: {inf.autoInfracao}
                        </span>
                        <h4 className={`text-xs font-bold mt-1.5 flex items-center gap-1.5 ${
                          isSelected ? (isDark ? "text-cyan-300" : "text-orange-900") : (isDark ? "text-white" : "text-slate-900")
                        }`}>
                          <Car className="w-3.5 h-3.5" /> Placa {inf.placa}
                        </h4>
                      </div>

                      {isSelected ? (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 shadow-xs shrink-0 ${
                          isDark ? "bg-cyan-500 text-slate-950" : "bg-orange-500 text-white"
                        }`}>
                          <Eye className="w-3 h-3" /> No Ônibus
                        </span>
                      ) : (
                        <span className={`text-[10px] font-semibold shrink-0 transition-colors ${
                          isDark ? "text-slate-500 group-hover:text-cyan-400" : "text-slate-400 group-hover:text-orange-600"
                        }`}>
                          Ver Animação
                        </span>
                      )}
                    </div>

                    <p className={`text-[11px] leading-tight font-medium ${isDark ? "text-slate-300" : "text-slate-700"}`} title={inf.infracao}>
                      {inf.infracao}
                    </p>

                    <div className={`flex items-center justify-between text-[10px] pt-2 border-t gap-2 ${
                      isDark ? "border-slate-800/80 text-slate-400" : "border-slate-100 text-slate-500"
                    }`}>
                      <span className="truncate">
                        Condutor: <strong className={isDark ? "text-slate-200" : "text-slate-800"}>{inf.nomeCondutor?.split(" ")[0] || "---"}</strong>
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onOpenInWorkspace) {
                            onOpenInWorkspace(inf.id);
                          } else if (onSelectInfraction) {
                            onSelectInfraction(inf.id);
                            onGoToWorkspace();
                          } else {
                            onGoToWorkspace();
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 shrink-0 cursor-pointer ${
                          isSelected
                            ? isDark
                              ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.4)]"
                              : "bg-orange-600 hover:bg-orange-700 text-white shadow-xs"
                            : isDark
                              ? "bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30"
                              : "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200"
                        }`}
                        title="Abrir esta infração no Painel de Indicações"
                      >
                        <Layers className="w-3 h-3" />
                        <span>Ir para Painel</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </section>


      {/* PAINEL DE DADOS REALMENTE PROCESSADOS PELO SISTEMA (SEM PLACEHOLDERS) */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                isDark ? "text-cyan-400 bg-cyan-500/10 border-cyan-500/30" : "text-orange-700 bg-orange-100 border-orange-200"
              }`}>
                Resumo de Dados do Sistema
              </span>
              <span className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>• Dados Reais Carregados</span>
            </div>
            <h2 className={`text-xl md:text-2xl font-black mt-1 tracking-tight ${
              isDark ? "text-white" : "text-slate-900"
            }`}>
              Métricas e Diagnóstico dos Arquivos
            </h2>
          </div>
          <p className={`text-xs max-w-md ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            Indicadores gerados a partir do cruzamento em tempo real das planilhas <code>Plan1</code> e <code>Base de Dados</code>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Métrica 1: Infrações Carregadas */}
          <div className={`rounded-2xl p-5 border transition-all duration-300 group relative overflow-hidden ${
            isDark
              ? "bg-slate-950 border-slate-800 text-white shadow-lg hover:border-cyan-500/50"
              : "bg-white border-slate-200/90 text-slate-900 shadow-sm hover:shadow-md hover:border-orange-200"
          }`}>
            <div className="flex items-center justify-between relative z-10">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                isDark ? "bg-orange-500/20 text-orange-400 border border-orange-500/30" : "bg-orange-50 text-orange-600 border border-orange-100"
              }`}>
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                isDark ? "text-orange-400 bg-orange-500/10 border-orange-500/30" : "text-orange-700 bg-orange-50 border-orange-100"
              }`}>
                Aba Plan1
              </span>
            </div>
            <div className="mt-4">
              <div className={`text-2xl md:text-3xl font-black font-mono tracking-tight ${
                isDark ? "text-white" : "text-slate-900"
              }`}>
                {realStats.totalInfractions} <span className="text-sm font-semibold opacity-60">Registros</span>
              </div>
              <p className={`text-xs font-semibold mt-0.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Autos de Infração Processados</p>
              <p className={`text-[11px] mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Lidos e prontos para geração de formulários oficiais.
              </p>
            </div>
          </div>

          {/* Métrica 2: Motoristas na Base */}
          <div className={`rounded-2xl p-5 border transition-all duration-300 group relative overflow-hidden ${
            isDark
              ? "bg-slate-950 border-slate-800 text-white shadow-lg hover:border-indigo-500/50"
              : "bg-white border-slate-200/90 text-slate-900 shadow-sm hover:shadow-md hover:border-indigo-200"
          }`}>
            <div className="flex items-center justify-between relative z-10">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                isDark ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30" : "bg-indigo-50 text-indigo-600 border border-indigo-100"
              }`}>
                <Users className="w-5 h-5" />
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                isDark ? "text-indigo-400 bg-indigo-500/10 border-indigo-500/30" : "text-indigo-700 bg-indigo-50 border-indigo-100"
              }`}>
                Base de Dados
              </span>
            </div>
            <div className="mt-4">
              <div className={`text-2xl md:text-3xl font-black font-mono tracking-tight ${
                isDark ? "text-white" : "text-slate-900"
              }`}>
                {realStats.totalDrivers} <span className="text-sm font-semibold opacity-60">Condutores</span>
              </div>
              <p className={`text-xs font-semibold mt-0.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Prontuários e CNHs Cadastradas</p>
              <p className={`text-[11px] mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Dados completos de CPF, RG, CNH, Cédula e endereço.
              </p>
            </div>
          </div>

          {/* Métrica 3: Placas Únicas da Frota */}
          <div className={`rounded-2xl p-5 border transition-all duration-300 group relative overflow-hidden ${
            isDark
              ? "bg-slate-950 border-slate-800 text-white shadow-lg hover:border-emerald-500/50"
              : "bg-white border-slate-200/90 text-slate-900 shadow-sm hover:shadow-md hover:border-emerald-200"
          }`}>
            <div className="flex items-center justify-between relative z-10">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                isDark ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-emerald-50 text-emerald-600 border border-emerald-100"
              }`}>
                <Car className="w-5 h-5" />
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                isDark ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" : "text-emerald-700 bg-emerald-50 border-emerald-100"
              }`}>
                Frota de Ônibus
              </span>
            </div>
            <div className="mt-4">
              <div className={`text-2xl md:text-3xl font-black font-mono tracking-tight ${
                isDark ? "text-white" : "text-slate-900"
              }`}>
                {realStats.uniquePlatesCount} <span className="text-sm font-semibold opacity-60">Veículos</span>
              </div>
              <p className={`text-xs font-semibold mt-0.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Placas Distintas Encontradas</p>
              <p className={`text-[11px] mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                {realStats.uniquePlatesList.slice(0, 4).join(", ")}
                {realStats.uniquePlatesList.length > 4 ? "..." : ""}
              </p>
            </div>
          </div>

          {/* Métrica 4: Taxa de Cruzamento de Dados */}
          <div className={`rounded-2xl p-5 border transition-all duration-300 group relative overflow-hidden ${
            isDark
              ? "bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white border-cyan-500/40 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
              : "bg-slate-900 text-white border-slate-800 shadow-md"
          }`}>
            <div className="flex items-center justify-between relative z-10">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-md ${
                isDark ? "bg-cyan-500 text-slate-950" : "bg-orange-500 text-white"
              }`}>
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">
                {realStats.matchPercentage}% Mapeado
              </span>
            </div>
            <div className="mt-4">
              <div className="text-2xl md:text-3xl font-black text-amber-400 font-mono tracking-tight">
                {realStats.matchedCount} / {realStats.totalInfractions}
              </div>
              <p className="text-xs font-bold text-white mt-0.5">Vínculos de Motoristas Confirmados</p>
              <button
                onClick={onGoToWorkspace}
                className="mt-2 text-[11px] text-orange-400 hover:text-orange-300 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform cursor-pointer"
              >
                <span>Ver Formulários Preenchidos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </section>


      {/* VISÃO E ESTRUTURA CORPORATIVA DA VIAÇÃO UNI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Painel Institucional da Viação UNI */}
        <div className={`lg:col-span-7 rounded-3xl p-6 md:p-8 border flex flex-col justify-between space-y-6 transition-all duration-300 ${
          isDark
            ? "bg-slate-950 border-slate-800 text-white shadow-xl"
            : "bg-white border-slate-200/90 text-slate-900 shadow-sm"
        }`}>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
                isDark ? "bg-cyan-500/20 text-cyan-400" : "bg-orange-100 text-orange-600"
              }`}>
                <Award className="w-4 h-4" />
              </div>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                isDark ? "text-cyan-400 bg-cyan-500/10 border-cyan-500/30" : "text-orange-700 bg-orange-100 border-orange-200"
              }`}>
                Diretoria de Operações & Tecnologia
              </span>
            </div>
            <h3 className="text-lg md:text-xl font-bold tracking-tight">
              Excelência e Automação no Transporte Rodoviário
            </h3>
            <p className={`text-xs md:text-sm leading-relaxed ${isDark ? "text-slate-300" : "text-slate-600"}`}>
              A <strong>Viação UNI</strong> utiliza esta plataforma interna para processamento automatizado das notificações de trânsito. O sistema cruza os autos emitidos pelos órgãos autuadores (DNIT, DER, PRF) diretamente com o prontuário dos condutores cadastrados, gerando com precisão absoluta os formulários de indicação do condutor em formato Word (.docx), PDF e pacotes compactados.
            </p>
          </div>

          <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t ${
            isDark ? "border-slate-800" : "border-slate-100"
          }`}>
            <div className="flex items-start gap-3">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                isDark ? "bg-emerald-500/20 text-emerald-400" : "bg-emerald-50 text-emerald-600"
              }`}>
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold">Conformidade Legal Restrita</h4>
                <p className={`text-[11px] mt-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Garantia do cumprimento rigoroso dos prazos limite do Detran e DER.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                isDark ? "bg-indigo-500/20 text-indigo-400" : "bg-indigo-50 text-indigo-600"
              }`}>
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold">Agilidade Sem Erros Manuais</h4>
                <p className={`text-[11px] mt-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Preenchimento automático das tabelas de indicação e exportação em 1 clique.
                </p>
              </div>
            </div>
          </div>

          <div className={`rounded-2xl p-4 border flex items-center justify-between ${
            isDark ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-100"
          }`}>
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="UNI Logo" className="h-7 w-auto opacity-90" />
              <div>
                <span className={`text-xs font-bold block ${isDark ? "text-slate-200" : "text-slate-800"}`}>Viação UNI • Portal Oficial</span>
                <span className={`text-[10px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>Sistema Corporativo Interno</span>
              </div>
            </div>
            <button
              onClick={onGoToWorkspace}
              className={`text-xs font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer ${
                isDark
                  ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                  : "bg-slate-900 hover:bg-black text-white shadow-xs"
              }`}
            >
              <span>Acessar Indicações</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card do Módulo de Automação */}
        <div className={`lg:col-span-5 rounded-3xl p-6 md:p-8 border flex flex-col justify-between space-y-6 relative overflow-hidden transition-all duration-300 ${
          isDark
            ? "bg-gradient-to-b from-slate-950 to-black text-white border-slate-800 shadow-xl"
            : "bg-gradient-to-b from-slate-900 to-slate-950 text-white border-slate-800 shadow-md"
        }`}>
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-4 relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-orange-400 bg-orange-500/20 px-3 py-1 rounded-full border border-orange-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Módulo Operacional
              </span>
              <span className="text-[10px] text-slate-400 font-mono">DOCX • PDF • ZIP</span>
            </div>

            <h3 className="text-xl font-bold text-white tracking-tight">
              Geração de Documentos Oficiais A4
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              O sistema gera a folha oficial de Indicação do Condutor no padrão exigido pelos órgãos de trânsito, contemplando dados da autuação, do proprietário (Viação UNI) e do condutor infrator.
            </p>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Formatação A4 pronta para impressão e assinatura</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Download individual de documentos ou em arquivo .ZIP</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Exportação completa em Word (.docx) editável</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 relative z-10 space-y-3">
            <button
              onClick={onGoToWorkspace}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs md:text-sm py-3.5 px-4 rounded-xl shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-200" />
              <span>Abrir Painel de Geração</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onGoToDocs}
              className="w-full bg-slate-900/80 hover:bg-slate-800 text-slate-300 text-xs font-semibold py-2.5 px-4 rounded-xl border border-slate-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-orange-400" />
              <span>Manual de Utilização e Regras</span>
            </button>
          </div>
        </div>

      </div>

      {/* RODAPÉ CORPORATIVO VIAÇÃO UNI */}
      <footer className={`pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs transition-colors duration-300 ${
        isDark ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"
      }`}>
        <div className="flex items-center gap-3">
          <img src={LOGO_URL} alt="Viação UNI" className="h-6 w-auto opacity-80" />
          <span className={`font-semibold ${isDark ? "text-slate-300" : "text-slate-700"}`}>
            Viação UNI • Excelência em Mobilidade Urbana e Rural
          </span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>© 2026 Viação UNI</span>
          <span>•</span>
          <span>Sistema de Gestão de Frota e Indicações</span>
          <span>•</span>
          <span className="text-emerald-500 font-semibold flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            Servidores Operacionais Online
          </span>
        </div>
      </footer>

    </div>
  );
};
