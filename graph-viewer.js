const SVG_NS = "http://www.w3.org/2000/svg";
const GRAPH_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const MIN_SCALE = 0.12;
const MAX_SCALE = 5;

export function validGraphId(value) {
  return typeof value === "string" && GRAPH_ID_PATTERN.test(value);
}

export function graphBounds(nodes) {
  if (!Array.isArray(nodes) || nodes.length === 0) return { minX: -100, minY: -100, maxX: 100, maxY: 100, width: 200, height: 200 };
  const xs = nodes.map((node) => Number(node.x) || 0);
  const ys = nodes.map((node) => Number(node.y) || 0);
  const minX = Math.min(...xs) - 90;
  const minY = Math.min(...ys) - 90;
  const maxX = Math.max(...xs) + 90;
  const maxY = Math.max(...ys) + 90;
  return { minX, minY, maxX, maxY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

export function fitTransform(bounds, width, height, padding = 72) {
  const safeWidth = Math.max(1, width - padding * 2);
  const safeHeight = Math.max(1, height - padding * 2);
  const k = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.min(safeWidth / bounds.width, safeHeight / bounds.height)));
  return {
    k,
    x: width / 2 - (bounds.minX + bounds.width / 2) * k,
    y: height / 2 - (bounds.minY + bounds.height / 2) * k,
  };
}

export function iconFor(element) {
  const type = String(element.specType ?? element.type ?? "concept").toLowerCase();
  if (type.includes("endpoint")) return "↗";
  if (type.includes("data")) return "▦";
  if (type.includes("ml") || type.includes("agent")) return "✦";
  if (type.includes("test")) return "✓";
  if (type.includes("contract") || type.includes("policy")) return "◆";
  if (type.includes("interface")) return "◫";
  if (type.includes("module")) return "{}";
  return "·";
}

function svgElement(name, attributes = {}) {
  const element = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

function point(node) {
  return { x: Number(node.x) || 0, y: Number(node.y) || 0 };
}

function nodeRadius(node) {
  return Math.max(20, Math.min(38, Number(node.radius) || (node.subgraph ? 30 : 24)));
}

function polygonPoints(count, radius) {
  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI / 2 + index * Math.PI * 2 / count;
    return `${Math.cos(angle) * radius},${Math.sin(angle) * radius}`;
  }).join(" ");
}

export function isFixedNode(node) {
  return node?.constraint === "fixed" || Boolean(node?.contract);
}

function grounding(node) {
  return node.grounding ?? { key: "descriptive", label: "Descriptive", color: "#71839a", inner: "#8fa1b7", outer: "#0a1422" };
}

function safeSvgId(value) {
  return String(value).replace(/[^a-zA-Z0-9_-]/g, "_");
}

function midpointArrowPoints(a, b, direction = 1) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length * direction;
  const uy = dy / length * direction;
  const px = -uy;
  const py = ux;
  const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const cx = middle.x + ux * 5;
  const cy = middle.y + uy * 5;
  return [[cx + ux * 4, cy + uy * 4], [cx - ux * 4 + px * 2.6, cy - uy * 4 + py * 2.6], [cx - ux * 4 - px * 2.6, cy - uy * 4 - py * 2.6]];
}

function edgeGeometry(from, to) {
  const a = point(from);
  const b = point(to);
  if (from.id === to.id) {
    const r = nodeRadius(from) + 1;
    return { a: { x: a.x + r * .72, y: a.y - r * .69 }, b: { x: a.x - r * .72, y: a.y - r * .69 }, d: `M ${a.x + r * .72} ${a.y - r * .69} C ${a.x + r + 32} ${a.y - r - 42}, ${a.x - r - 32} ${a.y - r - 42}, ${a.x - r * .72} ${a.y - r * .69}` };
  }
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const fromRadius = nodeRadius(from) + (isFixedNode(from) ? 4 : 1);
  const toRadius = nodeRadius(to) + (isFixedNode(to) ? 4 : 1);
  const start = { x: a.x + ux * fromRadius, y: a.y + uy * fromRadius };
  const end = { x: b.x - ux * toRadius, y: b.y - uy * toRadius };
  return { a: start, b: end, d: `M ${start.x} ${start.y} L ${end.x} ${end.y}` };
}

function addText(parent, content, className, attributes = {}) {
  const text = svgElement("text", { class: className, ...attributes });
  text.textContent = content;
  parent.append(text);
  return text;
}

function renderGroups(scene, graph, nodesById) {
  for (const group of graph.groups ?? []) {
    const members = (group.nodes ?? []).map((id) => nodesById.get(id)).filter(Boolean);
    if (!members.length) continue;
    const bounds = graphBounds(members);
    const rect = svgElement("rect", {
      class: "public-group",
      x: bounds.minX + 28,
      y: bounds.minY + 28,
      width: Math.max(80, bounds.width - 56),
      height: Math.max(80, bounds.height - 56),
      rx: 34,
      style: `--group-color:${group.color ?? "#345b80"}`,
    });
    scene.append(rect);
    addText(scene, group.label ?? group.id, "public-group-label", { x: bounds.minX + 48, y: bounds.minY + 54 });
  }
}

function renderEdges(scene, graph, nodesById, showDetail) {
  for (const edge of graph.edges ?? []) {
    const from = nodesById.get(edge.from);
    const to = nodesById.get(edge.to);
    if (!from || !to) continue;
    const geometry = edgeGeometry(from, to);
    const fixed = edge.constraint === "fixed";
    const group = svgElement("g", { class: `public-edge state-${edge.state ?? "committed"}`, tabindex: "0", role: "button" });
    group.append(svgElement("path", { class: `public-edge-path edgePath${edge.state === "ghost" ? " ghost" : ""}${fixed ? " fixedContractEdge" : ""}`, d: geometry.d }));
    if (edge.type !== "undirected") {
      const arrow = midpointArrowPoints(geometry.a, geometry.b);
      group.append(svgElement("path", { class: `public-edge-arrow edgeArrow${fixed ? " fixedContractEdgeArrow" : ""}`, d: `M ${arrow[0][0]} ${arrow[0][1]} L ${arrow[1][0]} ${arrow[1][1]} L ${arrow[2][0]} ${arrow[2][1]} Z` }));
    }
    const label = edge.label ?? edge.informationType;
    if (label) addText(group, label, "public-edge-label", { x: (geometry.a.x + geometry.b.x) / 2, y: (geometry.a.y + geometry.b.y) / 2 - 8, "text-anchor": "middle" });
    const reveal = (event) => showDetail(edge, "Flow", event);
    group.addEventListener("pointerenter", reveal);
    group.addEventListener("focus", reveal);
    scene.append(group);
  }
}

function appendBubble(group, node, radius) {
  const style = grounding(node);
  const gradientId = `public-node-gradient-${safeSvgId(node.id)}`;
  const defs = svgElement("defs");
  const gradient = svgElement("radialGradient", { id: gradientId, cx: "32%", cy: "25%", r: "78%" });
  gradient.append(svgElement("stop", { offset: "0%", "stop-color": style.inner }));
  gradient.append(svgElement("stop", { offset: "42%", "stop-color": style.color }));
  gradient.append(svgElement("stop", { offset: "100%", "stop-color": style.outer }));
  defs.append(gradient);
  group.append(defs);
  group.append(svgElement("circle", { class: "nodeHoverRing", r: radius + 5, fill: "none" }));
  group.append(svgElement("circle", { class: "conceptDotShell", r: radius + 1, fill: "#02060c", stroke: style.color }));
  group.append(svgElement("circle", { class: "conceptDotBall", r: radius, fill: `url(#${gradientId})` }));
  group.append(svgElement("ellipse", { class: "conceptDotGloss", cx: -radius * .22, cy: -radius * .28, rx: radius * .34, ry: radius * .16, transform: `rotate(-28 ${-radius * .22} ${-radius * .28})` }));
  if (node.state === "ghost") group.append(svgElement("circle", { class: "conceptDotGhostRing", r: radius + 3, fill: "none" }));
  addText(group, iconFor(node), "public-node-icon", { y: 5, "text-anchor": "middle" });
}

function appendFixedStone(group, node, radius) {
  const style = grounding(node);
  const inputs = node.contract?.inputs ?? [];
  const outputs = node.contract?.outputs ?? [];
  const facets = node.contract?.facets ?? [];
  const count = Math.max(3, inputs.length + outputs.length + facets.length);
  const inner = polygonPoints(count, radius).split(" ");
  const outer = polygonPoints(count, radius + 4);
  group.append(svgElement("polygon", { class: "fixedContractShell", points: outer, fill: "#01050a", stroke: style.color }));
  group.append(svgElement("polygon", { class: "fixedContractFace", points: inner.join(" "), fill: "rgba(8,25,42,.98)" }));
  const assignments = [...inputs.map((port) => ({ port, direction: "input" })), ...outputs.map((port) => ({ port, direction: "output" })), ...facets.map((port) => ({ port, direction: "facet" }))];
  inner.forEach((token, index) => {
    const [x, y] = token.split(",").map(Number);
    group.append(svgElement("path", { class: "fixedContractSpoke", d: `M 0 0 L ${x} ${y}` }));
    const assignment = assignments[index];
    if (!assignment) return;
    const ux = x / radius;
    const uy = y / radius;
    if (assignment.direction === "input") {
      const ex = ux * (radius + 14);
      const ey = uy * (radius + 14);
      group.append(svgElement("path", { class: "contractInputElectrode", d: `M ${x} ${y} L ${ex} ${ey}` }));
      group.append(svgElement("circle", { class: "contractInputTip", cx: ex, cy: ey, r: 2.8 }));
    } else if (assignment.direction === "output") {
      const previous = inner[(index - 1 + count) % count].split(",").map(Number);
      const next = inner[(index + 1) % count].split(",").map(Number);
      group.append(svgElement("path", { class: "contractOutputShield", d: `M ${x * .58 + previous[0] * .42} ${y * .58 + previous[1] * .42} L ${x} ${y} L ${x * .58 + next[0] * .42} ${y * .58 + next[1] * .42}`, stroke: style.color }));
    } else {
      group.append(svgElement("rect", { class: "contractFacetAnchor", x: x - 2.5, y: y - 2.5, width: 5, height: 5, transform: `rotate(45 ${x} ${y})` }));
    }
  });
  group.append(svgElement("polygon", { class: "fixedContractCore", points: polygonPoints(Math.max(3, Math.min(6, count)), radius * .33) }));
  addText(group, "FIXED", "fixedContractLock", { y: 1.5, "text-anchor": "middle" });
}

function renderNodes(scene, graph, showDetail, openSubgraph) {
  for (const node of graph.nodes ?? []) {
    const { x, y } = point(node);
    const radius = nodeRadius(node);
    const fixed = isFixedNode(node);
    const group = svgElement("g", {
      class: `public-node nodeGroup ${fixed ? "fixedContractNode is-fixed" : "conceptDotNode"} state-${node.state ?? "committed"}${node.state === "ghost" ? " is-ghost" : ""}${node.subgraph ? " has-subgraph" : ""}`,
      transform: `translate(${x} ${y})`,
      tabindex: "0",
      role: "button",
      "aria-label": node.label ?? node.id,
    });
    group.dataset.node = node.id;
    if (fixed) appendFixedStone(group, node, radius);
    else appendBubble(group, node, radius);
    addText(group, node.label ?? node.id, `public-node-label ${fixed ? "fixedContractLabel" : "conceptDotLabel"}`, { y: radius + 18, "text-anchor": "middle" });
    if (node.subgraph) addText(group, "↘", "public-node-subgraph", { x: radius - 3, y: -radius + 8, "text-anchor": "middle" });
    const reveal = (event) => showDetail(node, node.specType ?? "Node", event);
    group.addEventListener("pointerenter", reveal);
    group.addEventListener("focus", reveal);
    group.addEventListener("click", () => node.subgraph && openSubgraph(node.subgraph));
    group.addEventListener("keydown", (event) => {
      if ((event.key === "Enter" || event.key === " ") && node.subgraph) openSubgraph(node.subgraph);
    });
    scene.append(group);
  }
}

function discussionStore(graphId) {
  const key = `graph-harness:public-proposal:${graphId}`;
  const read = () => {
    try { return JSON.parse(localStorage.getItem(key) ?? "[]"); } catch { return []; }
  };
  const append = (text) => {
    const messages = [...read(), { text, createdAt: new Date().toISOString() }].slice(-100);
    localStorage.setItem(key, JSON.stringify(messages));
    return messages;
  };
  return { read, append };
}

function setupDiscussion(graphId, graphTitle) {
  const dock = document.querySelector("#proposalDock");
  const expand = document.querySelector("#proposalExpand");
  const close = document.querySelector("#proposalClose");
  const history = document.querySelector("#proposalHistory");
  const messages = document.querySelector("#proposalMessages");
  const form = document.querySelector("#proposalForm");
  const input = document.querySelector("#proposalInput");
  document.querySelector("#proposalTitle").textContent = graphTitle;
  const store = discussionStore(graphId);

  const render = () => {
    messages.replaceChildren();
    const drafts = store.read();
    if (!drafts.length) {
      const empty = document.createElement("p");
      empty.className = "proposal-empty";
      empty.textContent = "No local proposal notes yet.";
      messages.append(empty);
      return;
    }
    for (const draft of drafts) {
      const article = document.createElement("article");
      const time = document.createElement("time");
      const paragraph = document.createElement("p");
      time.dateTime = draft.createdAt;
      time.textContent = new Date(draft.createdAt).toLocaleString();
      paragraph.textContent = draft.text;
      article.append(time, paragraph);
      messages.append(article);
    }
    messages.scrollTop = messages.scrollHeight;
  };
  const setExpanded = (value) => {
    dock.classList.toggle("is-expanded", value);
    history.hidden = !value;
    expand.setAttribute("aria-expanded", String(value));
    if (value) render();
  };
  expand.addEventListener("click", () => setExpanded(!dock.classList.contains("is-expanded")));
  close.addEventListener("click", () => setExpanded(false));
  document.addEventListener("keydown", (event) => event.key === "Escape" && setExpanded(false));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    store.append(text);
    input.value = "";
    input.style.height = "auto";
    setExpanded(true);
  });
  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = `${Math.min(120, input.scrollHeight)}px`;
  });
}

async function boot() {
  document.body.classList.add("graph-viewer-page");
  const params = new URLSearchParams(location.search);
  const graphId = params.get("id");
  const status = document.querySelector("#graphStatus");
  const detail = document.querySelector("#graphDetail");
  const svg = document.querySelector("#svg");
  const scene = document.querySelector("#world");
  if (!validGraphId(graphId)) {
    status.textContent = "This feature link has an invalid graph id.";
    status.classList.add("is-error");
    return;
  }

  let graph;
  let publicIds;
  try {
    const [graphResponse, manifestResponse] = await Promise.all([fetch(`graphs/${graphId}.graph.json`), fetch("graphs/manifest.json")]);
    if (!graphResponse.ok || !manifestResponse.ok) throw new Error("Graph package unavailable");
    graph = await graphResponse.json();
    const manifest = await manifestResponse.json();
    publicIds = new Set(manifest.graphs.map((entry) => entry.id));
  } catch {
    status.textContent = "This public feature graph is unavailable.";
    status.classList.add("is-error");
    return;
  }

  document.title = `${graph.title} · Graph Harness`;
  setupDiscussion(graphId, graph.title);
  const nodesById = new Map((graph.nodes ?? []).map((node) => [node.id, node]));
  const transform = { x: 0, y: 0, k: 1 };
  let dragging = null;
  const applyTransform = () => scene.setAttribute("transform", `translate(${transform.x} ${transform.y}) scale(${transform.k})`);
  const fit = () => Object.assign(transform, fitTransform(graphBounds(graph.nodes), svg.clientWidth, svg.clientHeight));
  const showDetail = (element, type, event) => {
    document.querySelector("#graphDetailType").textContent = type;
    document.querySelector("#graphDetailTitle").textContent = element.label ?? element.id;
    document.querySelector("#graphDetailText").textContent = element.note ?? element.description ?? element.informationType ?? "No additional description.";
    const link = document.querySelector("#graphDetailLink");
    const subgraph = element.subgraph && publicIds.has(element.subgraph) ? element.subgraph : null;
    link.hidden = !subgraph;
    if (subgraph) link.href = `graph.html?id=${encodeURIComponent(subgraph)}`;
    const box = svg.getBoundingClientRect();
    const x = event?.clientX ?? box.left + box.width / 2;
    const y = event?.clientY ?? box.top + box.height / 2;
    detail.style.left = `${Math.max(16, Math.min(innerWidth - 340, x + 18))}px`;
    detail.style.top = `${Math.max(16, Math.min(innerHeight - 190, y + 18))}px`;
    detail.hidden = false;
  };
  const openSubgraph = (subgraph) => publicIds.has(subgraph) && (location.href = `graph.html?id=${encodeURIComponent(subgraph)}`);

  renderGroups(scene, graph, nodesById);
  renderEdges(scene, graph, nodesById, showDetail);
  renderNodes(scene, graph, showDetail, openSubgraph);
  try {
    const { installNodeMaterialFinishes } = await import("./graph-runtime/node-material-finishes.js");
    const materialNodes = new Map((graph.nodes ?? []).map((node) => [node.id, {
      ...node,
      files: node.grounding?.extension ? [`public-material.${node.grounding.extension}`] : [],
    }]));
    installNodeMaterialFinishes((nodeId) => materialNodes.get(nodeId) ?? null);
  } catch (error) {
    console.error("Shared Graph Harness material runtime unavailable", error);
    status.textContent = "The shared Graph Harness material runtime is unavailable.";
    status.classList.add("is-error");
    return;
  }
  fit();
  applyTransform();
  status.hidden = true;

  svg.addEventListener("pointerdown", (event) => {
    if (event.target.closest?.(".public-node, .public-edge")) return;
    dragging = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, tx: transform.x, ty: transform.y };
    svg.setPointerCapture(event.pointerId);
    svg.classList.add("is-panning");
  });
  svg.addEventListener("pointermove", (event) => {
    if (!dragging || dragging.pointerId !== event.pointerId) return;
    transform.x = dragging.tx + event.clientX - dragging.x;
    transform.y = dragging.ty + event.clientY - dragging.y;
    applyTransform();
  });
  const endPan = () => { dragging = null; svg.classList.remove("is-panning"); };
  svg.addEventListener("pointerup", endPan);
  svg.addEventListener("pointercancel", endPan);
  svg.addEventListener("wheel", (event) => {
    event.preventDefault();
    const rect = svg.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, transform.k * Math.exp(-event.deltaY * 0.0012)));
    const ratio = next / transform.k;
    transform.x = px - (px - transform.x) * ratio;
    transform.y = py - (py - transform.y) * ratio;
    transform.k = next;
    applyTransform();
  }, { passive: false });
  svg.addEventListener("pointerleave", () => { if (!dragging) detail.hidden = true; });
  const resizeObserver = new ResizeObserver(() => { fit(); applyTransform(); });
  resizeObserver.observe(svg);
}

if (typeof window !== "undefined" && typeof document !== "undefined") boot();
