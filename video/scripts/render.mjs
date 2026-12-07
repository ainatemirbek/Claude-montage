import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: 'Tabaldyryq', browserExecutable});
let last = -1;
await renderMedia({composition, serveUrl, codec: 'h264', crf: 18, audioBitrate: '192k', browserExecutable,
  outputLocation: path.resolve('out/tabaldyryqtan-amandaspa.mp4'),
  onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log('progress', p * 10); } }});
console.log('rendered');
