"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { DocumentUpload } from "@/components/knowledge/DocumentUpload";
import { MLPipelinePanel } from "@/components/ml/MLPipelinePanel";
import { AuthForm } from "@/components/auth/AuthForm";
import { MessageSquare, Database, BarChart3, LogOut, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [activeTab, setActiveTab] = useState("chat");

  useEffect(() => {
    const token = api.getToken();
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogout = () => {
    api.clearToken();
    localStorage.removeItem("refresh_token");
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <AuthForm onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <main className="h-screen flex flex-col bg-zinc-50">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-zinc-900">AgentRAG</h1>
          <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium">v1.0</span>
        </div>
        {/* <Button variant="ghost" size="sm" onClick={handleLogout} className="text-zinc-500 hover:text-zinc-900">
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button> */}
      </header>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-zinc-200 px-6">
          <TabsList className="h-12 bg-transparent p-0 gap-1">
            <TabsTrigger
              value="chat"
              className="data-[state=active]:bg-violet-50 data-[state=active]:text-violet-700 data-[state=active]:border-b-2 data-[state=active]:border-violet-600 rounded-none px-4 h-12"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Chat
            </TabsTrigger>
            <TabsTrigger
              value="knowledge"
              className="data-[state=active]:bg-violet-50 data-[state=active]:text-violet-700 data-[state=active]:border-b-2 data-[state=active]:border-violet-600 rounded-none px-4 h-12"
            >
              <Database className="w-4 h-4 mr-2" />
              Knowledge Base
            </TabsTrigger>
            <TabsTrigger
              value="ml"
              className="data-[state=active]:bg-violet-50 data-[state=active]:text-violet-700 data-[state=active]:border-b-2 data-[state=active]:border-violet-600 rounded-none px-4 h-12"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              ML Pipeline
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="chat" className="flex-1 mt-0 overflow-hidden">
          <ChatInterface />
        </TabsContent>

        <TabsContent value="knowledge" className="flex-1 p-6 overflow-auto">
          <div className="max-w-3xl mx-auto">
            <DocumentUpload />
          </div>
        </TabsContent>

        <TabsContent value="ml" className="flex-1 p-6 overflow-auto">
          <div className="max-w-3xl mx-auto">
            <MLPipelinePanel />
          </div>
        </TabsContent>
      </Tabs>
    </main>
  );
}
