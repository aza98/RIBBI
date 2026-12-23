/* Site footer, rendered into .site-footer so every page shares one markup. */
(function (RIBBI) {
  'use strict';

  const STRINGS = {
    networkName: 'Red de Iglesias Bíblicas Bautistas Interdependientes.',
    footerNavigation: 'Explora RIBBI',
    home: 'Inicio',
    network: 'Conexión',
    churches: 'Iglesias',
    events: 'Eventos',
    social: 'Síguenos',
    facebook: 'Facebook',
    whatsapp: 'WhatsApp',
    youtube: 'YouTube',
    facebookEncuentroJuvenil: 'Encuentro Juvenil',
    facebookCima: 'CIMA México',
    links: 'Enlaces',
    privacy: 'Privacidad',
    saucillo: 'El Saucillo',
    opensNewTab: '(se abre en otra pestaña)',
    credit: (year) =>
      `<span>© ${year} RIBBI</span><span>Hecho con ${RIBBI.icon('heart')}<span class="visually-hidden">amor</span> para Dios</span>`
  };

  RIBBI.register('component:footer', {
    init(app) {
      const footer = document.querySelector('.site-footer');
      if (!footer) return;
      const newTab = `<span class="visually-hidden">${STRINGS.opensNewTab}</span>`;
      footer.innerHTML = `
        <div class="site-footer__identity">
          <div>
            <a class="site-footer__brand" href="${app.url('index.html')}"><svg class="brand-mark" viewBox="0 0 1024 1024" width="40" height="40" aria-hidden="true"><use href="${app.url('assets/icons/app/logo.svg')}#mark"></use></svg><span data-config-text="brand.appName"></span></a>
            <p class="site-footer__name">${STRINGS.networkName}</p>
            <p class="site-footer__name" data-config-text="contact.address" data-config-optional="contact.address"></p>
          </div>
          <div class="site-footer__contact">
            <a target="_blank" rel="noopener" data-config-href="contact.whatsappNumber" data-href-prefix="https://wa.me/" data-config-optional="contact.whatsappNumber">${app.icon('whatsapp')}<span><strong>${STRINGS.whatsapp}</strong> <span data-config-text="contact.whatsappDisplay"></span></span>${newTab}</a>
            <a data-config-href="contact.email" data-href-prefix="mailto:" data-config-optional="contact.email">${app.icon('mail')}<span data-config-text="contact.email"></span></a>
          </div>
        </div>
        <div class="site-footer__groups">
          <nav class="site-footer__group" aria-labelledby="footer-explore">
            <h2 id="footer-explore">${STRINGS.footerNavigation}</h2>
            <a data-nav-id="home" href="${app.url('index.html')}">${app.icon('home')}${STRINGS.home}</a>
            <a data-nav-id="network" href="${app.url('pages/network.html')}">${app.icon('network')}${STRINGS.network}</a>
            <a data-nav-id="churches" href="${app.url('pages/churches.html')}">${app.icon('church')}${STRINGS.churches}</a>
            <a data-nav-id="events" href="${app.url('pages/events.html')}">${app.icon('calendar')}${STRINGS.events}</a>
          </nav>
          <div class="site-footer__group" role="group" aria-labelledby="footer-links">
            <h2 id="footer-links">${STRINGS.links}</h2>
            <a data-nav-id="privacy" href="${app.url('pages/privacy.html')}">${app.icon('shield')}${STRINGS.privacy}</a>
            <a target="_blank" rel="noopener" data-config-href="links.saucillo" data-config-optional="links.saucillo">${app.icon('tree')}${STRINGS.saucillo}${newTab}</a>
          </div>
          <div class="site-footer__group" role="group" aria-labelledby="footer-social">
            <h2 id="footer-social">${STRINGS.social}</h2>
            <a target="_blank" rel="noopener" data-config-href="social.youtube" data-config-optional="social.youtube">${app.icon('youtube')}${STRINGS.youtube}${newTab}</a>
            <a target="_blank" rel="noopener" data-config-href="social.facebookEncuentroJuvenil" data-config-optional="social.facebookEncuentroJuvenil">${app.icon('facebook')}<span class="visually-hidden">${STRINGS.facebook}</span>${STRINGS.facebookEncuentroJuvenil}${newTab}</a>
            <a target="_blank" rel="noopener" data-config-href="social.facebookCima" data-config-optional="social.facebookCima">${app.icon('facebook')}<span class="visually-hidden">${STRINGS.facebook}</span>${STRINGS.facebookCima}${newTab}</a>
          </div>
        </div>
        <p class="site-footer__credit">${STRINGS.credit(new Date().getFullYear())}</p>
      `;
    }
  });
})((self.RIBBI = self.RIBBI || {}));
