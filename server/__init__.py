import sys
from pathlib import Path

# Allow running both from repo root (`uvicorn server.main:app`) and from `server/` (`uvicorn main:app` on Vercel Services)
_server_dir = str(Path(__file__).resolve().parent)
if _server_dir not in sys.path:
    sys.path.insert(0, _server_dir)
