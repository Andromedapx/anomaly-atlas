/* Original Atlas category glyphs; decorative, with adjacent text labels. */
(()=>{
const paths={
uap:'<path d="M7 10a5 5 0 0 1 10 0M3 12c0-2 4-3 9-3s9 1 9 3-4 4-9 4-9-2-9-4Z"/><path d="m7 19-1 2m6-3v3m5-2 1 2M7 12h.01M12 13h.01M17 12h.01"/>',
cryptid:'<path d="m9 3 3-1 3 1 1 4 3 3 2 7-3 1-3-6 1 8-4 1-1-6-1 6-4-1 1-8-3 6-3-1 2-7 4-3Z"/><path d="M10 6h.01M14 6h.01m-4 3h4"/>',
paranormal:'<path d="M5 20V10a7 7 0 0 1 14 0v10l-4-2-3 3-3-3Z"/><ellipse cx="9" cy="10" rx="1" ry="1.5"/><ellipse cx="15" cy="10" rx="1" ry="1.5"/><path d="M11 15h2"/>',
ancient:'<path d="M12 3 3 20h18Z"/><path d="M7.5 12h9M5.5 16h13M12 3v4"/>',
unexplained:'<path d="m8 3 4-1 4 1 2 6-3 4 2 6H7l2-6-3-4ZM5 22h14M7 19v3m10-3v3M8 8l3 1m5-1-3 1m-2 4h2M12 5v2"/>'
};
window.ATLAS_ICON=cat=>`<svg class="category-icon" data-category-icon="${cat}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[cat]||paths.unexplained}</svg>`;
})();
