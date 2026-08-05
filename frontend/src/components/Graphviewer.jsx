import { useCallback, useMemo, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import { AlertTriangle, GitMerge, Info, X } from "lucide-react";

// ── colour tokens ─────────────────────────────────────────────────────────────

const LANG_COLOR = {
  py: { bg: "#1e3a5f", border: "#3b82f6", text: "#93c5fd" },
  js: { bg: "#3b2f00", border: "#eab308", text: "#fde047" },
  jsx: { bg: "#0e3a3a", border: "#22d3ee", text: "#67e8f9" },
  ts: { bg: "#1e2f5f", border: "#818cf8", text: "#c7d2fe" },
  json: { bg: "#1a3325", border: "#4ade80", text: "#86efac" },
  default: { bg: "#1f1f2e", border: "#6b7280", text: "#d1d5db" },
};

const RISK_EDGE = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#6b7280",
  none: "#374151",
};

function getLangColors(filename = "") {
  const ext = filename.split(".").pop().toLowerCase();
  return LANG_COLOR[ext] || LANG_COLOR.default;
}

// ── custom node ───────────────────────────────────────────────────────────────

function FileNode({ data }) {
  const colors = getLangColors(data.label);
  return (
    <div
      style={{
        background: colors.bg,
        border: `1.5px solid ${data.selected ? "#a78bfa" : colors.border}`,
        boxShadow: data.selected ? "0 0 0 2px #7c3aed55" : "none",
      }}
      className="rounded-lg px-3 py-2 min-w-[120px] max-w-[160px] cursor-pointer transition-all"
    >
      <div
        className="text-[10px] font-bold uppercase tracking-wider mb-0.5"
        style={{ color: colors.border }}
      >
        {data.label.split(".").pop()}
      </div>
      <div
        className="text-xs font-mono font-semibold truncate"
        style={{ color: colors.text }}
      >
        {data.label}
      </div>
      {data.risk && data.risk !== "none" && (
        <div className="flex items-center gap-1 mt-1">
          <AlertTriangle
            size={9}
            className={
              data.risk === "high"
                ? "text-red-400"
                : data.risk === "medium"
                ? "text-yellow-400"
                : "text-gray-500"
            }
          />
          <span
            className={`text-[9px] font-semibold ${
              data.risk === "high"
                ? "text-red-400"
                : data.risk === "medium"
                ? "text-yellow-400"
                : "text-gray-500"
            }`}
          >
            {data.risk}
          </span>
        </div>
      )}
    </div>
  );
}

const nodeTypes = { fileNode: FileNode };

// ── edge style helper ─────────────────────────────────────────────────────────

function buildEdgeStyle(risk = "none", circular = false) {
  return {
    stroke: circular ? "#a855f7" : RISK_EDGE[risk] || RISK_EDGE.none,
    strokeWidth: circular ? 2 : 1.5,
    strokeDasharray: circular ? "5 3" : undefined,
  };
}

// ── NodeDetail sidebar ────────────────────────────────────────────────────────

function NodeDetail({ node, onClose }) {
  if (!node) return null;
  const { data } = node;
  const colors = getLangColors(data.label);

  return (
    <div className="absolute top-3 right-3 z-10 w-64 bg-gray-950 border border-gray-800 rounded-lg shadow-xl overflow-hidden">
      {/* header */}
      <div
        className="flex items-center justify-between px-3 py-2.5 border-b border-gray-800"
        style={{ borderLeftColor: colors.border, borderLeftWidth: 3 }}
      >
        <span className="text-white text-xs font-semibold font-mono truncate">
          {data.label}
        </span>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-300 transition-colors ml-2 shrink-0"
        >
          <X size={13} />
        </button>
      </div>

      <div className="p-3 space-y-3">
        {/* meta */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Language", value: data.language || "—" },
            { label: "Lines", value: data.lines ?? "—" },
            { label: "Imports", value: data.importCount ?? "—" },
            { label: "Risk", value: data.risk || "none" },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="bg-gray-900 border border-gray-800 rounded p-2"
            >
              <div className="text-gray-500 text-[9px] uppercase tracking-wider">
                {label}
              </div>
              <div
                className={`text-xs font-semibold mt-0.5 ${
                  label === "Risk" && value === "high"
                    ? "text-red-400"
                    : label === "Risk" && value === "medium"
                    ? "text-yellow-400"
                    : "text-white"
                }`}
              >
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* depends on */}
        {data.dependsOn?.length > 0 && (
          <div>
            <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">
              Depends on
            </p>
            {data.dependsOn.map((dep, i) => (
              <div
                key={i}
                className="text-xs font-mono text-gray-400 py-0.5 flex items-center gap-1"
              >
                <span className="text-gray-600">→</span> {dep}
              </div>
            ))}
          </div>
        )}

        {/* issues */}
        {data.issues?.length > 0 && (
          <div>
            <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">
              Issues
            </p>
            {data.issues.map((issue, i) => (
              <div
                key={i}
                className="flex items-start gap-1.5 text-[11px] text-yellow-400/80 bg-yellow-500/5 border border-yellow-500/20 rounded px-2 py-1.5 mb-1"
              >
                <AlertTriangle size={10} className="shrink-0 mt-0.5" />
                {issue}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Legend ────────────────────────────────────────────────────────────────────

function Legend() {
  return (
    <div className="absolute bottom-3 left-3 z-10 bg-gray-950/90 border border-gray-800 rounded-lg px-3 py-2 space-y-1.5 backdrop-blur-sm">
      <p className="text-gray-500 text-[9px] uppercase tracking-wider mb-1">
        Legend
      </p>
      {[
        { color: "#ef4444", label: "High-risk dependency" },
        { color: "#f59e0b", label: "Medium-risk dependency" },
        { color: "#374151", label: "Normal import" },
        { color: "#a855f7", dashed: true, label: "Circular dependency" },
      ].map(({ color, dashed, label }) => (
        <div key={label} className="flex items-center gap-2">
          <svg width="24" height="8">
            <line
              x1="0"
              y1="4"
              x2="24"
              y2="4"
              stroke={color}
              strokeWidth="1.5"
              strokeDasharray={dashed ? "4 2" : undefined}
            />
          </svg>
          <span className="text-gray-400 text-[10px]">{label}</span>
        </div>
      ))}
    </div>
  );
}

// ── GraphViewer (main export) ─────────────────────────────────────────────────

export default function GraphViewer({ nodes: rawNodes = [], edges: rawEdges = [], className = "" }) {
  const [selectedNode, setSelectedNode] = useState(null);

  // Build ReactFlow nodes from dependency.json shape
  const initialNodes = useMemo(
    () =>
      rawNodes.map((n) => ({
        id: n.id,
        type: "fileNode",
        position: n.position || { x: Math.random() * 600, y: Math.random() * 400 },
        data: {
          label: n.label || n.id,
          language: n.language,
          lines: n.lines,
          importCount: n.importCount,
          risk: n.risk || "none",
          dependsOn: n.dependsOn || [],
          issues: n.issues || [],
          selected: false,
        },
      })),
    [rawNodes]
  );

  const initialEdges = useMemo(
    () =>
      rawEdges.map((e) => ({
        id: e.id || `${e.source}-${e.target}`,
        source: e.source,
        target: e.target,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: e.circular ? "#a855f7" : RISK_EDGE[e.risk] || RISK_EDGE.none,
          width: 12,
          height: 12,
        },
        style: buildEdgeStyle(e.risk, e.circular),
        label: e.circular ? "circular" : undefined,
        labelStyle: { fill: "#a855f7", fontSize: 9 },
        labelBgStyle: { fill: "#1a0a2e" },
      })),
    [rawEdges]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback(
    (_, node) => {
      setSelectedNode(node);
      // highlight selected
      setNodes((nds) =>
        nds.map((n) => ({
          ...n,
          data: { ...n.data, selected: n.id === node.id },
        }))
      );
    },
    [setNodes]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setNodes((nds) =>
      nds.map((n) => ({ ...n, data: { ...n.data, selected: false } }))
    );
  }, [setNodes]);

  return (
    <div className={`relative bg-gray-950 rounded-lg border border-gray-800 overflow-hidden ${className}`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#1f2937" gap={20} size={1} />
        <Controls
          className="!bg-gray-900 !border-gray-700 !rounded-lg"
          showInteractive={false}
        />
        <MiniMap
          nodeColor={(n) => getLangColors(n.data?.label).border}
          maskColor="#03050888"
          className="!bg-gray-900 !border-gray-800 !rounded-lg"
        />
      </ReactFlow>

      <Legend />
      <NodeDetail node={selectedNode} onClose={() => setSelectedNode(null)} />

      {/* empty state */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-gray-600">
          <GitMerge size={28} />
          <p className="text-sm">No dependency data available</p>
        </div>
      )}
    </div>
  );
}