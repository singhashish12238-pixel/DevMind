from tree_sitter import Language, Parser
import tree_sitter_python as tspython

PY_LANGUAGE = Language(tspython.language())
parser = Parser(PY_LANGUAGE)

def parse_python_file(content: str) -> dict:
    tree = parser.parse(bytes(content, "utf8"))
    root = tree.root_node

    functions = []
    classes = []
    imports = []

    def walk(node):
        if node.type == "function_definition":
            name_node = node.child_by_field_name("name")
            functions.append({
                "name": name_node.text.decode() if name_node else "unknown",
                "start_line": node.start_point[0] + 1,
                "end_line": node.end_point[0] + 1,
            })
        elif node.type == "class_definition":
            name_node = node.child_by_field_name("name")
            classes.append({
                "name": name_node.text.decode() if name_node else "unknown",
                "start_line": node.start_point[0] + 1,
                "end_line": node.end_point[0] + 1,
            })
        elif node.type in ("import_statement", "import_from_statement"):
            imports.append(node.text.decode().strip())

        for child in node.children:
            walk(child)

    walk(root)
    return {"functions": functions, "classes": classes, "imports": imports}