const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

// 1. Patch PermissionsService.kt for Android 15/16 SDK nullability
const permissionsServicePath = path.join(
  root,
  'node_modules',
  'expo-modules-core',
  'android',
  'src',
  'main',
  'java',
  'expo',
  'modules',
  'adapters',
  'react',
  'permissions',
  'PermissionsService.kt'
);

if (fs.existsSync(permissionsServicePath)) {
  let content = fs.readFileSync(permissionsServicePath, 'utf8');
  if (content.includes('return requestedPermissions.contains(permission)')) {
    content = content.replace(
      'return requestedPermissions.contains(permission)',
      'return requestedPermissions?.contains(permission) == true'
    );
    fs.writeFileSync(permissionsServicePath, content, 'utf8');
    console.log('[patch] Patched PermissionsService.kt for Android 16 null-safety');
  }
}

// 2. Remove deprecated package attribute from library manifests
const manifestsToClean = [
  path.join(root, 'node_modules', 'react-native-safe-area-context', 'android', 'src', 'main', 'AndroidManifest.xml'),
  path.join(root, 'node_modules', 'react-native-screens', 'android', 'src', 'main', 'AndroidManifest.xml'),
  path.join(root, 'node_modules', 'react-native-svg', 'android', 'src', 'main', 'AndroidManifest.xml')
];

manifestsToClean.forEach((manifestPath) => {
  if (fs.existsSync(manifestPath)) {
    let xml = fs.readFileSync(manifestPath, 'utf8');
    const cleaned = xml.replace(/\s*package="[^"]*"/g, '');
    if (cleaned !== xml) {
      fs.writeFileSync(manifestPath, cleaned, 'utf8');
      console.log(`[patch] Cleaned deprecated package attribute in ${path.basename(path.dirname(path.dirname(manifestPath)))}`);
    }
  }
});

// 3. Patch ScreenStack.kt for Java 21 List.removeLast() backward compatibility on Android <= 14
const screenStackPath = path.join(
  root,
  'node_modules',
  'react-native-screens',
  'android',
  'src',
  'main',
  'java',
  'com',
  'swmansion',
  'rnscreens',
  'ScreenStack.kt'
);

if (fs.existsSync(screenStackPath)) {
  let content = fs.readFileSync(screenStackPath, 'utf8');
  if (content.includes('drawingOpPool.removeLast()')) {
    content = content.replace(
      'drawingOpPool.removeLast()',
      'drawingOpPool.removeAt(drawingOpPool.size - 1)'
    );
    fs.writeFileSync(screenStackPath, content, 'utf8');
    console.log('[patch] Patched ScreenStack.kt for removeLast backward compatibility on Android <= 14');
  }
}

