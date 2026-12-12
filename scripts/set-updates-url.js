const fs = require('fs');
const app = JSON.parse(fs.readFileSync('app.json', 'utf8'));
const id = app.expo.extra.eas.projectId;
app.expo.updates = { ...(app.expo.updates || {}), url: `https://u.expo.dev/${id}` };
fs.writeFileSync('app.json', JSON.stringify(app, null, 2) + '\n');
console.log('updates.url set for', id);
