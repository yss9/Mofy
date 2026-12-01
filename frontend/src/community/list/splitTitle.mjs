/** Return the non-overlapping, case-sensitive matches that the list filter accepts. */
export function splitTitle(title, keyword) {
    if (!keyword) return [{ start: 0, text: title, matched: false }];

    const segments = [];
    let start = 0;
    let match = title.indexOf(keyword, start);
    while (match !== -1) {
        if (start < match) {
            segments.push({ start, text: title.slice(start, match), matched: false });
        }
        segments.push({ start: match, text: keyword, matched: true });
        start = match + keyword.length;
        match = title.indexOf(keyword, start);
    }
    if (start < title.length || segments.length === 0) {
        segments.push({ start, text: title.slice(start), matched: false });
    }
    return segments;
}
