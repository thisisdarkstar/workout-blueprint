const fs = require('fs');
const path = require('path');

function getImports(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  const lines = code.split('\n');
  const imports = [];
  for (const line of lines) {
    const m = line.match(/from\s+['"]([^'"]+)['"]/);
    if (m) imports.push(m[1]);
  }
  return imports;
}

const allFiles = [];
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (full.endsWith('.js')) allFiles.push(full);
  }
}
walk('src');
allFiles.push('App.js');

const graph = {};
allFiles.forEach(f => {
  const norm = path.normalize(f);
  graph[norm] = [];
  const imps = getImports(f);
  imps.forEach(imp => {
    if (imp.startsWith('.')) {
      const resolved = path.normalize(path.join(path.dirname(f), imp));
      const candidates = [resolved, resolved + '.js', resolved + '/index.js'];
      for (const c of candidates) {
        if (fs.existsSync(c) && !fs.statSync(c).isDirectory()) {
          graph[norm].push(c);
          break;
        }
      }
    }
  });
});

function findCycles(node, visited = new Set(), pathList = []) {
  if (pathList.includes(node)) {
    const cycle = pathList.slice(pathList.indexOf(node)).concat(node);
    console.log('CYCLE DETECTED:', cycle.join(' -> '));
    return;
  }
  if (visited.has(node)) return;
  visited.add(node);
  for (const next of (graph[node] || [])) {
    findCycles(next, visited, [...pathList, node]);
  }
}

Object.keys(graph).forEach(n => findCycles(n));
console.log('Cycle check done.');
