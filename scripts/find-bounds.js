const { execSync } = require('child_process');
const xml = execSync('adb shell cat /sdcard/window_dump.xml').toString('utf8');
const allTexts = [...xml.matchAll(/text="([^"]+)"[^>]*bounds="(\[[^\]]+\]\[[^\]]+\])"/g)];
allTexts.forEach(t => console.log(t[1], t[2]));
