def compute_metrics(files_ir: list[dict], risks: list[dict]) -> dict:
    languages: dict[str, int] = {}
    for f in files_ir:
        languages[f["language"]] = languages.get(f["language"], 0) + 1

    risk_by_type: dict[str, int] = {}
    for r in risks:
        risk_by_type[r["type"]] = risk_by_type.get(r["type"], 0) + 1

    return {
        "total_files": len(files_ir),
        "total_lines": sum(f.get("line_count", 0) for f in files_ir),
        "languages": languages,
        "risk_count": len(risks),
        "risk_by_type": risk_by_type,
    }