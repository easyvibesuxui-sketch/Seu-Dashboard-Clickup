// UTMS — mock data & helpers
// All names/IDs are fictional; designed for an interactive prototype.

const USERS = [
  { id: 'u1', name: 'თამარ ქორელი', initials: 'თქ', color: '#1D4E89', role: 'Administrator' },
  { id: 'u2', name: 'გიორგი ჯანელიძე', initials: 'გჯ', color: '#10B981', role: 'Owner' },
  { id: 'u3', name: 'ნინო მათიაშვილი', initials: 'ნმ', color: '#0EA5E9', role: 'Owner' },
  { id: 'u4', name: 'ლევან ბერიძე', initials: 'ლბ', color: '#F59E0B', role: 'Curator' },
  { id: 'u5', name: 'ანა ჭელიძე', initials: 'აჭ', color: '#F43F5E', role: 'Stakeholder' },
  { id: 'u6', name: 'დავით კიკნაძე', initials: 'დკ', color: '#8A6A12', role: 'Owner' },
];

const SPACES = [
  { id: 'FAC.CS', name: 'კომპიუტერული მეცნ.', color: '#1D4E89' },
  { id: 'FAC.BIZ', name: 'ბიზნეს ფაკულტეტი', color: '#10B981' },
  { id: 'ADM', name: 'ადმინისტრაცია', color: '#F59E0B' },
  { id: 'RES', name: 'კვლევითი ცენტრი', color: '#8A6A12' },
];

// მომხმარებელთა ჯგუფები — მართავს მხოლოდ Administrator (პარამეტრები › მომხმარებლები › ჯგუფები).
// ირჩევა მხოლოდ ამოცანის ველში „ჩართული მხარეები“; ძირ. განმახორციელებლად — არასდროს.
const GROUPS = [
  { id: 'g-all',   name: 'ყველა თანამშრომელი', ab: 'ყთ', color: '#64748B', dynamic: true, preset: true, members: [], desc: 'სისტემური — ყველა აქტიური მომხმარებელი, ავტომატურად.' },
  { id: 'g-deans', name: 'დეკანები', ab: 'დკ', color: '#F59E0B', preset: true, members: ['u4', 's7'], desc: 'ფაკულტეტების დეკანები და მათი მოადგილეები.' },
  { id: 'g-prog',  name: 'პროგრამის ხელმძღვანელები', ab: 'პხ', color: '#10B981', preset: true, members: ['u2', 'u4', 's8'], desc: 'საგანმანათლებლო პროგრამების ხელმძღვანელები.' },
  { id: 'g-top',   name: 'ტოპ-მენეჯმენტი', ab: 'ტმ', color: '#1D4E89', preset: true, members: ['u1', 'u4', 'u5', 's7'], desc: 'რექტორატი და სტრუქტურული ერთეულების ხელმძღვანელები.' },
  { id: 'g-acad',  name: 'აკადემიური მიმართულება', ab: 'აკ', color: '#0EA5E9', preset: true, members: ['u2', 'u3', 'u4', 'u6', 's3', 's5', 's6', 's7', 's8'], desc: 'აკადემიური და სამეცნიერო პერსონალი.' },
  { id: 'g-adm',   name: 'ადმინისტრაციული მიმართულება', ab: 'ად', color: '#8A6A12', preset: true, members: ['u1', 'u5', 's1', 's2', 's4'], desc: 'ადმინისტრაციული და მხარდამჭერი სამსახურები.' },
];

const STATUS_META = {
  draft:           { label: 'პროექტი',              en: 'Draft',           color: 'gray',   pill: 'gray',   dot: '#8A93A3' },
  pending:         { label: 'შესრულების მოლოდინში', en: 'Pending Impl.',   color: 'sky',    pill: 'sky',    dot: '#0EA5E9' },
  in_progress:     { label: 'მიმდინარე',            en: 'In Progress',     color: 'indigo', pill: 'indigo', dot: '#3B6FD4' },
  pending_cr:      { label: 'ცვლილების მოლოდინში',  en: 'Pending CR',      color: 'amber',  pill: 'amber',  dot: '#F59E0B' },
  pending_review:  { label: 'დამტკიცების მოლოდინში', en: 'Pending Approval',  color: 'violet', pill: 'violet', dot: '#119A8C' },
  approved:        { label: 'დამტკიცებული',         en: 'Approved',        color: 'green',  pill: 'green',  dot: '#10B981' },
  suspended:       { label: 'შეჩერებული',           en: 'Suspended',       color: 'rose',   pill: 'rose',   dot: '#F43F5E' },
};

const TASKS = [
  {
    uid: 'FAC-2025-0184', title: 'საერთაშორისო კონფერენცია — AI განათლებაში',
    space: 'FAC.CS', status: 'in_progress', priority: 'high',
    owner: 'u2', curator: 'u4', stakeholders: ['g-deans', 'u1', 'u3', 'u6'],
    // Multi-department: equal co-owning departments; work split across sub-tickets.
    departments: [
      { id: 'FAC.CS',  lead: 'u2' },
      { id: 'RES',     lead: 'u6' },
      { id: 'ADM',     lead: 'u1' },
      { id: 'FAC.BIZ', lead: 'u3' },
    ],
    start: '2025-10-01', end: '2026-02-15',
    budget: 42000, spent: 26040,
    kpi: { label: 'გამოქვეყნებული სტატია', base: 0, target: 5, current: 3 },
    tags: ['კვლევა', 'AI', 'კონფერენცია'],
    progress: 60, parent: null, hasChildren: true,
    desc: 'AI-ის გავლენა უმაღლეს განათლებაზე — საერთაშორისო კონფერენცია 4 პანელით, რეცენზირებული გამოცემით და სტუდენტთა workshop-ით.',
  },
  { uid: 'FAC-2025-0184.1', title: 'პროგრამული კომიტეტის ფორმირება', space: 'FAC.CS', status: 'approved', priority: 'med',
    owner: 'u2', curator: 'u4', stakeholders: [], start: '2025-10-01', end: '2025-10-08',
    budget: 1500, spent: 1500, kpi: { label: 'წევრი', base: 0, target: 8, current: 8 },
    tags: ['ორგანიზაცია'], progress: 100, parent: 'FAC-2025-0184', hasChildren: false },
  { uid: 'FAC-2025-0184.2', title: 'Call for Papers & რეცენზია', space: 'RES', status: 'pending_review', priority: 'high',
    owner: 'u6', curator: 'u4', lineManager: 'u5', stakeholders: ['u2', 'u5'], start: '2025-10-09', end: '2025-11-22',
    budget: 8500, spent: 6800, kpi: { label: 'რეცენზირებული სტატია', base: 0, target: 24, current: 24 },
    tags: ['რეცენზია'], progress: 100, reviewStage: 1, parent: 'FAC-2025-0184', hasChildren: false },
  { uid: 'FAC-2025-0184.3', title: 'ლოგისტიკა & რეგისტრაცია', space: 'ADM', status: 'in_progress', priority: 'med',
    owner: 'u1', curator: 'u4', lineManager: 'u4', stakeholders: ['u4'], start: '2025-11-15', end: '2026-01-20',
    budget: 18000, spent: 7200, kpi: { label: 'რეგისტრირებული მონაწილე', base: 0, target: 150, current: 62 },
    tags: ['ლოგისტიკა'], progress: 40, parent: 'FAC-2025-0184', hasChildren: false },
  { uid: 'FAC-2025-0184.4', title: 'პოსტ-ივენთ პუბლიკაცია', space: 'FAC.BIZ', status: 'pending', priority: 'med',
    owner: 'u3', curator: 'u4', lineManager: 'u4', stakeholders: ['u4'], start: '2026-01-25', end: '2026-02-15',
    budget: 14000, spent: 0, kpi: { label: 'პუბლიკაცია', base: 0, target: 1, current: 0 },
    tags: ['პუბლიკაცია'], progress: 0, parent: 'FAC-2025-0184', hasChildren: false },

  {
    uid: 'ADM-2025-0091', title: 'წლიური ბიუჯეტის რევიზია',
    space: 'ADM', status: 'pending_cr', priority: 'high',
    owner: 'u3', curator: 'u1', stakeholders: ['u4'],
    start: '2025-11-01', end: '2025-12-20',
    budget: 0, spent: 0,
    kpi: { label: 'რევიზირებული მუხლი', base: 0, target: 12, current: 5 },
    tags: ['ფინანსები', 'რევიზია'], progress: 42, parent: null, hasChildren: false,
    desc: 'ფაკულტეტური დონის ბიუჯეტური განაცხადების სრული რევიზია — Change Request მიმდინარეობს.',
  },
  {
    uid: 'FAC-2025-0177', title: 'სტატიის გამოცემა — Springer Lecture Notes',
    space: 'FAC.CS', status: 'pending_review', priority: 'high',
    owner: 'u6', curator: 'u4', stakeholders: ['u2'],
    start: '2025-09-01', end: '2025-12-15',
    budget: 3200, spent: 2800,
    kpi: { label: 'მიღება', base: 0, target: 1, current: 1 },
    tags: ['პუბლიკაცია', 'Springer'], progress: 100, parent: null, hasChildren: false,
    desc: 'რეცენზია დასრულდა, კონფერენციის ანგარიში გადაცემულია გამოცემამდე.',
  },
  {
    uid: 'FAC-2025-0166', title: 'სტუდენტთა გამოკითხვა — სილაბუსების შეფასება',
    space: 'FAC.CS', status: 'pending_review', priority: 'med',
    owner: 'u3', curator: 'u4', stakeholders: ['u5'],
    start: '2025-10-15', end: '2025-12-01',
    budget: 1200, spent: 1050,
    kpi: { label: 'რესპონდენტი', base: 0, target: 400, current: 412 },
    tags: ['სტუდენტი', 'შეფასება'], progress: 100, parent: null, hasChildren: false,
    desc: 'ღია გამოკითხვა — KPI მიზანი გადააჭარბა.',
  },
  {
    uid: 'FAC-2025-0203', title: 'ლაბორატორიის აღჭურვილობის შესყიდვა',
    space: 'FAC.CS', status: 'in_progress', priority: 'high',
    owner: 'u6', curator: 'u4', stakeholders: ['u1'],
    start: '2025-11-10', end: '2026-03-15',
    budget: 78000, spent: 14040,
    kpi: { label: 'მიწოდებული ერთეული', base: 0, target: 18, current: 3 },
    tags: ['შესყიდვა', 'ლაბორატორია'], progress: 18, parent: null, hasChildren: false,
    desc: 'ტენდერი მიმდინარეობს; მიწოდება ეტაპობრივად.',
  },
  {
    uid: 'FAC-2025-0142', title: 'სილაბუსების განახლება — შემოდგ. სემესტრი',
    space: 'FAC.BIZ', status: 'approved', priority: 'med',
    owner: 'u2', curator: 'u4', stakeholders: [],
    start: '2025-08-15', end: '2025-09-25',
    budget: 800, spent: 720,
    kpi: { label: 'განახლებული სილაბუსი', base: 0, target: 14, current: 14 },
    tags: ['სილაბუსი'], progress: 100, parent: null, hasChildren: false,
    desc: 'სრულად დასრულდა, არქივირებულია სემესტრულ Snapshot-ში.',
  },
  {
    uid: 'ADM-2025-0058', title: 'ვებინარის ციკლი — სტუდენტთა ადაპტაცია',
    space: 'ADM', status: 'approved', priority: 'low',
    owner: 'u3', curator: 'u1', stakeholders: [],
    start: '2025-09-01', end: '2025-10-30',
    budget: 2400, spent: 2300,
    kpi: { label: 'ვებინარი', base: 0, target: 6, current: 6 },
    tags: ['ვებინარი', 'სტუდენტი'], progress: 100, parent: null, hasChildren: false,
    desc: 'სრულად ჩატარდა, 6/6.',
  },
  {
    uid: 'RES-2025-0014', title: 'NSF გრანტის განაცხადი — ML in Healthcare',
    space: 'RES', status: 'in_progress', priority: 'high',
    owner: 'u6', curator: 'u1', stakeholders: ['g-top', 'u2', 'u4'],
    start: '2025-10-20', end: '2026-01-31',
    budget: 4500, spent: 1800,
    kpi: { label: 'მომზადებული თავი', base: 0, target: 8, current: 5 },
    tags: ['გრანტი', 'ML'], progress: 62, parent: null, hasChildren: false,
    desc: 'სრული განაცხადის მოსამზადებლად ფინალური თავი ფორმირდება.',
  },
  {
    uid: 'FAC-2025-0131', title: 'გრანტის ანგარიში — Erasmus+ KA107',
    space: 'FAC.BIZ', status: 'approved', priority: 'med',
    owner: 'u2', curator: 'u1', stakeholders: ['u4'],
    start: '2025-07-01', end: '2025-09-30',
    budget: 12000, spent: 11400,
    kpi: { label: 'ანგარიშის სექცია', base: 0, target: 7, current: 7 },
    tags: ['Erasmus', 'ანგარიში'], progress: 100, parent: null, hasChildren: false,
    desc: 'ანგარიში მიღებულია, არქივირებულია.',
  },
  {
    uid: 'ADM-2025-0118', title: 'IT ინფრასტრუქტურის აუდიტი',
    space: 'ADM', status: 'suspended', priority: 'med',
    owner: 'u6', curator: 'u1', stakeholders: ['u4'],
    start: '2025-11-05', end: '2026-02-28',
    budget: 6500, spent: 1200,
    kpi: { label: 'აუდიტირებული სისტემა', base: 0, target: 22, current: 4 },
    tags: ['IT', 'აუდიტი'], progress: 18, parent: null, hasChildren: false,
    desc: 'შეჩერდა გარე კონტრაქტორის ხელმისაწვდომობის გამო.',
  },
  {
    uid: 'FAC-2025-0221', title: 'ახალი მაგისტრატურის პროგრამა — Data Science',
    space: 'FAC.CS', status: 'draft', priority: 'high',
    owner: 'u2', curator: 'u4', stakeholders: ['u1'],
    start: '2026-03-01', end: '2026-08-30',
    budget: 28000, spent: 0,
    kpi: { label: 'მოწონებული მოდული', base: 0, target: 12, current: 0 },
    tags: ['პროგრამა', 'მაგისტრატ.'], progress: 0, parent: null, hasChildren: false,
    desc: 'საწყისი დრაფტი — სრულდება შინაარსობრივი დოკუმენტი.',
    draft: { updated: '2026-01-11', author: 'u2', missing: [] },
  },
  {
    uid: 'RES-2026-0007', title: 'Horizon Europe — კონსორციუმის განაცხადი',
    space: 'RES', status: 'draft', priority: 'high',
    owner: 'u6', curator: 'u1', stakeholders: [],
    start: '2026-02-10', end: '2026-06-30',
    budget: 0, spent: 0,
    kpi: { label: 'პარტნიორი უნივერსიტეტი', base: 0, target: 5, current: 0 },
    tags: ['გრანტი'], progress: 0, parent: null, hasChildren: false,
    desc: 'პარტნიორების სია შეთანხმების ეტაპზეა; ბიუჯეტი ჯერ არ არის დათვლილი.',
    draft: { updated: '2026-01-13', author: 'u6', missing: ['ბიუჯეტი', 'Stakeholders'] },
  },
  {
    uid: 'ADM-2026-0003', title: 'ბიბლიოთეკის ციფრული არქივი — ეტაპი II',
    space: 'ADM', status: 'draft', priority: 'med',
    owner: 'u3', curator: 'u1', stakeholders: ['u4'],
    start: '2026-03-01', end: '2026-09-15',
    budget: 42000, spent: 0,
    kpi: { label: 'დიგიტალიზებული ერთეული', base: 0, target: 0, current: 0 },
    tags: ['არქივი', 'IT'], progress: 0, parent: null, hasChildren: false,
    desc: 'ეტაპი I დასრულებულია; მეორე ეტაპის მოცულობა ზუსტდება.',
    draft: { updated: '2026-01-09', author: 'u3', missing: ['KPI სამიზნე'] },
  },
  {
    uid: 'FAC-2026-0012', title: 'ორმაგი დიპლომის მემორანდუმი — TU Wien',
    space: 'FAC.BIZ', status: 'draft', priority: 'med',
    owner: 's8', curator: 'u4', stakeholders: [],
    start: '2026-04-01', end: '2026-12-20',
    budget: 0, spent: 0,
    kpi: { label: 'გაცვლითი სტუდენტი', base: 0, target: 0, current: 0 },
    tags: ['საერთაშ.'], progress: 0, parent: null, hasChildren: false,
    desc: 'იურიდიული სამსახურის კომენტარების მოლოდინში.',
    draft: { updated: '2025-12-22', author: 's8', missing: ['ბიუჯეტი', 'KPI სამიზნე', 'Stakeholders'] },
  },
  {
    uid: 'FAC-2026-0035', title: 'ბიზნეს ანალიტიკის სერტიფიკატის პროგრამა',
    space: 'FAC.BIZ', status: 'draft', priority: 'med',
    owner: 's9', curator: 'u4', stakeholders: ['s8'],
    start: '2026-05-01', end: '2026-10-30',
    budget: 9500, spent: 0,
    kpi: { label: 'ჩარიცხული მსმენელი', base: 0, target: 40, current: 0 },
    tags: ['სწავლება', 'სერტიფიკატი'], progress: 0, parent: null, hasChildren: false,
    desc: 'მოდულების სტრუქტურა შეთანხმებულია; სილაბუსები ივსება.',
    draft: { updated: '2026-01-12', author: 's9', missing: [] },
  },
  {
    uid: 'ADM-2026-0021', title: 'აუდიტორიების ტექნიკური აღჭურვა — ეტაპი I',
    space: 'ADM', status: 'pending', priority: 'med',
    owner: 'u1', curator: 'u1', stakeholders: ['u4'],
    start: '2026-02-01', end: '2026-05-30',
    budget: 24000, spent: 0,
    kpi: { label: 'აღჭურვილი აუდიტორია', base: 0, target: 10, current: 0 },
    tags: ['ინფრასტრუქტ.'], progress: 0, parent: null, hasChildren: false,
    desc: 'დამტკიცებულია, შესრულების დაწყების მოლოდინში — მიმწოდებელი შერჩეულია.',
  },
  {
    uid: 'FAC-2026-0024', title: 'ზაფხულის სკოლა — Applied Statistics',
    space: 'FAC.BIZ', status: 'pending', priority: 'high',
    owner: 's8', curator: 'u4', stakeholders: ['u3', 's9'],
    start: '2026-06-15', end: '2026-07-30',
    budget: 16500, spent: 0,
    kpi: { label: 'მონაწილე', base: 0, target: 60, current: 0 },
    tags: ['სწავლება', 'ზაფხული'], progress: 0, parent: null, hasChildren: false,
    desc: 'პროგრამა დამტკიცდა; რეგისტრაცია გაიხსნება აპრილში.',
  },
  {
    uid: 'RES-2026-0019', title: 'კვლევითი ლაბორატორიის დაფუძნება — HCI',
    space: 'RES', status: 'pending', priority: 'med',
    owner: 'u6', curator: 'u1', stakeholders: ['u2', 'u4'],
    start: '2026-03-10', end: '2026-08-15',
    budget: 31000, spent: 0,
    kpi: { label: 'დასაქმებული მკვლევარი', base: 0, target: 4, current: 0 },
    tags: ['კვლევა', 'HCI'], progress: 0, parent: null, hasChildren: false,
    desc: 'ბრძანება გამოცემულია, ფართის გადაცემის მოლოდინში.',
  },
  {
    uid: 'FAC-2026-0031', title: 'სამაგისტრო პროგრამის ბიუჯეტის ცვლილება',
    space: 'FAC.CS', status: 'pending_cr', priority: 'high',
    owner: 'u2', curator: 'u4', stakeholders: ['u1', 'u3'],
    start: '2026-01-15', end: '2026-04-30',
    budget: 28000, spent: 9800,
    kpi: { label: 'გადახედილი მუხლი', base: 0, target: 9, current: 4 },
    tags: ['ბიუჯეტი', 'CR'], progress: 44, parent: null, hasChildren: false,
    desc: 'ბიუჯეტის +18% ზრდის მოთხოვნა კურატორთან განხილვის ეტაპზეა.',
  },
  {
    uid: 'ADM-2026-0014', title: 'HR პროცესების ავტომატიზაცია',
    space: 'ADM', status: 'pending_cr', priority: 'med',
    owner: 'u3', curator: 'u1', stakeholders: ['u4'],
    start: '2025-12-01', end: '2026-05-20',
    budget: 19000, spent: 7600,
    kpi: { label: 'ავტომატიზ. პროცესი', base: 0, target: 14, current: 6 },
    tags: ['HR', 'IT'], progress: 40, parent: null, hasChildren: false,
    desc: 'ვადის 6 კვირით გახანგრძლივების მოთხოვნა შეტანილია.',
  },
  {
    uid: 'RES-2026-0025', title: 'გამოქვეყნების ღია წვდომის ფონდი',
    space: 'RES', status: 'pending_cr', priority: 'low',
    owner: 'u6', curator: 'u1', stakeholders: ['u2'],
    start: '2026-01-05', end: '2026-06-30',
    budget: 9000, spent: 2100,
    kpi: { label: 'დაფინანსებული სტატია', base: 0, target: 12, current: 3 },
    tags: ['პუბლიკაცია', 'ფონდი'], progress: 25, parent: null, hasChildren: false,
    desc: 'KPI სამიზნის შემცირების მოთხოვნა — 12-დან 8-მდე.',
  },
  {
    uid: 'ADM-2026-0009', title: 'შიდა კონტროლის სახელმძღვანელო',
    space: 'ADM', status: 'pending_review', priority: 'med',
    owner: 'u1', curator: 'u1', stakeholders: ['u3'],
    start: '2025-11-20', end: '2026-02-10',
    budget: 3400, spent: 3200,
    kpi: { label: 'დამტკიცებული თავი', base: 0, target: 9, current: 9 },
    tags: ['რეგულაცია'], progress: 100, parent: null, hasChildren: false,
    desc: 'დოკუმენტი დასრულებულია — რექტორატის დამტკიცების მოლოდინში.',
  },
  {
    uid: 'FAC-2026-0018', title: 'პრაქტიკის მემორანდუმები — ბიზნეს პარტნიორები',
    space: 'FAC.BIZ', status: 'suspended', priority: 'med',
    owner: 'u2', curator: 'u4', stakeholders: ['u3', 's9'],
    start: '2025-10-01', end: '2026-04-15',
    budget: 5200, spent: 1400,
    kpi: { label: 'ხელმოწერილი მემორანდუმი', base: 0, target: 12, current: 3 },
    tags: ['პარტნიორობა'], progress: 25, parent: null, hasChildren: false,
    desc: 'შეჩერდა იურიდიული ფორმის შეთანხმებამდე.',
  },
  {
    uid: 'RES-2026-0011', title: 'ეთიკის კომისიის ნებართვა — ველზე კვლევა',
    space: 'RES', status: 'suspended', priority: 'high',
    owner: 'u6', curator: 'u1', stakeholders: ['u5'],
    start: '2025-12-05', end: '2026-03-31',
    budget: 7800, spent: 900,
    kpi: { label: 'გამოკითხული რესპონდენტი', base: 0, target: 300, current: 0 },
    tags: ['კვლევა', 'ეთიკა'], progress: 8, parent: null, hasChildren: false,
    desc: 'ველზე მუშაობა შეჩერებულია ეთიკის კომისიის დასკვნამდე.',
  },
  {
    uid: 'FAC-2026-0027', title: 'ონლაინ კურსების პლატფორმის მიგრაცია',
    space: 'FAC.CS', status: 'suspended', priority: 'low',
    owner: 'u2', curator: 'u4', stakeholders: ['u6'],
    start: '2026-01-20', end: '2026-07-10',
    budget: 13500, spent: 2600,
    kpi: { label: 'მიგრირებული კურსი', base: 0, target: 40, current: 6 },
    tags: ['IT', 'სწავლება'], progress: 15, parent: null, hasChildren: false,
    desc: 'შეჩერდა ლიცენზიის ბიუჯეტის დაზუსტებამდე.',
  },
];

// --- Helpers ---
function isGroupId(id){ return typeof id === 'string' && id.startsWith('g-'); }
function groupById(id){ return GROUPS.find(g=>g.id===id); }
function groupMembers(g){
  if (!g) return [];
  if (g.dynamic) return [...USERS.map(u=>u.id), ...(window.UTMS_ORG_STAFF||[]).map(u=>u.id)];
  return g.members || [];
}
// ჯგუფები იშლება პირებად — „ჩემი ამოცანები“ და წვდომის შემოწმებისთვის
function stakeholderIds(t){ return [...new Set((t.stakeholders||[]).flatMap(id => isGroupId(id) ? groupMembers(groupById(id)) : [id]))]; }
function involves(t, uid){ return t.owner===uid || t.curator===uid || stakeholderIds(t).includes(uid); }
function userById(id){
  const u = USERS.find(u=>u.id===id) || (window.UTMS_ORG_STAFF||[]).find(u=>u.id===id);
  if (u) return u;
  const g = isGroupId(id) && groupById(id);
  return g ? { id: g.id, name: g.name, initials: g.ab, color: g.color, group: true } : undefined;
}
// Departments involved in a ticket. Multi-dept tickets carry `departments:[{id,lead}]`;
// single-dept tickets fall back to their home space + owner.
function departmentsOf(t){
  if (t.departments && t.departments.length) return t.departments;
  return [{ id: t.space, lead: t.owner }];
}
function spaceById(id){ return SPACES.find(s=>s.id===id); }
// Cross-Space (matrix accountability, spec §9 / BR-06): a sub-task whose Owner sits in a
// different Space than its parent. The parent's Curator is inherited; the sub-task Owner's
// line manager is appended to stakeholders as a read-only Consulted/Informed party.
function parentOf(t){ return t.parent ? TASKS.find(x=>x.uid===t.parent) : null; }
function isCrossSpace(t){ const p = parentOf(t); return !!(p && p.space !== t.space); }
function statusOf(t){ if (t.status === 'draft' && window.isQuickDraft && window.isQuickDraft(t)) return { ...STATUS_META.draft, label: 'დრაფტი', en: 'AI draft' }; return STATUS_META[t.status]; }
function fmtMoney(n){ return '₾ ' + n.toLocaleString('en-US'); }
function pct(n,d){ if(!d) return 0; return Math.round((n/d)*100); }
// KPI progress per spec §P-05: progress% = (current − base) / (target − base) × 100
function kpiProgress(kpi){
  const denom = (kpi.target - kpi.base);
  if(!denom) return 0;
  return Math.max(0, Math.min(100, Math.round(((kpi.current - kpi.base)/denom)*100)));
}
// Traffic Lights per spec §P-05: green >70%, yellow 30–70%, red <30%
function kpiLight(p){ return p > 70 ? 'var(--green)' : p >= 30 ? 'var(--amber)' : 'var(--rose)'; }

// Date arithmetic for Gantt — assume window: Oct 2025 → Mar 2026 (6 months)
const GANTT_START = new Date('2025-10-01');
const GANTT_END = new Date('2026-03-31');
const GANTT_TODAY = new Date('2026-01-14');
function dateToPct(d){
  const t = new Date(d).getTime();
  const span = GANTT_END.getTime() - GANTT_START.getTime();
  return Math.max(0, Math.min(100, ((t - GANTT_START.getTime())/span)*100));
}

// --- Roles & edit permissions (spec §3 RBAC matrix) -------------------------
// scope: 'all' | 'own' | 'draft' | false  → which tickets the role may edit at all.
const ROLE_PERMS = {
  Administrator: { key:'Administrator', label:'ადმინისტრატორი', short:'ადმინი', scope:'all',
    addSub:true, addKpi:true, remove:true,
    note:'რედაქტირება, ჩანაწერების დამატება და წაშლა ყველა ამოცანაზე.' },
  Author: { key:'Author', label:'ავტორი', short:'ავტორი', scope:'draft',
    addSub:true, addKpi:true, remove:true,
    note:'სრული რედაქტირება მხოლოდ საკუთარ დრაფტებზე — დამტკიცებამდე.' },
  Owner: { key:'Owner', label:'ძირ. შემსრულებელი', short:'Owner', scope:'own',
    addSub:false, addKpi:true, remove:false,
    note:'მონაცემთა შეყვანა და KPI ფიქსაცია საკუთარ ამოცანებზე. ქვეამოცანის შექმნა — არა.' },
  Head: { key:'Head', label:'სამსახურის უფროსი / დეკანი', short:'უფროსი', scope:false,
    addSub:false, addKpi:false, remove:false,
    note:'დაქვემდებარებულთა დრაფტებისა და ამოცანების ხილვა — რედაქტირების გარეშე.' },
  Curator: { key:'Curator', label:'კურატორი', short:'კურატორი', scope:false,
    addSub:false, addKpi:false, remove:false,
    note:'ვერიფიკაცია, CR-ის განხილვა და დამტკიცება — პირდაპირი რედაქტირების გარეშე.' },
  Stakeholder: { key:'Stakeholder', label:'ჩართული მხარე', short:'Read-only', scope:false,
    addSub:false, addKpi:false, remove:false,
    note:'გაცნობის რეჟიმი და კომენტარი — რედაქტირების უფლების გარეშე.' },
};
const ROLE_ORDER = ['Administrator','Head','Author','Owner','Curator','Stakeholder'];

// --- ახალი მომხმარებლის სტანდარტული პარამეტრები + როლზე დამოკიდებული დეშბორდი ---
// persona: პროტოტიპში ვის სახელით ჩანს დეშბორდი როლის გადართვისას.
const USER_STD_PREFS = { lang:'ka', start:'dashboard', dateFmt:'dmy', tz:'Asia/Tbilisi', inapp:true, digest:true, push:false, mentions:true };
const ROLE_DEFAULTS = {
  Administrator:{ persona:'u1', dash:'admin',   scope:'system', push:true },
  Head:         { persona:'s7', dash:'head',    scope:'subordinates' },
  Curator:      { persona:'u4', dash:'curator', scope:'curated', push:true },
  Author:       { persona:'u2', dash:'myday',   scope:'own' },
  Owner:        { persona:'u6', dash:'myday',   scope:'own' },
  Stakeholder:  { persona:'u5', dash:'lean',    scope:'own', digest:false },
};
const SCOPE_META = {
  system:       { label:'მთელი სისტემა', desc:'ყველა სამუშაო სივრცე, მომხმარებელი და სისტემური სერვისი' },
  curated:      { label:'ჩემი კურაციის გუნდი', desc:'მხოლოდ ამოცანები, სადაც კურატორი ხარ, მათი შემსრულებლები და შენი საკუთარი მონაცემები' },
  subordinates: { label:'დაქვემდებარებული ერთეული', desc:'დაქვემდებარებულთა ყველა დრაფტი და ამოცანები, სადაც ისინი ძირ. განმახორციელებელი ან ჩართული მხარეა' },
  own:          { label:'ჩემი სამუშაო', desc:'ამოცანები, სადაც შემსრულებელი, კურატორი ან ჩართული მხარე ხარ' },
};
function roleDefaultsOf(role){ return ROLE_DEFAULTS[role] || ROLE_DEFAULTS.Stakeholder; }
function defaultPrefsFor(role){
  const d = roleDefaultsOf(role);
  return { ...USER_STD_PREFS, push: d.push ?? USER_STD_PREFS.push, digest: d.digest ?? USER_STD_PREFS.digest, dash: d.dash, scope: d.scope };
}
function permsOf(role){ return ROLE_PERMS[role] || ROLE_PERMS.Stakeholder; }
function canEditTask(role, userId, t){
  const p = permsOf(role);
  if (!p.scope || !t) return false;
  if (p.scope === 'all') return true;
  if (p.scope === 'own') return t.owner === userId;
  if (p.scope === 'draft') return t.status === 'draft' && t.owner === userId;
  return false;
}
// why the current role may not touch this ticket — shown in the locked banner
function editDenyReason(role, userId, t){
  const p = permsOf(role);
  if (!p.scope) return p.note;
  if (p.scope === 'own') return 'რედაქტირება შეუძლია მხოლოდ ამოცანის შემსრულებელს.';
  if (p.scope === 'draft') return 'ავტორი არედაქტირებს მხოლოდ საკუთარ დრაფტს — დამტკიცების შემდეგ ჩაკეტილია.';
  return p.note;
}

// --- AI თიქეთების უფლებები -------------------------------------------------
// ადმინი ნიშნავს მენეჯერს და უწერს: საიდან შეუძლია ბონდით AI თიქეთის შექმნა (src) და ვისთვის (to).
// მართავს მხოლოდ Administrator (პარამეტრები › მომხმარებლები › AI თიქეთები).
// to: 'u:<id>' პირი · 'g:<id>' ჯგუფი · 'd:<ერთეული>' დეპარტამენტი · '*' ყველა.
// Administrator-ს ყოველთვის სრული უფლება აქვს — აქ არ ინახება.
const AI_SOURCES = [
  { k: 'chat',   label: 'ჩატი',              icon: 'msg' },
  { k: 'voice',  label: 'ვოისი',             icon: 'play' },
  { k: 'call',   label: 'ზარი',              icon: 'clock' },
  { k: 'detail', label: 'თიქეთის დეტალური', icon: 'list' },
  { k: 'conv',   label: 'ხმოვანი საუბარი',   icon: 'waves' },
];
const AI_POLICY = {
  u4: { src: ['chat', 'voice', 'call', 'detail', 'conv'], to: ['d:კომპ. მეცნ. ფაკულტეტი', 'u:u5'] },
  u6: { src: ['voice', 'detail'], to: ['d:კვლევითი ცენტრი'] },
};
const aiPeople = () => [...USERS.map(u => ({ ...u, ...((window.UTMS_USER_META || {})[u.id] || {}) })), ...(window.UTMS_ORG_STAFF || [])];
function deptOf(uid){ const u = aiPeople().find(x => x.id === uid); return u ? u.dept : undefined; }
function aiIsAdmin(uid){ const u = aiPeople().find(x => x.id === uid); return !!u && u.role === 'Administrator'; }
function aiIsCreator(uid){ return aiIsAdmin(uid) || !!AI_POLICY[uid]; }
// which rule lets `creator` create for `target` (null → not allowed)
function aiRuleFor(creator, target){
  if (aiIsAdmin(creator)) return '*';
  const rules = (AI_POLICY[creator] || {}).to; if (!rules) return null;
  if (creator === target) return 'self';
  return rules.find(r => r === '*' || r === 'u:' + target
    || (r.startsWith('g:') && groupMembers(groupById(r.slice(2)) || { members: [] }).includes(target))
    || (r.startsWith('d:') && deptOf(target) === r.slice(2))) || null;
}
// may `creator` create AI tickets from this source ('chat'|'voice'|'call'|'detail'|'conv')?
function aiCanSrc(creator, src){ return aiIsAdmin(creator) || ((AI_POLICY[creator] || {}).src || []).includes(src); }
function aiCanCreate(creator, targets){ return [].concat(targets).filter(Boolean).every(t => !!aiRuleFor(creator, t)); }
function aiRuleLabel(r){
  if (r === '*') return 'ყველა თანამშრომელი';
  if (r.startsWith('u:')) { const u = userById(r.slice(2)); return u ? u.name : r; }
  if (r.startsWith('g:')) { const g = groupById(r.slice(2)); return g ? g.name : r; }
  return r.slice(2);
}
// everyone a creator may target (expanded)
function aiReach(creator){
  if (!aiIsCreator(creator)) return [];
  return aiPeople().filter(u => u.id !== creator && aiRuleFor(creator, u.id)).map(u => u.id);
}

const ROLE_KA = { Administrator: 'ადმინისტრატორი', Owner: 'შემსრულებელი', Curator: 'კურატორი', Stakeholder: 'ჩართული მხარე' };
const roleKa = (r) => ROLE_KA[r] || r;
Object.assign(window, {
  roleKa, UTMS_ROLE_KA: ROLE_KA,
  UTMS_USERS: USERS, UTMS_GROUPS: GROUPS, isGroupId, groupById, groupMembers, stakeholderIds, involves, UTMS_SPACES: SPACES, UTMS_TASKS: TASKS, UTMS_STATUS: STATUS_META,
  userById, spaceById, statusOf, departmentsOf, fmtMoney, pct, kpiProgress, kpiLight, dateToPct,
  parentOf, isCrossSpace,
  GANTT_START, GANTT_END, GANTT_TODAY,
  UTMS_ROLE_PERMS: ROLE_PERMS, UTMS_ROLE_ORDER: ROLE_ORDER, permsOf, canEditTask, editDenyReason,
  UTMS_AI_POLICY: AI_POLICY, UTMS_AI_SOURCES: AI_SOURCES, deptOf, aiIsAdmin, aiIsCreator, aiCanSrc, aiRuleFor, aiCanCreate, aiRuleLabel, aiReach,
  UTMS_STD_PREFS: USER_STD_PREFS, UTMS_ROLE_DEFAULTS: ROLE_DEFAULTS, UTMS_SCOPE_META: SCOPE_META, roleDefaultsOf, defaultPrefsFor,
});
