"use client";

import { useState, useCallback, useEffect } from "react";
import { Upload, FileText, Trash2, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";

interface Document {
  id: string;
  title: string;
  source_type: string;
  metadata: { chunk_count: number; char_count?: number };
  created_at: string;
}

export function DocumentUpload() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDocuments = async () => {
      try {
        const docs = await api.listDocuments();
        setDocuments(docs);
      } catch (err) {
        console.error("Failed to load documents:", err);
      }
    };
    loadDocuments();
  }, []);

  const handleUpload = async (files: FileList) => {
    setIsUploading(true);
    setError(null);
    setUploadStatus(null);

    try {
      let count = 0;
      for (const file of Array.from(files)) {
        setUploadStatus(`Processing ${file.name}...`);
        await api.uploadDocument(file);
        count++;
      }
      const docs = await api.listDocuments();
      setDocuments(docs);
      setUploadStatus(`Successfully uploaded ${count} file(s)`);
      setTimeout(() => setUploadStatus(null), 3000);
    } catch (err: any) {
      setError(err.message || "Upload failed");
    }
    setIsUploading(false);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteDocument(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err: any) {
      setError(err.message || "Delete failed");
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) handleUpload(e.dataTransfer.files);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-900 mb-1">Knowledge Base</h2>
        <p className="text-sm text-zinc-500">
          Upload documents to build your searchable knowledge base. Files are chunked, embedded, and stored in pgvector.
        </p>
      </div>

      {/* Upload Zone */}
      <Card
        className={`border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
          dragActive
            ? "border-violet-400 bg-violet-50 scale-[1.01]"
            : "border-zinc-300 hover:border-violet-300 hover:bg-violet-50/50"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <input
          id="file-input"
          type="file"
          multiple
          accept=".pdf,.txt,.md"
          className="hidden"
          onChange={(e) => e.target.files && handleUpload(e.target.files)}
        />
        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
            <p className="text-sm text-zinc-600">{uploadStatus || "Processing..."}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload className="w-8 h-8 text-zinc-400" />
            <p className="text-sm font-medium text-zinc-700">
              Drop files here or click to upload
            </p>
            <p className="text-xs text-zinc-400">PDF, TXT, and Markdown files</p>
          </div>
        )}
      </Card>

      {/* Status Messages */}
      {uploadStatus && !isUploading && (
        <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 p-3 rounded-lg">
          <CheckCircle2 className="w-4 h-4" />
          {uploadStatus}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Document List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-zinc-700">
            Documents ({documents.length})
          </h3>
        </div>

        {documents.map((doc) => (
          <Card
            key={doc.id}
            className="flex items-center justify-between p-4 border-zinc-200 hover:border-zinc-300 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4 text-violet-600" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm text-zinc-900 truncate">{doc.title}</p>
                <p className="text-xs text-zinc-400">
                  {doc.metadata.chunk_count} chunks · {doc.source_type.toUpperCase()} · {new Date(doc.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }}
              className="text-zinc-400 hover:text-red-500 flex-shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </Card>
        ))}

        {documents.length === 0 && !isUploading && (
          <div className="text-center py-8 text-zinc-400 text-sm">
            No documents yet. Upload files to get started.
          </div>
        )}
      </div>
    </div>
  );
}
