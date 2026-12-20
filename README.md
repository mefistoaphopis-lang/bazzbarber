# BazzBarber — strona internetowa

Strona salonu BazzBarber (fryzjer męski, Warszawa Bemowo). Jedna strona z sekcjami: start, cennik, o salonie, galeria prac, kontakt z mapą dojazdu.

Zwykłe pliki HTML, CSS i JS — bez budowania, bez bazy danych, bez zewnętrznych skryptów śledzących. Fonty i biblioteka mapy leżą w repozytorium.

## Co gdzie zmienić

| Co | Gdzie |
| --- | --- |
| Link do kalendarza rezerwacji, telefon, profile społecznościowe, status „Wkrótce otwarcie” | `assets/js/config.js` |
| Ceny i nazwy usług | `index.html`, sekcja `id="cennik"` |
| Godziny otwarcia | `index.html` (start i sekcja `id="kontakt"`) oraz stała `HOURS` w `assets/js/main.js` |
| Zdjęcia w galerii prac | `index.html`, sekcja `id="galeria"`; pliki w `assets/img/` |
| Kolory i typografia | zmienne na górze `assets/css/style.css` |

### Rezerwacja online

Dopóki `bookingUrl` w `assets/js/config.js` jest puste, przyciski „Zarezerwuj wizytę” otwierają okienko z informacją, że kalendarz ruszy w dniu otwarcia. Po wpisaniu adresu kalendarza wszystkie przyciski prowadzą prosto do niego.

### Otwarcie salonu

Po otwarciu ustaw `opened: true`. Napis „Wkrótce otwarcie” zamieni się na „Otwarte do 18:00” albo „Zamknięte, otwieramy jutro o 8:00”, według godzin otwarcia (czas warszawski).

### Galeria prac

Galeria ma sześć pustych miejsc na zdjęcia strzyżeń. Żeby dodać zdjęcie, zastąp jedno puste `<li></li>` takim wzorem:

```html
<li>
  <button type="button" data-full="assets/img/NAZWA.webp" data-caption="Krótki podpis">
    <img src="assets/img/NAZWA.webp" loading="lazy" alt="Opis zdjęcia">
  </button>
</li>
```

Kliknięcie w zdjęcie otwiera powiększenie. Kolejne miejsca dodaje się, dopisując następne `<li>`.

## Wdrożenie na docelowej domenie

1. Wgraj całą zawartość repozytorium na serwer (FTP albo panel hostingu) — plik `index.html` ma leżeć w katalogu głównym domeny.
2. W `index.html` usuń linię `<meta name="robots" content="noindex, nofollow">` — wersja pokazowa jest celowo ukryta przed Google.
3. W `index.html` podmień adres `https://mefistoaphopis-lang.github.io/bazzbarber/` na adres docelowej domeny (znaczniki `og:url`, `og:image` i blok `application/ld+json`).

## Podgląd lokalny

```bash
python3 -m http.server 4173
```

Potem otwórz `http://localhost:4173`.

## Zdjęcia i licencje

Zdjęcia nastrojowe pochodzą z serwisu Unsplash (licencja Unsplash: bezpłatne użycie komercyjne, bez obowiązku podpisu):

- `hero-*.webp` i `about-*.webp` — Amr Taha, unsplash.com/@amr_taha
- `band-*.webp` — Tá Focando, unsplash.com/@tafocandofotoefilme

Pozostałe:

- Fonty Oranienbaum i Montserrat — SIL Open Font License 1.1 (`assets/fonts/`).
- Leaflet — BSD-2-Clause (`assets/vendor/leaflet/`).
- Dane mapy — © autorzy OpenStreetMap.
- Logo i treści — BazzBarber.
