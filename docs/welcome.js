/* ==========================================================================
   LIMAGOCHI · Mensaje de bienvenida al elegir la clase de un huevo nuevo: cuidados básicos y cómo evoluciona cada clase.
   ========================================================================== */
(() => {
'use strict';
const L = window.LIMA;
const COMMON = ['🍽️ Dale de comer cuando le baje el hambre (las comidas cambian su peso y su forma).', '🧹 Limpia sus caquitas y cúralo si enferma.', '💡 Apaga la luz para que duerma y recupere energía.', '🎮 Juega y háblale: la felicidad y la disciplina también bajan.'];
const TEXT = {
  nature: { icon: '🌿', name: 'Naturaleza', intro: 'Los Limagochi de Naturaleza son los clásicos: ritmo normal y sin trucos.', tips: ['Sus barras bajan a ritmo normal: revisa al menos cada pocas horas.', 'Evoluciona según tus cuidados (errores), la comida que le das, lo que juega, duerme y aprende, y sus talentos.', 'Es la clase más equilibrada: perfecta para aprender.'] },
  rock: { icon: '🪨', name: 'Roca', intro: 'Los Limagochi de Roca son duros y pacientes.', tips: ['Sus barras bajan muy despacio (×0,35) y se recuperan despacio (×0,5): aguantan horas sin ti.', 'Lo que importa es la constancia: visitas separadas unas 3 horas, aguantar ausencias largas y no descuidarlos.', 'Jugar mucho (Lima Kart incluido) y los mimos también cambian en qué se convierten.'] },
  fire: { icon: '🔥', name: 'Fuego', intro: 'Los Limagochi de Fuego son intensos y no paran.', tips: ['Sus barras bajan rápido (×1,5) pero se recuperan rápido (×1,6): piden más atención y la agradecen.', 'Les encanta competir: minijuegos ganados y carreras de Lima Kart deciden sus formas.', 'Visitas frecuentes (cada hora o más) y muchos mimos los hacen crecer felices.'] },
  moon: { icon: '🌙', name: 'Luna', intro: 'Los Limagochi de Luna son nocturnos y soñadores.', tips: ['Sus barras bajan despacio (×0,6) y de noche (21–7 h) casi se paran (×0,3); duermen mejor de noche.', 'Evolucionan por hábitos: visitas de noche y de día, horas de sueño y mimos.', 'Dejarlos dormir bien y visitarlos por la noche les abre formas únicas.'] },
  cosmos: { icon: '✨', name: 'Cosmos', intro: 'Los Limagochi de Cosmos son curiosos y aprenden rapidísimo.', tips: ['Aprenden talentos ×1,4 más rápido y su felicidad baja despacio (×0,6).', 'Se despistan: la disciplina baja más rápido (×1,4) y gastan más energía y comida.', 'Evolucionan por talentos (pintura, escritura, música, cocina, deporte, jardinería, pesca), lecciones y juego.'] }
};
function show(cls, A) {
  const t = TEXT[cls] || TEXT.nature;
  const nodes = [A.p(`${t.icon} ¡Enhorabuena! Has adquirido una gran responsabilidad.`), A.p(t.intro)];
  t.tips.forEach(x => nodes.push(A.p('• ' + x)));
  nodes.push(A.p('Cuidados básicos de todos los Limagochi:'));
  COMMON.forEach(x => nodes.push(A.p(x)));
  nodes.push(A.p('Mira el menú 📖 Guía cuando quieras. ¡Cuídalo mucho!'));
  nodes.push(A.btn('¡Entendido!', () => A.closePanel()));
  A.openPanel(nodes, { full: true });
}
L.welcome = { show, TEXT };
})();
