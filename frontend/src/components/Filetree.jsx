import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  File,
  AlertTriangle,
} from "lucide-react";

// ── helpers ──────────────────────────────────────────────────────────────────

const EXT_ICON = {
  py: { icon: FileCode, color: "text-blue-400" },
  js: { icon: FileCode, color: "text-yellow-400" },
  jsx: { icon: FileCode, color: "text-cyan-400" },
  ts: { icon: FileCode, color: "text-blue-300" },
  tsx: { icon: FileCode, color: "text-cyan-300" },
  json: { icon: FileText, color: "text-green-400" },
  md: { icon: FileText, color: "text-gray-400" },
  txt: { icon: FileText, color: "text-gray-400" },
  env: { icon: FileText, color: "text-orange-400" },
  yml: { icon: FileText, color: "text-pink-400" },
  yaml: { icon: FileText, color: "text-pink-400" },
};

function getFileIcon(name) {
  const ext = name.split(".").pop().toLowerCase();
  return EXT_ICON[ext] || { icon: File, color: "text-gray-500" };
}

function getRiskBadge(risk) {
  if (!risk) return null;
  const map = {
    high: "bg-red-500/15 text-red-400 border-red-500/30",
    medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    low: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  };
  return map[risk] || null;
}

// ── TreeNode ─────────────────────────────────────────────────────────────────

function TreeNode({ node, depth = 0, onSelect, selectedFile }) {
  const [open, setOpen] = useState(depth < 2); // auto-expand top two levels
  const isFolder = node.type === "folder";
  const isSelected = !isFolder && selectedFile?.name === node.name;

  const indent = depth * 12;

  if (isFolder) {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="w-full flex items-center gap-1.5 py-0.5 pr-2 rounded hover:bg-gray-800/60 transition-colors group"
          style={{ paddingLeft: `${indent + 6}px` }}
        >
          <span className="text-gray-500 shrink-0">
            {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </span>
          <span className="text-violet-400/80 shrink-0">
            {open ? <FolderOpen size={13} /> : <Folder size={13} />}
          </span>
          <span className="text-gray-300 text-xs font-medium truncate">
            {node.name}
          </span>
          {node.children && (
            <span className="ml-auto text-[10px] text-gray-600 group-hover:text-gray-500">
              {node.children.length}
            </span>
          )}
        </button>

        {open && node.children && (
          <div>
            {node.children.map((child, i) => (
              <TreeNode
                key={i}
                node={child}
                depth={depth + 1}
                onSelect={onSelect}
                selectedFile={selectedFile}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // File node
  const { icon: Icon, color } = getFileIcon(node.name);
  const riskClass = getRiskBadge(node.risk);

  return (
    <button
      onClick={() => onSelect?.(node)}
      className={`w-full flex items-center gap-1.5 py-0.5 pr-2 rounded transition-colors text-left ${
        isSelected
          ? "bg-violet-600/20 text-white"
          : "hover:bg-gray-800/60 text-gray-400 hover:text-gray-200"
      }`}
      style={{ paddingLeft: `${indent + 6}px` }}
    >
      <span className={`shrink-0 ${color}`}>
        <Icon size={13} />
      </span>
      <span className="text-xs truncate flex-1">{node.name}</span>

      {node.risk && (
        <span
          className={`shrink-0 text-[9px] font-semibold px-1 py-0.5 rounded border ${riskClass}`}
        >
          {node.risk.toUpperCase()}
        </span>
      )}
    </button>
  );
}

// ── FileDetail panel ──────────────────────────────────────────────────────────

function FileDetail({ file }) {
  if (!file) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-600 text-sm">
        Select a file to see details
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-white text-sm font-semibold font-mono">
            {file.name}
          </span>
          {file.risk && (
            <span
              className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${getRiskBadge(
                file.risk
              )}`}
            >
              {file.risk.toUpperCase()} RISK
            </span>
          )}
        </div>
        <p className="text-gray-500 text-xs">{file.path}</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Language", value: file.language || "—" },
          { label: "Lines", value: file.lines ?? "—" },
          { label: "Functions", value: file.functions?.length ?? "—" },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="bg-gray-900 border border-gray-800 rounded p-2 text-center"
          >
            <div className="text-white text-sm font-semibold">{value}</div>
            <div className="text-gray-500 text-[10px]">{label}</div>
          </div>
        ))}
      </div>

      {/* Functions */}
      {file.functions?.length > 0 && (
        <div>
          <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1.5">
            Functions
          </p>
          <div className="space-y-0.5">
            {file.functions.map((fn, i) => (
              <div
                key={i}
                className="flex items-center gap-2 text-xs font-mono py-0.5"
              >
                <span className="text-violet-400">ƒ</span>
                <span className="text-gray-300">{fn.name}</span>
                {fn.lines && (
                  <span className="text-gray-600 ml-auto">{fn.lines}L</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Imports */}
      {file.imports?.length > 0 && (
        <div>
          <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1.5">
            Imports
          </p>
          <div className="space-y-0.5">
            {file.imports.map((imp, i) => (
              <div key={i} className="text-xs font-mono text-gray-400 py-0.5">
                <span className="text-gray-600">import </span>
                {imp}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Issues */}
      {file.issues?.length > 0 && (
        <div>
          <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1.5">
            Issues
          </p>
          <div className="space-y-1">
            {file.issues.map((issue, i) => (
              <div
                key={i}
                className="flex items-start gap-2 text-xs text-yellow-400/80 bg-yellow-500/5 border border-yellow-500/20 rounded px-2 py-1.5"
              >
                <AlertTriangle size={11} className="shrink-0 mt-0.5" />
                {issue}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── FileTree (main export) ────────────────────────────────────────────────────

export default function FileTree({ tree, className = "" }) {
  const [selectedFile, setSelectedFile] = useState(null);

  return (
    <div
      className={`flex h-full bg-gray-950 border border-gray-800 rounded-lg overflow-hidden ${className}`}
    >
      {/* Left: tree */}
      <div className="w-56 shrink-0 border-r border-gray-800 flex flex-col">
        <div className="px-3 py-2.5 border-b border-gray-800 flex items-center justify-between">
          <span className="text-gray-400 text-xs font-medium">Files</span>
          <span className="text-gray-600 text-[10px]">
            {countFiles(tree)} files
          </span>
        </div>
        <div className="flex-1 overflow-y-auto py-1 px-1">
          {tree?.map((node, i) => (
            <TreeNode
              key={i}
              node={node}
              depth={0}
              onSelect={setSelectedFile}
              selectedFile={selectedFile}
            />
          ))}
        </div>
      </div>

      {/* Right: detail */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-4 py-2.5 border-b border-gray-800">
          <span className="text-gray-400 text-xs font-medium">
            {selectedFile ? selectedFile.name : "File Details"}
          </span>
        </div>
        <FileDetail file={selectedFile} />
      </div>
    </div>
  );
}

// ── util ──────────────────────────────────────────────────────────────────────

function countFiles(nodes = []) {
  return nodes.reduce((acc, n) => {
    if (n.type === "folder") return acc + countFiles(n.children);
    return acc + 1;
  }, 0);
}