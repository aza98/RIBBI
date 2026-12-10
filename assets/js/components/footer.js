/*
 * Site footer, rendered into .site-footer so every page shares one markup:
 * identity (brand, the network's full name and contact.address), page links, legal links, social
 * links and contact (WhatsApp, contact.email) from config (filled by config-bindings.js; empty
 * values stay hidden), and the credit line with the current year.
 */
(function(RIBBI) {
    'use strict';

    const STRINGS = {
        networkName: 'Red de Iglesias Bíblicas Bautistas Interdependientes.',
        footerNavigation: 'Explora RIBBI',
        home: 'Inicio',
        network: 'Conexión',
        churches: 'Iglesias',
        events: 'Eventos',
        social: 'Redes',
        youtube: 'YouTube',
        facebookEncuentroJuvenil: 'Encuentro Juvenil',
        facebookCima: 'CIMA México',
        links: 'Enlaces',
        privacy: 'Aviso de privacidad',
        saucillo: 'El Saucillo',
        opensNewTab: '(se abre en otra pestaña)',
        credit: (year) => `<span>© ${year} RIBBI</span><span>Hecho con <i class="fa-solid fa-heart" aria-hidden="true"></i><span class="visually-hidden">amor</span> para Dios</span>`
    };

    RIBBI.register('component:footer', {
        init(app) {
            const footer = document.querySelector('.site-footer');
            if (!footer) return;
            footer.innerHTML = `
        <div class="site-footer__identity">
            <a class="site-footer__brand" href="${app.url('index.html')}"><svg class="brand-mark" viewBox="0 0 1024 1024" width="40" height="40" aria-hidden="true"><use href="${app.url('assets/icons/app/logo.svg')}#mark"></use></svg><span data-config-text="brand.appName"></span></a>
            <p class="site-footer__name">${STRINGS.networkName}</p>
            <p class="site-footer__name" data-config-text="contact.address" data-config-optional="contact.address"></p>
        </div>
        <div class="site-footer__groups">
            <nav class="site-footer__group" aria-labelledby="footer-explore">
                <h2 id="footer-explore">${STRINGS.footerNavigation}</h2>
                <a href="${app.url('index.html')}"><i class="fa-solid fa-house" aria-hidden="true"></i>${STRINGS.home}</a>
                <a href="${app.url('pages/network.html')}"><i class="fa-solid fa-people-group" aria-hidden="true"></i>${STRINGS.network}</a>
                <a href="${app.url('pages/churches.html')}"><i class="fa-solid fa-church" aria-hidden="true"></i>${STRINGS.churches}</a>
                <a href="${app.url('pages/events.html')}"><i class="fa-solid fa-calendar" aria-hidden="true"></i>${STRINGS.events}</a>
            </nav>
            <div class="site-footer__group" role="group" aria-labelledby="footer-links">
                <h2 id="footer-links">${STRINGS.links}</h2>
                <a href="${app.url('pages/privacy.html')}"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i>${STRINGS.privacy}</a>
                <a target="_blank" rel="noopener" data-config-href="links.saucillo" data-config-optional="links.saucillo"><i class="fa-solid fa-globe" aria-hidden="true"></i>${STRINGS.saucillo}<span class="visually-hidden">${STRINGS.opensNewTab}</span></a>
            </div>
            <div class="site-footer__group" role="group" aria-labelledby="footer-social">
                <h2 id="footer-social">${STRINGS.social}</h2>
                <a target="_blank" rel="noopener" data-config-href="social.youtube" data-config-optional="social.youtube"><i class="fa-brands fa-youtube" aria-hidden="true"></i>${STRINGS.youtube}</a>
                <a target="_blank" rel="noopener" data-config-href="social.facebookEncuentroJuvenil" data-config-optional="social.facebookEncuentroJuvenil"><i class="fa-brands fa-facebook" aria-hidden="true"></i>${STRINGS.facebookEncuentroJuvenil}</a>
                <a target="_blank" rel="noopener" data-config-href="social.facebookCima" data-config-optional="social.facebookCima"><i class="fa-brands fa-facebook" aria-hidden="true"></i>${STRINGS.facebookCima}</a>
                <a target="_blank" rel="noopener" data-config-href="contact.whatsappNumber" data-href-prefix="https://wa.me/" data-config-optional="contact.whatsappNumber"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i><span data-config-text="contact.whatsappDisplay"></span></a>
                <a data-config-href="contact.email" data-href-prefix="mailto:" data-config-optional="contact.email"><i class="fa-solid fa-envelope" aria-hidden="true"></i><span data-config-text="contact.email"></span></a>
            </div>
        </div>
        <p class="site-footer__credit">${STRINGS.credit(new Date().getFullYear())}</p>
    `;
        }
    });
})(self.RIBBI = self.RIBBI || {});