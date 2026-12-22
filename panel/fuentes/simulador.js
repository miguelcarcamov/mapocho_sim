// Pestaña del simulador: el motor y la interfaz viven en la página del repositorio mapocho_sim y
// se muestran aquí dentro de un marco. Se carga recién cuando se abre la pestaña, porque pesa
// bastante y la mayoría de las visitas no lo usa; el registro de dibujos del panel solo corre
// sobre lo que está visible, así que sirve de disparador.
(() => {
  'use strict';
  const alto = () => Math.max(620, Math.round(window.innerHeight * 0.86));
  window.dash.draw('simulador', (el) => {
    const marco = el.querySelector('#marco-simulador');
    if (!marco) return;
    marco.style.height = alto() + 'px';
    if (!marco.getAttribute('src')) marco.setAttribute('src', marco.dataset.src);
  });
})();
