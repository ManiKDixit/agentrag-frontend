"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Loader2,
  FlaskConical,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Database,
  Brain,
  Target,
} from "lucide-react";
import { api } from "@/lib/api";

interface DatasetResult {
  total_examples: number;
  train_size: number;
  val_size: number;
  test_size: number;
  sample: { question: string; answer: string };
}

interface EvalResult {
  num_examples: number;
  avg_faithfulness: number;
  avg_correctness: number;
  results: Array<{
    question: string;
    faithfulness: number;
    correctness: number;
  }>;
}

export function MLPipelinePanel() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [datasetResult, setDatasetResult] = useState<DatasetResult | null>(null);
  const [evalResult, setEvalResult] = useState<EvalResult | null>(null);
  const [error, setError] = useState("");

  const handleGenerateDataset = async () => {
    setIsGenerating(true);
    setError("");
    try {
      const result = await api.generateDataset(10, 2);
      setDatasetResult(result);
    } catch (err: any) {
      setError(err.message || "Failed to generate dataset");
    }
    setIsGenerating(false);
  };

  const handleEvaluate = async () => {
    setIsEvaluating(true);
    setError("");
    try {
      const result = await api.evaluateRAG();
      setEvalResult(result);
    } catch (err: any) {
      setError(err.message || "Failed to run evaluation");
    }
    setIsEvaluating(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-900 mb-1">ML Pipeline</h2>
        <p className="text-sm text-zinc-500">
          Generate synthetic training datasets and evaluate your RAG pipeline quality.
        </p>
      </div>

      {error && (
        <Card className="p-4 border-red-200 bg-red-50">
          <div className="flex items-center gap-2 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        </Card>
      )}

      {/* Pipeline Steps */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Generate Dataset */}
        <Card className="p-5 border-zinc-200">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Database className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-zinc-900">Generate Dataset</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Uses GPT-4o to create question-answer pairs from your documents for training and evaluation
              </p>
            </div>
          </div>
          <Button
            onClick={handleGenerateDataset}
            disabled={isGenerating}
            className="w-full bg-blue-600 hover:bg-blue-700"
            size="sm"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <FlaskConical className="w-4 h-4 mr-2" />
                Generate QA Pairs
              </>
            )}
          </Button>

          {datasetResult && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg space-y-2">
              <div className="flex items-center gap-1.5 text-blue-700 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Dataset Generated
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white rounded p-2">
                  <div className="text-lg font-semibold text-zinc-900">{datasetResult.train_size}</div>
                  <div className="text-xs text-zinc-500">Train</div>
                </div>
                <div className="bg-white rounded p-2">
                  <div className="text-lg font-semibold text-zinc-900">{datasetResult.val_size}</div>
                  <div className="text-xs text-zinc-500">Validation</div>
                </div>
                <div className="bg-white rounded p-2">
                  <div className="text-lg font-semibold text-zinc-900">{datasetResult.test_size}</div>
                  <div className="text-xs text-zinc-500">Test</div>
                </div>
              </div>
              {datasetResult.sample.question && (
                <div className="text-xs text-zinc-600 mt-2">
                  <span className="font-medium">Sample Q:</span> {datasetResult.sample.question}
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Evaluate RAG */}
        <Card className="p-5 border-zinc-200">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <Target className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-medium text-zinc-900">Evaluate RAG</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Measures faithfulness and correctness of your RAG pipeline using LLM-as-judge
              </p>
            </div>
          </div>
          <Button
            onClick={handleEvaluate}
            disabled={isEvaluating}
            className="w-full bg-emerald-600 hover:bg-emerald-700"
            size="sm"
          >
            {isEvaluating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Evaluating...
              </>
            ) : (
              <>
                <BarChart3 className="w-4 h-4 mr-2" />
                Run Evaluation
              </>
            )}
          </Button>

          {evalResult && (
            <div className="mt-4 p-3 bg-emerald-50 rounded-lg space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-700 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Evaluation Complete ({evalResult.num_examples} examples)
              </div>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-white rounded p-2">
                  <div className="text-lg font-semibold text-zinc-900">
                    {(evalResult.avg_faithfulness * 100).toFixed(0)}%
                  </div>
                  <div className="text-xs text-zinc-500">Faithfulness</div>
                </div>
                <div className="bg-white rounded p-2">
                  <div className="text-lg font-semibold text-zinc-900">
                    {(evalResult.avg_correctness * 100).toFixed(0)}%
                  </div>
                  <div className="text-xs text-zinc-500">Correctness</div>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Architecture Info */}
      <Card className="p-5 border-zinc-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
            <Brain className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h3 className="font-medium text-zinc-900 mb-1">How the ML Pipeline Works</h3>
            <div className="text-xs text-zinc-500 space-y-1.5">
              <p><span className="font-medium text-zinc-700">1. Synthetic Data:</span> GPT-4o reads your document chunks and generates diverse Q&A pairs — factual, inferential, and comparative.</p>
              <p><span className="font-medium text-zinc-700">2. Train/Val/Test Split:</span> Data is split 80/10/10 to prevent overfitting during model training.</p>
              <p><span className="font-medium text-zinc-700">3. RAG Evaluation:</span> Each question runs through the full pipeline (embed → retrieve → generate) and scores are computed using LLM-as-judge for faithfulness and correctness.</p>
              <p><span className="font-medium text-zinc-700">4. Embedding Fine-tuning:</span> Uses contrastive learning (MultipleNegativesRankingLoss) to make your embeddings domain-specific.</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
