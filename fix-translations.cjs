const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'translations.ts');

let content = fs.readFileSync(targetFile, 'utf8');

const enVoiceLiteral = `    voice: {
        listening: 'Listening...',
        understanding: 'Understanding...',
        takingYouThere: 'Taking you there...',
        couldNotHear: 'Could not hear you. Please try again.',
        couldNotConnect: 'Could not connect. Please try again.'
    },
`;

const hiVoiceLiteral = `    voice: {
        listening: 'सुन रहा है...',
        understanding: 'समझ रहा है...',
        takingYouThere: 'आपको वहां ले जा रहा है...',
        couldNotHear: 'आपको सुन नहीं सका। कृपया पुनः प्रयास करें।',
        couldNotConnect: 'कनेक्ट नहीं हो सका। कृपया पुनः प्रयास करें।'
    },
`;

const teVoiceLiteral = `    voice: {
        listening: 'వింటున్నాను...',
        understanding: 'అర్థం చేసుకుంటున్నాను...',
        takingYouThere: 'మిమ్మల్ని అక్కడికి తీసుకెళ్తున్నాను...',
        couldNotHear: 'వినపడలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.',
        couldNotConnect: 'కనెక్ట్ కాలేకపోయాను. దయచేసి మళ్ళీ ప్రయత్నించండి.'
    },
`;

// Remove the wrongly injected blocks (with the preceding newline if any)
content = content.replace('\\n' + enVoiceLiteral, '');
content = content.replace(enVoiceLiteral, '');
content = content.replace('\\n' + hiVoiceLiteral, '');
content = content.replace(hiVoiceLiteral, '');
content = content.replace('\\n' + teVoiceLiteral, '');
content = content.replace(teVoiceLiteral, '');

// Now inject inside en, hi, te
if (!content.includes("listening: 'Listening...'")) {
    content = content.replace("en: {", "en: {\\n" + enVoiceLiteral);
}
if (!content.includes("listening: 'सुन रहा है...'")) {
    content = content.replace("hi: {", "hi: {\\n" + hiVoiceLiteral);
}
if (!content.includes("listening: 'వింటున్నాను...'")) {
    content = content.replace("te: {", "te: {\\n" + teVoiceLiteral);
}

fs.writeFileSync(targetFile, content, 'utf8');
console.log("Translations repaired successfully.");
