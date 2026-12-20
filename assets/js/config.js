/*
 * BazzBarber — ustawienia strony.
 * To jedyny plik, który trzeba zmienić, żeby podpiąć rezerwacje i dane kontaktowe.
 * Puste pole ("") oznacza, że dany element nie pokaże się na stronie.
 */
window.BAZZ_CONFIG = {
  // false = strona pokazuje „Wkrótce otwarcie”.
  // true  = strona sama pokazuje „Otwarte teraz” albo „Zamknięte” według godzin otwarcia.
  opened: false,

  // Link do kalendarza rezerwacji (np. profil w Booksy).
  // Dopóki jest pusty, przycisk „Zarezerwuj wizytę” otwiera okienko z informacją.
  bookingUrl: "",

  // Telefon w formacie "+48 600 000 000".
  phone: "+48 513 869 037",

  // Pełne adresy profili, np. "https://www.instagram.com/nazwa_profilu".
  instagram: "",
  facebook: "",
  tiktok: ""
};
