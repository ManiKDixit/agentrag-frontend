"use client";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Process line by line for more accurate rendering
  const lines = content.split("\n");
  let html = "";
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      if (inList) { inList = false; }
      html += '<div class="mb-3"></div>';
      continue;
    }

    // Headers
    if (trimmed.startsWith("### ")) {
      html += `<h3 class="text-sm font-bold text-zinc-800 mt-4 mb-1.5">${formatInline(trimmed.slice(4))}</h3>`;
    } else if (trimmed.startsWith("## ")) {
      html += `<h2 class="text-base font-bold text-zinc-900 mt-4 mb-2">${formatInline(trimmed.slice(3))}</h2>`;
    } else if (trimmed.startsWith("# ")) {
      html += `<h1 class="text-lg font-bold text-zinc-900 mt-4 mb-2">${formatInline(trimmed.slice(2))}</h1>`;
    }
    // Horizontal rule
    else if (trimmed === "---") {
      html += '<hr class="my-4 border-zinc-200" />';
    }
    // Bullet points
    else if (trimmed.startsWith("- ")) {
      html += `<div class="flex gap-2 mb-1.5 ml-1"><span class="text-violet-500 mt-0.5 flex-shrink-0">•</span><span class="text-zinc-700">${formatInline(trimmed.slice(2))}</span></div>`;
    }
    // Numbered lists
    else if (/^\d+\.\s/.test(trimmed)) {
      const match = trimmed.match(/^(\d+)\.\s(.+)$/);
      if (match) {
        html += `<div class="flex gap-2 mb-1.5 ml-1"><span class="text-violet-600 font-semibold min-w-[20px] flex-shrink-0">${match[1]}.</span><span class="text-zinc-700">${formatInline(match[2])}</span></div>`;
      }
    }
    // Regular paragraph
    else {
      html += `<p class="text-zinc-700 mb-2 leading-relaxed">${formatInline(trimmed)}</p>`;
    }
  }

  return (
    <div dangerouslySetInnerHTML={{ __html: html }} />
  );
}

function formatInline(text: string): string {
  return text
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-zinc-900">$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Inline code
    .replace(/`(.+?)`/g, '<code class="bg-zinc-100 text-violet-700 px-1.5 py-0.5 rounded text-xs font-mono">$1</code>')
    // Citations [1], [2] as badges
    .replace(/\[(\d+)\]/g, '<span class="inline-flex items-center justify-center w-5 h-5 text-xs font-medium bg-violet-100 text-violet-700 rounded-full ml-0.5 align-super">$1</span>');
}