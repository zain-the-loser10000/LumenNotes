/**
 * Deletes the native build output, which grows to several GB. Everything here
 * is recreated by the next build.
 */

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const modules = path.join(root, 'node_modules');

const children = dir =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir).map(name => path.join(dir, name))
    : [];

// Scoped packages sit one level deeper
const packages = children(modules).flatMap(dir =>
  path.basename(dir).startsWith('@') ? children(dir) : [dir],
);

const targets = [
  'android/app/build',
  'android/app/.cxx',
  'android/build',
  'android/.gradle',
  'android/.kotlin',
  'ios/build',
]
  .map(dir => path.join(root, dir))
  .concat(
    packages.flatMap(dir => [
      path.join(dir, 'android/build'),
      path.join(dir, 'android/.cxx'),
    ]),
  );

targets.forEach(dir =>
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }),
);
console.log('Build output removed.');
