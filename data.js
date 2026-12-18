// Bibliothèque d'exercices : id -> { n: nom, f: famille, p: animation, inc: palier de charge (kg), fail: échec conseillé sur la dernière série, bar: exercice à la barre (calcul des disques) }
export const EX = {
  // Pectoraux
  dc_halteres:      { n: 'Développé couché haltères', f: 'pec', p: 'bench', inc: 2 },
  dc_barre:         { n: 'Développé couché barre', f: 'pec', p: 'bench', inc: 2.5, bar: true },
  dc_machine:       { n: 'Développé machine', f: 'pec', p: 'bench', inc: 2.5, fail: true },
  dc_incline_halt:  { n: 'Développé incliné haltères', f: 'pec_haut', p: 'bench', inc: 2 },
  dc_incline_barre: { n: 'Développé incliné barre', f: 'pec_haut', p: 'bench', inc: 2.5, bar: true },
  dc_incline_mach:  { n: 'Développé incliné machine', f: 'pec_haut', p: 'bench', inc: 2.5, fail: true },
  ecarte_poulie:    { n: 'Écarté poulie vis-à-vis', f: 'pec_iso', p: 'fly', inc: 2.5, fail: true },
  pec_deck:         { n: 'Pec deck', f: 'pec_iso', p: 'fly', inc: 2.5, fail: true },
  ecarte_halt:      { n: 'Écarté haltères', f: 'pec_iso', p: 'fly', inc: 2, fail: true },
  dips:             { n: 'Dips', f: 'dips', p: 'dip', inc: 2.5, fail: true },
  dips_machine:     { n: 'Dips machine', f: 'dips', p: 'dip', inc: 2.5, fail: true },
  dc_decline:       { n: 'Développé décliné', f: 'dips', p: 'bench', inc: 2.5 },
  // Dos
  rowing_barre:     { n: 'Rowing barre', f: 'dos_h', p: 'rowbar', inc: 2.5, bar: true },
  rowing_halt:      { n: 'Rowing haltère', f: 'dos_h', p: 'rowbar', inc: 2, fail: true },
  tirage_horiz:     { n: 'Tirage horizontal poulie', f: 'dos_h', p: 'row', inc: 2.5, fail: true },
  rowing_machine:   { n: 'Rowing machine', f: 'dos_h', p: 'row', inc: 2.5, fail: true },
  tractions:        { n: 'Tractions', f: 'dos_v', p: 'pullup', inc: 2.5, fail: true },
  tirage_vertical:  { n: 'Tirage vertical poulie', f: 'dos_v', p: 'pulldown', inc: 2.5, fail: true },
  tirage_serre:     { n: 'Tirage vertical prise serrée', f: 'dos_v', p: 'pulldown', inc: 2.5, fail: true },
  // Épaules
  dev_militaire:    { n: 'Développé militaire', f: 'epaules', p: 'ohp', inc: 2.5, bar: true },
  dev_mili_halt:    { n: 'Développé militaire haltères', f: 'epaules', p: 'ohp', inc: 2 },
  dev_epaules_mach: { n: 'Développé épaules machine', f: 'epaules', p: 'ohp', inc: 2.5, fail: true },
  elev_lat_poulie:  { n: 'Élévations latérales poulie', f: 'lat', p: 'lateral', inc: 1.25, fail: true },
  elev_lat_halt:    { n: 'Élévations latérales haltères', f: 'lat', p: 'lateral', inc: 1, fail: true },
  elev_lat_machine: { n: 'Élévations latérales machine', f: 'lat', p: 'lateral', inc: 2.5, fail: true },
  face_pull:        { n: 'Face pull', f: 'arriere', p: 'facepull', inc: 2.5, fail: true },
  oiseau_halt:      { n: 'Oiseau haltères', f: 'arriere', p: 'facepull', inc: 1, fail: true },
  reverse_pec_deck: { n: 'Pec deck inversé', f: 'arriere', p: 'facepull', inc: 2.5, fail: true },
  shrug_halt:       { n: 'Shrugs haltères', f: 'trap', p: 'shrug', inc: 2, fail: true },
  shrug_barre:      { n: 'Shrugs barre', f: 'trap', p: 'shrug', inc: 2.5, fail: true, bar: true },
  // Bras
  curl_halt:        { n: 'Curl haltères', f: 'biceps', p: 'curl', inc: 1, fail: true },
  curl_poulie:      { n: 'Curl poulie', f: 'biceps', p: 'curl', inc: 2.5, fail: true },
  curl_barre:       { n: 'Curl barre', f: 'biceps', p: 'curl', inc: 2.5, fail: true },
  curl_marteau:     { n: 'Curl marteau', f: 'biceps', p: 'curl', inc: 1, fail: true },
  ext_tri_poulie:   { n: 'Extension triceps poulie', f: 'triceps', p: 'triceps', inc: 2.5, fail: true },
  ext_tri_corde:    { n: 'Extension triceps corde', f: 'triceps', p: 'triceps', inc: 2.5, fail: true },
  barre_front:      { n: 'Barre au front', f: 'triceps', p: 'triceps', inc: 2.5, fail: true },
  // Jambes
  squat:            { n: 'Squat', f: 'squat', p: 'squat', inc: 2.5, bar: true },
  hack_squat:       { n: 'Hack squat', f: 'squat', p: 'squat', inc: 5, fail: true },
  goblet_squat:     { n: 'Goblet squat', f: 'squat', p: 'squat', inc: 2, fail: true },
  presse:           { n: 'Presse à cuisses', f: 'presse', p: 'legpress', inc: 5, fail: true },
  presse_haute:     { n: 'Presse à cuisses pieds hauts', f: 'presse', p: 'legpress', inc: 5, fail: true },
  fente_bulgare:    { n: 'Fente bulgare', f: 'fente', p: 'lunge', inc: 2 },
  fentes_marchees:  { n: 'Fentes marchées', f: 'fente', p: 'lunge', inc: 2 },
  step_up:          { n: 'Step-up', f: 'fente', p: 'lunge', inc: 2 },
  sdt_roumain:      { n: 'Soulevé de terre roumain', f: 'hinge', p: 'rdl', inc: 2.5, bar: true },
  sdt_sumo:         { n: 'Soulevé de terre sumo', f: 'hinge', p: 'rdl', inc: 2.5, bar: true },
  sdt_roumain_halt: { n: 'Soulevé de terre roumain haltères', f: 'hinge', p: 'rdl', inc: 2 },
  leg_curl:         { n: 'Leg curl', f: 'ischio', p: 'legcurl', inc: 2.5, fail: true },
  leg_curl_assis:   { n: 'Leg curl assis', f: 'ischio', p: 'legcurl', inc: 2.5, fail: true },
  leg_ext:          { n: 'Leg extension', f: 'quad', p: 'legext', inc: 2.5, fail: true },
  mollets_debout:   { n: 'Mollets debout', f: 'mollets', p: 'calf', inc: 5, fail: true },
  mollets_assis:    { n: 'Mollets assis', f: 'mollets', p: 'calf', inc: 5, fail: true },
  mollets_presse:   { n: 'Mollets à la presse', f: 'mollets', p: 'calf', inc: 5, fail: true },
  // Fessiers
  hip_thrust:       { n: 'Hip thrust', f: 'fessiers', p: 'hipthrust', inc: 5, bar: true },
  hip_thrust_mach:  { n: 'Hip thrust machine', f: 'fessiers', p: 'hipthrust', inc: 5, fail: true },
  pont_fessier:     { n: 'Pont fessier', f: 'fessiers', p: 'hipthrust', inc: 2.5, fail: true },
  abduction:        { n: 'Abduction machine', f: 'abduction', p: 'abduction', inc: 2.5, fail: true },
  abduction_poulie: { n: 'Abduction poulie', f: 'abduction', p: 'abduction', inc: 1.25, fail: true },
  kickback_poulie:  { n: 'Kickback poulie', f: 'kickback', p: 'kickback', inc: 1.25, fail: true },
  kickback_machine: { n: 'Kickback machine', f: 'kickback', p: 'kickback', inc: 2.5, fail: true },
  // Abdos (t: 'r' = répétitions sans charge, 's' = chrono en secondes)
  crunch:           { n: 'Crunch', f: 'abdos', p: 'crunch', t: 'r', fail: true },
  crunch_poulie:    { n: 'Crunch poulie', f: 'abdos', p: 'crunch', inc: 2.5, fail: true },
  releve_jambes:    { n: 'Relevé de jambes suspendu', f: 'abdos', p: 'legraise', t: 'r', fail: true },
  roulette:         { n: 'Roulette abdos', f: 'abdos', p: 'plank', t: 'r', fail: true },
  russian_twist:    { n: 'Russian twist', f: 'abdos', p: 'twist', t: 'r', fail: true },
  gainage:          { n: 'Gainage', f: 'abdos', p: 'plank', t: 's' },
  gainage_lat:      { n: 'Gainage latéral', f: 'abdos', p: 'plank', t: 's' },
  mountain:         { n: 'Mountain climbers', f: 'abdos', p: 'climber', t: 's' },
  // Étirements (t: 'c' = simple case « fait »)
  etir_pecs:        { n: 'Étirement pectoraux', f: 'etirements', p: 'stretch_arm', t: 'c', d: '30 s par côté' },
  etir_epaules:     { n: 'Étirement épaules', f: 'etirements', p: 'stretch_arm', t: 'c', d: '30 s par côté' },
  etir_dos:         { n: 'Posture de l’enfant (dos)', f: 'etirements', p: 'stretch_child', t: 'c', d: '45 s' },
  etir_ischios:     { n: 'Étirement ischios', f: 'etirements', p: 'stretch_ham', t: 'c', d: '30 s' },
  etir_quads:       { n: 'Étirement quadriceps', f: 'etirements', p: 'stretch_quad', t: 'c', d: '30 s par jambe' },
  etir_fessiers:    { n: 'Étirement fessiers', f: 'etirements', p: 'stretch_glute', t: 'c', d: '30 s par côté' },
  etir_psoas:       { n: 'Étirement psoas', f: 'etirements', p: 'stretch_psoas', t: 'c', d: '30 s par côté' },
  etir_mollets:     { n: 'Étirement mollets', f: 'etirements', p: 'stretch_calf', t: 'c', d: '30 s par jambe' },
};

// Type de saisie : 'w' charge + reps, 'r' reps seules, 's' secondes, 'c' case « fait »
export const exType = id => EX[id]?.t || 'w';

export const FAMILIES = {
  pec: 'Pectoraux', pec_haut: 'Haut des pectoraux', pec_iso: 'Pectoraux (isolation)', dips: 'Dips et bas des pectoraux',
  dos_h: 'Dos (tirage horizontal)', dos_v: 'Dos (tirage vertical)', epaules: 'Épaules (développés)', lat: 'Épaules (latéral)',
  arriere: 'Arrière d’épaule', trap: 'Trapèzes', biceps: 'Biceps', triceps: 'Triceps',
  squat: 'Squat', presse: 'Presse', fente: 'Fentes', hinge: 'Soulevé de terre', ischio: 'Ischios', quad: 'Quadriceps',
  mollets: 'Mollets', fessiers: 'Fessiers', abduction: 'Abduction', kickback: 'Kickback',
  abdos: 'Abdos', etirements: 'Étirements',
};

// [exercice, séries, reps min, reps max]
const S = (id, name, cat, list) => ({ id, name, cat, ex: list.map(([exId, sets, min, max]) => ({ exId, sets, min, max: max ?? min })) });

const BONUS = S('bonus', 'Séance bonus', 'bonus', [
  ['face_pull', 3, 15, 15], ['elev_lat_halt', 4, 12, 15], ['curl_marteau', 3, 10, 12],
  ['ext_tri_corde', 3, 12, 15], ['shrug_halt', 3, 12, 12],
]);

export const TEMPLATES = {
  hbh: {
    label: 'Haut / Bas / Haut', desc: 'Le haut du corps 2 fois par semaine, les jambes 1 fois.',
    sessions: [
      S('ha', 'Haut A', 'haut', [
        ['dc_halteres', 4, 6, 8], ['rowing_barre', 4, 6, 8], ['dev_militaire', 3, 8, 10], ['tirage_vertical', 3, 10, 12],
        ['elev_lat_poulie', 3, 12, 15], ['curl_halt', 3, 10, 12], ['ext_tri_poulie', 3, 10, 12],
      ]),
      S('bas', 'Bas', 'bas', [
        ['squat', 4, 6, 8], ['fente_bulgare', 3, 8, 10], ['sdt_roumain', 3, 8, 10], ['leg_curl', 3, 10, 12],
        ['leg_ext', 3, 12, 15], ['mollets_debout', 4, 12, 15],
      ]),
      S('hb', 'Haut B', 'haut', [
        ['dc_incline_halt', 4, 8, 10], ['tractions', 3, 6, 10], ['dips', 3, 8, 12], ['tirage_horiz', 3, 10, 12],
        ['ecarte_poulie', 3, 12, 15], ['face_pull', 3, 15, 15], ['curl_poulie', 3, 12, 12], ['ext_tri_corde', 3, 12, 12],
      ]),
      BONUS,
    ],
  },
  bhb: {
    label: 'Bas / Haut / Bas (fessiers)', desc: 'Jambes et fessiers 2 fois par semaine, le haut 1 fois.',
    sessions: [
      S('ba', 'Bas A', 'bas', [
        ['hip_thrust', 4, 8, 10], ['squat', 4, 8, 8], ['fente_bulgare', 3, 10, 10], ['sdt_roumain', 3, 10, 10],
        ['abduction', 3, 15, 15], ['kickback_poulie', 3, 12, 15],
      ]),
      S('haut', 'Haut', 'haut', [
        ['dc_halteres', 3, 10, 10], ['tirage_vertical', 3, 10, 12], ['dev_mili_halt', 3, 10, 10], ['rowing_machine', 3, 12, 12],
        ['elev_lat_halt', 3, 15, 15], ['curl_halt', 3, 12, 12], ['ext_tri_poulie', 3, 12, 12],
      ]),
      S('bb', 'Bas B', 'bas', [
        ['presse_haute', 4, 10, 12], ['fentes_marchees', 3, 12, 12], ['pont_fessier', 3, 10, 12], ['leg_curl', 3, 12, 12],
        ['abduction', 3, 20, 20], ['kickback_poulie', 3, 15, 15],
      ]),
      BONUS,
    ],
  },
  vide: { label: 'Je crée le mien', desc: 'Programme vide, tu ajoutes tes séances.', sessions: [] },
};

export const exName = id => EX[id]?.n || id;
