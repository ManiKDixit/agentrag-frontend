"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Loader2, Wrench, Bot, User, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { MarkdownRenderer } from "@/components/chat/MarkdownRenderer";
import { api } from "@/lib/api";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolsUsed?: string[];
  isLoading?: boolean;
}

const SUGGESTIONS = [
  "What are my documents about?",
  "Compare the two documents",
  "Summarise the key points",
  "What date is it today?",
];

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: text.trim(),
      };

      const assistantId = crypto.randomUUID();

      setMessages((prev) => [
        ...prev,
        userMessage,
        { id: assistantId, role: "assistant", content: "", isLoading: true },
      ]);
      setInput("");
      setIsLoading(true);

      try {
        const result = await api.chat(text.trim(), conversationId);

        if (!conversationId) {
          setConversationId(result.conversation_id);
        }

        const responseText = result.response || JSON.stringify(result);
        console.log("API response:", result);
        console.log("Response text:", responseText);

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: responseText, isLoading: false }
              : msg
          )
        );
      } catch (error: any) {
        const errorMsg = error?.message?.includes("401")
          ? "Your session expired. Please logout and login again."
          : `Something went wrong: ${error?.message || "Unknown error"}`;

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: errorMsg, isLoading: false }
              : msg
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, conversationId]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setConversationId(undefined);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center mb-6">
                <Bot className="w-8 h-8 text-violet-600" />
              </div>
              <h2 className="text-2xl font-semibold text-zinc-900 mb-2">
                What can I help you with?
              </h2>
              <p className="text-zinc-500 mb-8 max-w-md">
                Ask me anything about your uploaded documents, or use me for general questions. I can search your knowledge base, the web, and do calculations.
              </p>
              <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="px-4 py-2 text-sm border border-zinc-200 rounded-full text-zinc-600 hover:bg-violet-50 hover:border-violet-200 hover:text-violet-700 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} className="mb-6">
              <div className="flex gap-3">
                <div
                  className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-medium ${
                    message.role === "user"
                      ? "bg-zinc-800 text-white"
                      : "bg-gradient-to-br from-violet-500 to-indigo-600 text-white"
                  }`}
                >
                  {message.role === "user" ? (
                    <User className="w-3.5 h-3.5" />
                  ) : (
                    <Bot className="w-3.5 h-3.5" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-zinc-500 mb-1">
                    {message.role === "user" ? "You" : "AgentRAG"}
                  </p>

                  {message.isLoading ? (
                    <div className="flex items-center gap-2 text-zinc-400 py-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Thinking...</span>
                    </div>
                  ) : message.role === "assistant" ? (
                    <div className="text-sm text-zinc-800 leading-relaxed">
                      <MarkdownRenderer content={message.content} />
                    </div>
                  ) : (
                    <p className="text-zinc-800 text-sm leading-relaxed">
                      {message.content}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={scrollRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-zinc-200 bg-white p-4">
        <div className="max-w-3xl mx-auto">
          {messages.length > 0 && (
            <div className="flex justify-center mb-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNewChat}
                className="text-xs text-zinc-400 hover:text-zinc-600"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                New conversation
              </Button>
            </div>
          )}
          <div className="flex gap-2 items-end">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything... (Shift+Enter for new line)"
              className="min-h-[48px] max-h-[200px] resize-none border-zinc-300 focus:border-violet-400 focus:ring-violet-400 rounded-xl"
              rows={1}
            />
            <Button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-12 w-12 rounded-xl bg-violet-600 hover:bg-violet-700 flex-shrink-0"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-zinc-400 text-center mt-2">
            Powered by GPT-4o · RAG with pgvector · ReAct agent loop
          </p>
        </div>
      </div>
    </div>
  );
}
