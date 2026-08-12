#!/usr/bin/env python3
"""Inject data-i18n attributes and language switcher into index.html."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"

LANG_SWITCH = (
    '<div class="flex items-center gap-6">'
    '<nav class="hidden items-center gap-10 text-[13px] uppercase tracking-[0.25em] text-foreground/80 md:flex">'
    '<a href="#galeria" class="hover:text-gold" data-i18n="nav.gallery">Galerie</a>'
    '<a href="#manifesto" class="hover:text-gold" data-i18n="nav.manifest">Manifest</a>'
    '<a href="#pack" class="hover:text-gold" data-i18n="nav.pack">Das Pack</a>'
    '</nav>'
    '<div class="lang-switch" role="group" data-i18n-aria="lang.label" aria-label="Sprache">'
    '<button type="button" class="lang-switch-btn is-active" data-lang="de" aria-pressed="true">DE</button>'
    '<button type="button" class="lang-switch-btn" data-lang="en" aria-pressed="false">EN</button>'
    '</div>'
    '</div>'
)

REPLACEMENTS = [
    (
        '<nav class="hidden items-center gap-10 text-[13px] uppercase tracking-[0.25em] text-foreground/80 md:flex">'
        '<a href="#galeria" class="hover:text-gold">Galerie</a>'
        '<a href="#manifesto" class="hover:text-gold">Manifest</a>'
        '<a href="#pack" class="hover:text-gold">Das Pack</a></nav>',
        LANG_SWITCH,
    ),
    (
        '<h1 class="mx-auto max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">'
        'Verwandle deinen Bildschirm<br/>in ein <span class="font-serif-italic text-gold">Kunstwerk</span></h1>',
        '<h1 class="mx-auto max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl" '
        'data-i18n-html="hero.title">'
        'Verwandle deinen Bildschirm<br/>in ein <span class="font-serif-italic text-gold">Kunstwerk</span></h1>',
    ),
    (
        '<p class="mx-auto mt-8 max-w-xl text-base leading-relaxed font-bold text-white">'
        'Über 100 exklusive Wallpapers in Impasto-Ölmalerei, für Laptop und Smartphone. '
        'Dicke Textur, tiefe Farben und Galerielicht auf all deinen Bildschirmen.</p>',
        '<p class="mx-auto mt-8 max-w-xl text-base leading-relaxed font-bold text-white" data-i18n="hero.subtitle">'
        'Über 100 exklusive Wallpapers in Impasto-Ölmalerei, für Laptop und Smartphone. '
        'Dicke Textur, tiefe Farben und Galerielicht auf all deinen Bildschirmen.</p>',
    ),
    (
        'id="hero-cta" class="rounded-full bg-white px-8 py-4 text-sm font-semibold tracking-wide text-background shadow-lg transition hover:scale-[1.02]">'
        'ICH WILL DIE KOLLEKTION FÜR 9,90 €</a>',
        'id="hero-cta" class="rounded-full bg-white px-8 py-4 text-sm font-semibold tracking-wide text-background shadow-lg transition hover:scale-[1.02]" '
        'data-i18n="hero.cta">ICH WILL DIE KOLLEKTION FÜR 9,90 €</a>',
    ),
    ('<li>Sofortiger Download</li>', '<li data-i18n="hero.bullet1">Sofortiger Download</li>', 1),
    (
        '<li>· Mac, Windows, iPhone und Android</li>',
        '<li data-i18n="hero.bullet2">· Mac, Windows, iPhone und Android</li>',
        1,
    ),
    ('<span>Die Kollektion</span>', '<span data-i18n="gallery.label">Die Kollektion</span>', 1),
    (
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl">'
        'Jeder Bildschirm, ein <span class="font-serif-italic text-gold">Gemälde.</span></h2>',
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl" data-i18n-html="gallery.heading">'
        'Jeder Bildschirm, ein <span class="font-serif-italic text-gold">Gemälde.</span></h2>',
        1,
    ),
    (
        '<p class="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">'
        'Eine Auswahl der Werke aus dem Pack. Besondere Formate, Relief und Farbe, '
        'die dich stundenlang nur auf deinen Bildschirm blicken lassen – ohne Eile, in voller Auflösung.</p>',
        '<p class="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground" data-i18n="gallery.desc">'
        'Eine Auswahl der Werke aus dem Pack. Besondere Formate, Relief und Farbe, '
        'die dich stundenlang nur auf deinen Bildschirm blicken lassen – ohne Eile, in voller Auflösung.</p>',
        1,
    ),
    (
        '<p class="mt-6 font-serif-italic text-xl text-white/90">'
        '+ über 100 weitere Werke warten im vollständigen Pack auf dich</p>',
        '<p class="mt-6 font-serif-italic text-xl text-white/90" data-i18n="gallery.more">'
        '+ über 100 weitere Werke warten im vollständigen Pack auf dich</p>',
        1,
    ),
    ('<span>Manifest</span>', '<span data-i18n="manifesto.label">Manifest</span>', 1),
    (
        '<p class="mt-8 font-serif-italic text-2xl leading-relaxed text-foreground/95 md:text-3xl">'
        'Jedes Wallpaper entsteht wie ein echtes Gemälde: mit dicken Farbschichten, Relief und Licht, '
        'die deinem Bildschirm die Präsenz eines Originals geben.</p>',
        '<p class="mt-8 font-serif-italic text-2xl leading-relaxed text-foreground/95 md:text-3xl" data-i18n="manifesto.p1">'
        'Jedes Wallpaper entsteht wie ein echtes Gemälde: mit dicken Farbschichten, Relief und Licht, '
        'die deinem Bildschirm die Präsenz eines Originals geben.</p>',
        1,
    ),
    (
        '<p class="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/90">'
        'Keine generischen Verläufe, keine sich wiederholenden Muster: jedes Bild wurde geschaffen, '
        'um deinen Bildschirm der Kunst näherzubringen.</p>',
        '<p class="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/90" data-i18n="manifesto.p2">'
        'Keine generischen Verläufe, keine sich wiederholenden Muster: jedes Bild wurde geschaffen, '
        'um deinen Bildschirm der Kunst näherzubringen.</p>',
        1,
    ),
    ('<span>Kunst x Bildschirm</span>', '<span data-i18n="compare.label">Kunst x Bildschirm</span>', 1),
    (
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl">'
        'Der Unterschied, den <span class="font-serif-italic text-gold">Kunst</span> macht</h2>',
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl" data-i18n-html="compare.heading">'
        'Der Unterschied, den <span class="font-serif-italic text-gold">Kunst</span> macht</h2>',
        1,
    ),
    (
        '<p class="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">'
        'Ziehe und vergleiche: derselbe Raum mit dem Werks-Wallpaper und mit unserer Kunst, '
        'die den Pinsel aufdrückt.</p>',
        '<p class="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground" data-i18n="compare.desc">'
        'Ziehe und vergleiche: derselbe Raum mit dem Werks-Wallpaper und mit unserer Kunst, '
        'die den Pinsel aufdrückt.</p>',
        1,
    ),
    (
        'id="ba-slider" role="slider" aria-label="Vorher-Nachher-Bild vergleichen"',
        'id="ba-slider" role="slider" data-i18n-aria="compare.sliderLabel" aria-label="Vorher-Nachher-Bild vergleichen"',
        1,
    ),
    ('alt="Nachher"', 'alt="Nachher" data-i18n-alt="compare.after"', 1),
    ('alt="Vorher"', 'alt="Vorher" data-i18n-alt="compare.before"', 1),
    ('<span>Das Pack</span>', '<span data-i18n="pack.label">Das Pack</span>', 1),
    (
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl">'
        'Alles, was du <span class="font-serif-italic text-gold">erhältst</span></h2>',
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl" data-i18n-html="pack.heading">'
        'Alles, was du <span class="font-serif-italic text-gold">erhältst</span></h2>',
        1,
    ),
    (
        '<h3 class="text-lg font-semibold text-foreground">100 exklusive Kunstwerke</h3>',
        '<h3 class="text-lg font-semibold text-foreground" data-i18n="pack.f01.title">100 exklusive Kunstwerke</h3>',
        1,
    ),
    (
        '<p class="mt-1 text-sm leading-relaxed text-white/80">'
        'Vollständige Kollektion in hoher Qualität – nirgendwo sonst im Internet zu finden.</p>',
        '<p class="mt-1 text-sm leading-relaxed text-white/80" data-i18n="pack.f01.desc">'
        'Vollständige Kollektion in hoher Qualität – nirgendwo sonst im Internet zu finden.</p>',
        1,
    ),
    (
        '<h3 class="text-lg font-semibold text-foreground">4K für Laptop</h3>',
        '<h3 class="text-lg font-semibold text-foreground" data-i18n="pack.f02.title">4K für Laptop</h3>',
        1,
    ),
    (
        '<p class="mt-1 text-sm leading-relaxed text-white/80">'
        'Auflösung 3840×2160, scharf auf jedem Monitor, ohne Treppchenbildung.</p>',
        '<p class="mt-1 text-sm leading-relaxed text-white/80" data-i18n="pack.f02.desc">'
        'Auflösung 3840×2160, scharf auf jedem Monitor, ohne Treppchenbildung.</p>',
        1,
    ),
    (
        '<h3 class="text-lg font-semibold text-foreground">Versionen fürs Smartphone</h3>',
        '<h3 class="text-lg font-semibold text-foreground" data-i18n="pack.f03.title">Versionen fürs Smartphone</h3>',
        1,
    ),
    (
        '<p class="mt-1 text-sm leading-relaxed text-white/80">'
        'Jedes Werk neu komponiert für Hochkant-Displays, ohne die Komposition zu verlieren.</p>',
        '<p class="mt-1 text-sm leading-relaxed text-white/80" data-i18n="pack.f03.desc">'
        'Jedes Werk neu komponiert für Hochkant-Displays, ohne die Komposition zu verlieren.</p>',
        1,
    ),
    (
        '<h3 class="text-lg font-semibold text-foreground">Sofortiger Download</h3>',
        '<h3 class="text-lg font-semibold text-foreground" data-i18n="pack.f04.title">Sofortiger Download</h3>',
        1,
    ),
    (
        '<p class="mt-1 text-sm leading-relaxed text-white/80">'
        'Zahlen, herunterladen. Dateien nach Gerät sortiert, sofort einsatzbereit.</p>',
        '<p class="mt-1 text-sm leading-relaxed text-white/80" data-i18n="pack.f04.desc">'
        'Zahlen, herunterladen. Dateien nach Gerät sortiert, sofort einsatzbereit.</p>',
        1,
    ),
    (
        '<span>Wer es schon auf dem Bildschirm hat</span>',
        '<span data-i18n="social.label">Wer es schon auf dem Bildschirm hat</span>',
        1,
    ),
    (
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl">'
        'Echte Kundenfotos mit den Werken auf <span class="font-serif-italic text-gold">Laptop</span> '
        'und <span class="font-serif-italic text-gold">Handy</span>.</h2>',
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl" data-i18n-html="social.heading">'
        'Echte Kundenfotos mit den Werken auf <span class="font-serif-italic text-gold">Laptop</span> '
        'und <span class="font-serif-italic text-gold">Handy</span>.</h2>',
        1,
    ),
    (
        '<p class="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">'
        'Sieh, wie die Werke auf echten Bildschirmen lebendig werden. '
        'Dasselbe Gemälde, zwei Geräte, eine visuelle Wirkung.</p>',
        '<p class="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground" data-i18n="social.desc">'
        'Sieh, wie die Werke auf echten Bildschirmen lebendig werden. '
        'Dasselbe Gemälde, zwei Geräte, eine visuelle Wirkung.</p>',
        1,
    ),
    (
        'id="social-prev" aria-label="Vorherige Folie"',
        'id="social-prev" data-i18n-aria="social.prev" aria-label="Vorherige Folie"',
        1,
    ),
    (
        'id="social-next" aria-label="Nächste Folie"',
        'id="social-next" data-i18n-aria="social.next" aria-label="Nächste Folie"',
        1,
    ),
    ('alt="Kundenfoto: Kunstwerk auf Drei-Monitor-Setup"', 'alt="Kundenfoto: Kunstwerk auf Drei-Monitor-Setup" data-i18n-alt="social.alt1"', 1),
    ('alt="Kundenfoto: Kunstwerk auf Laptop und Handy"', 'alt="Kundenfoto: Kunstwerk auf Laptop und Handy" data-i18n-alt="social.alt2"', 1),
    ('alt="Kundenfoto: Kunstwerk auf Laptop und Monitor"', 'alt="Kundenfoto: Kunstwerk auf Laptop und Monitor" data-i18n-alt="social.alt3"', 1),
    ('alt="Kundenfoto: Lob für das Kunstwerk auf dem Laptop"', 'alt="Kundenfoto: Lob für das Kunstwerk auf dem Laptop" data-i18n-alt="social.alt4"', 1),
    ('alt="Kundenfoto: Kunstwerk auf dem Laptop"', 'alt="Kundenfoto: Kunstwerk auf dem Laptop" data-i18n-alt="social.alt5"', 1),
    ('alt="Kundenfoto: Tutto Passa auf dem Laptop"', 'alt="Kundenfoto: Tutto Passa auf dem Laptop" data-i18n-alt="social.alt6"', 1),
    ('<span>Angebot</span>', '<span data-i18n="offer.label">Angebot</span>', 1),
    (
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl">'
        'Nimm die <span class="font-serif-italic text-gold">Galerie</span> mit</h2>',
        '<h2 class="mt-5 text-4xl font-semibold md:text-6xl" data-i18n-html="offer.heading">'
        'Nimm die <span class="font-serif-italic text-gold">Galerie</span> mit</h2>',
        1,
    ),
    (
        '<p class="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-white/90">'
        'Wähle deinen Zugang. Einmalzahlung, ohne Abo und ohne monatliche Gebühren.</p>',
        '<p class="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-white/90" data-i18n="offer.desc">'
        'Wähle deinen Zugang. Einmalzahlung, ohne Abo und ohne monatliche Gebühren.</p>',
        1,
    ),
    ('<li>· Einmalzahlung</li>', '<li data-i18n="offer.pay1">· Einmalzahlung</li>', 1),
    (
        '<p class="mt-1 text-xs text-muted-foreground">oder in 3 Raten mit Klarna</p>',
        '<p class="mt-1 text-xs text-muted-foreground" data-i18n="offer.pay2">oder in 3 Raten mit Klarna</p>',
        1,
    ),
    (
        '<p class="mt-3 text-center text-[10px] uppercase tracking-widest text-muted-foreground">100 % sichere Zahlung</p>',
        '<p class="mt-3 text-center text-[10px] uppercase tracking-widest text-muted-foreground" data-i18n="offer.secure">100 % sichere Zahlung</p>',
        1,
    ),
    (
        '<p class="mt-6 font-serif-italic text-lg text-white/90">'
        'Bedingungslose Garantie: wenn du sie nicht liebst, bekommst du dein Geld zurück.</p>',
        '<p class="mt-6 font-serif-italic text-lg text-white/90" data-i18n="offer.guarantee">'
        'Bedingungslose Garantie: wenn du sie nicht liebst, bekommst du dein Geld zurück.</p>',
        1,
    ),
    (
        '<h3 class="text-lg font-semibold">Essenzielle Kollektion</h3>',
        '<h3 class="text-lg font-semibold" data-i18n="plan.essential.title">Essenzielle Kollektion</h3>',
        1,
    ),
    (
        '<p class="mt-3 text-xs uppercase tracking-widest text-muted-foreground">ab</p>',
        '<p class="mt-3 text-xs uppercase tracking-widest text-muted-foreground" data-i18n="plan.from">ab</p>',
        1,
    ),
    (
        '</svg> 100 Wallpapers in 4K</li>',
        '</svg> <span data-i18n="plan.essential.f1">100 Wallpapers in 4K</span></li>',
        1,
    ),
    (
        '</svg> Kompatibel mit Mac, Windows, iPhone und Android</li>',
        '</svg> <span data-i18n="plan.essential.f2">Kompatibel mit Mac, Windows, iPhone und Android</span></li>',
        2,
    ),
    (
        '</svg> Sofortiger Download nach dem Kauf</li>',
        '</svg> <span data-i18n="plan.essential.f3">Sofortiger Download nach dem Kauf</span></li>',
        1,
    ),
    (
        '</svg> 14 Tage Geld-zurück-Garantie</li>',
        '</svg> <span data-i18n="plan.essential.f4">14 Tage Geld-zurück-Garantie</span></li>',
        1,
    ),
    (
        'hover:border-gold hover:text-gold">Ich will Essenziell</a>',
        'hover:border-gold hover:text-gold" data-i18n="plan.essential.cta">Ich will Essenziell</a>',
        1,
    ),
    (
        'text-background">Bestseller</span>',
        'text-background" data-i18n="plan.bestseller">Bestseller</span>',
        1,
    ),
    (
        '<h3 class="text-lg font-semibold">Premium-Kollektion</h3>',
        '<h3 class="text-lg font-semibold" data-i18n="plan.premium.title">Premium-Kollektion</h3>',
        1,
    ),
    (
        '</svg> Über 200 Wallpapers in 4K: jedes Gemälde in Original, Gold und weiteren Formaten</li>',
        '</svg> <span data-i18n="plan.premium.f1">Über 200 Wallpapers in 4K: jedes Gemälde in Original, Gold und weiteren Formaten</span></li>',
        1,
    ),
    (
        '</svg> Ultrawide 21:9, iPad und Sperrbildschirm</li>',
        '</svg> <span data-i18n="plan.premium.f3">Ultrawide 21:9, iPad und Sperrbildschirm</span></li>',
        1,
    ),
    (
        '</svg> Bonus-Guide: jeden Tag automatisch ein neues Wallpaper</li>',
        '</svg> <span data-i18n="plan.premium.f4">Bonus-Guide: jeden Tag automatisch ein neues Wallpaper</span></li>',
        1,
    ),
    (
        '</svg> Künftige Updates mit Vorabzugang</li>',
        '</svg> <span data-i18n="plan.premium.f5">Künftige Updates mit Vorabzugang</span></li>',
        1,
    ),
    (
        '</svg> 30 Tage erweiterte Garantie</li>',
        '</svg> <span data-i18n="plan.premium.f6">30 Tage erweiterte Garantie</span></li>',
        1,
    ),
    (
        'shadow-[var(--shadow-gold)] transition hover:scale-[1.02]">Ich will die Premium-Kollektion</a>',
        'shadow-[var(--shadow-gold)] transition hover:scale-[1.02]" data-i18n="plan.premium.cta">Ich will die Premium-Kollektion</a>',
        1,
    ),
    (
        '<p class="mt-3 text-xs text-muted-foreground">Fragen? ',
        '<p class="mt-3 text-xs text-muted-foreground"><span data-i18n="footer.questions">Fragen?</span> ',
        1,
    ),
    (
        '<span>© 2026 Atelier Wallpapers. Alle Rechte vorbehalten.</span>',
        '<span data-i18n="footer.copyright">© 2026 Atelier Wallpapers. Alle Rechte vorbehalten.</span>',
        1,
    ),
    ('<a href="agb.html">AGB</a>', '<a href="agb.html" data-i18n="footer.agb">AGB</a>', 1),
    (
        '<a href="datenschutz.html">Datenschutz</a>',
        '<a href="datenschutz.html" data-i18n="footer.privacy">Datenschutz</a>',
        1,
    ),
    (
        '<a href="impressum.html">Impressum</a>',
        '<a href="impressum.html" data-i18n="footer.imprint">Impressum</a>',
        1,
    ),
    ('<a href="hilfe.html">Hilfe</a>', '<a href="hilfe.html" data-i18n="footer.help">Hilfe</a>', 1),
    (
        '<span class="min-w-0 shrink truncate text-[10px] font-semibold text-white sm:text-xs">+100 Wallpapers 4K · 9,90 €</span>',
        '<span class="min-w-0 shrink truncate text-[10px] font-semibold text-white sm:text-xs" data-i18n="sticky.price">+100 Wallpapers 4K · 9,90 €</span>',
        1,
    ),
    (
        'ont-bold uppercase tracking-wider text-background transition hover:scale-[1.02] sm:px-5 sm:text-sm">'
        'ICH WILL DIE KOLLEKTION</a>',
        'ont-bold uppercase tracking-wider text-background transition hover:scale-[1.02] sm:px-5 sm:text-sm" '
        'data-i18n="sticky.cta">ICH WILL DIE KOLLEKTION</a>',
        1,
    ),
    ('<script src="config.js"></script>', '<script src="assets/i18n.js"></script>\n<script src="config.js"></script>', 1),
]


def main():
    html = INDEX.read_text()
    for item in REPLACEMENTS:
        old = item[0]
        new = item[1]
        count = item[2] if len(item) > 2 else None
        if old not in html:
            raise SystemExit(f"Pattern not found: {old[:80]}...")
        html = html.replace(old, new, count) if count else html.replace(old, new)

    for n in range(1, 7):
        old = f'aria-label="Zu Folie {n}"'
        new = f'data-i18n-dot="{n}" aria-label="Zu Folie {n}"'
        if old not in html:
            raise SystemExit(f"Dot {n} not found")
        html = html.replace(old, new, 1)

    INDEX.write_text(html)
    print("i18n attributes injected into index.html")


if __name__ == "__main__":
    main()
