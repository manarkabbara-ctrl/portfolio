/**
 * لوحة متابعة بيانات المفصولين – محافظة حمص
 * معالجة محلية لملفات Excel داخل المتصفح
 */

'use strict';

// ============================================
// الحالة العامة
// ============================================
const state = {
  rawRows: [],
  normalizedData: [],
  filteredData: [],
  columnMap: {},
  filters: {},
  privacyMode: true,
  lastAnalysisDate: null,
  chartInstances: {},
  tableInstance: null,
  missingColumns: [],
};

// أسماء الأعمدة المتوقعة مع بدائل محتملة
const COLUMN_DEFINITIONS = {
  serial: ['م', 'م.', 'ت'],
  id: ['ID', 'id', 'Id', 'الرقم'],
  ministry: ['الوزارة'],
  directorate: ['المديريه التي تتبع للوزارة', 'المديرية التي تتبع للوزارة', 'المديرية'],
  governorate: ['المحافظة'],
  fullName: ['الاسم الثلاثي', 'الاسم'],
  motherName: ['اسم الأم والكنيه', 'اسم الأم والكنية'],
  gender: ['الجنس'],
  birthDate: ['تاريخ الولاده', 'تاريخ الولادة'],
  nationalId: ['الرقم الوطني', 'الرقم الوطني '],
  phone: ['رقم التواصل', 'رقم التواصل '],
  email: ['الايميل', 'الإيميل', 'البريد الإلكتروني'],
  employmentType: ['مثبت أو متعاقد ( بالدوله سابقاً)', 'مثبت أو متعاقد (بالدولة سابقاً)', 'مثبت أو متعاقد'],
  appointmentDecision: ['رقم قرار التعين', 'رقم قرار التعيين'],
  appointmentDate: ['تاريخ قرار التعيين'],
  previousJob: ['الوظيفه التي كان يشغلها قبل الترك', 'الوظيفة التي كان يشغلها قبل الترك'],
  leaveDate: ['تاريخ ترك العمل الفعلي'],
  hasTerminationDecision: ['هل يوجد قرار لإنهاء الخدمة', 'هل يوجد قرار لانهاء الخدمة'],
  terminationDecisionNumber: ['رقم قرار إنهاء الخدمه إن وجد', 'رقم قرار إنهاء الخدمة إن وجد'],
  terminationDecisionDate: ['تاريخ قرار إنهاء الخدمه إن وجد', 'تاريخ قرار إنهاء الخدمة إن وجد'],
  lastSalaryDate: ['تاريخ آخر راتب'],
  inStateRecords: ['هل هو موجود في سجلات العاملين في الدولة'],
  stateRecordId: ['الرقم الذاتي في (السجل العام للعاملين في الدوله)', 'الرقم الذاتي'],
  education: ['التحصيل العلمي الحالي'],
  college: ['الكليه - المعهد', 'الكلية - المعهد'],
  specialty: ['الاختصاص'],
  contractedAfter: ['هل تم التعاقد معك بعد التحرير'],
  notes: ['ملاحظات'],
};

const KEY_COLUMNS = ['ministry', 'fullName', 'gender', 'nationalId'];

const MISSING_VALUES = new Set([
  '', '-', '0', 'لا يوجد', 'لايوجد', 'ــــــــــ', '—', '–', 'n/a', 'N/A', 'null', 'undefined',
]);

const AGE_GROUPS = ['أقل من 30', '30 - 39', '40 - 49', '50 - 59', '60+'];

const CHART_COLORS = {
  navy: '#0B1F3A',
  teal: '#0F766E',
  tealLight: '#14b8a6',
  gold: '#D4AF37',
  palette: ['#0F766E', '#0B1F3A', '#D4AF37', '#14b8a6', '#1e40af', '#7c3aed', '#dc2626', '#f59e0b', '#64748b', '#0891b2'],
};

// ============================================
// أدوات مساعدة
// ============================================

/** تطبيع النص العربي */
function normalizeArabic(text) {
  if (text == null) return '';
  return String(text).trim().replace(/\s+/g, ' ');
}

/** التحقق من القيم الفارغة أو غير الصالحة */
function isMissing(value) {
  if (value == null) return true;
  const normalized = normalizeArabic(value).toLowerCase();
  return MISSING_VALUES.has(normalized) || normalized === '';
}

/** التحقق من القيم النائبة (مثل "-" أو "لا يوجد") */
function isPlaceholder(value) {
  if (value == null || value === '') return false;
  return MISSING_VALUES.has(normalizeArabic(value).toLowerCase());
}

/** تحويل تاريخ Excel الرقمي إلى Date */
function convertExcelDate(value) {
  if (isMissing(value)) return null;

  if (value instanceof Date && !isNaN(value.getTime())) {
    return value;
  }

  if (typeof value === 'number' && !isNaN(value)) {
    if (value > 1000 && value < 100000) {
      const parsed = typeof XLSX !== 'undefined' && XLSX.SSF?.parse_date_code
        ? XLSX.SSF.parse_date_code(value)
        : null;
      if (parsed) {
        return new Date(parsed.y, parsed.m - 1, parsed.d);
      }
      const utcDays = Math.floor(value - 25569);
      return new Date(utcDays * 86400 * 1000);
    }
  }

  if (typeof value === 'string') {
    const str = normalizeArabic(value);
    const parts = str.match(/^(\d{1,4})[\/\-.\s](\d{1,2})[\/\-.\s](\d{1,4})$/);
    if (parts) {
      let y = parseInt(parts[1], 10);
      let m = parseInt(parts[2], 10);
      let d = parseInt(parts[3], 10);
      if (parts[1].length <= 2) {
        d = parseInt(parts[1], 10);
        m = parseInt(parts[2], 10);
        y = parseInt(parts[3], 10);
      }
      const date = new Date(y, m - 1, d);
      if (!isNaN(date.getTime())) return date;
    }
    const fallback = new Date(str);
    if (!isNaN(fallback.getTime())) return fallback;
  }

  return null;
}

/** تنسيق التاريخ للعرض */
function formatDate(date) {
  if (!date || isNaN(date.getTime())) return '—';
  const d = date.getDate().toString().padStart(2, '0');
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

/** حساب العمر من تاريخ الميلاد */
function calculateAge(birthDate) {
  if (!birthDate || isNaN(birthDate.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age >= 0 && age < 150 ? age : null;
}

/** تحديد الفئة العمرية */
function getAgeGroup(age) {
  if (age == null) return 'غير محدد';
  if (age < 30) return 'أقل من 30';
  if (age < 40) return '30 - 39';
  if (age < 50) return '40 - 49';
  if (age < 60) return '50 - 59';
  return '60+';
}

/** إخفاء البيانات الحساسة */
function maskSensitiveValue(value, type) {
  if (isMissing(value)) return '—';
  const str = normalizeArabic(value).replace(/\s/g, '');
  if (state.privacyMode) {
    if (type === 'nationalId') {
      const visible = str.slice(-4);
      return '*'.repeat(Math.max(0, str.length - 4)) + visible;
    }
    if (type === 'phone') {
      const digits = str.replace(/\D/g, '');
      const visible = digits.slice(-3);
      return '*'.repeat(Math.max(0, digits.length - 3)) + visible;
    }
  }
  return normalizeArabic(value);
}

/** تطبيع الجنس */
function normalizeGender(value) {
  if (isMissing(value)) return 'غير محدد';
  const v = normalizeArabic(value).toLowerCase();
  if (v.includes('ذكر') || v === 'm' || v === 'male') return 'ذكر';
  if (v.includes('أنث') || v.includes('انث') || v === 'f' || v === 'female') return 'أنثى';
  return normalizeArabic(value);
}

/** تطبيع نوع التوظيف */
function normalizeEmploymentType(value) {
  if (isMissing(value)) return 'غير محدد';
  const v = normalizeArabic(value).toLowerCase();
  if (v.includes('مثبت')) return 'مثبت';
  if (v.includes('متعاقد')) return 'متعاقد';
  return normalizeArabic(value);
}

/** تطبيع إجابة نعم/لا */
function normalizeYesNo(value) {
  if (isMissing(value)) return 'غير محدد';
  const v = normalizeArabic(value).toLowerCase();
  if (v.includes('نعم') || v === 'yes' || v === '1') return 'نعم';
  if (v.includes('لا') || v === 'no' || v === '0') return 'لا';
  return normalizeArabic(value);
}

/** عرض تنبيه */
function showAlert(message, type = 'warning', duration = 6000) {
  const container = document.getElementById('alert-container');
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;
  container.appendChild(alert);
  setTimeout(() => alert.remove(), duration);
}

/** عد التكرارات */
function countBy(data, keyFn) {
  const counts = {};
  data.forEach((row) => {
    const key = keyFn(row);
    if (!isMissing(key) && key !== 'غير محدد') {
      counts[key] = (counts[key] || 0) + 1;
    }
  });
  return counts;
}

/** أعلى N عناصر */
function topN(counts, n = 10) {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}

// ============================================
// قراءة ومعالجة Excel
// ============================================

/** البحث عن ورقة البيانات المناسبة */
function findTargetSheet(workbook) {
  const targetName = 'البيانات المطلوبة';
  const exact = workbook.SheetNames.find((n) => normalizeArabic(n) === targetName);
  if (exact) return exact;

  for (const name of workbook.SheetNames) {
    const sheet = workbook.Sheets[name];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    if (rows.length >= 3) {
      const hasData = rows.slice(2).some((row) =>
        row.some((cell) => !isMissing(cell))
      );
      if (hasData) return name;
    }
  }
  return null;
}

/** قراءة ملف Excel */
async function readExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const sheetName = findTargetSheet(workbook);

        if (!sheetName) {
          reject(new Error('NO_SHEET'));
          return;
        }

        const sheet = workbook.Sheets[sheetName];
        const rawArray = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        if (rawArray.length < 2) {
          reject(new Error('NO_HEADERS'));
          return;
        }

        resolve({ rawArray, sheetName });
      } catch {
        reject(new Error('READ_ERROR'));
      }
    };
    reader.onerror = () => reject(new Error('READ_ERROR'));
    reader.readAsArrayBuffer(file);
  });
}

/** اكتشاف الأعمدة من صف العناوين */
function detectColumns(headerRow) {
  const map = {};
  const normalizedHeaders = headerRow.map((h) => normalizeArabic(h));

  let startCol = 0;
  if (normalizedHeaders.length > 0 && isMissing(normalizedHeaders[0])) {
    startCol = 1;
  }

  const matchHeader = (header, alias) => {
    const normAlias = normalizeArabic(alias);
    if (header === normAlias) return true;
    if (header.includes(normAlias)) return true;
    return false;
  };

  for (const [key, aliases] of Object.entries(COLUMN_DEFINITIONS)) {
    for (let i = startCol; i < normalizedHeaders.length; i++) {
      const header = normalizedHeaders[i];
      if (isMissing(header)) continue;
      const matched = aliases.some((alias) => matchHeader(header, alias));
      if (matched) {
        map[key] = i;
        break;
      }
    }
  }

  return map;
}

/** تطبيع الصفوف إلى كائنات */
function normalizeRows(rawArray) {
  const headerRowIndex = 1;
  if (rawArray.length <= headerRowIndex) return [];

  const headerRow = rawArray[headerRowIndex];
  const columnMap = detectColumns(headerRow);
  state.columnMap = columnMap;

  const missing = KEY_COLUMNS.filter((k) => columnMap[k] == null);
  state.missingColumns = missing;

  const dataRows = rawArray.slice(headerRowIndex + 1);
  const normalized = [];

  dataRows.forEach((row, idx) => {
    const getVal = (key) => {
      const colIdx = columnMap[key];
      if (colIdx == null) return '';
      return row[colIdx] != null ? row[colIdx] : '';
    };

    const birthRaw = getVal('birthDate');
    const birthDate = convertExcelDate(birthRaw);
    const age = calculateAge(birthDate);
    const birthInvalid = !isMissing(birthRaw) && birthDate == null;

    const record = {
      _index: idx,
      serial: normalizeArabic(getVal('serial')),
      id: normalizeArabic(getVal('id')),
      ministry: normalizeArabic(getVal('ministry')) || 'غير محدد',
      directorate: normalizeArabic(getVal('directorate')) || 'غير محدد',
      governorate: normalizeArabic(getVal('governorate')),
      fullName: normalizeArabic(getVal('fullName')),
      motherName: normalizeArabic(getVal('motherName')),
      gender: normalizeGender(getVal('gender')),
      birthDate,
      birthDateRaw: normalizeArabic(birthRaw),
      birthInvalid,
      age,
      ageGroup: getAgeGroup(age),
      nationalId: normalizeArabic(getVal('nationalId')),
      phone: normalizeArabic(getVal('phone')),
      email: normalizeArabic(getVal('email')),
      employmentType: normalizeEmploymentType(getVal('employmentType')),
      hasTerminationDecision: normalizeYesNo(getVal('hasTerminationDecision')),
      education: normalizeArabic(getVal('education')) || 'غير محدد',
      specialty: normalizeArabic(getVal('specialty')),
      notes: normalizeArabic(getVal('notes')),
      hasPlaceholder: [
        getVal('nationalId'), getVal('phone'), getVal('gender'),
        getVal('fullName'), getVal('motherName'), getVal('birthDate'),
      ].some(isPlaceholder),
    };

    const hasAnyData = Object.entries(record).some(([k, v]) => {
      if (k.startsWith('_') || k === 'birthDate') return false;
      return !isMissing(v) && v !== 'غير محدد';
    });

    if (hasAnyData) {
      normalized.push(record);
    }
  });

  return normalized;
}

// ============================================
// KPIs
// ============================================

/** حساب المؤشرات الرئيسية */
function calculateKPIs(data) {
  const total = data.length;
  const ministries = new Set(data.map((r) => r.ministry).filter((v) => !isMissing(v) && v !== 'غير محدد'));
  const directorates = new Set(data.map((r) => r.directorate).filter((v) => !isMissing(v) && v !== 'غير محدد'));
  const males = data.filter((r) => r.gender === 'ذكر').length;
  const females = data.filter((r) => r.gender === 'أنثى').length;

  const fixed = data.filter((r) => r.employmentType === 'مثبت').length;
  const contracted = data.filter((r) => r.employmentType === 'متعاقد').length;

  return {
    total,
    ministries: ministries.size,
    directorates: directorates.size,
    males,
    females,
    fixed,
    contracted,
  };
}

// ============================================
// الفلاتر
// ============================================

/** بناء خيارات الفلاتر */
function buildFilters(data) {
  const unique = (key) => {
    const values = [...new Set(data.map((r) => r[key]).filter((v) => !isMissing(v) && v !== 'غير محدد'))];
    return values.sort((a, b) => a.localeCompare(b, 'ar'));
  };

  return {
    ministry: unique('ministry'),
    directorate: unique('directorate'),
    gender: ['ذكر', 'أنثى', 'غير محدد'],
    education: unique('education'),
    employmentType: ['مثبت', 'متعاقد', 'غير محدد'],
    ageGroup: [...AGE_GROUPS, 'غير محدد'],
    hasNationalId: ['نعم', 'لا'],
    hasPhone: ['نعم', 'لا'],
    hasTermination: ['نعم', 'لا', 'غير محدد'],
  };
}

/** تطبيق الفلاتر */
function applyFilters(data, filters) {
  return data.filter((row) => {
    if (filters.ministry && row.ministry !== filters.ministry) return false;
    if (filters.directorate && row.directorate !== filters.directorate) return false;
    if (filters.gender && row.gender !== filters.gender) return false;
    if (filters.education && row.education !== filters.education) return false;
    if (filters.employmentType && row.employmentType !== filters.employmentType) return false;
    if (filters.ageGroup && row.ageGroup !== filters.ageGroup) return false;

    if (filters.hasNationalId === 'نعم' && isMissing(row.nationalId)) return false;
    if (filters.hasNationalId === 'لا' && !isMissing(row.nationalId)) return false;

    if (filters.hasPhone === 'نعم' && isMissing(row.phone)) return false;
    if (filters.hasPhone === 'لا' && !isMissing(row.phone)) return false;

    if (filters.hasTermination && row.hasTerminationDecision !== filters.hasTermination) return false;

    return true;
  });
}

/** عرض عناصر الفلاتر */
function renderFiltersUI(filterOptions) {
  const container = document.getElementById('filters-grid');
  const filterDefs = [
    { key: 'ministry', label: 'الوزارة' },
    { key: 'directorate', label: 'المديريه التي تتبع للوزارة' },
    { key: 'gender', label: 'الجنس' },
    { key: 'education', label: 'التحصيل العلمي الحالي' },
    { key: 'employmentType', label: 'مثبت أو متعاقد' },
    { key: 'ageGroup', label: 'الفئة العمرية' },
    { key: 'hasNationalId', label: 'وجود الرقم الوطني' },
    { key: 'hasPhone', label: 'وجود رقم التواصل' },
    { key: 'hasTermination', label: 'وجود قرار إنهاء الخدمة' },
  ];

  container.innerHTML = filterDefs.map(({ key, label }) => {
    const options = filterOptions[key] || [];
    return `
      <div class="filter-group">
        <label for="filter-${key}">${label}</label>
        <select id="filter-${key}" data-filter="${key}">
          <option value="">الكل</option>
          ${options.map((o) => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`).join('')}
        </select>
      </div>`;
  }).join('');

  container.querySelectorAll('select').forEach((select) => {
    select.addEventListener('change', onFilterChange);
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function onFilterChange() {
  const filters = {};
  document.querySelectorAll('[data-filter]').forEach((el) => {
    if (el.value) filters[el.dataset.filter] = el.value;
  });
  state.filters = filters;
  state.filteredData = applyFilters(state.normalizedData, filters);
  refreshDashboard();
}

function resetFilters() {
  state.filters = {};
  document.querySelectorAll('[data-filter]').forEach((el) => { el.value = ''; });
  state.filteredData = [...state.normalizedData];
  refreshDashboard();
}

// ============================================
// العرض
// ============================================

/** عرض بطاقات KPI */
function renderKPIs(kpis) {
  const cards = [
    { label: 'إجمالي السجلات', value: kpis.total, accent: '' },
    { label: 'عدد الوزارات', value: kpis.ministries, accent: 'gold-accent' },
    { label: 'عدد المديريات', value: kpis.directorates, accent: 'gold-accent' },
    { label: 'الذكور', value: kpis.males, accent: '' },
    { label: 'الإناث', value: kpis.females, accent: '' },
    { label: 'مثبت', value: kpis.fixed, accent: '' },
    { label: 'متعاقد', value: kpis.contracted, accent: '' },
  ];

  document.getElementById('kpi-grid').innerHTML = cards.map((c) => `
    <div class="kpi-card ${c.accent}">
      <div class="kpi-label">${c.label}</div>
      <div class="kpi-value${c.percent ? ' percent' : ''}">${c.value.toLocaleString('ar-SY')}</div>
    </div>
  `).join('');
}

/** تدمير مخططات Chart.js القديمة */
function destroyCharts() {
  Object.values(state.chartInstances).forEach((chart) => {
    if (chart) chart.destroy();
  });
  state.chartInstances = {};
}

/** إعدادات Chart.js المشتركة */
function getChartDefaults() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        rtl: true,
        labels: { font: { family: 'Segoe UI, Tahoma, Arial, sans-serif' } },
      },
    },
  };
}

/** عرض الرسوم البيانية */
function renderCharts(data) {
  destroyCharts();

  const ministryCounts = topN(countBy(data, (r) => r.ministry), 15);
  createBarChart('chart-ministries', ministryCounts.map(([k]) => k), ministryCounts.map(([, v]) => v), {
    indexAxis: 'y',
    label: 'عدد السجلات',
  });

  const directorateCounts = topN(countBy(data, (r) => r.directorate), 10);
  createBarChart('chart-directorates', directorateCounts.map(([k]) => k), directorateCounts.map(([, v]) => v), {
    label: 'عدد السجلات',
  });

  const genderCounts = countBy(data, (r) => r.gender);
  createDoughnutChart('chart-gender',
    Object.keys(genderCounts),
    Object.values(genderCounts)
  );

  const employmentCounts = countBy(data, (r) => r.employmentType);
  createDoughnutChart('chart-employment',
    Object.keys(employmentCounts),
    Object.values(employmentCounts)
  );

  const educationCounts = countBy(data, (r) => r.education);
  const eduSorted = topN(educationCounts, 12);
  createBarChart('chart-education', eduSorted.map(([k]) => k), eduSorted.map(([, v]) => v), {
    label: 'عدد السجلات',
  });

  const ageCounts = {};
  AGE_GROUPS.forEach((g) => { ageCounts[g] = 0; });
  ageCounts['غير محدد'] = 0;
  data.forEach((r) => { ageCounts[r.ageGroup] = (ageCounts[r.ageGroup] || 0) + 1; });
  createBarChart('chart-age',
    [...AGE_GROUPS, 'غير محدد'],
    [...AGE_GROUPS, 'غير محدد'].map((g) => ageCounts[g] || 0),
    { label: 'عدد السجلات' }
  );

  const terminationCounts = countBy(data, (r) => r.hasTerminationDecision);
  createDoughnutChart('chart-termination',
    Object.keys(terminationCounts).length ? Object.keys(terminationCounts) : ['لا توجد بيانات'],
    Object.values(terminationCounts).length ? Object.values(terminationCounts) : [0]
  );
}

function createBarChart(canvasId, labels, values, options = {}) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  state.chartInstances[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: options.label || '',
        data: values,
        backgroundColor: options.color || CHART_COLORS.teal,
        borderRadius: 4,
      }],
    },
    options: {
      ...getChartDefaults(),
      indexAxis: options.indexAxis || 'x',
      scales: {
        x: { ticks: { font: { size: 11 } } },
        y: { beginAtZero: true, ticks: { stepSize: 1 } },
      },
    },
  });
}

function createDoughnutChart(canvasId, labels, values) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  state.chartInstances[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: CHART_COLORS.palette.slice(0, labels.length),
        borderWidth: 2,
        borderColor: '#fff',
      }],
    },
    options: {
      ...getChartDefaults(),
      plugins: {
        ...getChartDefaults().plugins,
        legend: { position: 'bottom', rtl: true },
      },
    },
  });
}

/** عرض جدول التفاصيل */
function renderTable(data) {
  if (state.tableInstance) {
    state.tableInstance.destroy();
    state.tableInstance = null;
  }

  const tableData = data.map((row) => ({
    serial: row.serial || '—',
    id: row.id || '—',
    ministry: row.ministry,
    directorate: row.directorate,
    fullName: row.fullName || '—',
    gender: row.gender,
    birthDate: formatDate(row.birthDate),
    age: row.age != null ? row.age : '—',
    nationalId: maskSensitiveValue(row.nationalId, 'nationalId'),
    phone: maskSensitiveValue(row.phone, 'phone'),
    employmentType: row.employmentType,
    education: row.education,
    specialty: row.specialty || '—',
    _rawNationalId: row.nationalId,
    _rawPhone: row.phone,
  }));

  state.tableInstance = new Tabulator('#data-table', {
    data: tableData,
    layout: 'fitColumns',
    pagination: true,
    paginationSize: 25,
    paginationSizeSelector: [10, 25, 50, 100],
    paginationCounter: 'rows',
    locale: true,
    langs: {
      'default': {
        pagination: {
          first: 'الأول',
          first_title: 'الصفحة الأولى',
          last: 'الأخير',
          last_title: 'الصفحة الأخيرة',
          prev: 'السابق',
          prev_title: 'الصفحة السابقة',
          next: 'التالي',
          next_title: 'الصفحة التالية',
          page_size: 'حجم الصفحة',
        },
      },
    },
    columns: [
      { title: 'م', field: 'serial', width: 60 },
      { title: 'ID', field: 'id', width: 70 },
      { title: 'الوزارة', field: 'ministry', minWidth: 140 },
      { title: 'المديرية', field: 'directorate', minWidth: 160 },
      { title: 'الاسم الثلاثي', field: 'fullName', minWidth: 160 },
      { title: 'الجنس', field: 'gender', width: 80 },
      { title: 'تاريخ الولادة', field: 'birthDate', width: 110 },
      { title: 'العمر', field: 'age', width: 70, hozAlign: 'center' },
      { title: 'الرقم الوطني', field: 'nationalId', minWidth: 130 },
      { title: 'رقم التواصل', field: 'phone', minWidth: 120 },
      { title: 'مثبت / متعاقد', field: 'employmentType', minWidth: 120 },
      { title: 'التحصيل العلمي الحالي', field: 'education', minWidth: 150 },
      { title: 'الاختصاص', field: 'specialty', minWidth: 130 },
    ],
  });
}

/** تحديث الجدول عند تغيير وضع الخصوصية */
function updateTablePrivacy() {
  if (!state.tableInstance) return;
  const data = state.filteredData.map((row) => ({
    serial: row.serial || '—',
    id: row.id || '—',
    ministry: row.ministry,
    directorate: row.directorate,
    fullName: row.fullName || '—',
    gender: row.gender,
    birthDate: formatDate(row.birthDate),
    age: row.age != null ? row.age : '—',
    nationalId: maskSensitiveValue(row.nationalId, 'nationalId'),
    phone: maskSensitiveValue(row.phone, 'phone'),
    employmentType: row.employmentType,
    education: row.education,
    specialty: row.specialty || '—',
  }));
  state.tableInstance.setData(data);
}

/** تحديث كامل للوحة */
function refreshDashboard() {
  const data = state.filteredData;
  const kpis = calculateKPIs(data);
  renderKPIs(kpis);
  renderCharts(data);
  renderTable(data);
}

/** معالجة الملف المرفوع */
async function handleFileUpload(file) {
  if (!file) return;

  const validExtensions = ['.xlsx', '.xls', '.xlsm', '.csv'];
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (!validExtensions.includes(ext)) {
    showAlert('يرجى اختيار ملف Excel بصيغة .xlsx أو .xls', 'error');
    return;
  }

  try {
    const { rawArray, sheetName } = await readExcelFile(file);
    state.rawRows = rawArray;

    const normalized = normalizeRows(rawArray);
    if (normalized.length === 0) {
      showAlert('لم يتم العثور على بيانات في الملف. يرجى التأكد من أن الصف الثاني يحتوي على أسماء الأعمدة', 'error');
      return;
    }

    state.normalizedData = normalized;
    state.filteredData = [...normalized];
    state.filters = {};
    state.lastAnalysisDate = new Date();

    if (state.missingColumns.length > 0) {
      const names = state.missingColumns.map((k) => {
        const def = COLUMN_DEFINITIONS[k];
        return def ? def[0] : k;
      });
      showAlert(`بعض الأعمدة الأساسية غير موجودة: ${names.join('، ')}`, 'warning', 8000);
    }

    if (sheetName !== 'البيانات المطلوبة') {
      showAlert(`لم يتم العثور على ورقة "البيانات المطلوبة" — تم استخدام الورقة: ${sheetName}`, 'warning', 7000);
    }

    document.getElementById('empty-state').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');

    document.getElementById('last-analysis').textContent =
      `آخر تحليل: ${state.lastAnalysisDate.toLocaleString('ar-SY')}`;

    document.getElementById('print-date').textContent =
      `تاريخ التقرير: ${state.lastAnalysisDate.toLocaleString('ar-SY')}`;

    document.getElementById('print-btn').disabled = false;
    document.getElementById('privacy-toggle').disabled = false;

    const filterOptions = buildFilters(state.normalizedData);
    renderFiltersUI(filterOptions);
    refreshDashboard();

    showAlert(`تم تحليل ${normalized.length.toLocaleString('ar-SY')} سجل بنجاح`, 'success');
  } catch (err) {
    const messages = {
      READ_ERROR: 'تعذر قراءة الملف',
      NO_SHEET: 'لم يتم العثور على ورقة البيانات المطلوبة',
      NO_HEADERS: 'يرجى التأكد من أن الصف الثاني يحتوي على أسماء الأعمدة',
    };
    showAlert(messages[err.message] || 'تعذر قراءة الملف', 'error');
  }
}

// ============================================
// تهيئة التطبيق
// ============================================
function initApp() {
  document.getElementById('current-year').textContent = new Date().getFullYear();

  const fileInputs = [
    document.getElementById('file-input'),
    document.getElementById('file-input-empty'),
  ];

  fileInputs.forEach((input) => {
    input.addEventListener('change', (e) => {
      const file = e.target.files[0];
      handleFileUpload(file);
      e.target.value = '';
    });
  });

  document.getElementById('reset-filters').addEventListener('click', resetFilters);

  document.getElementById('print-btn').addEventListener('click', () => {
    window.print();
  });

  const privacyBtn = document.getElementById('privacy-toggle');
  privacyBtn.addEventListener('click', () => {
    state.privacyMode = !state.privacyMode;
    privacyBtn.setAttribute('aria-pressed', String(state.privacyMode));
    document.getElementById('privacy-toggle-label').textContent =
      state.privacyMode ? 'إظهار البيانات الحساسة' : 'إخفاء البيانات الحساسة';
    updateTablePrivacy();
  });

  Chart.defaults.font.family = 'Segoe UI, Tahoma, Arial, sans-serif';
}

document.addEventListener('DOMContentLoaded', initApp);
