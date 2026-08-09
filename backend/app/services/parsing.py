from app.services.file_scanner import scan_repository
from app.services.python_parser import parse_python_file

def build_repository_ir(root_path: str) -> list[dict]:
    files = scan_repository(root_path)

    for f in files:
        if f["language"] == "python":
            parsed = parse_python_file(f["content"])
            f["functions"] = parsed["functions"]
            f["classes"] = parsed["classes"]
            f["imports"] = parsed["imports"]
        else:
            f["functions"] = []
            f["classes"] = []
            f["imports"] = []

        del f["content"]  # drop raw source once parsed — keep IR light for storage/API responses

    return files