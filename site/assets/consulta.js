/* Consulta guiada de Asesor-SI. Sin red, sin almacenamiento: todo ocurre en el navegador. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var app = document.getElementById('app');
  if (!app) { return; }
  app.hidden = false;

  var AREAS = {
    ventas: {
      etiqueta: 'Ventas y clientes',
      especialista: 'consultor/a comercial o de mercadotecnia',
      pasos: [
        'Escriba en una frase quién es su cliente ideal y qué problema le resuelve.',
        'Revise de dónde llegaron sus últimas diez ventas y qué canal se repitió.',
        'Elija una sola acción de dos semanas (por ejemplo, contactar a diez clientes anteriores) y mida cuántos responden.'
      ],
      preparar: ['Ventas aproximadas por mes (un rango basta)', 'Canales con los que vende hoy', 'Ticket promedio y frecuencia de compra', 'Quién atiende a los clientes']
    },
    operacion: {
      etiqueta: 'Operación y productividad',
      especialista: 'consultor/a de procesos y productividad',
      pasos: [
        'Elija el proceso que más tiempo le quita y descríbalo en cinco pasos.',
        'Marque en qué pasos hay esperas, errores o trabajo repetido.',
        'Mejore un solo paso (lista de verificación, plantilla o automatización sencilla) durante dos semanas y compare tiempos.'
      ],
      preparar: ['Quién hace el proceso y con qué herramientas', 'Cuánto tarda y cuántas veces por semana ocurre', 'Dónde se atora o se repite', 'Qué resultado esperaría']
    },
    finanzas: {
      etiqueta: 'Finanzas y costos',
      especialista: 'consultor/a financiero o contable',
      pasos: [
        'Anote ingresos y gastos de los últimos tres meses en una tabla simple.',
        'Identifique sus tres gastos mayores y cuál podría ajustarse.',
        'Calcule cuántos meses cubre su caja con los gastos fijos actuales.'
      ],
      preparar: ['Rangos aproximados de ingresos y gastos (no cifras exactas ni números de cuenta)', 'Compromisos o deudas, en términos generales', 'Su meta financiera a doce meses']
    },
    personas: {
      etiqueta: 'Personas y organización',
      especialista: 'consultor/a en organización y talento',
      pasos: [
        'Escriba los roles clave y quién responde por qué.',
        'Identifique la tarea o decisión que hoy depende de una sola persona.',
        'Acuerde una reunión breve semanal con un objetivo claro y revise si reduce la fricción.'
      ],
      preparar: ['Tamaño del equipo y roles principales', 'La principal fricción o conflicto', 'Qué ya intentó']
    },
    tecnologia: {
      etiqueta: 'Tecnología e inteligencia artificial',
      especialista: 'especialista en tecnología y adopción de inteligencia artificial',
      pasos: [
        'Elija un caso de uso concreto (una tarea repetitiva) en lugar de «usar IA» en general.',
        'Revise qué información usaría y si es sensible antes de probar cualquier herramienta.',
        'Pruebe una herramienta en una tarea pequeña y compare tiempo y calidad contra hacerla a mano. No automatice un problema que aún no ha validado.'
      ],
      preparar: ['Herramientas que usa hoy', 'La tarea concreta y con qué frecuencia ocurre', 'Qué datos intervienen y qué tan sensibles son']
    },
    estrategia: {
      etiqueta: 'Estrategia y crecimiento',
      especialista: 'consultor/a de estrategia y desarrollo de negocio',
      pasos: [
        'Defina en una frase qué quiere lograr en los próximos doce meses.',
        'Liste las dos o tres hipótesis que debe validar primero.',
        'Valide una de ellas con cinco conversaciones con clientes o aliados antes de invertir.'
      ],
      preparar: ['Etapa del negocio y mercado al que sirve', 'Recursos y restricciones principales', 'Qué decisión quiere tomar y para cuándo']
    },
    legal: {
      etiqueta: 'Legal y fiscal',
      especialista: 'especialista legal o fiscal de nuestra red (con orientación general solamente)',
      pasos: [
        'Escriba la pregunta concreta y el país o estado donde ocurre.',
        'Reúna los documentos de referencia (contratos, avisos) sin enviarlos por correo.',
        'Anote los plazos o fechas límite que conoce.'
      ],
      preparar: ['País o estado y tipo de situación', 'Fechas límite conocidas', 'Qué decisión depende de la respuesta']
    }
  };

  var form = document.getElementById('form');
  var steps = Array.prototype.slice.call(form.querySelectorAll('.step'));
  var total = steps.length;
  var actual = 0;
  var btnAtras = document.getElementById('btn-atras');
  var btnSiguiente = document.getElementById('btn-siguiente');
  var progresoTexto = document.getElementById('progreso-texto');
  var progresoBarra = document.getElementById('progreso-barra');
  var errorEl = document.getElementById('error');
  var resultado = document.getElementById('resultado');
  var estado = document.getElementById('estado');
  var cuerpoCorreo = '';

  function valor(nombre) {
    var el = form.querySelector('[name="' + nombre + '"]:checked');
    if (el) { return el.value; }
    var campo = form.elements[nombre];
    return campo && campo.value ? campo.value.trim() : '';
  }

  function mostrarError(msg, campo) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
    if (campo) { campo.focus(); }
  }
  function limpiarError() { errorEl.textContent = ''; errorEl.hidden = true; }

  function mostrarPaso(i, mover) {
    actual = i;
    steps.forEach(function (s, idx) { s.hidden = idx !== i; });
    progresoTexto.textContent = 'Paso ' + (i + 1) + ' de ' + total;
    progresoBarra.value = i + 1;
    btnAtras.hidden = i === 0;
    btnSiguiente.textContent = i === total - 1 ? 'Ver mi resumen' : 'Siguiente';
    if (mover) {
      var leyenda = steps[i].querySelector('legend');
      if (leyenda) { leyenda.focus(); }
    }
  }

  function validar(i) {
    limpiarError();
    var n = i + 1;
    if (n === 1 && !valor('rol')) { mostrarError('Elija una opción para continuar.', form.querySelector('[name="rol"]')); return false; }
    if (n === 2 && !valor('sector')) { mostrarError('Elija el sector de su organización.', form.elements.sector); return false; }
    if (n === 3 && !valor('area')) { mostrarError('Elija el área de su reto.', form.querySelector('[name="area"]')); return false; }
    if (n === 4) {
      if (valor('descripcion').length < 20) { mostrarError('Escriba al menos 20 caracteres en la descripción.', form.elements.descripcion); return false; }
      if (!valor('objetivo')) { mostrarError('Indique qué le gustaría lograr.', form.elements.objetivo); return false; }
    }
    if (n === 5) {
      if (!valor('urgencia')) { mostrarError('Elija qué tan urgente es.', form.querySelector('[name="urgencia"]')); return false; }
      if (!form.elements.consentimiento.checked) { mostrarError('Para ver su resumen necesitamos su consentimiento.', form.elements.consentimiento); return false; }
    }
    return true;
  }

  function linea(dl, etiqueta, texto) {
    var dt = document.createElement('dt'); dt.textContent = etiqueta;
    var dd = document.createElement('dd'); dd.textContent = texto;
    dl.appendChild(dt); dl.appendChild(dd);
  }
  function llenarLista(el, items) {
    el.textContent = '';
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; el.appendChild(li); });
  }

  function construirResultado() {
    var area = AREAS[valor('area')];
    var rol = valor('rol'), sector = valor('sector'), urgencia = valor('urgencia');
    var objetivo = valor('objetivo'), descripcion = valor('descripcion');

    var dl = document.getElementById('resumen');
    dl.textContent = '';
    linea(dl, 'Tipo de empresa o rol', rol);
    linea(dl, 'Sector', sector);
    linea(dl, 'Área del reto', area.etiqueta);
    linea(dl, 'Descripción', descripcion);
    linea(dl, 'Objetivo', objetivo);
    linea(dl, 'Urgencia', urgencia);

    var orient = 'Por el área que eligió (' + area.etiqueta.toLowerCase() + '), el perfil que suele ayudar es: ' + area.especialista + '.';
    if (rol.indexOf('Institución') === 0) {
      orient += ' Como institución, indique también cuántas personas atendería y qué indicadores necesita; es el punto de partida para plantear un programa.';
    } else if (rol.indexOf('Consultor') === 0) {
      orient += ' Como consultor/a o especialista, puede indicar en su correo qué tipo de casos le interesa recibir.';
    }
    document.getElementById('orientacion').textContent = orient;
    llenarLista(document.getElementById('pasos'), area.pasos);
    llenarLista(document.getElementById('preparar'), area.preparar);

    var urg = urgencia === 'Esta semana'
      ? 'Usted indicó urgencia alta: priorice el primer paso y envíenos su consulta hoy.'
      : urgencia === 'Este mes'
        ? 'Usted indicó que es para este mes: complete el primer paso esta semana y envíenos su consulta.'
        : 'Puede avanzar a su ritmo: empiece por el primer paso y envíenos su consulta cuando quiera.';
    document.getElementById('aviso-urgencia').textContent = urg;
    document.getElementById('aviso-area').textContent = valor('area') === 'legal'
      ? 'Importante: esta orientación es general y no constituye asesoría legal ni fiscal. Las normas varían según el país y cambian con frecuencia.'
      : (valor('area') === 'finanzas' ? 'Para finanzas, comparta solo rangos aproximados; antes de analizar cifras personales le pediremos su autorización expresa.' : '');

    var NL = '\r\n';
    cuerpoCorreo = [
      'Consulta enviada desde asesor-si.tech/consulta/',
      '',
      'Tipo de empresa o rol: ' + rol,
      'Sector: ' + sector,
      'Área del reto: ' + area.etiqueta,
      'Descripción: ' + descripcion,
      'Objetivo: ' + objetivo,
      'Urgencia: ' + urgencia,
      '',
      'Orientación inicial (reglas fijas del navegador; no sustituye la respuesta de Asesor-SI): perfil sugerido: ' + area.especialista + '.',
      '',
      'Consentimiento: he leído Cómo protegemos su información y el Aviso de Privacidad Integral, y autorizo que Asesor-SI use esta información para atender mi consulta.'
    ].join(NL);
    var asunto = 'Consulta Asesor-SI: ' + area.etiqueta;
    var enlace = document.getElementById('btn-enviar');
    enlace.href = 'mailto:asesor-si@emprendhec.com?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(cuerpoCorreo);
    document.getElementById('texto-correo').value = 'Para: asesor-si@emprendhec.com' + NL + 'Asunto: ' + asunto + NL + NL + cuerpoCorreo;
    estado.textContent = '';
  }

  function mostrarResultado() {
    construirResultado();
    form.hidden = true;
    document.querySelector('.progreso').hidden = true;
    resultado.hidden = false;
    document.getElementById('h-resultado').focus();
  }

  function reiniciar() {
    form.reset();
    resultado.hidden = true;
    form.hidden = false;
    document.querySelector('.progreso').hidden = false;
    limpiarError();
    mostrarPaso(0, true);
  }

  btnSiguiente.addEventListener('click', function () {
    if (!validar(actual)) { return; }
    if (actual === total - 1) { mostrarResultado(); } else { mostrarPaso(actual + 1, true); }
  });
  btnAtras.addEventListener('click', function () { limpiarError(); if (actual > 0) { mostrarPaso(actual - 1, true); } });
  document.getElementById('btn-reiniciar').addEventListener('click', reiniciar);
  form.addEventListener('submit', function (e) { e.preventDefault(); btnSiguiente.click(); });

  document.getElementById('btn-copiar').addEventListener('click', function () {
    var area = document.getElementById('texto-correo');
    var texto = area.value;
    function listo() { estado.textContent = 'Resumen copiado. Péguelo en un correo a asesor-si@emprendhec.com.'; }
    function respaldo() {
      area.focus(); area.select();
      try { document.execCommand('copy'); listo(); }
      catch (err) { estado.textContent = 'No pudimos copiar automáticamente. El texto está seleccionado: use Ctrl+C (o Cmd+C).'; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(listo, respaldo);
    } else { respaldo(); }
  });

  mostrarPaso(0, false);
})();
