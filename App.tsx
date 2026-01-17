
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message, FileAttachment, AppState, Project } from './types';
import MessageBubble from './components/MessageBubble';
import ChatInput from './components/ChatInput';

const STORAGE_KEY = 'n8n_pulse_v2_data';
const N8N_WEBHOOK_URL = "https://effectible-overslack-bella.ngrok-free.dev/webhook/dcbe1ef0-bcdd-4f09-a921-0fc7a4adeaf9";

const gerarSessionId = (nome: string, objetivo: string) => {
  return `${nome.trim()} | ${objetivo.trim()}`.toLowerCase().replace(/\s+/g, '_');
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        return {
          ...parsed,
          messages: parsed.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })),
          projects: parsed.projects.map((p: any) => ({ ...p, createdAt: new Date(p.createdAt) })),
          isLoading: false,
          error: null
        };
      } catch (e) {
        console.error("Erro ao carregar dados:", e);
      }
    }
    return {
      projects: [],
      activeProjectId: null,
      messages: [],
      isLoading: false,
      error: null
    };
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [newProject, setNewProject] = useState({ nome: '', objetivo: '' });

  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      projects: state.projects,
      activeProjectId: state.activeProjectId,
      messages: state.messages
    }));
    scrollToBottom();
  }, [state.projects, state.activeProjectId, state.messages, scrollToBottom]);

  const activeProject = state.projects.find(p => p.id === state.activeProjectId);
  const filteredMessages = state.messages.filter(m => m.projectId === state.activeProjectId);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.nome || !newProject.objetivo) return;

    const projectId = Date.now().toString();
    const project: Project = {
      id: projectId,
      nome: newProject.nome,
      objetivo: newProject.objetivo,
      sessionId: gerarSessionId(newProject.nome, newProject.objetivo),
      createdAt: new Date()
    };

    setState(prev => ({
      ...prev,
      projects: [project, ...prev.projects],
      activeProjectId: projectId
    }));

    setNewProject({ nome: '', objetivo: '' });
    setShowNewProjectModal(false);
  };

  const deleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Excluir este projeto e todas as mensagens associadas?")) {
      setState(prev => ({
        ...prev,
        projects: prev.projects.filter(p => p.id !== id),
        messages: prev.messages.filter(m => m.projectId !== id),
        activeProjectId: prev.activeProjectId === id ? (prev.projects.length > 1 ? prev.projects[0].id : null) : prev.activeProjectId
      }));
    }
  };

  const handleSendMessage = async (text: string, attachment?: FileAttachment) => {
    if (!state.activeProjectId || !activeProject) {
      setState(prev => ({ ...prev, error: "Selecione ou crie um projeto primeiro." }));
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date(),
      projectId: state.activeProjectId,
      attachment,
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
      error: null
    }));

    try {
      const formData = new FormData();
      formData.append("message", text || "Análise de arquivo");
      formData.append("sessionId", activeProject.sessionId);
      formData.append("nome_projeto", activeProject.nome);
      formData.append("objetivo", activeProject.objetivo);
      
      if (attachment?.originalFile) {
        formData.append("file", attachment.originalFile);
      }

      const response = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        body: formData,
        headers: { "ngrok-skip-browser-warning": "69420" }
      });

      if (!response.ok) throw new Error(`Erro: ${response.status}`);

      const textResponse = await response.text();
      console.log("Resposta da Fernanda:", textResponse);

      const modelMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: textResponse,
        timestamp: new Date(),
        projectId: state.activeProjectId,
      };

      setState(prev => ({
        ...prev,
        messages: [...prev.messages, modelMessage],
        isLoading: false
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: "Erro na comunicação com o n8n. Verifique se o workflow está ativo."
      }));
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden">
      <aside className={`${isSidebarOpen ? 'w-72' : 'w-0'} transition-all duration-300 bg-slate-900 border-r border-slate-800 flex flex-col z-40 relative`}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h2 className="font-bold text-lg text-indigo-400">Projetos</h2>
          <button 
            onClick={() => setShowNewProjectModal(true)}
            className="h-8 w-8 bg-indigo-600 hover:bg-indigo-500 rounded-lg flex items-center justify-center transition-colors"
          >
            <i className="fas fa-plus text-xs"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
          {state.projects.map(p => (
            <div 
              key={p.id}
              onClick={() => setState(prev => ({ ...prev, activeProjectId: p.id }))}
              className={`group p-3 rounded-xl cursor-pointer transition-all border ${
                state.activeProjectId === p.id 
                ? 'bg-indigo-600/10 border-indigo-500/50 text-indigo-300' 
                : 'bg-slate-800/40 border-transparent hover:border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-medium truncate text-sm">{p.nome}</span>
                <button 
                  onClick={(e) => deleteProject(p.id, e)}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all px-1"
                >
                  <i className="fas fa-trash text-[10px]"></i>
                </button>
              </div>
              <p className="text-[10px] opacity-60 line-clamp-1">{p.objetivo}</p>
            </div>
          ))}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
        <header className="flex items-center justify-between px-6 py-4 bg-slate-900/80 border-b border-slate-800 backdrop-blur-md z-30">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400"
            >
              <i className={`fas ${isSidebarOpen ? 'fa-indent' : 'fa-outdent'}`}></i>
            </button>
            <div>
              <h1 className="text-sm font-bold text-slate-100">
                {activeProject ? activeProject.nome : 'n8n Pulse Chat'}
              </h1>
              {activeProject && (
                <p className="text-[10px] text-indigo-400 uppercase tracking-widest font-bold">
                  Session: {activeProject.sessionId}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] text-slate-400 font-medium uppercase">Online</span>
          </div>
        </header>

        <main ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8">
          {!state.activeProjectId ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-4">
              <div className="h-20 w-20 bg-indigo-600/10 rounded-full flex items-center justify-center border border-indigo-500/20 mb-2">
                <i className="fas fa-rocket text-3xl text-indigo-500"></i>
              </div>
              <h2 className="text-xl font-bold">Pronto para decolar?</h2>
              <p className="text-slate-400 text-sm">Crie um projeto para iniciar o processamento com IA via n8n.</p>
              <button 
                onClick={() => setShowNewProjectModal(true)}
                className="mt-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-600/20"
              >
                Criar Primeiro Projeto
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMessages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              {state.isLoading && (
                <div className="flex justify-start mb-6 animate-pulse">
                  <div className="flex max-w-[80%] flex-row">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-800 mr-3 flex items-center justify-center border border-slate-700">
                      <i className="fas fa-robot text-slate-500"></i>
                    </div>
                    <div className="bg-slate-800 border border-slate-700 px-5 py-3 rounded-2xl rounded-tl-none">
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {state.error && (
            <div className="mx-auto mt-4 max-w-md bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-xl flex items-start gap-3">
              <i className="fas fa-exclamation-triangle mt-1"></i>
              <div className="flex-1 text-xs">
                <p className="font-semibold mb-1">Erro de Conexão</p>
                <p>{state.error}</p>
              </div>
              <button onClick={() => setState(p => ({ ...p, error: null }))} className="text-red-400">
                <i className="fas fa-times"></i>
              </button>
            </div>
          )}
        </main>

        <ChatInput onSendMessage={handleSendMessage} disabled={state.isLoading || !state.activeProjectId} />
      </div>

      {showNewProjectModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-8 shadow-2xl animate-scaleUp">
            <h3 className="text-xl font-bold mb-6 text-indigo-400">Novo Projeto</h3>
            <form onSubmit={handleCreateProject} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Nome</label>
                <input 
                  autoFocus
                  type="text" 
                  value={newProject.nome}
                  onChange={(e) => setNewProject(p => ({ ...p, nome: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  placeholder="Nome do projeto"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Objetivo</label>
                <textarea 
                  rows={3}
                  value={newProject.objetivo}
                  onChange={(e) => setNewProject(p => ({ ...p, objetivo: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                  placeholder="Qual o objetivo desta sessão?"
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowNewProjectModal(false)} className="flex-1 py-3 border border-slate-700 rounded-xl hover:bg-slate-800 text-sm">Cancelar</button>
                <button type="submit" disabled={!newProject.nome || !newProject.objetivo} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white rounded-xl text-sm font-bold">Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
