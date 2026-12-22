/*
 * Home: church count and map preview (from the church service; the map and its tiles wait until
 * the reader comes near) and keyboard focus for the photo wall (its parallax is CSS). Countdowns
 * run in components/countdown.js.
 */
(function(RIBBI) {
    'use strict';
    const near = (element) => new Promise((resolve) => {
        new IntersectionObserver((entries, observer) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            observer.disconnect();
            resolve()
        }, {
            rootMargin: '400px'
        }).observe(element)
    });
    async function initIndexPage() {
        const container = document.getElementById('home-church-map');
        const hint = document.getElementById('home-church-hint');
        try {
            const churches = await RIBBI.churches.list();
            const count = RIBBI.churches.countLabel(churches.length);
            document.getElementById('home-proof-churches').textContent = count;
            await near(container);
            const result = RIBBI.churchMap.render(container, churches, function(id) {
                location.href = 'pages/churches.html#church-' + encodeURIComponent(id)
            }, {
                dragging: !L.Browser.mobile,
                zoomControl: !L.Browser.mobile
            });
            if (result) {
                result.map.on('click', function() {
                    location.href = 'pages/churches.html'
                });
                hint.innerHTML = '<i class="fa-solid fa-church" aria-hidden="true"></i><span aria-hidden="true">' + churches.length + '</span><span class="visually-hidden">' + count + '</span>';
                hint.hidden = !1
            }
        } catch {
            container.hidden = !0
        }
    }

    function initPhotoWall(wall) {
        const viewport = wall.querySelector('.photo-wall__viewport');
        const columns = Array.from(wall.querySelectorAll('.photo-wall__column'));
        if (getComputedStyle(columns[0]).animationName === 'none') return;

        function nudge(tile) {
            const column = tile.closest('.photo-wall__column');
            const view = viewport.getBoundingClientRect();
            const box = tile.getBoundingClientRect();
            const offset = parseFloat(getComputedStyle(column).translate.split(' ')[1]) || 0;
            const top = box.top - offset;
            const inset = view.height * 0.1;
            const down = Math.max(view.top, 0) + inset - top;
            const up = Math.min(view.bottom, innerHeight) - inset - top - box.height;
            columns.forEach(function(other) {
                other.style.translate = ''
            });
            if (down > 0 || up < 0) {
                column.style.translate = '0 ' + (down > 0 ? down : up) + 'px'
            }
        }

        function revealTile(tile) {
            const view = viewport.getBoundingClientRect();
            if (view.top >= 0 && view.bottom <= innerHeight) {
                nudge(tile);
                return
            }
            window.scrollTo({
                top: scrollY + view.top - (innerHeight - view.height) / 2,
                behavior: 'instant'
            });
            requestAnimationFrame(function() {
                requestAnimationFrame(function() {
                    nudge(tile)
                })
            })
        }
        let focusedTile = null;
        let settle;

        function revealWhenSettled() {
            clearTimeout(settle);
            settle = setTimeout(function() {
                window.removeEventListener('scroll', revealWhenSettled);
                if (focusedTile) {
                    revealTile(focusedTile)
                }
            }, 150)
        }
        wall.addEventListener('focusin', function(event) {
            focusedTile = event.target.closest('.photo-tile');
            if (focusedTile) {
                window.addEventListener('scroll', revealWhenSettled);
                revealWhenSettled()
            }
        });
        wall.addEventListener('focusout', function(event) {
            if (!wall.contains(event.relatedTarget)) {
                focusedTile = null;
                columns.forEach(function(column) {
                    column.style.translate = ''
                })
            }
        })
    }
    RIBBI.register('page:home', {
        init() {
            initIndexPage();
            initPhotoWall(document.querySelector('.photo-wall'))
        }
    })
})(self.RIBBI = self.RIBBI || {})