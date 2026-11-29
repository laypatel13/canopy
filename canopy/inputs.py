"""Read LeetCode's example input and turn it into Python values."""

import ast


class TreeNode:
    """LeetCode's binary tree node, plus a key so the page can follow each node."""

    made = 0

    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
        self.key = TreeNode.made
        TreeNode.made += 1


def parse(given):
    """Turn 'root = [3,9,null]' into {"root": [3, 9, None]}."""
    for word, py in [("null", "None"), ("true", "True"), ("false", "False")]:
        given = given.replace(word, py)
    call = ast.parse(f"f({given})").body[0].value
    inputs = {}
    for k in call.keywords:
        inputs[k.arg] = ast.literal_eval(k.value)
    return inputs


def build(values):
    """Build a tree from a list in level order, the way LeetCode writes trees."""
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    queue = [root]
    i = 1
    while queue and i < len(values):
        node = queue.pop(0)
        if values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i])
            queue.append(node.right)
        i += 1
    return root


def prepare(func, given):
    """Parse the input, then build a tree for every argument typed as a TreeNode."""
    inputs = parse(given)
    for arg in func.args.args:
        if arg.annotation is not None and "TreeNode" in ast.unparse(arg.annotation):
            inputs[arg.arg] = build(inputs[arg.arg])
    return inputs
