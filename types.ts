
export interface Project {
  id: string;
  nome: string;
  objetivo: string;
  sessionId: string;
  createdAt: Date;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  projectId: string; // Vincula a mensagem a um projeto específico
  attachment?: FileAttachment;
  insights?: string[]; // Novos insights estruturados do n8n
}

export interface FileAttachment {
  name: string;
  mimeType: string;
  data: string; // base64 para visualização local
  previewUrl?: string;
  originalFile?: File; // Para envio via FormData
}

export interface AppState {
  projects: Project[];
  activeProjectId: string | null;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}
