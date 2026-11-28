import {
  Gender,
  LmsPoint,
  WHO_BMIFA_BOYS,
  WHO_BMIFA_GIRLS,
  WHO_HFA_BOYS,
  WHO_HFA_GIRLS,
  WHO_WFA_BOYS,
  WHO_WFA_GIRLS,
  WHO_WFH_BOYS,
  WHO_WFH_GIRLS,
} from '../data/whoLmsData';

export type StatusSeverity = 'normal' | 'info' | 'warning' | 'alert';

export interface IndicatorResult {
  zScore: number;
  percentile: number;
  label: string;
  shortLabel: string;
  summary: string;
  severity: StatusSeverity;
  medianExpected: number;
  rangeMinNormal: number;
  rangeMaxNormal: number;
  unit: string;
  indicatorName: string;
}

export interface AgeBreakdown {
  totalMonths: number;
  totalDays: number;
  years: number;
  months: number;
  days: number;
  displayText: string;
  ageGroup:
    | 'infant_0_6'
    | 'infant_6_12'
    | 'toddler_1_2'
    | 'preschool_2_5'
    | 'school_5_12'
    | 'adolescent_12_19';
}

export interface GrowthEvaluation {
  gender: Gender;
  birthDate: string;
  evalDate: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
  age: AgeBreakdown;
  heightForAge: IndicatorResult;
  nutritionalStatus: IndicatorResult;
  weightForAge: IndicatorResult | null;
  usesWfhForNutrition: boolean;
}

/**
 * Interpola linealmente los parámetros LMS entre puntos de referencia OMS.
 */
export function interpolateLms(table: LmsPoint[], x: number): LmsPoint {
  if (x <= table[0].x) return table[0];
  if (x >= table[table.length - 1].x) return table[table.length - 1];

  for (let i = 0; i < table.length - 1; i++) {
    const p1 = table[i];
    const p2 = table[i + 1];
    if (x >= p1.x && x <= p2.x) {
      if (p2.x === p1.x) return p1;
      const t = (x - p1.x) / (p2.x - p1.x);
      return {
        x,
        L: p1.L + t * (p2.L - p1.L),
        M: p1.M + t * (p2.M - p1.M),
        S: p1.S + t * (p2.S - p1.S),
      };
    }
  }
  return table[table.length - 1];
}

/**
 * Calcula el valor físico para un puntaje Z dado y parámetros LMS.
 */
export function valueFromZ(z: number, lms: LmsPoint): number {
  const { L, M, S } = lms;
  if (Math.abs(L) < 1e-6) {
    return M * Math.exp(S * z);
  }
  const inner = 1 + L * S * z;
  if (inner <= 0) return M * 0.1;
  return M * Math.pow(inner, 1 / L);
}

/**
 * Calcula el puntaje Z con ajuste OMS restringido para extremos (|Z| > 3) en peso/IMC.
 */
export function calculateWhoZScore(
  value: number,
  lms: LmsPoint,
  applyRestrictedTail = true
): number {
  const { L, M, S } = lms;
  let z: number;

  if (Math.abs(L) < 1e-6) {
    z = Math.log(value / M) / S;
  } else {
    z = (Math.pow(value / M, L) - 1) / (L * S);
  }

  if (!applyRestrictedTail) {
    return z;
  }

  if (z > 3) {
    const sd3pos = valueFromZ(3, lms);
    const sd2pos = valueFromZ(2, lms);
    const sd23 = sd3pos - sd2pos;
    if (sd23 > 0) {
      z = 3 + (value - sd3pos) / sd23;
    }
  } else if (z < -3) {
    const sd3neg = valueFromZ(-3, lms);
    const sd2neg = valueFromZ(-2, lms);
    const sd23 = sd2neg - sd3neg;
    if (sd23 > 0) {
      z = -3 + (value - sd3neg) / sd23;
    }
  }

  return z;
}

/**
 * Aproximación de la función de distribución acumulada normal estándar -> Percentil (0.1 - 99.9).
 */
export function zToPercentile(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const cdf = z > 0 ? 1 - p : p;
  return Math.min(99.9, Math.max(0.1, Math.round(cdf * 1000) / 10));
}

export function calculateAgeBreakdown(
  birthDateStr: string,
  evalDateStr: string
): AgeBreakdown | null {
  const birth = new Date(`${birthDateStr}T00:00:00`);
  const evalD = new Date(`${evalDateStr}T00:00:00`);
  if (isNaN(birth.getTime()) || isNaN(evalD.getTime())) return null;

  const diffMs = evalD.getTime() - birth.getTime();
  if (diffMs < 0) return null;

  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const totalMonths = totalDays / 30.4375;

  let years = evalD.getFullYear() - birth.getFullYear();
  let months = evalD.getMonth() - birth.getMonth();
  let days = evalD.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(
      evalD.getFullYear(),
      evalD.getMonth(),
      0
    ).getDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  let displayText = '';
  if (years === 0 && months === 0) {
    displayText = `${days} ${days === 1 ? 'día' : 'días'}`;
  } else if (years === 0) {
    displayText = `${months} ${months === 1 ? 'mes' : 'meses'}${
      days > 0 ? ` y ${days} ${days === 1 ? 'día' : 'días'}` : ''
    }`;
  } else if (years < 5) {
    displayText = `${years} ${years === 1 ? 'año' : 'años'}${
      months > 0 ? ` y ${months} ${months === 1 ? 'mes' : 'meses'}` : ''
    }`;
  } else {
    displayText = `${years} años y ${months} ${months === 1 ? 'mes' : 'meses'}`;
  }

  let ageGroup: AgeBreakdown['ageGroup'] = 'school_5_12';
  if (totalMonths < 6) ageGroup = 'infant_0_6';
  else if (totalMonths < 12) ageGroup = 'infant_6_12';
  else if (totalMonths < 24) ageGroup = 'toddler_1_2';
  else if (totalMonths <= 60) ageGroup = 'preschool_2_5';
  else if (totalMonths < 144) ageGroup = 'school_5_12';
  else ageGroup = 'adolescent_12_19';

  return {
    totalMonths,
    totalDays,
    years,
    months,
    days,
    displayText,
    ageGroup,
  };
}

function classifyHeightForAge(
  z: number,
  lms: LmsPoint,
  isUnderTwo: boolean
): IndicatorResult {
  const percentile = zToPercentile(z);
  const rangeMinNormal = valueFromZ(-2, lms);
  const rangeMaxNormal = valueFromZ(2, lms);
  const indicatorName = isUnderTwo
    ? 'Longitud para la edad (OMS 0–2 años)'
    : 'Talla para la edad (OMS)';

  if (z < -3) {
    return {
      zScore: z,
      percentile,
      label: 'Talla muy baja para la edad',
      shortLabel: 'Talla muy baja',
      summary:
        'La estatura se encuentra por debajo de -3 desviaciones estándar. Requiere valoración pediátrica pronta para investigar causas nutricionales o médicas.',
      severity: 'alert',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit: 'cm',
      indicatorName,
    };
  }
  if (z < -2) {
    return {
      zScore: z,
      percentile,
      label: 'Talla baja para la edad',
      shortLabel: 'Talla baja',
      summary:
        'La estatura está entre -2 y -3 desviaciones estándar respecto al promedio esperado para su edad. Es importante comentarlo con su pediatra.',
      severity: 'warning',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit: 'cm',
      indicatorName,
    };
  }
  if (z <= 2) {
    return {
      zScore: z,
      percentile,
      label: 'Talla adecuada para la edad',
      shortLabel: 'Talla adecuada',
      summary:
        'La estatura se encuentra dentro del rango esperado por la OMS (-2 a +2 desviaciones estándar) para su edad y sexo.',
      severity: 'normal',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit: 'cm',
      indicatorName,
    };
  }
  if (z <= 3) {
    return {
      zScore: z,
      percentile,
      label: 'Talla alta para la edad',
      shortLabel: 'Talla alta',
      summary:
        'La estatura supera +2 desviaciones estándar. Suele deberse a talla familiar alta, aunque conviene confirmarlo en control pediátrico.',
      severity: 'info',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit: 'cm',
      indicatorName,
    };
  }
  return {
    zScore: z,
    percentile,
    label: 'Talla muy alta para la edad',
    shortLabel: 'Talla muy alta',
    summary:
      'La estatura supera +3 desviaciones estándar. Aunque puede ser constitucional, se sugiere comentarlo en consulta pediátrica.',
    severity: 'info',
    medianExpected: lms.M,
    rangeMinNormal,
    rangeMaxNormal,
    unit: 'cm',
    indicatorName,
  };
}

function classifyNutritionUnderFive(
  z: number,
  lms: LmsPoint,
  indicatorName: string,
  unit: string
): IndicatorResult {
  const percentile = zToPercentile(z);
  const rangeMinNormal = valueFromZ(-2, lms);
  const rangeMaxNormal = valueFromZ(1, lms);

  if (z < -3) {
    return {
      zScore: z,
      percentile,
      label: 'Desnutrición aguda severa',
      shortLabel: 'Desnutrición severa',
      summary:
        'El peso respecto a la talla está muy por debajo de lo esperado (< -3 DE). Acude de inmediato con el pediatra para una valoración integral.',
      severity: 'alert',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit,
      indicatorName,
    };
  }
  if (z < -2) {
    return {
      zScore: z,
      percentile,
      label: 'Desnutrición aguda moderada (bajo peso para la talla)',
      shortLabel: 'Bajo peso / Emaciación',
      summary:
        'El peso para su talla está entre -2 y -3 DE. Conviene reforzar la alimentación nutritiva y programar consulta pediátrica pronto.',
      severity: 'alert',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit,
      indicatorName,
    };
  }
  if (z <= 1) {
    return {
      zScore: z,
      percentile,
      label: 'Estado nutricional normal',
      shortLabel: 'Peso saludable',
      summary:
        'El peso guarda una proporción saludable respecto a su estatura y edad según los estándares de la OMS (-2 a +1 DE).',
      severity: 'normal',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit,
      indicatorName,
    };
  }
  if (z <= 2) {
    return {
      zScore: z,
      percentile,
      label: 'Riesgo de sobrepeso',
      shortLabel: 'Riesgo de sobrepeso',
      summary:
        'Se ubica entre +1 y +2 DE. Es un momento ideal para ajustar hábitos familiares de alimentación y juego activo preventivo.',
      severity: 'warning',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit,
      indicatorName,
    };
  }
  if (z <= 3) {
    return {
      zScore: z,
      percentile,
      label: 'Sobrepeso',
      shortLabel: 'Sobrepeso',
      summary:
        'Se ubica entre +2 y +3 DE. Se recomienda acompañamiento pediátrico y nutricional para orientar el crecimiento de forma saludable.',
      severity: 'warning',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit,
      indicatorName,
    };
  }
  return {
    zScore: z,
    percentile,
    label: 'Obesidad',
    shortLabel: 'Obesidad',
    summary:
      'Supera +3 DE en los estándares OMS para menores de 5 años. Requiere valoración médica pediátrica y plan familiar estructurado.',
    severity: 'alert',
    medianExpected: lms.M,
    rangeMinNormal,
    rangeMaxNormal,
    unit,
    indicatorName,
  };
}

function classifyNutritionFiveToNineteen(
  z: number,
  lms: LmsPoint
): IndicatorResult {
  const percentile = zToPercentile(z);
  const rangeMinNormal = valueFromZ(-2, lms);
  const rangeMaxNormal = valueFromZ(1, lms);
  const indicatorName = 'IMC para la edad (OMS 5–19 años)';

  if (z < -3) {
    return {
      zScore: z,
      percentile,
      label: 'Delgadez severa',
      shortLabel: 'Delgadez severa',
      summary:
        'El IMC para la edad está por debajo de -3 DE. Requiere evaluación pediátrica prioritaria para descartar déficit nutricional u otras causas.',
      severity: 'alert',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit: 'kg/m²',
      indicatorName,
    };
  }
  if (z < -2) {
    return {
      zScore: z,
      percentile,
      label: 'Delgadez (bajo peso para la talla)',
      shortLabel: 'Delgadez',
      summary:
        'El IMC para la edad está entre -2 y -3 DE. Se sugiere revisar el aporte calórico-proteico y consultar con el pediatra.',
      severity: 'alert',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit: 'kg/m²',
      indicatorName,
    };
  }
  if (z <= 1) {
    return {
      zScore: z,
      percentile,
      label: 'Estado nutricional normal',
      shortLabel: 'Estado normal',
      summary:
        'El IMC para la edad se encuentra dentro del rango saludable (-2 a +1 DE) según la referencia OMS.',
      severity: 'normal',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit: 'kg/m²',
      indicatorName,
    };
  }
  if (z <= 2) {
    return {
      zScore: z,
      percentile,
      label: 'Sobrepeso',
      shortLabel: 'Sobrepeso',
      summary:
        'El IMC para la edad se ubica entre +1 y +2 DE. Es recomendable fortalecer hábitos saludables en casa y revisarlo en consulta pediátrica.',
      severity: 'warning',
      medianExpected: lms.M,
      rangeMinNormal,
      rangeMaxNormal,
      unit: 'kg/m²',
      indicatorName,
    };
  }
  return {
    zScore: z,
    percentile,
    label: 'Obesidad',
    shortLabel: 'Obesidad',
    summary:
      'El IMC para la edad supera +2 DE en la referencia OMS (5–19 años). Requiere seguimiento médico pediátrico y acompañamiento nutricional familiar.',
    severity: 'alert',
    medianExpected: lms.M,
    rangeMinNormal,
    rangeMaxNormal,
    unit: 'kg/m²',
    indicatorName,
  };
}

export function evaluateChildGrowth(params: {
  gender: Gender;
  birthDate: string;
  evalDate: string;
  weightKg: number;
  heightCm: number;
}): GrowthEvaluation | { error: string } {
  const { gender, birthDate, evalDate, weightKg, heightCm } = params;
  const age = calculateAgeBreakdown(birthDate, evalDate);

  if (!age) {
    return {
      error:
        'Verifica que la fecha de nacimiento sea válida y anterior o igual a la fecha de medición.',
    };
  }

  if (age.totalMonths > 228) {
    return {
      error:
        'Las gráficas pediátricas de la OMS abarcan desde el nacimiento hasta los 19 años (228 meses).',
    };
  }

  if (weightKg <= 0.5 || weightKg > 200) {
    return { error: 'Introduce un peso válido entre 0.5 kg y 200 kg.' };
  }

  if (heightCm < 35 || heightCm > 220) {
    return { error: 'Introduce una talla válida entre 35 cm y 220 cm.' };
  }

  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);

  const hfaTable = gender === 'male' ? WHO_HFA_BOYS : WHO_HFA_GIRLS;
  const bmifaTable = gender === 'male' ? WHO_BMIFA_BOYS : WHO_BMIFA_GIRLS;
  const wfaTable = gender === 'male' ? WHO_WFA_BOYS : WHO_WFA_GIRLS;
  const wfhTable = gender === 'male' ? WHO_WFH_BOYS : WHO_WFH_GIRLS;

  const hfaLms = interpolateLms(hfaTable, age.totalMonths);
  const hfaZ = calculateWhoZScore(heightCm, hfaLms, false);
  const heightForAge = classifyHeightForAge(
    hfaZ,
    hfaLms,
    age.totalMonths < 24
  );

  let nutritionalStatus: IndicatorResult;
  let usesWfhForNutrition = false;

  if (age.totalMonths <= 60) {
    if (heightCm >= 45 && heightCm <= 120) {
      usesWfhForNutrition = true;
      const wfhLms = interpolateLms(wfhTable, heightCm);
      const wfhZ = calculateWhoZScore(weightKg, wfhLms, true);
      nutritionalStatus = classifyNutritionUnderFive(
        wfhZ,
        wfhLms,
        age.totalMonths < 24
          ? 'Peso para la longitud (OMS 0–2 años)'
          : 'Peso para la estatura (OMS 2–5 años)',
        'kg'
      );
    } else {
      const bmifaLms = interpolateLms(bmifaTable, age.totalMonths);
      const bmifaZ = calculateWhoZScore(bmi, bmifaLms, true);
      nutritionalStatus = classifyNutritionUnderFive(
        bmifaZ,
        bmifaLms,
        'IMC para la edad (OMS 0–5 años)',
        'kg/m²'
      );
    }
  } else {
    const bmifaLms = interpolateLms(bmifaTable, age.totalMonths);
    const bmifaZ = calculateWhoZScore(bmi, bmifaLms, true);
    nutritionalStatus = classifyNutritionFiveToNineteen(bmifaZ, bmifaLms);
  }

  let weightForAge: IndicatorResult | null = null;
  if (age.totalMonths <= 120) {
    const wfaLms = interpolateLms(wfaTable, age.totalMonths);
    const wfaZ = calculateWhoZScore(weightKg, wfaLms, true);
    const percentile = zToPercentile(wfaZ);
    let label = 'Peso adecuado para la edad';
    let shortLabel = 'Peso adecuado';
    let severity: StatusSeverity = 'normal';
    let summary =
      'El peso se ubica en el rango esperado para la edad (-2 a +1 DE).';

    if (wfaZ < -3) {
      label = 'Bajo peso severo para la edad';
      shortLabel = 'Bajo peso severo';
      severity = 'alert';
      summary = 'Peso muy por debajo de lo esperado para la edad (< -3 DE).';
    } else if (wfaZ < -2) {
      label = 'Bajo peso para la edad';
      shortLabel = 'Bajo peso';
      severity = 'warning';
      summary = 'Peso por debajo de lo esperado para la edad (-3 a -2 DE).';
    } else if (wfaZ > 2) {
      label = 'Peso elevado para la edad';
      shortLabel = 'Peso elevado';
      severity = 'warning';
      summary =
        'Peso superior a +2 DE para la edad; se interpreta junto con la talla y el IMC.';
    } else if (wfaZ > 1) {
      label = 'Peso ligeramente por encima de la mediana';
      shortLabel = 'Tendencia alta';
      severity = 'info';
      summary =
        'Peso entre +1 y +2 DE; si la talla también es alta, suele guardar proporción.';
    }

    weightForAge = {
      zScore: wfaZ,
      percentile,
      label,
      shortLabel,
      summary,
      severity,
      medianExpected: wfaLms.M,
      rangeMinNormal: valueFromZ(-2, wfaLms),
      rangeMaxNormal: valueFromZ(1, wfaLms),
      unit: 'kg',
      indicatorName: 'Peso para la edad (OMS 0–10 años)',
    };
  }

  return {
    gender,
    birthDate,
    evalDate,
    weightKg,
    heightCm,
    bmi,
    age,
    heightForAge,
    nutritionalStatus,
    weightForAge,
    usesWfhForNutrition,
  };
}

export interface ChartCurvePoint {
  x: number;
  sd3neg: number;
  sd2neg: number;
  sd1neg: number;
  median: number;
  sd1pos: number;
  sd2pos: number;
  sd3pos: number;
}

export function getChartSeries(
  gender: Gender,
  mode: 'hfa' | 'nutrition',
  totalMonths: number,
  usesWfhForNutrition: boolean
): {
  title: string;
  xLabel: string;
  yLabel: string;
  xUnit: string;
  yUnit: string;
  xMin: number;
  xMax: number;
  points: ChartCurvePoint[];
} {
  if (mode === 'hfa') {
    const table = gender === 'male' ? WHO_HFA_BOYS : WHO_HFA_GIRLS;
    // Enfocar la ventana de edad alrededor de la etapa del niño para lectura clara
    let xMin = 0;
    let xMax = 60;
    if (totalMonths <= 24) {
      xMin = 0;
      xMax = 24;
    } else if (totalMonths <= 60) {
      xMin = 0;
      xMax = 60;
    } else if (totalMonths <= 120) {
      xMin = 60;
      xMax = 132;
    } else {
      xMin = 120;
      xMax = 228;
    }

    const step = xMax - xMin <= 24 ? 1 : xMax - xMin <= 60 ? 2 : 6;
    const points: ChartCurvePoint[] = [];
    for (let x = xMin; x <= xMax; x += step) {
      const lms = interpolateLms(table, x);
      points.push({
        x,
        sd3neg: valueFromZ(-3, lms),
        sd2neg: valueFromZ(-2, lms),
        sd1neg: valueFromZ(-1, lms),
        median: lms.M,
        sd1pos: valueFromZ(1, lms),
        sd2pos: valueFromZ(2, lms),
        sd3pos: valueFromZ(3, lms),
      });
    }

    return {
      title:
        totalMonths < 24
          ? 'Longitud para la edad (0–24 meses)'
          : totalMonths <= 60
            ? 'Talla para la edad (0–5 años)'
            : 'Talla para la edad (5–19 años)',
      xLabel: 'Edad (meses)',
      yLabel: 'Talla (cm)',
      xUnit: 'meses',
      yUnit: 'cm',
      xMin,
      xMax,
      points,
    };
  }

  if (usesWfhForNutrition) {
    const table = gender === 'male' ? WHO_WFH_BOYS : WHO_WFH_GIRLS;
    const xMin = totalMonths < 24 ? 45 : 65;
    const xMax = totalMonths < 24 ? 110 : 120;
    const points: ChartCurvePoint[] = [];
    for (let x = xMin; x <= xMax; x += 2.5) {
      const lms = interpolateLms(table, x);
      points.push({
        x,
        sd3neg: valueFromZ(-3, lms),
        sd2neg: valueFromZ(-2, lms),
        sd1neg: valueFromZ(-1, lms),
        median: lms.M,
        sd1pos: valueFromZ(1, lms),
        sd2pos: valueFromZ(2, lms),
        sd3pos: valueFromZ(3, lms),
      });
    }
    return {
      title:
        totalMonths < 24
          ? 'Peso para la longitud (OMS 0–2 años)'
          : 'Peso para la estatura (OMS 2–5 años)',
      xLabel: 'Talla (cm)',
      yLabel: 'Peso (kg)',
      xUnit: 'cm',
      yUnit: 'kg',
      xMin,
      xMax,
      points,
    };
  }

  const table = gender === 'male' ? WHO_BMIFA_BOYS : WHO_BMIFA_GIRLS;
  let xMin = 0;
  let xMax = 60;
  if (totalMonths <= 60) {
    xMin = 0;
    xMax = 60;
  } else if (totalMonths <= 120) {
    xMin = 60;
    xMax = 132;
  } else {
    xMin = 120;
    xMax = 228;
  }
  const step = xMax - xMin <= 60 ? 2 : 6;
  const points: ChartCurvePoint[] = [];
  for (let x = xMin; x <= xMax; x += step) {
    const lms = interpolateLms(table, x);
    points.push({
      x,
      sd3neg: valueFromZ(-3, lms),
      sd2neg: valueFromZ(-2, lms),
      sd1neg: valueFromZ(-1, lms),
      median: lms.M,
      sd1pos: valueFromZ(1, lms),
      sd2pos: valueFromZ(2, lms),
      sd3pos: valueFromZ(3, lms),
    });
  }
  return {
    title: 'IMC para la edad (OMS)',
    xLabel: 'Edad (meses)',
    yLabel: 'IMC (kg/m²)',
    xUnit: 'meses',
    yUnit: 'kg/m²',
    xMin,
    xMax,
    points,
  };
}
