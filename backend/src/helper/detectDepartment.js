const keywordMap = [
  { keywords: ['cardiac','heart','chest pain','palpitation','angina','ecg','bypass','hypertension','tachycardia'], department: 'Cardiologist' },
  { keywords: ['brain','headache','nerve','seizure','migraine','stroke','vertigo','dizziness','numbness','paralysis','epilepsy'], department: 'Neurologist' },
  { keywords: ['child','kid','infant','baby','pediatric','toddler','newborn','vaccination'], department: 'Pediatrics' },
  { keywords: ['bone','fracture','joint','spine','orthopedic','knee','ligament','arthritis','dislocation','cartilage'], department: 'Orthopedic' },
  { keywords: ['pregnancy','delivery','prenatal','maternity','labor','labour','postnatal','gynecology','ovarian','uterus','trimester'], department: 'Maternity' },
  { keywords: ['xray','x-ray','scan','mri','ct scan','ultrasound','radiology','mammogram','imaging','pet scan'], department: 'Radiology' },
  { keywords: ['accident','emergency','trauma','unconscious','bleeding','wound','overdose','poisoning','burn','choking','collapse'], department: 'Emergency Medical' },
];

export const detectDepartment = (queryText) => {
  if (!queryText) return 'General';
  const text = queryText.toLowerCase();
  let best = { department: 'General', score: 0 };

  for (const item of keywordMap) {
    const score = item.keywords.reduce((acc, kw) => acc + (text.includes(kw) ? 1 : 0), 0);
    if (score > best.score) best = { department: item.department, score };
  }

  return best.department;
};
