import re
import os
import networkx as nx

SECRET_PATTERNS = [
    (r"(?i)(api[_-]?key|secret|password)\s*=\s*[\"'][^\"']{8,}[\"']", "Hardcoded secret", "security"),
    (r"sk_live_[a-zA-Z0-9]{10,}", "Hardcoded Stripe live key", "security"),
]

def scan_file_for_secrets(repo_root: str, rel_path: str) -> list[dict]:
    abs_path = os.path.join(repo_root, rel_path)
    risks = []
    try:
        with open(abs_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
    except Exception:
        return risks

    for pattern, label, category in SECRET_PATTERNS:
        for match in re.finditer(pattern, content):
            line = content[:match.start()].count("\n") + 1
            risks.append({"file": rel_path, "line": line, "type": category, "message": label})
    return risks

def find_circular_imports(g: nx.DiGraph) -> list[dict]:
    return [
        {"type": "architecture", "message": f"Circular import: {' -> '.join(cycle)}"}
        for cycle in nx.simple_cycles(g)
    ]

def find_large_functions(files_ir: list[dict], threshold: int = 50) -> list[dict]:
    risks = []
    for f in files_ir:
        for fn in f.get("functions", []):
            length = fn["end_line"] - fn["start_line"]
            if length > threshold:
                risks.append({
                    "file": f["path"], "type": "quality",
                    "message": f"{fn['name']} is {length} lines (threshold {threshold})"
                })
    return risks

def run_risk_analysis(repo_root: str, files_ir: list[dict], graph: nx.DiGraph) -> list[dict]:
    risks = []
    for f in files_ir:
        if f["language"] == "python":
            risks.extend(scan_file_for_secrets(repo_root, f["path"]))
    risks.extend(find_circular_imports(graph))
    risks.extend(find_large_functions(files_ir))
    return risks