"""Bundle the offline game, reader and local pages linked by the guide."""

from pathlib import Path
import re
import sys
from zipfile import ZIP_DEFLATED, ZipFile

with ZipFile(sys.argv[1], "w", compression=ZIP_DEFLATED) as bundle:
    root = Path.cwd()
    included = set()

    def add(file):
        relative = file.resolve().relative_to(root)
        if relative in included:
            return
        included.add(relative)
        bundle.write(relative)
        if relative.suffix == ".md":
            for url in re.findall(r"\]\(([^)]*)\)", relative.read_text(encoding="utf-8")):
                if url.startswith(("docs/", "assets/", "../assets/")) or url.endswith(".jpg") and "/" not in url:
                    add(relative.parent / url)

    for item in ("Эллада.html", "Книга Эллады.html", "README.md"):
        add(Path(item))
