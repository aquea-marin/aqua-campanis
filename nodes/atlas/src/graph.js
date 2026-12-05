/**
 * Construye el grafo de dependencias a partir de los nodos ya validados.
 * Las aristas van del nodo que depende al nodo del que depende.
 */
export function buildGraph(nodes) {
  const index = new Map(nodes.map((node, position) => [node.id, position]));
  const edges = [];

  for (const node of nodes) {
    for (const dep of node.deps) {
      if (index.has(dep)) {
        edges.push({
          from: node.id,
          to: dep,
          admin: Boolean(node.admin),
        });
      }
    }
  }

  return {
    nodes: nodes.map((node) => ({
      id: node.id,
      name: node.name,
      version: node.version ?? "0.1.0",
      summary: node.summary,
      kind: node.kind,
      admin: Boolean(node.admin),
      hidden: Boolean(node.hidden),
      runnable: node.runnable !== false,
      deps: [...node.deps],
      tags: [...node.tags],
    })),
    edges,
    counts: {
      nodes: nodes.length,
      edges: edges.length,
      admin: nodes.filter((node) => node.admin).length,
      libraries: nodes.filter((node) => node.kind === "library").length,
    },
  };
}
