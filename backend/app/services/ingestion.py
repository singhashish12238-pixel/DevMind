import os
import shutil
import zipfile
import subprocess
from app.core.config import settings

def get_repo_workspace_path(repo_id: str) -> str:
    path = os.path.join(settings.workspace_dir, repo_id)
    os.makedirs(path, exist_ok=True)
    return path

def clone_github_repo(source_url: str, repo_id: str) -> str:
    dest = get_repo_workspace_path(repo_id)
    result = subprocess.run(
        ["git", "clone", "--depth", "1", source_url, dest],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        shutil.rmtree(dest, ignore_errors=True)
        raise RuntimeError(f"git clone failed: {result.stderr}")
    return dest

def extract_zip(zip_path: str, repo_id: str) -> str:
    dest = get_repo_workspace_path(repo_id)
    with zipfile.ZipFile(zip_path, "r") as zf:
        zf.extractall(dest)
    return dest