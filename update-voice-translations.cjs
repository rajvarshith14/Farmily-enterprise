const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'translations.ts');

let content = fs.readFileSync(targetFile, 'utf8');

const enVoice = `    voice: {
        listening: 'Listening...',
        understanding: 'Understanding...',
        takingYouThere: 'Taking you there...',
        couldNotHear: 'Could not hear you. Please try again.',
        couldNotConnect: 'Could not connect. Please try again.'
    },
`;

const hiVoice = `    voice: {
        listening: 'सुन रहा है...',
        understanding: 'समझ रहा है...',
        takingYouThere: 'आपको वहां ले जा रहा है...',
        couldNotHear: 'आपको सुन नहीं सका। कृपया पुनः प्रयास करें।',
        couldNotConnect: 'कनेक्ट नहीं हो सका। कृपया पुनः प्रयास करें।'
    },
`;

const teVoice = `    voice: {
        listening: 'వింటున్నాను...',
        understanding: 'అర్థం చేసుకుంటున్నాను...',
        takingYouThere: 'మిమ్మల్ని అక్కడికి తీసుకెళ్తున్నాను...',
        couldNotHear: 'వినపడలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.',
        couldNotConnect: 'కనెక్ట్ కాలేకపోయాను. దయచేసి మళ్ళీ ప్రయత్నించండి.'
    },
`;

const enMatch = content.match(/tutorial:\s*\{[^}]+\}\s*\},/);
const matches = [...content.matchAll(/tutorial:\s*\{/g)];

if (matches.length === 3) {
   // find the closing brace for tutorial
   const findEnd = (startIndex) => { 
       let idx = startIndex + 9;
       let openBraces = 1;
       while (openBraces > 0 && idx < content.length) {
           if (content[idx] === '{') openBraces++;
           if (content[idx] === '}') openBraces--;
           idx++;
       }
       // Include the comma and potential newline
       if (content[idx] === ',') idx++;
       return idx;
   };

   let end0 = findEnd(matches[0].index);
   let end1 = findEnd(matches[1].index);
   let end2 = findEnd(matches[2].index);

   let newContent = 
        content.substring(0, end0) + '\n' + enVoice +
        content.substring(end0, end1) + '\n' + hiVoice +
        content.substring(end1, end2) + '\n' + teVoice +
        content.substring(end2);

   fs.writeFileSync(targetFile, newContent, 'utf8');
   console.log("Successfully injected voice translations!");
} else {
   console.log("Failed to find exactly 3 occurrences of 'tutorial: {'");
}
