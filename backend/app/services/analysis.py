from app.services.parsing import build_repository_ir
from app.services.graph_builder import build_dependency_graph
from app.services.risk_engine import run_risk_analysis
from app.services.metrics import compute_metrics

def analyze_repository(repo_root: str) -> dict:
    files_ir = build_repository_ir(repo_root)
    graph_result = build_dependency_graph(files_ir)
    graph = graph_result.pop("_graph")
    risks = run_risk_analysis(repo_root, files_ir, graph)
    metrics = compute_metrics(files_ir, risks)

    return {
        "files_ir": files_ir,
        "dependency_graph": graph_result,
        "risks": risks,
        "metrics": metrics,
    }