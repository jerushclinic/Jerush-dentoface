import fs from 'fs';
import path from 'path';

const pages = [
  'BoneGraftingPage.jsx',
  'BotoxTmjDisordersPage.jsx',
  'CeramicBracesPage.jsx',
  'CleftLipPalateSurgeryPage.jsx',
  'CrownLengtheningPage.jsx',
  'CrownsBridgesPage.jsx',
  'CystTumourSurgeryPage.jsx',
  'DentalCampsPage.jsx',
  'DentalImplantsPage.jsx',
  'DenturesPage.jsx',
  'FibrePostCorePage.jsx',
  'FixedPartialDenturesPage.jsx',
  'FlapSurgeryPage.jsx',
  'GeriatricDentalCarePage.jsx',
  'HabitBreakingAppliancesPage.jsx',
  'JerushalignePage.jsx',
  'LingualBracesPage.jsx',
  'MetalBracesPage.jsx',
  'MetalPostCorePage.jsx',
  'NightGuardsPage.jsx',
  'OralCancerScreeningPage.jsx',
  'OralDiseaseManagementPage.jsx',
  'OralPathologyPage.jsx',
  'PediatricDentalCarePage.jsx',
  'PedoExtractionsPage.jsx',
  'PitFissureSealantsPage.jsx',
  'PrecancerousOralLesionsPage.jsx',
  'RemovablePartialDenturesPage.jsx',
  'RootCanalTreatmentPage.jsx',
  'ScalingCurettagePage.jsx',
  'SmileDesigningPage.jsx',
  'TmjDiagnosisTreatmentPage.jsx',
  'ToothJewelleryPage.jsx',
  'VeneersLaminatesPage.jsx',
  'WisdomToothRemovalPage.jsx'
];

for (const p of pages) {
  const content = fs.readFileSync(path.join('src/pages', p), 'utf8');
  // Find img inside hero section (usually between className="relative aspect-square or aspect-[16/9] or inside first section)
  // Let's find first img tag with src
  const m = content.match(/<img[^>]+src=["'`]([^"'`]+)["'`][^>]*alt=["'`]([^"'`]+)["'`]/i) 
         || content.match(/<img[^>]+alt=["'`]([^"'`]+)["'`][^>]*src=["'`]([^"'`]+)["'`]/i);
  
  // Also find all img src in the first 500 lines
  const lines = content.split('\n').slice(0, 500).join('\n');
  const imgMatches = [...lines.matchAll(/src=["'`]((\/images\/[^"'`]+))["'`]/g)]
    .map(x => x[1])
    .filter(s => !s.includes('dr-') && !s.includes('avatar') && !s.includes('logo') && !s.includes('doctor'));

  console.log(`=== ${p} ===`);
  console.log(`  First hero candidate: ${imgMatches[0] || 'NONE'}`);
}
