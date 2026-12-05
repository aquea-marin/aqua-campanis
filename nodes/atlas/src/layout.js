/**
 * Layout radial determinista: core en el centro, el resto en un anillo.
 * Sin física ni aleatoriedad para que el SVG sea reproducible.
 */
export function layoutGraph(
  graph,
  { width = 1200, height = 760, padding = 110 } = {},
) {
  const center = graph.nodes.find((node) => node.id === "core") ?? graph.nodes[0];
  const others = graph.nodes.filter((node) => node.id !== center?.id);
  const radius = Math.max(80, Math.min(width, height) / 2 - padding);
  const cx = width / 2;
  const cy = height / 2;
  const positions = new Map();

  if (center) positions.set(center.id, { x: cx, y: cy });

  others.forEach((node, index) => {
    const angle = -Math.PI / 2 + (index / others.length) * Math.PI * 2;
    positions.set(node.id, {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    });
  });

  return {
    width,
    height,
    nodes: graph.nodes.map((node) => ({
      ...node,
      ...positions.get(node.id),
    })),
    edges: graph.edges.map((edge) => ({ ...edge })),
  };
}
