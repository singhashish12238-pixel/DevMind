import os

IGNORE_DIRS = {".git", "node_modules", "venv", "__pycache__", "dist", "build", ".env", ".idea", ".vscode"}

EXT_TO_LANG = {
    ".py": "python",
    ".js": "javascript",
    ".jsx": "javascript",
    ".ts": "typescript",
    ".tsx": "typescript",
    ".json": "json",
    ".md": "markdown",
}

def scan_repository(root_path: str) -> list[dict]:
    files = []
    for dirpath, dirnames, filenames in os.walk(root_path):
        dirnames[:] = [d for d in dirnames if d not in IGNORE_DIRS]

        for filename in filenames:
            ext = os.path.splitext(filename)[1]
            if ext not in EXT_TO_LANG:
                continue

            abs_path = os.path.join(dirpath, filename)
            rel_path = os.path.relpath(abs_path, root_path).replace("\\", "/")

            try:
                with open(abs_path, "r", encoding="utf-8", errors="ignore") as f:
                    content = f.read()
            except Exception:
                continue

            files.append({
                "path": rel_path,
                "language": EXT_TO_LANG[ext],
                "line_count": content.count("\n") + 1,
                "content": content,
            })
    return files