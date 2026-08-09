import os
import re
import networkx as nx


def _split_names(names_str: str) -> list[str]:
    names_str = names_str.strip().strip("()")
    names = [n.strip().split(" as ")[0].strip() for n in names_str.split(",")]
    return [n for n in names if n and n != "*"]


def _candidates(parts: list[str], known_paths: set[str]) -> list[str]:
    if not parts:
        return []
    base = "/".join(parts)

    for cand in (base + ".py", base + "/__init__.py"):
        if cand in known_paths:
            return [cand]

    for known in known_paths:
        if known.endswith("/" + base + ".py") or known.endswith("/" + base + "/__init__.py"):
            return [known]

    return []


def _resolve_import(import_line: str, importer_dir: str, known_paths: set[str]) -> list[str]:
    line = import_line.strip()

    m = re.match(r"^from\s+(\.+)([\w\.]*)\s+import\s+(.+)$", line)
    if m:
        dots, module, names = m.groups()
        level = len(dots)
        base_parts = importer_dir.split("/") if importer_dir else []
        up = level - 1
        if up > 0:
            base_parts = base_parts[:-up] if up <= len(base_parts) else []

        targets = []
        if module:
            targets += _candidates(base_parts + module.split("."), known_paths)
        else:
            for name in _split_names(names):
                targets += _candidates(base_parts + [name], known_paths)
        return targets

    m = re.match(r"^from\s+([\w\.]+)\s+import\s+(.+)$", line)
    if m:
        module, names = m.groups()
        module_parts = module.split(".")
        targets = _candidates(module_parts, known_paths)
        for name in _split_names(names):
            targets += _candidates(module_parts + [name], known_paths)
        return targets

    m = re.match(r"^import\s+([\w\.]+)", line)
    if m:
        module_parts = m.group(1).split(".")
        return _candidates(module_parts, known_paths)

    return []


def build_dependency_graph(files_ir: list[dict]) -> dict:
    known_paths = {f["path"] for f in files_ir}
    g = nx.DiGraph()

    for f in files_ir:
        g.add_node(f["path"])

    for f in files_ir:
        importer_path = f["path"]
        importer_dir = os.path.dirname(importer_path)
        for imp in f.get("imports", []):
            for target in _resolve_import(imp, importer_dir, known_paths):
                if target != importer_path:
                    g.add_edge(importer_path, target)

    nodes = [{"id": p, "data": {"label": p.split("/")[-1]}, "position": {"x": 0, "y": 0}} for p in g.nodes]
    edges = [{"id": f"{s}->{t}", "source": s, "target": t} for s, t in g.edges]
    return {"nodes": nodes, "edges": edges, "_graph": g}