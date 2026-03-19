const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'translations.ts');
let content = fs.readFileSync(targetFile, 'utf8');

content = content.replace("en: {\\n", "en: {\\n"); // Replacing literal \n with actual newline.
content = content.replace("hi: {\\n", "hi: {\\n");
content = content.replace("te: {\\n", "te: {\\n");

// Actually, in JS code, \\n is a literal backslash n. 
// So searching for "en: {\\n" matches en: {\n
// replacing it with "en: {\n" will replace it with an actual newline.
content = content.replace('en: {\\n', 'en: {\\n');
content = content.replace('hi: {\\n', 'hi: {\\n');
content = content.replace('te: {\\n', 'te: {\\n');

fs.writeFileSync(targetFile, content, 'utf8');
