/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { BookOpen, Code, Layers, FileText, CheckCircle, AlertTriangle, Settings, Copy, Check } from "lucide-react";

interface ReportViewProps {
  themeMode?: "dark" | "light";
}

export function ReportView({ themeMode = "dark" }: ReportViewProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("analise");
  const isDark = themeMode === "dark";

  const pythonCode = `import os
import pandas as pd
from docx import Document

def preencher_formulario(excel_path, template_path, output_dir):
    """
    Função para preencher formulários de indicação de condutor em lote.
    
    Parâmetros:
    - excel_path: Caminho para o arquivo '1.0_Base Dados.xlsx'
    - template_path: Caminho para o arquivo 'FORMULARIO-INDICAR-CONDUTOR.docx'
    - output_dir: Pasta de destino onde os formulários preenchidos serão salvos
    """
    print("Iniciando processo de automação...")
    
    # 1. Carrega as duas abas do Excel
    try:
        excel_file = pd.ExcelFile(excel_path)
        # Lê a lista de infrações (Plan1) e a base de dados dos motoristas
        df_infrações = pd.read_excel(excel_file, sheet_name='Plan1')
        df_base_condutores = pd.read_excel(excel_file, sheet_name='Base de Dados')
    except Exception as e:
        print(f"Erro ao carregar o arquivo Excel: {e}")
        return

    # 2. Normaliza os campos de cruzamento de dados (remover espaços e colocar em maiúsculo)
    df_infrações['Nome do Condutor'] = df_infrações['Nome do Condutor'].astype(str).str.strip().str.upper()
    df_base_condutores['NOME'] = df_base_condutores['NOME'].astype(str).str.strip().str.upper()

    # Cria o diretório de saída se ele não existir
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    sucessos = 0
    falhas = []

    # 3. Percorre cada autuação listada na Plan1
    for index, row in df_infrações.iterrows():
        placa = str(row['Placa']).strip().upper()
        auto = str(row['Auto de Infração']).strip().upper()
        nome_condutor = row['Nome do Condutor']
        data_limite = str(row['Data Limite Formatada']).strip()
        orgao = str(row['Orgão']).strip()

        # Verifica se o condutor está cadastrado na Base de Dados
        dados_condutor = df_base_condutores[df_base_condutores['NOME'] == nome_condutor]

        if dados_condutor.empty:
            msg = f"Aviso: Condutor '{nome_condutor}' (Placa {placa}, Auto {auto}) não encontrado no cadastro da Base de Dados!"
            falhas.append(msg)
            print(msg)
            continue

        # Seleciona o primeiro registro encontrado para o condutor
        condutor = dados_condutor.iloc[0]

        # 4. Define o dicionário de substituição de placeholders para o template do Word
        # As chaves correspondem às tags do documento de template ex: {{AUTO_INFRACAO}}
        substituicoes = {
            '{{AUTO_INFRACAO}}': auto,
            '{{ORGAO}}': orgao,
            '{{PLACA}}': placa,
            '{{NOME_CONDUTOR}}': str(condutor['NOME']).strip(),
            '{{CPF_CONDUTOR}}': str(condutor['CPF']).strip(),
            '{{RG_CONDUTOR}}': f"{condutor['RG']} {condutor['UF RG']} / {condutor['ORGÃO EXPEDITOR']}",
            '{{END_CONDUTOR}}': f"{condutor['RUA']}, {condutor['NUMERO']} - {condutor['BAIRRO']}",
            '{{MUNICIPIO}}': str(condutor['CIDADE']).strip(),
            '{{CEP}}': str(condutor['CEP']).strip(),
            '{{NUM_CEDULA}}': str(condutor['N. DA CELULA CNH']).strip(),
            '{{NUM_REGISTRO}}': str(condutor['CNH NUMERO']).strip(),
            '{{UF_CNH}}': str(condutor['CNH UF']).strip(),
            '{{DATA_LIMITE}}': data_limite,
            '{{HOJE}}': str(row['Hoje']).strip() if 'Hoje' in row else '03/07/2026'
        }

        # 5. Abre o template do Word e substitui os placeholders nos parágrafos e tabelas
        try:
            doc = Document(template_path)

            # Substituição em parágrafos comuns do documento
            for paragraph in doc.paragraphs:
                for placeholder, valor in substituicoes.items():
                    if placeholder in paragraph.text:
                        paragraph.text = paragraph.text.replace(placeholder, valor)

            # Substituição dentro de tabelas (onde o formulário físico costuma estar desenhado)
            for table in doc.tables:
                for t_row in table.rows:
                    for cell in t_row.cells:
                        for paragraph in cell.paragraphs:
                            for placeholder, valor in substituicoes.items():
                                if placeholder in paragraph.text:
                                    paragraph.text = paragraph.text.replace(placeholder, valor)

            # Salva o arquivo gerado com nome padronizado
            nome_arquivo_saida = f"FORMULARIO_INDICAR_{placa}_{auto}.docx"
            caminho_saida = os.path.join(output_dir, nome_arquivo_saida)
            doc.save(caminho_saida)
            sucessos += 1
            print(f"Sucesso: Formulado gerado para Placa {placa} / Auto {auto}")

        except Exception as e:
            msg_erro = f"Erro ao gerar formulário para Placa {placa} (Auto {auto}): {e}"
            falhas.append(msg_erro)
            print(msg_erro)

    # Resumo final da execução
    print("\\n" + "="*40)
    print("PROCESSO CONCLUÍDO!")
    print(f"Total de formulários gerados com sucesso: {sucessos}")
    print(f"Total de falhas/alertas: {len(falhas)}")
    print("="*40)

if __name__ == "__main__":
    # Configuração dos caminhos padrões
    EXCEL_PATH = "1.0_Base Dados.xlsx"
    TEMPLATE_PATH = "FORMULARIO-INDICAR-CONDUTOR.docx"
    PASTA_SAIDA = "Formularios_Gerados"
    
    preencher_formulario(EXCEL_PATH, TEMPLATE_PATH, PASTA_SAIDA)`;

  const handleCopy = () => {
    navigator.clipboard.writeText(pythonCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`rounded-2xl border overflow-hidden transition-all duration-300 ${
      isDark
        ? "bg-slate-950 border-slate-800 text-slate-100 shadow-[0_0_40px_rgba(0,0,0,0.8)]"
        : "bg-white border-slate-100 text-slate-900 shadow-sm"
    }`} id="report-view-container">
      {/* Header do Relatório */}
      <div className={`border-b p-6 ${
        isDark ? "border-slate-800 bg-slate-900/80" : "border-slate-100 bg-slate-50/50"
      }`}>
        <h2 className={`text-xl font-semibold flex items-center gap-2 ${
          isDark ? "text-white" : "text-slate-800"
        }`}>
          <BookOpen className={`w-5 h-5 animate-pulse ${isDark ? "text-cyan-400" : "text-indigo-600"}`} />
          Estudo de Automação & Manual do Usuário
        </h2>
        <p className={`text-sm mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
          Análise técnica comparativa, guia passo-a-passo e código de automação detalhado para seu processo.
        </p>

        {/* Abas */}
        <div className={`flex flex-wrap gap-2 mt-4 border-b ${isDark ? "border-slate-800" : "border-slate-200"}`}>
          <button
            onClick={() => setActiveTab("analise")}
            className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 -mb-px flex items-center gap-1.5 ${
              activeTab === "analise"
                ? isDark
                  ? "border-cyan-400 text-cyan-400 font-bold"
                  : "border-indigo-600 text-indigo-600"
                : isDark
                  ? "border-transparent text-slate-400 hover:text-slate-200"
                  : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <Layers className="w-4 h-4" />
            1 & 2. Análise e Recomendação
          </button>
          <button
            onClick={() => setActiveTab("codigo")}
            className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 -mb-px flex items-center gap-1.5 ${
              activeTab === "codigo"
                ? isDark
                  ? "border-cyan-400 text-cyan-400 font-bold"
                  : "border-indigo-600 text-indigo-600"
                : isDark
                  ? "border-transparent text-slate-400 hover:text-slate-200"
                  : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <Code className="w-4 h-4" />
            3. Código Python Completo
          </button>
          <button
            onClick={() => setActiveTab("guia")}
            className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 -mb-px flex items-center gap-1.5 ${
              activeTab === "guia"
                ? isDark
                  ? "border-cyan-400 text-cyan-400 font-bold"
                  : "border-indigo-600 text-indigo-600"
                : isDark
                  ? "border-transparent text-slate-400 hover:text-slate-200"
                  : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <FileText className="w-4 h-4" />
            4 & 5. Guia de Implementação
          </button>
          <button
            onClick={() => setActiveTab("trouble")}
            className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 -mb-px flex items-center gap-1.5 ${
              activeTab === "trouble"
                ? isDark
                  ? "border-cyan-400 text-cyan-400 font-bold"
                  : "border-indigo-600 text-indigo-600"
                : isDark
                  ? "border-transparent text-slate-400 hover:text-slate-200"
                  : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <Settings className="w-4 h-4" />
            6. Customização e Erros
          </button>
        </div>
      </div>

      <div className="p-6 max-h-[600px] overflow-y-auto">
        {/* ABA 1: ANÁLISE E RECOMENDAÇÃO */}
        {activeTab === "analise" && (
          <div className="space-y-6">
            <div>
              <h3 className={`text-lg font-bold flex items-center gap-2 ${isDark ? "text-white" : "text-slate-800"}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDark ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "bg-indigo-50 text-indigo-600"
                }`}>1</span>
                SEÇÃO 1: Análise Comparativa das Opções cogitadas
              </h3>
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Mail Merge */}
                <div className={`border rounded-xl p-4 space-y-3 ${
                  isDark ? "border-slate-800 bg-slate-900/90" : "border-slate-200"
                }`}>
                  <div className={`font-semibold flex items-center gap-1.5 ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                    <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></span>
                    1. Word Mail Merge
                  </div>
                  <p className={`text-xs leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                    Uso do recurso nativo "Mala Direta" do Microsoft Word, vinculando a planilha Excel diretamente.
                  </p>
                  <div className={`space-y-1 p-2.5 rounded-lg text-xs ${
                    isDark ? "bg-slate-950 border border-slate-800" : "bg-slate-50"
                  }`}>
                    <div className={isDark ? "text-emerald-400 font-bold" : "text-green-700 font-medium"}>✓ Prós:</div>
                    <ul className={`list-disc list-inside space-y-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      <li>Nativo (dispensa programação)</li>
                      <li>Fácil ajuste estético no Word</li>
                    </ul>
                    <div className={`mt-1 ${isDark ? "text-rose-400 font-bold" : "text-red-700 font-medium"}`}>✗ Contras:</div>
                    <ul className={`list-disc list-inside space-y-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      <li>Sem busca por Placa ou filtro dinâmico</li>
                      <li>Incompatível com duas abas cruzadas (exige Procv prévio)</li>
                      <li>Gera arquivos estáticos engessados</li>
                    </ul>
                  </div>
                </div>

                {/* Google Apps Script */}
                <div className={`border rounded-xl p-4 space-y-3 ${
                  isDark ? "border-slate-800 bg-slate-900/90" : "border-slate-200"
                }`}>
                  <div className={`font-semibold flex items-center gap-1.5 ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                    <span className="w-2.5 h-2.5 bg-sky-500 rounded-full"></span>
                    2. Google Apps Script
                  </div>
                  <p className={`text-xs leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                    Criar planilhas/documentos no Google Drive e escrever um script web de controle e geração de PDFs.
                  </p>
                  <div className={`space-y-1 p-2.5 rounded-lg text-xs ${
                    isDark ? "bg-slate-950 border border-slate-800" : "bg-slate-50"
                  }`}>
                    <div className={isDark ? "text-emerald-400 font-bold" : "text-green-700 font-medium"}>✓ Prós:</div>
                    <ul className={`list-disc list-inside space-y-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      <li>Totalmente Web e na Nuvem</li>
                      <li>Layout de fácil compartilhamento</li>
                    </ul>
                    <div className={`mt-1 ${isDark ? "text-rose-400 font-bold" : "text-red-700 font-medium"}`}>✗ Contras:</div>
                    <ul className={`list-disc list-inside space-y-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      <li>Exige migrar tudo do Excel/Word locais para o Google Docs</li>
                      <li>A cota diária de e-mails/PDFs é limitada no plano gratuito</li>
                      <li>Curva de aprendizado moderada</li>
                    </ul>
                  </div>
                </div>

                {/* Python (Pandas + docx) */}
                <div className={`border rounded-xl p-4 space-y-3 ${
                  isDark ? "border-slate-800 bg-slate-900/90" : "border-slate-200"
                }`}>
                  <div className={`font-semibold flex items-center gap-1.5 ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                    <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full"></span>
                    3. Python (Pandas + docx)
                  </div>
                  <p className={`text-xs leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                    Script local que lê o Excel usando Pandas, cruza as duas abas dinamicamente e injeta os dados no template .docx.
                  </p>
                  <div className={`space-y-1 p-2.5 rounded-lg text-xs ${
                    isDark ? "bg-slate-950 border border-slate-800" : "bg-slate-50"
                  }`}>
                    <div className={isDark ? "text-emerald-400 font-bold" : "text-green-700 font-medium"}>✓ Prós:</div>
                    <ul className={`list-disc list-inside space-y-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      <li>Automação em lote extremamente rápida</li>
                      <li>Excelente tratamento de erros estruturados</li>
                      <li>Preserva o formato exato do seu Word (.docx)</li>
                    </ul>
                    <div className={`mt-1 ${isDark ? "text-rose-400 font-bold" : "text-red-700 font-medium"}`}>✗ Contras:</div>
                    <ul className={`list-disc list-inside space-y-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      <li>Exige instalar Python na máquina</li>
                      <li>Não tem interface visual amigável por padrão</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className={`rounded-xl p-5 border ${
              isDark ? "bg-indigo-950/40 border-indigo-500/30 text-indigo-200" : "bg-indigo-50/50 border-indigo-100"
            }`}>
              <h3 className={`text-base font-bold flex items-center gap-2 ${isDark ? "text-cyan-300" : "text-indigo-900"}`}>
                <CheckCircle className={`w-5 h-5 ${isDark ? "text-cyan-400" : "text-indigo-600"}`} />
                SEÇÃO 2: Solução Recomendada
              </h3>
              <p className={`text-sm mt-2 leading-relaxed ${isDark ? "text-slate-200" : "text-indigo-950"}`}>
                Para um usuário de nível intermediário de Excel, a <strong>Solução Híbrida (Web App em React + Script Python de Apoio)</strong> é a ideal:
              </p>
              <ul className={`list-disc list-inside text-xs space-y-1.5 mt-3 ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                <li>
                  <strong className={isDark ? "text-cyan-300" : "text-indigo-900"}>Por que a Interface Web (React) que criamos aqui é a melhor?</strong> Permite que você carregue sua planilha, faça buscas instantâneas por placa, confira ou edite os dados em tempo real e gere o formulário em Word ou PDF com um único clique. Não requer conhecimentos de programação para operar no dia a dia.
                </li>
                <li>
                  <strong className={isDark ? "text-cyan-300" : "text-indigo-900"}>Por que o Script Python é excelente para lote?</strong> Se você tiver milhares de linhas e quiser rodar offline sem usar navegador, o script Python lê de forma limpa as duas abas do Excel de uma vez e cospe centenas de formulários estruturados em poucos segundos.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* ABA 2: CÓDIGO FONTE PYTHON */}
        {activeTab === "codigo" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold flex items-center gap-2 ${isDark ? "text-white" : "text-slate-800"}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDark ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "bg-indigo-50 text-indigo-600"
                }`}>3</span>
                SEÇÃO 3: Código de Automação Local (Python)
              </h3>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg transition-colors font-medium border ${
                  isDark
                    ? "bg-slate-900 hover:bg-slate-800 text-cyan-300 border-slate-800"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copiado!" : "Copiar Código"}
              </button>
            </div>
            
            <p className={`text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>
              Este script cruza automaticamente a aba <strong>Plan1</strong> com a <strong>Base de Dados</strong> no arquivo Excel, substituindo os placeholders do arquivo de Word e gerando os arquivos prontos de forma automatizada na pasta indicada.
            </p>

            <div className="relative">
              <pre className={`text-xs p-4 rounded-xl overflow-x-auto font-mono leading-relaxed max-h-[400px] border ${
                isDark
                  ? "bg-black text-cyan-300 border-slate-800 shadow-inner"
                  : "bg-slate-900 text-slate-100 border-slate-800"
              }`}>
                {pythonCode}
              </pre>
            </div>
          </div>
        )}

        {/* ABA 3: GUIA DE IMPLEMENTAÇÃO E USO */}
        {activeTab === "guia" && (
          <div className={`space-y-6 text-sm leading-relaxed ${isDark ? "text-slate-300" : "text-slate-700"}`}>
            <div>
              <h3 className={`text-lg font-bold flex items-center gap-2 ${isDark ? "text-white" : "text-slate-800"}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDark ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "bg-indigo-50 text-indigo-600"
                }`}>4</span>
                SEÇÃO 4: Guia de Implementação Passo-a-Passo
              </h3>
              
              <div className="mt-4 space-y-4">
                <div className={`border-l-2 pl-4 space-y-1 ${isDark ? "border-cyan-400" : "border-indigo-600"}`}>
                  <h4 className={`font-semibold ${isDark ? "text-slate-100" : "text-slate-800"}`}>Passo 1: Preparar o Modelo Word (FORMULARIO-INDICAR-CONDUTOR.docx)</h4>
                  <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    Abra o seu formulário no Microsoft Word e substitua as áreas onde devem ir os textos dinâmicos por estes placeholders exatos:
                  </p>
                  <div className={`grid grid-cols-2 md:grid-cols-3 gap-2 p-2.5 rounded-lg text-xs font-mono mt-1 border ${
                    isDark ? "bg-slate-950 border-slate-800 text-cyan-300" : "bg-slate-50 border-slate-200 text-indigo-700"
                  }`}>
                    <div>{'{{AUTO_INFRACAO}}'}</div>
                    <div>{'{{ORGAO}}'}</div>
                    <div>{'{{PLACA}}'}</div>
                    <div>{'{{NOME_CONDUTOR}}'}</div>
                    <div>{'{{CPF_CONDUTOR}}'}</div>
                    <div>{'{{RG_CONDUTOR}}'}</div>
                    <div>{'{{END_CONDUTOR}}'}</div>
                    <div>{'{{MUNICIPIO}}'}</div>
                    <div>{'{{CEP}}'}</div>
                    <div>{'{{NUM_CEDULA}}'}</div>
                    <div>{'{{NUM_REGISTRO}}'}</div>
                    <div>{'{{UF_CNH}}'}</div>
                    <div>{'{{DATA_LIMITE}}'}</div>
                    <div>{'{{HOJE}}'}</div>
                  </div>
                </div>

                <div className={`border-l-2 pl-4 space-y-1 ${isDark ? "border-cyan-400" : "border-indigo-600"}`}>
                  <h4 className={`font-semibold ${isDark ? "text-slate-100" : "text-slate-800"}`}>Passo 2: Preparar o ambiente Python local (Se optar pelo script)</h4>
                  <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    Instale o Python no seu Windows (lembre-se de marcar a opção "Add Python to PATH" no instalador). Em seguida, abra o terminal e execute o comando:
                  </p>
                  <pre className={`p-2 rounded text-xs font-mono w-fit border ${
                    isDark ? "bg-slate-950 border-slate-800 text-amber-400" : "bg-slate-100 border-slate-200 text-indigo-800"
                  }`}>
                    pip install pandas openpyxl python-docx
                  </pre>
                </div>

                <div className={`border-l-2 pl-4 space-y-1 ${isDark ? "border-cyan-400" : "border-indigo-600"}`}>
                  <h4 className={`font-semibold ${isDark ? "text-slate-100" : "text-slate-800"}`}>Passo 3: Organizar a pasta de execução</h4>
                  <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    Crie uma pasta no seu computador e coloque nela o script Python (salvo como <code className={`px-1 py-0.5 rounded font-mono ${isDark ? "bg-slate-900 text-cyan-300" : "bg-slate-100 text-indigo-700"}`}>gerador.py</code>), sua planilha <code className={`px-1 py-0.5 rounded font-mono ${isDark ? "bg-slate-900 text-cyan-300" : "bg-slate-100 text-indigo-700"}`}>1.0_Base Dados.xlsx</code> e o arquivo de Word <code className={`px-1 py-0.5 rounded font-mono ${isDark ? "bg-slate-900 text-cyan-300" : "bg-slate-100 text-indigo-700"}`}>FORMULARIO-INDICAR-CONDUTOR.docx</code>.
                  </p>
                </div>
              </div>
            </div>

            <div className={`border-t pt-5 ${isDark ? "border-slate-800" : "border-slate-100"}`}>
              <h3 className={`text-lg font-bold flex items-center gap-2 ${isDark ? "text-white" : "text-slate-800"}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDark ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "bg-indigo-50 text-indigo-600"
                }`}>5</span>
                SEÇÃO 5: Como Usar no Dia a Dia
              </h3>
              
              <div className={`mt-3 space-y-3 text-xs ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                <p>
                  <strong>Utilizando esta Interface Web (Recomendado):</strong>
                </p>
                <ol className="list-decimal list-inside space-y-1.5 pl-2">
                  <li>Carregue sua planilha Excel contendo as abas correspondentes ou use os dados de teste pré-carregados.</li>
                  <li>Use o campo de pesquisa rápida para filtrar por placa de carro ou auto de infração.</li>
                  <li>Clique na infração desejada na tabela. Os detalhes completos do condutor cadastrado são trazidos instantaneamente e o formulário visual à direita é montado em tempo real.</li>
                  <li>Altere qualquer informação imprecisa ou em branco diretamente no painel de edição lateral.</li>
                  <li>Clique em <strong>Gerar Word (.docx)</strong> para obter o documento preenchido, ou clique em <strong>Imprimir / PDF</strong> para enviar direto para a impressora.</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* ABA 4: CUSTOMIZAÇÃO E ERROS */}
        {activeTab === "trouble" && (
          <div className="space-y-6">
            <div>
              <h3 className={`text-lg font-bold flex items-center gap-2 ${isDark ? "text-white" : "text-slate-800"}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDark ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "bg-indigo-50 text-indigo-600"
                }`}>6</span>
                SEÇÃO 6: Tratamento de Erros e Customização
              </h3>
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Erros Comuns */}
                <div className={`border rounded-xl p-4 space-y-3 ${
                  isDark ? "border-red-900/40 bg-red-950/20" : "border-red-100 bg-red-50/20"
                }`}>
                  <div className={`font-semibold flex items-center gap-2 ${isDark ? "text-red-300" : "text-red-800"}`}>
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    Tratamento de Exceções
                  </div>
                  <div className={`space-y-3 text-xs leading-relaxed ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                    <div>
                      <strong className={isDark ? "text-slate-100" : "text-slate-800"}>1. Placa não encontrada no Excel:</strong>
                      <p className={isDark ? "text-slate-400" : "text-slate-500"}>
                        O sistema possui buscas inteligentes e parciais. Se não achar, verifique se a placa no arquivo Excel não possui hifens ou espaços extras. O código padroniza a consulta para maiúsculo sem hifens.
                      </p>
                    </div>
                    <div>
                      <strong className={isDark ? "text-slate-100" : "text-slate-800"}>2. Condutor não cadastrado na Base de Dados:</strong>
                      <p className={isDark ? "text-slate-400" : "text-slate-500"}>
                        Nossa interface avisa visualmente com alertas em amarelo se o cruzamento falhar por ausência do condutor na aba correspondente, permitindo que você adicione as informações manualmente na tela antes de gerar o formulário.
                      </p>
                    </div>
                    <div>
                      <strong className={isDark ? "text-slate-100" : "text-slate-800"}>3. Dados Incompletos:</strong>
                      <p className={isDark ? "text-slate-400" : "text-slate-500"}>
                        Os campos que estiverem em branco ou com "0" na planilha (como aconteceu com o motorista Célio Martins) são sinalizados visualmente para edição instantânea.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Personalizações */}
                <div className={`border rounded-xl p-4 space-y-3 ${
                  isDark ? "border-cyan-900/40 bg-cyan-950/20" : "border-indigo-100 bg-indigo-50/10"
                }`}>
                  <div className={`font-semibold flex items-center gap-2 ${isDark ? "text-cyan-300" : "text-indigo-800"}`}>
                    <Settings className={`w-5 h-5 ${isDark ? "text-cyan-400" : "text-indigo-600"}`} />
                    Dicas de Adaptação
                  </div>
                  <div className={`space-y-3 text-xs leading-relaxed ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                    <div>
                      <strong className={isDark ? "text-cyan-300" : "text-indigo-900"}>Diferentes Órgãos Autuadores (DNIT, DER, PRF, etc.):</strong>
                      <p className={isDark ? "text-slate-400" : "text-slate-500"}>
                        O formulário web de visualização e o documento gerado em Word modificam os cabeçalhos de forma dinâmica dependendo do órgão emissor identificado na coluna da autuação.
                      </p>
                    </div>
                    <div>
                      <strong className={isDark ? "text-cyan-300" : "text-indigo-900"}>Novos Campos de Cadastro:</strong>
                      <p className={isDark ? "text-slate-400" : "text-slate-500"}>
                        Se você decidir adicionar colunas na planilha Excel, basta criar o placeholder no seu documento template (ex: <code className={`px-1 py-0.5 rounded ${isDark ? "bg-slate-900 text-cyan-300" : "bg-slate-100 text-indigo-700"}`}>{'{{NOVA_COLUNA}}'}</code>) e mapear seu valor no dicionário de substituição do código Python ou no gerador web.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
