const fs = require('fs');
const updates = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const app = JSON.parse(fs.readFileSync('app.json', 'utf8'));
const projectId = app.expo.extra.eas.projectId;
const u = updates[0];
const qr = `https://qr.expo.dev/eas-update?projectId=${projectId}&groupId=${u.group}`;
const link = `exp://u.expo.dev/${projectId}/group/${u.group}`;
const latest = `https://qr.expo.dev/eas-update?projectId=${projectId}&branchId=${u.branch}`;
console.log(`## Open in Expo Go\n\nScan with your phone camera (iPhone) or the Expo Go app (Android):\n\n![QR](${qr})\n\nLink: \`${link}\`\n\nAlways-latest QR (main branch): ${latest}\n`);
