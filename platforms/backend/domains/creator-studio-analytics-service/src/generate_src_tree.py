import os

OUTPUT_FILE = "project_tree.md"
ROOT_DIR = r"c:\\Nexliox\\platforms\\backend\\domains\\creator-studio-analytics-service\\src"  # Updated to src directory

# Folders to ignore
IGNORE_DIRS = {".git", "node_modules", }
IGNORE_FILES = set()  # Add {"Thumbs.db", ".DS_Store"} if needed


def tree(dir_path, prefix="", base_path=""):
    try:
        entries = sorted(os.listdir(dir_path))
    except PermissionError:
        return

    # Apply ignore filter
    entries = [e for e in entries if e not in IGNORE_DIRS and e not in IGNORE_FILES]

    entries_count = len(entries)

    for index, entry in enumerate(entries):
        full_path = os.path.join(dir_path, entry)
        rel_path = os.path.join(base_path, entry)  # relative path for developers

        connector = "└── " if index == entries_count - 1 else "├── "

        # emoji check
        emoji = "📁" if os.path.isdir(full_path) else "📄"

        yield prefix + connector + f"{emoji} {entry}  *(path: `{rel_path}`)*"

        # Recurse folders
        if os.path.isdir(full_path):
            extension = "    " if index == entries_count - 1 else "│   "
            yield from tree(full_path, prefix + extension, rel_path)


def save_markdown(lines):
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        f.write("# 📦 Project Folder Tree With File Paths\n\n")
        f.write(f"{os.path.basename(os.path.dirname(ROOT_DIR))}/src/\n")
        for line in lines:
            f.write(line + "\n")

    print(f"✔️ Folder tree generated successfully in: {OUTPUT_FILE}")


if __name__ == "__main__":
    print("⏳ Scanning project... This may take some time for massive projects…")
    tree_lines = list(tree(ROOT_DIR, base_path=""))
    save_markdown(tree_lines)