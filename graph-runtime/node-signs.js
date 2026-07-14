// Brand paths are vendored from Simple Icons v16 (CC0 project; brand rights remain with their owners).
const BRAND_SIGNS = [
    {
        key: 'github', title: 'GitHub', color: '#f0f6fc', mode: 'fill',
        elements: [{ tag: 'path', attrs: { d: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12' } }],
    },
    {
        key: 'youtube', title: 'YouTube', color: '#ff4e45', mode: 'fill',
        elements: [{ tag: 'path', attrs: { d: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' } }],
    },
];
// Generic signs are the selected Lucide v1.24.0 shapes already used by this project (ISC).
const SEMANTIC_SIGNS = [
    {
        key: 'database', title: 'Database', color: '#b8dcff', mode: 'stroke',
        elements: [
            { tag: 'ellipse', attrs: { cx: 12, cy: 5, rx: 9, ry: 3 } },
            { tag: 'path', attrs: { d: 'M3 5V19A9 3 0 0 0 21 19V5' } },
            { tag: 'path', attrs: { d: 'M3 12A9 3 0 0 0 21 12' } },
        ],
    },
    {
        key: 'webhook', title: 'Webhook', color: '#b8dcff', mode: 'stroke',
        elements: [
            { tag: 'path', attrs: { d: 'M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2' } },
            { tag: 'path', attrs: { d: 'm6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06' } },
            { tag: 'path', attrs: { d: 'm12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8' } },
        ],
    },
    {
        key: 'braces', title: 'API contract', color: '#c7d8f4', mode: 'stroke',
        elements: [
            { tag: 'path', attrs: { d: 'M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1' } },
            { tag: 'path', attrs: { d: 'M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1' } },
        ],
    },
    {
        key: 'brain-circuit', title: 'Machine learning service', color: '#d8c7ff', mode: 'stroke',
        elements: [
            { tag: 'path', attrs: { d: 'M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z' } },
            { tag: 'path', attrs: { d: 'M9 13a4.5 4.5 0 0 0 3-4' } },
            { tag: 'path', attrs: { d: 'M12 13h4M12 18h6a2 2 0 0 1 2 2v1M12 8h8M16 8V5a2 2 0 0 1 2-2' } },
            { tag: 'circle', attrs: { cx: 16, cy: 13, r: .5 } },
            { tag: 'circle', attrs: { cx: 18, cy: 3, r: .5 } },
            { tag: 'circle', attrs: { cx: 20, cy: 21, r: .5 } },
            { tag: 'circle', attrs: { cx: 20, cy: 8, r: .5 } },
        ],
    },
    {
        key: 'layout-dashboard', title: 'Dashboard', color: '#b8dcff', mode: 'stroke',
        elements: [
            { tag: 'rect', attrs: { width: 7, height: 9, x: 3, y: 3, rx: 1 } },
            { tag: 'rect', attrs: { width: 7, height: 5, x: 14, y: 3, rx: 1 } },
            { tag: 'rect', attrs: { width: 7, height: 9, x: 14, y: 12, rx: 1 } },
            { tag: 'rect', attrs: { width: 7, height: 5, x: 3, y: 16, rx: 1 } },
        ],
    },
];
export const NODE_SIGN_DEFINITIONS = [...BRAND_SIGNS, ...SEMANTIC_SIGNS];
const SIGN_KEYS = new Set(NODE_SIGN_DEFINITIONS.map(sign => sign.key));
const ALIASES = new Map([
    ['github', 'github'], ['youtube', 'youtube'],
    ['postgres', 'database'], ['postgresql', 'database'], ['database', 'database'], ['data-source', 'database'],
    ['endpoint', 'webhook'], ['webhook', 'webhook'], ['api', 'braces'], ['contract', 'braces'], ['module', 'braces'],
    ['ml', 'brain-circuit'], ['ai', 'brain-circuit'], ['ml-service', 'brain-circuit'],
    ['dashboard', 'layout-dashboard'], ['user-interface', 'layout-dashboard'],
]);
function normalized(value) {
    return String(value || '').trim().toLowerCase().replace(/[_\s]+/g, '-');
}
function resolveAlias(value) {
    const key = normalized(value);
    if (SIGN_KEYS.has(key))
        return key;
    return ALIASES.get(key) || null;
}
function labelSign(label) {
    const text = normalized(label);
    for (const [token, sign] of [
        ['youtube', 'youtube'], ['github', 'github'], ['postgres', 'database'],
        ['dashboard', 'layout-dashboard'], ['risk', 'brain-circuit'], ['machine-learning', 'brain-circuit'],
        ['api', 'braces'], ['webhook', 'webhook'],
    ])
        if (text.includes(token))
            return sign;
    return null;
}
export function nodeSignKey(node) {
    if (!node)
        return null;
    for (const value of [node.sign, node.icon, node.binding?.provider, node.binding?.service]) {
        const sign = resolveAlias(value);
        if (sign)
            return sign;
    }
    return labelSign(node.label) || resolveAlias(node.specType) || resolveAlias(node.mediaType) ||
        resolveAlias(node.dominantModality);
}
export function nodeSignDefinition(node) {
    const key = nodeSignKey(node);
    return key ? NODE_SIGN_DEFINITIONS.find(sign => sign.key === key) || null : null;
}
//# sourceMappingURL=node-signs.js.map