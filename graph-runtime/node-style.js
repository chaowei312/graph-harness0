// @ts-nocheck
const NEUTRAL = {
    key: 'descriptive', label: 'Descriptive', color: '#71839a', inner: '#8fa1b7', outer: '#0a1422',
};
const EXTENSION_STYLES = {
    json: { key: 'json', label: 'JSON', color: '#f59e0b', inner: '#ffc45c', outer: '#4a2503' },
    py: { key: 'python', label: 'Python', color: '#4ade80', inner: '#9df3b6', outer: '#07391c' },
    java: { key: 'java', label: 'Java', color: '#60a5fa', inner: '#a5d1ff', outer: '#082d59' },
    js: { key: 'javascript', label: 'JavaScript', color: '#facc15', inner: '#fff08a', outer: '#4b3b02' },
    mjs: { key: 'javascript', label: 'JavaScript', color: '#facc15', inner: '#fff08a', outer: '#4b3b02' },
    cjs: { key: 'javascript', label: 'JavaScript', color: '#facc15', inner: '#fff08a', outer: '#4b3b02' },
    ts: { key: 'typescript', label: 'TypeScript', color: '#38bdf8', inner: '#a4e5ff', outer: '#063552' },
    tsx: { key: 'typescript', label: 'TypeScript', color: '#38bdf8', inner: '#a4e5ff', outer: '#063552' },
    css: { key: 'css', label: 'CSS', color: '#c084fc', inner: '#e4c4ff', outer: '#35115a' },
    scss: { key: 'css', label: 'SCSS', color: '#c084fc', inner: '#e4c4ff', outer: '#35115a' },
    html: { key: 'html', label: 'HTML', color: '#fb7185', inner: '#ffb1bc', outer: '#55111d' },
    sql: { key: 'sql', label: 'SQL', color: '#2dd4bf', inner: '#a2f3e8', outer: '#073d3a' },
    go: { key: 'go', label: 'Go', color: '#22d3ee', inner: '#a4f3ff', outer: '#073b49' },
    rs: { key: 'rust', label: 'Rust', color: '#f97316', inner: '#ffbd83', outer: '#512104' },
    rb: { key: 'ruby', label: 'Ruby', color: '#ef4444', inner: '#ff9d9d', outer: '#4d0909' },
    php: { key: 'php', label: 'PHP', color: '#818cf8', inner: '#bdc3ff', outer: '#202654' },
    yml: { key: 'yaml', label: 'YAML', color: '#f472b6', inner: '#ffc0df', outer: '#541132' },
    yaml: { key: 'yaml', label: 'YAML', color: '#f472b6', inner: '#ffc0df', outer: '#541132' },
    md: { key: 'markdown', label: 'Markdown', color: '#94a3b8', inner: '#cbd5e1', outer: '#273244' },
    qmd: { key: 'markdown', label: 'Markdown', color: '#94a3b8', inner: '#cbd5e1', outer: '#273244' },
    sh: { key: 'shell', label: 'Shell', color: '#a5b4fc', inner: '#d5dbff', outer: '#29305d' },
    ps1: { key: 'shell', label: 'PowerShell', color: '#a5b4fc', inner: '#d5dbff', outer: '#29305d' },
};
export function fileExtension(file) {
    const clean = String(file || '').replace(/\\/g, '/').split(/[?#]/, 1)[0];
    const name = clean.slice(clean.lastIndexOf('/') + 1).toLowerCase();
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.slice(dot + 1) : '';
}
export function groundingStyle(files = []) {
    if (!Array.isArray(files) || !files.length)
        return { ...NEUTRAL, grounded: false, extension: '' };
    const counts = new Map();
    const order = [];
    for (const file of files) {
        const ext = fileExtension(file);
        if (!counts.has(ext))
            order.push(ext);
        counts.set(ext, (counts.get(ext) || 0) + 1);
    }
    const extension = order.sort((a, b) => counts.get(b) - counts.get(a))[0] || '';
    const style = EXTENSION_STYLES[extension] || {
        key: extension || 'file', label: extension ? extension.toUpperCase() : 'File',
        color: '#7dd3fc', inner: '#b9e8fb', outer: '#123347',
    };
    return { ...style, grounded: true, extension };
}
//# sourceMappingURL=node-style.js.map