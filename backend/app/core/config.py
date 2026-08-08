from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_name: str = "DevMind Backend"
    debug: bool = True
    database_url: str 
    workspace_dir: str = "workspace"

    class Config:
        env_file = ".env"

settings = Settings()