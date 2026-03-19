import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = dirname(__dirname);

const loadTsModule = (relativePath) => {
  const source = readFileSync(join(projectRoot, relativePath), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020
    }
  }).outputText;

  const module = { exports: {} };
  const context = vm.createContext({
    exports: module.exports,
    module
  });

  new vm.Script(compiled, { filename: relativePath }).runInContext(context);
  return module.exports;
};

const learningModule = loadTsModule("data/learningData.ts");
const cropGuideModule = loadTsModule("data/cropGuideData.ts");
const newsModule = loadTsModule("data/newsData.ts");
const calendarModule = loadTsModule("data/calendarData.ts");

const featuredVideos = [
  {
    id: "1",
    youtubeId: "TZXKndFji60",
    title: "How to identify crop diseases using your phone",
    description: "Step-by-step guide to spotting pest and blight issues using phone-based diagnosis tools.",
    duration: "5:42"
  },
  {
    id: "2",
    youtubeId: "2WrkXYnM3NE",
    title: "How to apply organic fertilizers effectively",
    description: "A practical walkthrough on timing, dosage, and placement for better soil response.",
    duration: "12:15"
  },
  {
    id: "3",
    youtubeId: "vNblN2Uz3p8",
    title: "Basics of crop rotation to improve yield",
    description: "A simple explanation of how rotation reduces pest pressure and protects soil structure.",
    duration: "8:30"
  },
  {
    id: "4",
    youtubeId: "fX8AaPZObX8",
    title: "How to use weather alerts for farming decisions",
    description: "How to interpret rain windows, wind risk, and timing before sowing or spraying.",
    duration: "6:10"
  },
  {
    id: "5",
    youtubeId: "tm78kZ-xoc8",
    title: "Government schemes every Indian farmer must know",
    description: "A compact overview of major support schemes and when they become useful.",
    duration: "10:05"
  }
];

const extraVideos = [
  { id: "ex1", youtubeId: "F2o_M_L4M7A", title: "Setting up a simple drip irrigation line" },
  { id: "ex2", youtubeId: "m4sOq_E1J3I", title: "Building a makeshift greenhouse for seedlings" },
  { id: "ex3", youtubeId: "e86p15T9yEY", title: "Testing soil pH acidity easily at home" },
  { id: "ex4", youtubeId: "r54iVjV9G-Q", title: "The secret to growing massive seasonal pumpkins" },
  { id: "ex5", youtubeId: "TzY9L6iJ-4A", title: "Preventing monsoon flooding damage to roots" }
];

const articleSummariesById = Object.fromEntries(
  learningModule.articleList.map((article) => [article.id, article])
);

const articlesById = Object.fromEntries(
  Object.entries(learningModule.articlesData).map(([id, article]) => [
    id,
    {
      id,
      ...articleSummariesById[id],
      ...article
    }
  ])
);

const phaseNames = {
  planting: "Planting",
  growing: "Growing",
  harvest: "Harvesting"
};

const toBlocks = (months, phase) => {
  const uniqueMonths = Array.from(new Set(months)).sort((a, b) => a - b);
  if (!uniqueMonths.length) {
    return [];
  }

  const ranges = [];
  let rangeStart = uniqueMonths[0];
  let previousMonth = uniqueMonths[0];

  for (let index = 1; index < uniqueMonths.length; index += 1) {
    const month = uniqueMonths[index];
    if (month === previousMonth + 1) {
      previousMonth = month;
      continue;
    }

    ranges.push([rangeStart, previousMonth]);
    rangeStart = month;
    previousMonth = month;
  }

  ranges.push([rangeStart, previousMonth]);

  if (ranges.length > 1 && ranges[0][0] === 0 && ranges[ranges.length - 1][1] === 11) {
    const firstRange = ranges.shift();
    const lastRange = ranges.pop();
    ranges.unshift([lastRange[0], firstRange[1]]);
  }

  return ranges.map(([startMonth, endMonth]) => ({
    phase,
    startMonth: startMonth + 1,
    endMonth: endMonth + 1
  }));
};

const cropCalendarRegions = Object.fromEntries(
  Object.entries(calendarModule.cropCalendarData).map(([region, value]) => [
    region,
    value.crops.map((crop) => ({
      crop: crop.name,
      blocks: [
        ...toBlocks(crop.planting, phaseNames.planting),
        ...toBlocks(crop.growing, phaseNames.growing),
        ...toBlocks(crop.harvest, phaseNames.harvest)
      ]
    }))
  ])
);

cropCalendarRegions["Central India"] = [
  {
    crop: "Soybean",
    blocks: [
      { phase: "Planting", startMonth: 6, endMonth: 7 },
      { phase: "Growing", startMonth: 8, endMonth: 9 },
      { phase: "Harvesting", startMonth: 10, endMonth: 11 }
    ]
  },
  {
    crop: "Wheat",
    blocks: [
      { phase: "Planting", startMonth: 10, endMonth: 11 },
      { phase: "Growing", startMonth: 12, endMonth: 2 },
      { phase: "Harvesting", startMonth: 3, endMonth: 4 }
    ]
  },
  {
    crop: "Paddy",
    blocks: [
      { phase: "Planting", startMonth: 6, endMonth: 7 },
      { phase: "Growing", startMonth: 8, endMonth: 9 },
      { phase: "Harvesting", startMonth: 10, endMonth: 11 }
    ]
  },
  {
    crop: "Cotton",
    blocks: [
      { phase: "Planting", startMonth: 5, endMonth: 6 },
      { phase: "Growing", startMonth: 7, endMonth: 10 },
      { phase: "Harvesting", startMonth: 11, endMonth: 12 }
    ]
  },
  {
    crop: "Chickpea",
    blocks: [
      { phase: "Planting", startMonth: 10, endMonth: 11 },
      { phase: "Growing", startMonth: 12, endMonth: 1 },
      { phase: "Harvesting", startMonth: 2, endMonth: 3 }
    ]
  }
];

export const referenceContent = {
  learningContent: {
    articleList: learningModule.articleList,
    articlesById,
    cropCategories: cropGuideModule.cropCategories,
    cropGuides: cropGuideModule.cropGuidesData,
    featuredVideos,
    extraVideos
  },
  marketNews: newsModule.newsData,
  cropCalendarRegions
};
