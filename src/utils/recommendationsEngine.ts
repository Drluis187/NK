import { AgeBreakdown, GrowthEvaluation, StatusSeverity } from './whoCalculator';

export interface PediatricGuidance {
  pediatricUrgency: {
    level: 'routine' | 'recommended' | 'priority';
    title: string;
    description: string;
    checklist: string[];
  };
  nutrition: {
    title: string;
    subtitle: string;
    items: string[];
  };
  physicalActivity: {
    title: string;
    subtitle: string;
    items: string[];
  };
  parentTips: string[];
}

function getAgeStageLabel(ageGroup: AgeBreakdown['ageGroup']): string {
  switch (ageGroup) {
    case 'infant_0_6':
      return 'Lactante menor (0 a 6 meses)';
    case 'infant_6_12':
      return 'Alimentación complementaria (6 a 12 meses)';
    case 'toddler_1_2':
      return 'Primera infancia (1 a 2 años)';
    case 'preschool_2_5':
      return 'Etapa preescolar (2 a 5 años)';
    case 'school_5_12':
      return 'Etapa escolar (5 a 12 años)';
    case 'adolescent_12_19':
      return 'Adolescencia (12 a 19 años)';
  }
}

export function generateRecommendations(
  evaluation: GrowthEvaluation
): PediatricGuidance {
  const { age, heightForAge, nutritionalStatus } = evaluation;
  const hZ = heightForAge.zScore;
  const nZ = nutritionalStatus.zScore;
  const ageStage = getAgeStageLabel(age.ageGroup);

  const isUnderweight = nZ < -2;
  const isSevereUnderweight = nZ < -3;
  const isOverweightRisk = nZ > 1 && nZ <= 2 && age.totalMonths <= 60;
  const isOverweight =
    (age.totalMonths <= 60 && nZ > 2 && nZ <= 3) ||
    (age.totalMonths > 60 && nZ > 1 && nZ <= 2);
  const isObesity =
    (age.totalMonths <= 60 && nZ > 3) || (age.totalMonths > 60 && nZ > 2);

  const isLowHeight = hZ < -2;
  const isVeryLowHeight = hZ < -3;
  const isVeryHighHeight = hZ > 3;

  // 1. Nivel de prioridad para acudir con el médico pediatra
  let urgencyLevel: 'routine' | 'recommended' | 'priority' = 'routine';
  let urgencyTitle = 'Mantener controles habituales de niño sano';
  let urgencyDesc =
    'Tanto la talla como el estado nutricional están en rangos adecuados. Continúa con tus visitas preventivas de rutina según la edad.';
  const checklist: string[] = [
    'Lleva este registro a tu próxima revisión para comparar la velocidad de crecimiento entre consultas.',
    'Verifica que su esquema de vacunación y tamizajes visuales/auditivos estén al día.',
  ];

  const maxSeverity: StatusSeverity =
    heightForAge.severity === 'alert' || nutritionalStatus.severity === 'alert'
      ? 'alert'
      : heightForAge.severity === 'warning' ||
          nutritionalStatus.severity === 'warning'
        ? 'warning'
        : heightForAge.severity === 'info' ||
            nutritionalStatus.severity === 'info'
          ? 'info'
          : 'normal';

  if (isSevereUnderweight || isVeryLowHeight || isObesity || isUnderweight) {
    urgencyLevel = 'priority';
    urgencyTitle = 'Acudir pronto con el médico pediatra';
    urgencyDesc = isSevereUnderweight || isUnderweight
      ? 'El peso para su talla o edad indica desnutrición/delgadez. Es importante una revisión médica pronta para evaluar el aporte calórico, absorción de nutrientes y estado general.'
      : isVeryLowHeight
        ? 'La talla está significativamente por debajo de lo esperado (< -3 DE). El pediatra debe valorar antecedentes familiares, nutrición y descartar causas endocrinas o crónicas.'
        : 'El indicador nutricional se ubica en rango de obesidad. Un pediatra (y nutrición pediátrica) podrá diseñar un acompañamiento seguro sin afectar el crecimiento en estatura.';
    checklist.length = 0;
    checklist.push(
      'Agenda cita con su pediatra en los próximos días y lleva el historial de pesos y tallas anteriores (cartilla de salud).',
      'Anota un registro de 3 días con lo que come y bebe habitualmente para facilitar la orientación nutricional.',
      'Consulta de inmediato si notas pérdida de peso reciente, fatiga extrema, fiebre persistente o falta de apetito marcada.'
    );
  } else if (
    maxSeverity === 'warning' ||
    isLowHeight ||
    isOverweight ||
    isOverweightRisk ||
    isVeryHighHeight
  ) {
    urgencyLevel = 'recommended';
    urgencyTitle = 'Programar valoración con el pediatra';
    urgencyDesc = isLowHeight
      ? 'La talla está por debajo del rango esperado (-2 DE). Conviene que el pediatra evalúe la talla diana familiar (estatura de mamá y papá) y su curva de crecimiento.'
      : isOverweight || isOverweightRisk
        ? 'Existe tendencia al exceso de peso. Una consulta de orientación temprana con el pediatra ayuda a ajustar hábitos familiares de forma positiva y sin restricciones dañinas.'
        : 'La estatura supera +3 DE. Coméntalo en su próximo control pediátrico para confirmar que corresponde a su patrón familiar.';
    checklist.length = 0;
    checklist.push(
      'Comparte la estatura de ambos padres para calcular la talla genética esperada.',
      'Evita iniciar dietas restrictivas o suplementos por cuenta propia antes de la valoración médica.',
      'Realiza una nueva medición en 1 a 3 meses (según edad) para observar si la curva se mantiene estable.'
    );
  }

  // 2. Recomendaciones de Alimentación
  const nutritionItems: string[] = [];
  let nutritionSubtitle = `${ageStage} · `;

  if (age.ageGroup === 'infant_0_6') {
    nutritionSubtitle += 'Lactancia exclusiva';
    nutritionItems.push(
      'Mantén lactancia materna exclusiva a libre demanda (o fórmula infantil preparada exactamente como indicó el pediatra).',
      'No ofrezcas agua, tés, jugos ni alimentos sólidos antes de los 6 meses cumplidos.',
      isUnderweight
        ? 'Verifica la técnica de agarre y frecuencia de tomas (al menos 8–12 veces al día) junto con tu pediatra o asesora de lactancia.'
        : 'Observa las señales tempranas de hambre (buscar el pecho, llevarse las manos a la boca) y saciedad (soltar el pecho tranquilo).'
    );
  } else if (age.ageGroup === 'infant_6_12') {
    nutritionSubtitle += 'Leche materna + alimentación complementaria';
    nutritionItems.push(
      'Continúa la lactancia materna (o fórmula) como base, sumando alimentos ricos en hierro y zinc (carne suave, pollo, huevo bien cocido, lentejas).',
      'Ofrece verduras, frutas y cereales integrales en texturas progresivas (papillas espesas, machacados, trozos blandos seguros).',
      'Evita por completo sal, azúcar añadida, miel (hasta los 12 meses), jugos y productos ultraprocesados.'
    );
    if (isUnderweight) {
      nutritionItems.push(
        'Enriquece cada comida con 1 cucharadita de aceite de oliva, aguacate o crema natural de frutos secos sin azúcar (bien diluida) para sumar energía saludable.'
      );
    } else if (isOverweightRisk || isOverweight || isObesity) {
      nutritionItems.push(
        'Respeta las señales de saciedad del bebé: nunca fuerces a terminar el plato o el biberón.'
      );
    }
  } else if (age.ageGroup === 'toddler_1_2') {
    nutritionSubtitle += 'Integración a la dieta familiar';
    nutritionItems.push(
      'Establece 3 comidas principales y 2 colaciones nutritivas al día con agua simple como bebida principal.',
      'Incluye en cada plato una fuente de proteína (huevo, pescado, leguminosas, pollo), verduras de colores y carbohidratos complejos.'
    );
    if (isUnderweight) {
      nutritionItems.push(
        'Prioriza alimentos densos en nutrientes en porciones pequeñas y frecuentes; añade aguacate, aceite de oliva, queso fresco o yogur natural sin azúcar.'
      );
    } else if (isOverweightRisk || isOverweight || isObesity) {
      nutritionItems.push(
        'Evita jugos (incluso naturales), leche saborizada, galletas y botanas empaquetadas; ofrece fruta entera picada.'
      );
    } else {
      nutritionItems.push(
        'Limita azúcares añadidos y evita usar dulces o alimentos como premio o consuelo.'
      );
    }
  } else {
    // 2 a 19 años
    nutritionSubtitle += isUnderweight
      ? 'Refuerzo calórico-proteico nutritivo'
      : isOverweightRisk || isOverweight || isObesity
        ? 'Equilibrio de porciones y densidad nutricional'
        : 'Alimentación variada y equilibrada';

    if (isUnderweight) {
      nutritionItems.push(
        'Ofrece 5 tiempos de comida regulares (3 principales + 2 colaciones densas como yogur natural con fruta y nueces, pan integral con aguacate o huevo).',
        'Asegura proteínas de calidad en cada tiempo de comida (huevo, pollo, pescado, carne magra, frijoles/lentejas) para apoyar ganancia muscular y de estatura.',
        'Evita llenar el estómago con líquidos justo antes de comer; ofrece el agua al final o entre comidas.'
      );
    } else if (isOverweightRisk || isOverweight || isObesity) {
      nutritionItems.push(
        'Aplica el método del plato saludable: la mitad con verduras y ensaladas variadas, un cuarto con proteína magra y un cuarto con cereal integral o tubérculo.',
        'Sustituye refrescos, jugos embotellados, aguas frescas azucaradas y leches saborizadas por agua simple natural.',
        'Evita dietas restrictivas o comentarios críticos sobre el peso; todos en familia deben compartir las mismas comidas saludables sin pantallas en la mesa.'
      );
    } else {
      nutritionItems.push(
        'Mantén horarios regulares de comida en familia, incluyendo diariamente verduras variadas, fruta entera y agua simple.',
        'Asegura un desayuno completo con proteína y fibra antes de la escuela (evitando cereales azucarados o pan dulce diario).',
        'Reserva los productos ultraprocesados, fritos y bebidas azucaradas para ocasiones poco frecuentes.'
      );
    }

    if (isLowHeight) {
      nutritionItems.push(
        'Cuida el aporte de calcio, vitamina D, zinc y proteínas (lácteos naturales o fortificados, pescado, huevo, semillas, leguminosas), fundamentales para el crecimiento óseo.'
      );
    }
  }

  // 3. Recomendaciones de Actividad Física y Descanso
  const activityItems: string[] = [];
  let activitySubtitle = '';

  if (age.ageGroup === 'infant_0_6') {
    activitySubtitle = 'Estimulación temprana y tiempo boca abajo';
    activityItems.push(
      'Realiza al menos 30 minutos diarios acumulados de "tummy time" (tiempo boca abajo) mientras está despierto y bajo supervisión directa.',
      'Permite movimiento libre de brazos y piernas sobre una superficie firme y segura, evitando pasar más de 1 hora seguida sujeto en sillas o portabebés.',
      'Cero exposición a pantallas (televisión, celulares, tabletas).'
    );
  } else if (age.ageGroup === 'infant_6_12') {
    activitySubtitle = 'Exploración motora y juego en el suelo';
    activityItems.push(
      'Fomenta el juego libre en tapete seguro para estimular el volteo, arrastre, gateo y alcance de juguetes.',
      'Cuida el descanso reparador (12 a 16 horas totales al día incluyendo siestas), clave para la liberación de hormona de crecimiento.',
      'Mantén cero horas de pantallas para favorecer el desarrollo visual y motor.'
    );
  } else if (age.ageGroup === 'toddler_1_2' || age.ageGroup === 'preschool_2_5') {
    activitySubtitle = 'Meta OMS: al menos 180 minutos diarios de movimiento';
    activityItems.push(
      'Promueve al menos 180 minutos al día de juego físico variado (caminar, correr, saltar, lanzar pelotas, bailar o andar en triciclo/bicicleta sin pedales).',
      age.ageGroup === 'preschool_2_5'
        ? 'En etapa de 3 a 5 años, incluye al menos 60 minutos de juego más energético al aire libre cuando sea posible.'
        : 'Prioriza caminatas cortas de su mano y juego al aire libre en lugar de largos traslados en carriola.',
      'Asegura 10 a 13 horas de sueño diarias (incluyendo siesta si aún la toma) y limita pantallas recreativas a máximo 1 hora al día (idealmente cero antes de los 2 años).'
    );
  } else {
    // 5 a 19 años
    activitySubtitle = 'Meta OMS: 60 minutos diarios de actividad física';
    if (isObesity || isOverweight) {
      activityItems.push(
        'Inicia de manera gradual con actividades que disfrute y protejan articulaciones: natación, ciclismo, caminata rápida en familia, baile o deportes recreativos.',
        'Apunta progresivamente a 60 minutos diarios de movimiento moderado a vigoroso, priorizando la constancia y diversión sobre el rendimiento.'
      );
    } else if (isUnderweight) {
      activitySubtitle = 'Movimiento moderado + recuperación adecuada';
      activityItems.push(
        'Mantén actividad física moderada (juegos activos, natación, ciclismo o deporte escolar) evitando el agotamiento excesivo sin reposición energética.',
        'Asegura una colación nutritiva después del ejercicio para favorecer la recuperación.'
      );
    } else {
      activityItems.push(
        'Alienta al menos 60 minutos diarios de actividad física moderada a vigorosa (correr, saltar la cuerda, bicicleta, natación, fútbol o juegos al aire libre).',
        'Incluye al menos 3 días a la semana juegos o deportes que fortalezcan músculos y huesos (trepar, saltar, gimnasia, artes marciales o atletismo).'
      );
    }
    activityItems.push(
      age.ageGroup === 'school_5_12'
        ? 'Protege de 9 a 11 horas de sueño nocturno sin pantallas 1 hora antes de dormir.'
        : 'Procura de 8 a 10 horas de sueño nocturno y reduce el tiempo sedentario frente a pantallas fuera del horario escolar.'
    );
  }

  // 4. Consejos prácticos para padres
  const parentTips: string[] = [
    'Un solo dato aislado es una fotografía del momento: la tendencia de crecimiento a lo largo de varios meses es lo más valioso para el pediatra.',
    'En menores de 2 años, mide siempre acostado (longitud); a partir de los 2 años, mide de pie descalzo y con la espalda pegada a la pared (estatura).',
    'Evita comparar a tu hijo o hija con hermanos o compañeros: cada niño sigue su propio carril genético saludable dentro de las curvas OMS.',
  ];

  return {
    pediatricUrgency: {
      level: urgencyLevel,
      title: urgencyTitle,
      description: urgencyDesc,
      checklist,
    },
    nutrition: {
      title: 'Modificaciones en la alimentación',
      subtitle: nutritionSubtitle,
      items: nutritionItems,
    },
    physicalActivity: {
      title: 'Actividad física y hábitos diarios',
      subtitle: activitySubtitle,
      items: activityItems,
    },
    parentTips,
  };
}
