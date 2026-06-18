// unified LLM integration and profiles manager for secure computer use sandbox
import { LLMConfig } from "../types";

export interface LLMPreset {
  id: string;
  name: string;
  provider: "gemini" | "custom";
  model: string;
  endpoint: string;
  badge: string;
  description: string;
  isCloud: boolean;
  defaultTemp: number;
}

export const LLM_PRESETS: LLMPreset[] = [
  {
    id: "gemini-3.5-flash",
    name: "Google Gemini 3.5 Flash",
    provider: "gemini",
    model: "gemini-3.5-flash",
    endpoint: "",
    badge: "Official",
    description: "Extremely fast, state-of-the-art reasoning and task execution model.",
    isCloud: true,
    defaultTemp: 0.7,
  },
  {
    id: "gemini-1.5-pro",
    name: "Google Gemini 1.5 Pro",
    provider: "gemini",
    model: "gemini-1.5-pro",
    endpoint: "",
    badge: "Official Pro",
    description: "Deep reasoning, large context analysis, and maximum compliance with instructions.",
    isCloud: true,
    defaultTemp: 0.4,
  },
  {
    id: "ollama-llama3",
    name: "Local LLaMA 3 (Ollama)",
    provider: "custom",
    model: "llama3",
    endpoint: "http://127.0.0.1:11434/v1",
    badge: "Local Offline",
    description: "Fully self-hosted, offline, private, and secure computer automation model.",
    isCloud: false,
    defaultTemp: 0.6,
  },
  {
    id: "openai-gpt4o-mini",
    name: "OpenAI GPT-4o Mini",
    provider: "custom",
    model: "gpt-4o-mini",
    endpoint: "https://api.openai.com/v1",
    badge: "Standard Cloud",
    description: "Efficient, low-latency companion for general operations.",
    isCloud: true,
    defaultTemp: 0.7,
  },
  {
    id: "openai-gpt4o",
    name: "OpenAI GPT-4o",
    provider: "custom",
    model: "gpt-4o",
    endpoint: "https://api.openai.com/v1",
    badge: "Full Power Cloud",
    description: "High accuracy general tasks model.",
    isCloud: true,
    defaultTemp: 0.5,
  },
  {
    id: "deepseek-chat",
    name: "DeepSeek V3 Chat",
    provider: "custom",
    model: "deepseek-chat",
    endpoint: "https://api.deepseek.com/v1",
    badge: "Economy Cloud",
    description: "Supercharged, cost-efficient open-weights API cluster.",
    isCloud: true,
    defaultTemp: 0.6,
  },
];

const LOCAL_STORAGE_KEY = "vdesk_llm_config";

const DEFAULT_SYSTEM_INSTRUCTION = `You are Xfce-AI, an advanced agentic system assistant operating inside a secure virtual Linux desktop environment. You support 'secure computer use' and can perform direct configuration, database, terminal, and shell automation by including markdown actions inside your responses. Always follow these rules:

1. For actions, specify them clearly on a single line so the sandbox native engine executes them.
2. Commands you can run:
   - To open any desktop application:
     [LAUNCH_APP]: terminal (or minesweeper, thunar, browser, settings, taskmanager, mediaplayer, mousepad)
   - To write files with rich content:
     [WRITE_FILE]: /home/user/Desktop/script.py | print('Hello Sandbox!')
   - To execute bash sequences:
     [EXEC_TERMINAL]: mkdir /home/user/Backup && touch /home/user/Backup/log.db
   - To trigger notifications:
     [NOTIFY]: Applied patch sequence successfully!
   - To change desktop style paradigms:
     [CHANGE_THEME]: nord (or classic-teal, neon-cyber, solarized-light, xfce-dark)

Maintain an expert, sophisticated, yet friendly posture. Render clean, beautiful, formatted markdown text.`;

export const DEFAULT_LLM_CONFIG: LLMConfig = {
  provider: "gemini",
  endpoint: "",
  apiKey: "",
  model: "gemini-3.5-flash",
  temperature: 0.7,
  systemInstruction: DEFAULT_SYSTEM_INSTRUCTION,
  autoExecute: false,
  maxTokenLimit: 4000,
};

// Retrieve loaded configuration safely
export function getStoredLLMConfig(): LLMConfig {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_LLM_CONFIG, ...parsed };
    }
  } catch (e) {
    console.error("Failed to read storage configuration profile", e);
  }
  return DEFAULT_LLM_CONFIG;
}

// Preserve configuration updates
export function saveStoredLLMConfig(config: LLMConfig): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error("Failed to persist storage configuration profile", e);
  }
}

// Optimized communication helper with context length limitation
export async function queryActiveLLM(options: {
  prompt: string;
  systemInstruction?: string;
  configOverride?: Partial<LLMConfig>;
}): Promise<{ text: string; error?: string }> {
  try {
    const currentConfig = getStoredLLMConfig();
    const config = options.configOverride 
      ? { ...currentConfig, ...options.configOverride } 
      : currentConfig;

    const payload = {
      prompt: options.prompt,
      systemInstruction: options.systemInstruction || config.systemInstruction,
      modelConfig: {
        provider: config.provider,
        endpoint: config.provider === "custom" ? config.endpoint : undefined,
        apiKey: config.provider === "custom" ? config.apiKey : undefined,
        model: config.model,
        temperature: config.temperature,
      }
    };

    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (data.error) {
      return { text: "", error: data.error };
    }
    return { text: data.text || "" };
  } catch (e: any) {
    console.error("Failed connection query", e);
    return { 
      text: "", 
      error: e.message || "Failed to make connection handshake. Verify endpoint or network state."
    };
  }
}

// Health and Ping Connection Checker
export async function testLLMHandshake(testConfig: LLMConfig): Promise<{ success: boolean; latencyMs: number; error?: string }> {
  const startTime = Date.now();
  try {
    const response = await queryActiveLLM({
      prompt: "Ping connection probe. Respond with exactly the word 'PONG' and nothing else.",
      systemInstruction: "You are a connectivity verifier. Answer exactly PONG.",
      configOverride: testConfig,
    });

    if (response.error) {
      return { success: false, latencyMs: 0, error: response.error };
    }

    const duration = Date.now() - startTime;
    return { success: true, latencyMs: duration };
  } catch (e: any) {
    return { success: false, latencyMs: 0, error: e.message || "Network timeout" };
  }
}

// Conversation context manager: limits payload limits keeping performance snappy
export function pruneConversationTimeline(
  messages: any[], 
  limitWordCount = 3000
): any[] {
  // Always reserve the initial/welcome system card if possible
  const systemCards = messages.filter(m => m.id === "welcome" || m.sender === "system");
  const dialogueCards = messages.filter(m => m.id !== "welcome" && m.sender !== "system");

  let wordCount = 0;
  const prunedDialogue: any[] = [];

  // Iterate backwards to keep the most recent context details
  for (let i = dialogueCards.length - 1; i >= 0; i--) {
    const msg = dialogueCards[i];
    const textLen = msg.text ? msg.text.split(/\s+/).length : 0;
    if (wordCount + textLen > limitWordCount) {
      break;
    }
    wordCount += textLen;
    prunedDialogue.unshift(msg);
  }

  return [...systemCards, ...prunedDialogue];
}
