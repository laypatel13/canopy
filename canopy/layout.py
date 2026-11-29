"""Place the nodes of a tree. The poster and the call tree both use this.

Leaves stand side by side at x = 0, 1, 2, ... A parent sits over the middle
of all the leaves it holds up, so the trunk always ends up in the centre.
"""


def layout(root, children, leaves):
    """Give each node an x and a depth.

    root:     the node at the bottom of the tree
    children: a function that gives a node's children
    leaves:   the leaves, in order from left to right

    A node with no leaves above it gets no place.
    """
    x = {}
    for i, leaf in enumerate(leaves):
        x[leaf] = i

    def place(node):
        # Returns the x of every leaf this node holds up.
        if node in x:
            return [x[node]]
        xs = []
        for child in children(node):
            xs += place(child)
        if xs:
            x[node] = sum(xs) / len(xs)
        return xs

    depth = {}

    def set_depth(node, d):
        if node in x:
            depth[node] = d
        for child in children(node):
            set_depth(child, d + 1)

    place(root)
    set_depth(root, 0)
    return x, depth
