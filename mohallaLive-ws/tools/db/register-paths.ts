// eslint-disable-next-line @typescript-eslint/no-var-requires
const Module = require('module');
import { resolve } from 'path';

const aliases: Record<string, string> = {
  '@mohalla-live-ws/shared-types': resolve(__dirname, '../../libs/shared-types/src/index.ts'),
};

const original = Module._resolveFilename;
Module._resolveFilename = function (request: string, ...rest: unknown[]) {
  return original.call(this, aliases[request] ?? request, ...rest);
};  