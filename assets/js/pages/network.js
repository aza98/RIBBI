/*
 * Red (Conexión) page: live church count in the story, and motion (network web, 3.5.7.10
 * circles and line, story tree, principles, beliefs balance, join paths, signature), only
 * with GSAP and without reduced motion.
 */
(function(RIBBI) {
    'use strict';

    function initNetworkPage() {
        if (!window.gsap || !window.ScrollTrigger) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', function() {
            function drawFrom(paths) {
                paths.forEach(function(path) {
                    const length = path.getTotalLength();
                    gsap.set(path, {
                        strokeDasharray: length,
                        strokeDashoffset: length
                    })
                })
            }
            const links = gsap.utils.toArray('.red-web__links path');
            drawFrom(links);
            gsap.timeline({
                defaults: {
                    ease: 'expo.out'
                }
            }).from('.red-web__node--core, .red-web__core-ring', {
                scale: 0,
                svgOrigin: '200 200',
                duration: 0.8
            }).to(links, {
                strokeDashoffset: 0,
                duration: 1.1,
                stagger: 0.05
            }, 0.2).from('.red-web__node:not(.red-web__node--core)', {
                scale: 0,
                duration: 0.7,
                stagger: gsap.utils.distribute({
                    amount: 0.6,
                    from: 'start'
                }),
            }, 0.4);
            const ripple = gsap.utils.distribute({
                amount: 0.45,
                from: 'start'
            });
            const toSeconds = gsap.utils.mapRange(3, 10, 0.6, 1.3);
            gsap.from('.red-web__ring', {
                scale: 0,
                opacity: 0,
                svgOrigin: '200 200',
                duration: 0.9,
                ease: 'expo.out',
                stagger: ripple
            });
            gsap.from('.red-web__tag', {
                scale: 0,
                duration: 0.6,
                ease: 'back.out(2)',
                delay: 0.5,
                stagger: ripple
            });
            gsap.utils.toArray('.red-web__tag text').forEach(function(text) {
                gsap.from(text, {
                    textContent: 0,
                    snap: {
                        textContent: 1
                    },
                    duration: toSeconds(Number(text.dataset.count)),
                    ease: 'power1.out',
                    delay: 0.6
                })
            });
            gsap.from('.vision-step__num', {
                scale: 0,
                duration: 0.8,
                ease: 'back.out(1.7)',
                stagger: 0.15,
                clearProps: 'transform',
                scrollTrigger: {
                    trigger: '.vision-steps',
                    start: 'top 85%'
                }
            });
            gsap.from('.vision-steps', {
                '--line': 0,
                duration: 1.2,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: '.vision-steps',
                    start: 'top 85%'
                }
            });
            const loops = [gsap.to('.red-web__rings', {
                rotation: 360,
                svgOrigin: '200 200',
                duration: 120,
                repeat: -1,
                ease: 'none',
                paused: !0
            }), gsap.to('.red-web__node:not(.red-web__node--core)', {
                y: 'random(-6, 6)',
                x: 'random(-4, 4)',
                duration: 'random(2.5, 4)',
                repeat: -1,
                yoyo: !0,
                ease: 'sine.inOut',
                delay: 1.4,
                paused: !0,
            }), ];
            const web = document.querySelector('.red-web');
            const nodes = web.querySelector('.red-web__nodes');
            const moveX = gsap.quickTo(nodes, 'x', {
                duration: 0.8,
                ease: 'power3.out'
            });
            const moveY = gsap.quickTo(nodes, 'y', {
                duration: 0.8,
                ease: 'power3.out'
            });
            const toOffset = gsap.utils.pipe(gsap.utils.mapRange(0, 1, -12, 12), gsap.utils.clamp(-12, 12));

            function onPointer(event) {
                const box = web.getBoundingClientRect();
                moveX(toOffset((event.clientX - box.left) / box.width));
                moveY(toOffset((event.clientY - box.top) / box.height))
            }
            ScrollTrigger.create({
                trigger: web,
                onToggle: function(self) {
                    loops.forEach(function(loop) {
                        loop.paused(!self.isActive)
                    });
                    if (self.isActive) {
                        window.addEventListener('pointermove', onPointer)
                    } else {
                        window.removeEventListener('pointermove', onPointer)
                    }
                },
            });
            const branches = gsap.utils.toArray('.story-tree__branches path');
            drawFrom(branches);
            gsap.timeline({
                scrollTrigger: {
                    trigger: '.story-tree',
                    start: 'top 80%',
                    end: 'bottom 45%',
                    scrub: 0.6
                }
            }).from('.story-tree__seed', {
                scale: 0,
                duration: 0.2
            }).to(branches, {
                strokeDashoffset: 0,
                stagger: 0.04,
                duration: 0.4
            }).from('.story-tree__dots circle:not(.story-tree__seed)', {
                scale: 0,
                stagger: 0.03,
                duration: 0.2
            }, 0.25).from('.story-tree__future path', {
                opacity: 0,
                stagger: 0.04,
                duration: 0.25
            }, 0.55);
            gsap.utils.toArray('.principle').forEach(function(item) {
                const lines = gsap.utils.toArray('.principle-icon__line', item);
                drawFrom(lines);
                gsap.timeline({
                    scrollTrigger: {
                        trigger: item,
                        start: 'top 75%'
                    },
                    defaults: {
                        ease: 'expo.out'
                    }
                }).to(lines, {
                    strokeDashoffset: 0,
                    duration: 1.2,
                    stagger: 0.12
                }).from(item.querySelector('.principle-icon__fill'), {
                    scale: 0,
                    duration: 0.8
                }, 0.3)
            });
            const beam = '.beliefs-balance__beam';
            const left = '.beliefs-balance__pan--left';
            const right = '.beliefs-balance__pan--right';
            const half = 120;
            const tilt = {
                angle: 0
            };

            function place() {
                const rad = (tilt.angle * Math.PI) / 180;
                const drop = half * Math.sin(rad);
                const pull = half * (1 - Math.cos(rad));
                gsap.set(beam, {
                    rotation: tilt.angle,
                    svgOrigin: '180 40'
                });
                gsap.set(left, {
                    x: pull,
                    y: -drop
                });
                gsap.set(right, {
                    x: -pull,
                    y: drop
                })
            }
            const swing = gsap.timeline({
                onUpdate: place,
                scrollTrigger: {
                    trigger: '.beliefs-balance',
                    start: 'top 85%',
                    once: !0
                },
            });
            swing.set(tilt, {
                angle: -8
            }).to(tilt, {
                angle: 5,
                duration: 0.8,
                ease: 'power2.inOut'
            }).to(tilt, {
                angle: 0,
                duration: 1.8,
                ease: 'elastic.out(1, 0.35)'
            });
            gsap.from('.network-join__path', {
                y: 28,
                opacity: 0,
                duration: 0.75,
                ease: 'power3.out',
                stagger: 0.12,
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: '.network-join__paths',
                    start: 'top 85%'
                },
            });
            if (window.DrawSVGPlugin) {
                gsap.registerPlugin(DrawSVGPlugin);
                gsap.from('.signature-line__stroke', {
                    drawSVG: 0,
                    duration: 0.9,
                    stagger: 0.55,
                    ease: 'power1.inOut',
                    scrollTrigger: {
                        trigger: '.signature-line',
                        start: 'top 80%',
                        once: !0
                    }
                })
            }
            return function() {
                window.removeEventListener('pointermove', onPointer)
            }
        })
    }
    async function showChurchCount() {
        try {
            const [churches, missionaries] = await Promise.all([RIBBI.churches.list(), RIBBI.churches.missionaries()]);
            const missions = missionaries.length + churches.filter((church) => church.kind === 'mission').length;
            document.getElementById('story-count').textContent = `${RIBBI.churches.countLabel(churches.length)} · ${missions} misioneros`
        } catch {}
    }
    RIBBI.register('page:network', {
        init() {
            showChurchCount();
            initNetworkPage()
        }
    })
})(self.RIBBI = self.RIBBI || {})