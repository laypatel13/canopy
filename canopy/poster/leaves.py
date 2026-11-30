"""Read the function the way the poster sees it: which parts are leaves,
and the word each leaf shows."""

import ast
import copy

# Operators are drawn as muted leaves with their symbol.
SYMBOLS = {
    ast.Add: "+", ast.Sub: "-", ast.Mult: "*", ast.Div: "/", ast.FloorDiv: "//",
    ast.Mod: "%", ast.Pow: "**", ast.LShift: "<<", ast.RShift: ">>",
    ast.BitOr: "|", ast.BitXor: "^", ast.BitAnd: "&", ast.MatMult: "@",
    ast.Eq: "==", ast.NotEq: "!=", ast.Lt: "<", ast.LtE: "<=", ast.Gt: ">", ast.GtE: ">=",
    ast.Is: "is", ast.IsNot: "is not", ast.In: "in", ast.NotIn: "not in",
    ast.And: "and", ast.Or: "or", ast.Not: "not", ast.USub: "-", ast.UAdd: "+", ast.Invert: "~",
}


def trim(func):
    """A copy of the function with only what the poster shows:
    no self, no return type and no docstring."""
    func = copy.deepcopy(func)
    func.returns = None
    kept = []
    for arg in func.args.args:
        if arg.arg != "self":
            kept.append(arg)
    func.args.args = kept
    if ast.get_docstring(func) is not None:
        func.body = func.body[1:]
    return func


def split_shared(tree):
    """Python uses one shared object for every + (and every ==, and so on).
    Give each one its own object, so each gets its own leaf."""
    for node in ast.walk(tree):
        if hasattr(node, "op"):
            node.op = type(node.op)()
        if isinstance(node, ast.Compare):
            fresh = []
            for op in node.ops:
                fresh.append(type(op)())
            node.ops = fresh


def is_leaf(node):
    """Names, values, parameters, attributes like s.replace, and operators."""
    return isinstance(node, (ast.Name, ast.Constant, ast.arg, ast.Attribute,
                             ast.operator, ast.cmpop, ast.boolop, ast.unaryop))


def find_leaves(tree):
    """Every leaf, left to right in the order you read the code."""
    leaves = []

    def visit(node):
        if is_leaf(node):
            leaves.append(node)
            return
        children = list(ast.iter_child_nodes(node))
        # Python keeps "a and b" as [and, a, b]. Read it as a, and, b.
        if isinstance(node, ast.BoolOp):
            children = [children[1], children[0]] + children[2:]
        for child in children:
            visit(child)

    visit(tree)
    return leaves


def label(node):
    """The word written for a leaf."""
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.arg):
        return node.arg
    if isinstance(node, ast.Attribute):
        return ast.unparse(node)
    if type(node) in SYMBOLS:
        return SYMBOLS[type(node)]
    return repr(node.value)


def count(node):
    """How many leaves a node holds up."""
    if is_leaf(node):
        return 1
    num = 0
    for child in ast.iter_child_nodes(node):
        num += count(child)
    return num


def calls_to_itself(func):
    """The places where the function calls itself. Each sits on peach."""
    found = []
    for node in ast.walk(func):
        if isinstance(node, ast.Call):
            f = node.func
            if isinstance(f, ast.Name) and f.id == func.name:
                found.append(f)
            if isinstance(f, ast.Attribute) and f.attr == func.name:
                found.append(f)
    return found


def returned(func):
    """Everything inside a return: what the function hands back. It sits on mint."""
    inside = []
    for node in ast.walk(func):
        if isinstance(node, ast.Return):
            inside += ast.walk(node)
    return inside
