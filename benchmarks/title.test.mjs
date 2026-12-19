import assert from 'node:assert/strict';
import { splitTitle } from '../frontend/src/community/list/splitTitle.mjs';

for (const [title, keyword, starts] of [
    ['모자.모자.', '.', [2, 5]],
    ['[a][a]', '[a]', [0, 3]],
    ['aaaaa', 'aa', [0, 2]],
    ['ABC', 'a', []],
    ['옷', '', []],
]) {
    const parts = splitTitle(title, keyword);
    assert.equal(parts.map(part => part.text).join(''), title);
    assert.deepEqual(parts.filter(part => part.matched).map(part => part.start), starts);
}
