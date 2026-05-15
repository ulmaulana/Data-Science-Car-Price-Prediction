from pathlib import Path
import runpy

ROOT = Path(__file__).resolve().parents[1]
runpy.run_path(str(ROOT / "apps" / "web" / "scripts" / "validate-artifacts.py"), run_name="__main__")
