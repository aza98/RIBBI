/*
 * Fills text and links from RIBBI.config:
 *   data-config-text="contact.whatsappDisplay"   sets the text
 *   data-config-href="social.youtube"            sets href (with data-href-prefix), or removes it when empty
 *   data-config-optional="path"                  hides the element while that value is empty
 *   data-config-pending="path"                   shows the note only while that value is empty
 *   data-config-subject / data-config-message    prefill a mailto: link (with data-href-prefix="mailto:")
 * Runs after footer, settings and WhatsApp button have rendered their markup.
 */
(function(RIBBI) {
    'use strict';

    function read(config, path) {
        let value = config;
        for (const part of path.split('.')) {
            if (!value || !Object.prototype.hasOwnProperty.call(value, part)) return '';
            value = value[part]
        }
        return typeof value === 'string' ? value : ''
    }

    function mailQuery(element) {
        if (element.dataset.hrefPrefix !== 'mailto:') return '';
        const params = Object.entries({
            subject: element.dataset.configSubject,
            body: element.dataset.configMessage
        }).filter(([, value]) => value).map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join('&');
        return params ? `?${params}` : ''
    }
    RIBBI.register('component:config-bindings', {
        init(app) {
            for (const note of document.querySelectorAll('[data-config-pending]')) {
                note.hidden = Boolean(read(app.config, note.dataset.configPending).trim())
            }
            for (const element of document.querySelectorAll('[data-config-text], [data-config-href], [data-config-optional]')) {
                if (element.hasAttribute('data-config-text')) element.textContent = read(app.config, element.dataset.configText);
                if (element.hasAttribute('data-config-href')) {
                    const value = read(app.config, element.dataset.configHref);
                    if (value) element.setAttribute('href', (element.dataset.hrefPrefix || '') + value + mailQuery(element));
                    else element.removeAttribute('href')
                }
                if (element.hasAttribute('data-config-optional')) {
                    const path = element.dataset.configOptional || element.dataset.configText || element.dataset.configHref;
                    element.hidden = !read(app.config, path).trim()
                }
            }
        }
    })
})(self.RIBBI = self.RIBBI || {})