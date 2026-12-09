import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_OPEN_SOURCE_CONFIG,
  generateWhiteLabelCodeGs,
  generateWhiteLabelIndexHtml,
  generateInstructionsTxt,
  generateIframeSnippet,
} from '../src/utils/templateGenerators';

const kitDir = path.resolve(process.cwd(), 'kit-distribucion');
fs.mkdirSync(kitDir, { recursive: true });

fs.writeFileSync(
  path.join(kitDir, 'Code.gs'),
  generateWhiteLabelCodeGs(DEFAULT_OPEN_SOURCE_CONFIG),
  'utf8'
);
fs.writeFileSync(
  path.join(kitDir, 'index.html'),
  generateWhiteLabelIndexHtml(DEFAULT_OPEN_SOURCE_CONFIG),
  'utf8'
);
fs.writeFileSync(
  path.join(kitDir, 'INSTRUCCIONES_IMPLEMENTACION.txt'),
  generateInstructionsTxt(DEFAULT_OPEN_SOURCE_CONFIG),
  'utf8'
);
fs.writeFileSync(
  path.join(kitDir, 'snippet-iframe.html'),
  generateIframeSnippet(DEFAULT_OPEN_SOURCE_CONFIG),
  'utf8'
);

console.log('Kit generado en:', kitDir);
