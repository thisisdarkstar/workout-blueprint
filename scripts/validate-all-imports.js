const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

function getFiles(dir, extList = ['.js']) {
  let files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'android' && entry.name !== 'ios') {
      files = files.concat(getFiles(fullPath, extList));
    } else if (entry.isFile() && extList.includes(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

const root = path.resolve(__dirname, '..');
const filesToTest = [
  path.join(root, 'index.js'),
  path.join(root, 'App.js'),
  ...getFiles(path.join(root, 'src'))
];

console.log(`Validating ${filesToTest.length} files with Babel...`);
let hasErrors = false;

for (const file of filesToTest) {
  const code = fs.readFileSync(file, 'utf8');
  try {
    babel.transformSync(code, {
      filename: file,
      presets: ['babel-preset-expo']
    });
    console.log(`✓ ${path.relative(root, file)} parsed cleanly.`);
  } catch (err) {
    console.error(`✗ ERROR in ${path.relative(root, file)}:`, err.message);
    hasErrors = true;
  }
}

if (hasErrors) {
  process.exit(1);
} else {
  console.log('\nALL FILES PASSED SYNTAX & COMPILATION CHECKS!');
}
