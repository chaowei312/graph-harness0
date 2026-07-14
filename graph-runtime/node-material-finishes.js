import { fileExtension, groundingStyle } from './node-style.js';
import { NODE_SIGN_DEFINITIONS, nodeSignDefinition } from './node-signs.js';
const SVG_NS = 'http://www.w3.org/2000/svg';
const STYLE_HREF = 'graph-runtime/node-material-finishes.css';
const FILE_LIGHT_LIMIT = 4;
let resolveBubbleNode = (_nodeId) => null;
function svgElement(tag, attrs = {}) {
    const element = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attrs))
        element.setAttribute(name, String(value));
    return element;
}
function addStop(gradient, offset, className) {
    gradient.append(svgElement('stop', { offset, class: className }));
}
function addGradient(defs, id, classes, radial = false) {
    const gradient = svgElement(radial ? 'radialGradient' : 'linearGradient', radial
        ? { id, cx: '38%', cy: '34%', r: '64%' }
        : { id, x1: '15%', y1: '8%', x2: '84%', y2: '92%' });
    const offsets = classes.length === 3 ? ['0%', '48%', '100%'] : ['0%', '100%'];
    classes.forEach((className, index) => addStop(gradient, offsets[index], className));
    defs.append(gradient);
}
function addStonePattern(defs) {
    const pattern = svgElement('pattern', {
        id: 'node-material-stone-grain', width: 11, height: 11, patternUnits: 'userSpaceOnUse',
        patternTransform: 'rotate(17)',
    });
    pattern.append(svgElement('path', { class: 'nodeMaterialGrainLine', d: 'M -2 3 L 13 3 M -2 9 L 13 9' }));
    pattern.append(svgElement('circle', { class: 'nodeMaterialGrainDot', cx: 3, cy: 6, r: .65 }));
    pattern.append(svgElement('circle', { class: 'nodeMaterialGrainDot', cx: 9, cy: 1, r: .45 }));
    defs.append(pattern);
}
function addNodeSignSymbols(defs) {
    for (const sign of NODE_SIGN_DEFINITIONS) {
        const symbol = svgElement('symbol', {
            id: `node-sign-${sign.key}`, viewBox: '0 0 24 24', overflow: 'visible',
            fill: sign.mode === 'fill' ? 'currentColor' : 'none',
            stroke: sign.mode === 'stroke' ? 'currentColor' : 'none',
            'stroke-width': sign.mode === 'stroke' ? 2 : 0,
            'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        });
        for (const part of sign.elements)
            symbol.append(svgElement(part.tag, part.attrs));
        defs.append(symbol);
    }
}
function ensureDefinitions(svgRoot) {
    const arrow = svgRoot.querySelector('#arrow');
    if (arrow) {
        arrow.setAttribute('markerWidth', '4.5');
        arrow.setAttribute('markerHeight', '4.5');
    }
    if (svgRoot.querySelector('#node-material-finish-defs'))
        return;
    const defs = svgElement('defs', { id: 'node-material-finish-defs' });
    addGradient(defs, 'node-material-bubble-light', [
        'nodeMaterialBubbleLightCore', 'nodeMaterialBubbleLightFalloff', 'nodeMaterialBubbleLightEdge',
    ], true);
    addGradient(defs, 'node-material-stone-light', ['nodeMaterialStoneLightA', 'nodeMaterialStoneLightB']);
    addGradient(defs, 'node-material-stone-mid', ['nodeMaterialStoneMidA', 'nodeMaterialStoneMidB']);
    addGradient(defs, 'node-material-stone-dark', ['nodeMaterialStoneDarkA', 'nodeMaterialStoneDarkB']);
    const blur = svgElement('filter', { id: 'node-material-inner-blur', x: '-35%', y: '-35%', width: '170%', height: '170%' });
    blur.append(svgElement('feGaussianBlur', { stdDeviation: 2.1 }));
    defs.append(blur);
    addStonePattern(defs);
    addNodeSignSymbols(defs);
    svgRoot.prepend(defs);
}
export function polygonVertices(points) {
    return String(points || '').trim().split(/\s+/).map(token => token.split(',').map(Number))
        .filter(point => point.length === 2 && point.every(Number.isFinite));
}
export function stoneFacetPointSets(points) {
    const vertices = polygonVertices(points);
    return vertices.map((point, index) => {
        const next = vertices[(index + 1) % vertices.length];
        return `0,0 ${point[0]},${point[1]} ${next[0]},${next[1]}`;
    });
}
export function materialRadius(value) {
    const radius = Number(value);
    return Number.isFinite(radius) && radius > 0 ? radius : 0;
}
export function bubbleConnectionRadius(kind, radius) {
    return radius + (kind === 'media' ? 5 : 1);
}
export function nodeSignSize(radius) {
    return Math.max(16, radius * 1.08);
}
export function midpointArrowPoints(mid, dx, dy, direction = 1) {
    const length = Math.hypot(dx, dy) || 1;
    const ux = dx / length * direction;
    const uy = dy / length * direction;
    const px = -uy;
    const py = ux;
    const cx = mid.x + ux * 7;
    const cy = mid.y + uy * 7;
    return [
        [cx + ux * 4, cy + uy * 4],
        [cx - ux * 4 + px * 2.6, cy - uy * 4 + py * 2.6],
        [cx - ux * 4 - px * 2.6, cy - uy * 4 - py * 2.6],
    ];
}
export function selfLoopGeometry(center, connectionRadius) {
    const radius = Math.max(4, Number(connectionRadius) || 0);
    const anchorX = radius * .72;
    const anchorY = Math.sqrt(Math.max(0, radius * radius - anchorX * anchorX));
    const sweep = Math.max(38, radius + 28);
    const controlY = center.y - radius - Math.max(42, radius * 1.2 + 28);
    const start = { x: center.x + anchorX, y: center.y - anchorY };
    const end = { x: center.x - anchorX, y: center.y - anchorY };
    const control1 = { x: center.x + sweep, y: controlY };
    const control2 = { x: center.x - sweep, y: controlY };
    const mid = {
        x: center.x,
        y: (start.y + 3 * control1.y + 3 * control2.y + end.y) / 8,
    };
    return {
        d: `M ${start.x} ${start.y} C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${end.x} ${end.y}`,
        start,
        end,
        mid,
    };
}
export function fileLightKinds(files = [], limit = FILE_LIGHT_LIMIT) {
    const distinct = new Map();
    for (const file of files) {
        const extension = fileExtension(file);
        const style = groundingStyle([file]);
        const key = style.key || extension || 'file';
        if (!distinct.has(key))
            distinct.set(key, { key, label: style.label, color: style.color, extension });
    }
    const all = [...distinct.values()];
    return { kinds: all.slice(0, Math.max(0, limit)), overflow: Math.max(0, all.length - limit) };
}
function fileLightPositions(count) {
    if (count <= 1)
        return [[0, 0]];
    if (count === 2)
        return [[-.2, -.08], [.2, .08]];
    if (count === 3)
        return [[0, -.2], [-.2, .15], [.2, .15]];
    return [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]];
}
function createFileLights(files, radius) {
    const { kinds, overflow } = fileLightKinds(files);
    if (!kinds.length)
        return null;
    const layer = svgElement('g', { class: 'nodeMaterialFileLights' });
    const positions = fileLightPositions(kinds.length);
    kinds.forEach((kind, index) => {
        const [x, y] = positions[index];
        const attrs = { cx: x * radius, cy: y * radius, style: `--nm-file-light:${kind.color}` };
        layer.append(svgElement('circle', { class: 'nodeMaterialFileLightHalo', r: radius * .3, ...attrs }));
        layer.append(svgElement('circle', { class: 'nodeMaterialFileLightCore', r: Math.max(.65, radius * .075), ...attrs }));
    });
    const title = svgElement('title');
    title.textContent = `${kinds.map(kind => kind.label).join(' + ')}${overflow ? ` + ${overflow} more file type${overflow === 1 ? '' : 's'}` : ''}`;
    layer.append(title);
    return layer;
}
function createNodeSign(node, radius) {
    const definition = nodeSignDefinition(node);
    if (!definition)
        return null;
    const size = nodeSignSize(radius);
    const layer = svgElement('g', {
        class: `nodeMaterialSign nodeMaterialSign-${definition.mode}`,
        style: `--nm-sign-color:${definition.color}`,
    });
    const use = svgElement('use', {
        class: 'nodeMaterialSignUse', href: `#node-sign-${definition.key}`,
        x: -size / 2, y: -size / 2, width: size, height: size,
    });
    const title = svgElement('title');
    title.textContent = `${definition.title} sign`;
    layer.append(title, use);
    return layer;
}
function decorateBubble(group) {
    if (group.classList.contains('nodeMaterialBubble'))
        return;
    const disk = group.querySelector(':scope > .conceptDotBall, :scope > .mediaDisk');
    const radius = materialRadius(disk?.getAttribute('r') || null);
    if (!disk || !radius)
        return;
    const node = resolveBubbleNode(group.dataset.node || '');
    const sign = group.querySelector(':scope > .mediaPreviewImage') ? null : createNodeSign(node, radius);
    const glow = svgElement('circle', { class: 'nodeMaterialBubbleGlow', cx: 0, cy: 0, r: radius * .72 });
    const rim = svgElement('circle', { class: 'nodeMaterialBubbleInnerRim', cx: 0, cy: 0, r: radius - 1.35 });
    const fileLights = sign ? null : createFileLights(node?.files || [], radius);
    const anchor = group.querySelector(':scope > .conceptDotGloss, :scope > .mediaBeadGloss, :scope > .mediaTexture, :scope > .mediaPreviewImage, :scope > .mediaGlyph');
    group.insertBefore(glow, anchor);
    if (fileLights)
        group.insertBefore(fileLights, anchor);
    group.insertBefore(rim, anchor);
    if (sign) {
        group.insertBefore(sign, anchor);
        group.classList.add('hasNodeSign');
    }
    group.classList.add('nodeMaterialBubble');
}
function decorateStone(group) {
    if (group.classList.contains('nodeMaterialStone'))
        return;
    const face = group.querySelector(':scope > .fixedContractFace');
    const points = face?.getAttribute('points') || '';
    const facets = stoneFacetPointSets(points);
    if (!face || facets.length < 3)
        return;
    const layer = svgElement('g', { class: 'nodeMaterialStoneFacets' });
    facets.forEach((facetPoints, index) => layer.append(svgElement('polygon', {
        class: `nodeMaterialStoneFacet nodeMaterialStoneFacet${index % 3}`,
        points: facetPoints,
    })));
    layer.append(svgElement('polygon', { class: 'nodeMaterialStoneTexture', points }));
    face.parentNode?.insertBefore(layer, face.nextSibling);
    group.classList.add('nodeMaterialStone');
}
function decorate(root) {
    if (root.matches('.conceptDotNode, .mediaNode'))
        decorateBubble(root);
    if (root.matches('.fixedContractNode'))
        decorateStone(root);
    root.querySelectorAll('.conceptDotNode, .mediaNode').forEach(decorateBubble);
    root.querySelectorAll('.fixedContractNode').forEach(decorateStone);
}
function ensureStylesheet() {
    if (document.querySelector(`link[href="${STYLE_HREF}"]`))
        return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = STYLE_HREF;
    link.dataset.nodeMaterialFinishes = 'true';
    document.head.append(link);
}
export function installNodeMaterialFinishes(nodeResolver) {
    if (nodeResolver)
        resolveBubbleNode = nodeResolver;
    ensureStylesheet();
    const svgRoot = document.querySelector('#svg');
    const world = document.querySelector('#world');
    if (!svgRoot || !world)
        return;
    ensureDefinitions(svgRoot);
    decorate(world);
    const observer = new MutationObserver(records => {
        for (const record of records)
            for (const added of record.addedNodes) {
                if (added instanceof Element)
                    decorate(added);
            }
    });
    observer.observe(world, { childList: true, subtree: true });
}
//# sourceMappingURL=node-material-finishes.js.map