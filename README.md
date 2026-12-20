# BazzBarber — strona internetowa

Strona salonu BazzBarber (fryzjer męski, Warszawa Bemowo). Jedna strona z sekcjami: start, oferta i cennik, salon, galeria, kontakt z mapą dojazdu.

Zwykłe pliki HTML, CSS i JS — bez budowania, bez bazy danych, bez zewnętrznych skryptów śledzących. Fonty i biblioteka mapy leżą w repozytorium, więc strona nie wymaga banera cookies.

## Co gdzie zmienić

| Co | Gdzie |
| --- | --- |
| Link do kalendarza rezerwacji, telefon, profile społecznościowe, status „Wkrótce otwarcie” | `assets/js/config.js` |
| Ceny i nazwy usług | `index.html`, sekcja `id="oferta"` |
| Godziny otwarcia | `index.html` (tabela w sekcji `id="kontakt"`) oraz stała `HOURS` w `assets/js/main.js` |
| Zdjęcia w galerii | `index.html`, sekcja `id="galeria"`; pliki w `assets/img/` |
| Kolory i typografia | zmienne na górze `assets/css/style.css` |

### Rezerwacja online

Dopóki `bookingUrl` w `assets/js/config.js` jest puste, przyciski „Zarezerwuj wizytę” otwierają okienko z informacją, że kalendarz ruszy w dniu otwarcia. Po wpisaniu adresu kalendarza wszystkie przyciski prowadzą prosto do niego.

### Otwarcie salonu

Po otwarciu ustaw `opened: true`. Strona zacznie sama pokazywać „Otwarte · do 18:00” albo „Zamknięte · otwieramy jutro o 8:00” według godzin otwarcia (czas warszawski).

### Zdjęcia strzyżeń

Kafelki „Zdjęcie wkrótce” w galerii to miejsca na zdjęcia prac. Żeby podmienić kafelek, zastąp element `<li class="tile tile--soon">…</li>` takim wzorem:

```html
<li class="tile">
  <button class="tile__btn" type="button" data-full="assets/img/NAZWA.webp" data-w="1200" data-h="1500" data-caption="Skin fade">
    <img src="assets/img/NAZWA.webp" width="1200" height="1500" loading="lazy" decoding="async" alt="Opis zdjęcia">
    <span class="tile__cap"><span>Skin fade</span><svg class="i" aria-hidden="true"><use href="#i-expand"/></svg></span>
  </button>
</li>
```

## Wdrożenie na docelowej domenie

1. Wgraj całą zawartość repozytorium na serwer (FTP albo panel hostingu) — plik `index.html` ma leżeć w katalogu głównym domeny.
2. W `index.html` usuń linię `<meta name="robots" content="noindex, nofollow">` — wersja pokazowa jest celowo ukryta przed Google.
3. W `index.html` podmień adres `https://mefistoaphopis-lang.github.io/bazzbarber/` na adres docelowej domeny (znaczniki `og:url`, `og:image` i blok `application/ld+json`).

## Podgląd lokalny

```bash
python3 -m http.server 4173
```

Potem otwórz `http://localhost:4173`.

## Licencje

- Fonty Oranienbaum i Montserrat — SIL Open Font License 1.1 (`assets/fonts/`).
- Leaflet — BSD-2-Clause (`assets/vendor/leaflet/`).
- Dane mapy — © autorzy OpenStreetMap.
- Logo, zdjęcia i treści — BazzBarber.
