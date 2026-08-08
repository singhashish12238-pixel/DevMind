import uuid
import os
import shutil
from fastapi import APIRouter, Depends, UploadFile, File, BackgroundTasks, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db.models import Repository
from app.schemas.repository import RepositoryCreateFromUrl, RepositoryResponse
from app.services.ingestion import clone_github_repo, extract_zip

router = APIRouter(prefix="/api/repositories", tags=["repositories"])

@router.post("/github", response_model=RepositoryResponse)
def create_from_github(
    payload: RepositoryCreateFromUrl,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    name = str(payload.source_url).rstrip("/").split("/")[-1].removesuffix(".git")
    repo = Repository(name=name, source_url=str(payload.source_url), status="queued")
    db.add(repo)
    db.commit()
    db.refresh(repo)

    background_tasks.add_task(_do_clone, str(repo.id), str(payload.source_url), db.bind)
    return repo

@router.post("/upload", response_model=RepositoryResponse)
def create_from_zip(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if not file.filename.endswith(".zip"):
        raise HTTPException(status_code=400, detail="Only .zip files are supported")

    name = file.filename.removesuffix(".zip")
    repo = Repository(name=name, source_url=None, status="queued")
    db.add(repo)
    db.commit()
    db.refresh(repo)

    tmp_zip_path = f"/tmp/{repo.id}.zip"
    with open(tmp_zip_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    background_tasks.add_task(_do_extract, str(repo.id), tmp_zip_path, db.bind)
    return repo

def _do_clone(repo_id: str, source_url: str, engine):
    from sqlalchemy.orm import Session as S
    session = S(bind=engine)
    repo = session.get(Repository, uuid.UUID(repo_id))
    try:
        clone_github_repo(source_url, repo_id)
        repo.status = "ready"  # will become "parsing" once step 5 hooks in
    except Exception:
        repo.status = "failed"
    finally:
        session.commit()
        session.close()

def _do_extract(repo_id: str, zip_path: str, engine):
    from sqlalchemy.orm import Session as S
    session = S(bind=engine)
    repo = session.get(Repository, uuid.UUID(repo_id))
    try:
        extract_zip(zip_path, repo_id)
        repo.status = "ready"
    except Exception:
        repo.status = "failed"
    finally:
        os.remove(zip_path)
        session.commit()
        session.close()

@router.get("/{repo_id}", response_model=RepositoryResponse)
def get_repository(repo_id: uuid.UUID, db: Session = Depends(get_db)):
    repo = db.get(Repository, repo_id)
    if not repo:
        raise HTTPException(status_code=404, detail="Repository not found")
    return repo