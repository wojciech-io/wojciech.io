# Checklista wyjścia z WordPressa

20 punktów do przeniesienia strony firmy z WordPressa na nową technologię bez utraty ruchu z wyszukiwarki, treści i zgód. Lista zakłada nową stronę statyczną albo prawie statyczną, prywatną kopię do sprawdzenia i przełączenie domeny jednego dnia. Używaj jej razem z szablonem mapy przekierowań (`redirect-map-template.csv`).

**Jak używać.** Idź po kolei. Przy każdym punkcie wpisz: zaliczone, niezaliczone albo nie dotyczy, i zapisz, co widzisz, a nie co system powinien robić. Punkty 1 do 8 zaczynasz kilka tygodni przed startem. Punkty 9 do 20 sprawdzasz jeszcze raz na prywatnej kopii dzień przed przełączeniem.

**Zasada stopu.** Niezaliczony punkt 3, 6, 12, 15 albo 18 oznacza, że w dniu startu możesz stracić ruch, treść albo zgody. Nie przełączaj domeny, dopóki ich nie zaliczysz.

---

## 1. Spis adresów

**1. Wszystkie stare adresy są na jednej liście.**
Zaliczone, jeśli jeden arkusz ma każdy adres, pod którym odpowiada stara strona: strony, wpisy, kategorie, tagi, strony autorów, załączniki, kanały RSS i stare przekierowania z wtyczek. Źródła: mapa strony, skan całej witryny, rok stron wejścia z analityki i rok kliknięć z wyszukiwarki. Niezaliczone wygląda tak: lista zrobiona tylko z mapy strony, w której brakuje większości załączników i tagów.

**2. Każdy adres ma swoje dane.**
Zaliczone, jeśli każdy wiersz pokazuje rok wizyt i kliknięć z wyszukiwarki oraz to, czy linkują do niego inne strony. Niezaliczone wygląda tak: decyzje podjęte na podstawie tytułów stron.

**3. Każdy adres ma decyzję.**
Zaliczone, jeśli każdy wiersz mówi: zostaje, przenosimy, łączymy albo usuwamy, i podaje powód. Niezaliczone wygląda tak: „przekierujemy wszystko na stronę główną”, co wyszukiwarki traktują jak miękki błąd 404.

**4. Stare przekierowania z wtyczek są w mapie.**
Zaliczone, jeśli przekierowania z wtyczek i konfiguracji serwera starej strony są wyeksportowane i dopisane do mapy, żeby stary łańcuch nie przetrwał jako dwa skoki. Niezaliczone wygląda tak: nowe przekierowanie prowadzi na adres, który stara strona już przekierowywała.

## 2. Mapa przekierowań

**5. Stałe, tymczasowe i usunięte są wybrane świadomie.**
Zaliczone, jeśli przeniesione strony mają przekierowanie stałe, krótkie przenosiny tymczasowe, a usunięte strony bez następcy odpowiadają kodem 410, a nie przekierowaniem na przypadkową stronę. Niezaliczone wygląda tak: jeden kod dla wszystkich wierszy.

**6. Każde przekierowanie prowadzi do działającej strony w jednym skoku.**
Zaliczone, jeśli test przechodzi przez każdą regułę i zgłasza błąd przy łańcuchu, pętli albo celu, który nie odpowiada kodem 200. Niezaliczone wygląda tak: mapa sprawdzona przez kliknięcie dziesięciu linków.

**7. Reguły z wzorcem są sprawdzone na prawdziwych starych adresach.**
Zaliczone, jeśli każda reguła z gwiazdką lub wzorcem jest sprawdzona na co najmniej trzech prawdziwych adresach ze spisu, w tym na jednym z ukośnikiem na końcu i jednym z parametrami. Niezaliczone wygląda tak: wzorzec, który łapie też strony, których nie powinien.

**8. Pliki zostają pod starym adresem.**
Zaliczone, jeśli stare adresy plików (obrazy i dokumenty linkowane z innych stron, maili i PDF-ów) nadal odpowiadają, pod starą ścieżką albo przez przekierowanie plik po pliku. Niezaliczone wygląda tak: zepsute obrazki w każdym starym newsletterze.

## 3. Treść

**9. Artykuły przenosi skrypt.**
Zaliczone, jeśli wpisy importuje skrypt, który porównuje je słowo po słowie ze starym tekstem i zatrzymuje się na każdym zmienionym słowie. Niezaliczone wygląda tak: tekst wklejony ręcznie, w którym brakuje kilku zdań.

**10. Obrazy zmieniają rozmiar raz, przy imporcie.**
Zaliczone, jeśli obrazy są zapisane w nowoczesnym formacie i w rozmiarach, których używają nowe szablony, a oryginały zostają. Niezaliczone wygląda tak: pliki w pełnym rozmiarze pomniejszane w przeglądarce.

**11. Strony prawne są przeniesione co do słowa i mają datę.**
Zaliczone, jeśli polityka prywatności, cookies i regulamin są skopiowane bez zmian, a każda późniejsza zmiana jest osobna i ma datę. Niezaliczone wygląda tak: polityka przeredagowana przy okazji przenosin, bez śladu.

## 4. Zgody i pomiar

**12. Przed zgodą nie ładuje się nic opcjonalnego.**
Zaliczone, jeśli test na prywatnej kopii i drugi raz na produkcji zapisuje żądania sieciowe przed odpowiedzią na baner i żadne nie idzie do domeny analitycznej ani reklamowej. Niezaliczone wygląda tak: baner jest na ekranie, a tagi już działają.

**13. Brak odpowiedzi znaczy nie.**
Zaliczone, jeśli zamknięcie albo zignorowanie banera zostawia opcjonalny pomiar wyłączony, a „zgadzam się” i „nie zgadzam się” klika się równie łatwo. Niezaliczone wygląda tak: duży przycisk zgody i odmowa jako mały szary link.

**14. Zgoda jest zapisana z wersją.**
Zaliczone, jeśli zapisana odpowiedź ma wersję polityki i datę wygaśnięcia, a nowa wersja polityki pyta od nowa. Niezaliczone wygląda tak: odpowiedź przechowywana bez końca.

## 5. Wydanie i powrót

**15. W wersji produkcyjnej nie ma narzędzi do edycji.**
Zaliczone, jeśli edytor, adresy panelu i podgląd istnieją tylko na prywatnej kopii, a test zatrzymuje budowanie, gdy trafią na produkcję. Niezaliczone wygląda tak: adres panelu odpowiada na publicznej domenie.

**16. Wydanie to jeden zatwierdzony stan.**
Zaliczone, jeśli na produkcję trafia tylko stan, który najpierw zbudował się i przeszedł testy na prywatnej kopii. Niezaliczone wygląda tak: szybkie poprawki robione wprost na produkcji.

**17. Powrót to jeden krok i zostawia historię.**
Zaliczone, jeśli poprzednie wydanie przywracasz jednym krokiem, zapisanym jako nowa zmiana, bez przepisywania historii. Niezaliczone wygląda tak: powrót wymaga programisty i wymuszonego pusha.

## 6. Przełączenie domeny i później

**18. Stara strona zostaje jako prywatna kopia.**
Zaliczone, jeśli stara strona jest dostępna tylko do odczytu, pod prywatnym adresem, którego wyszukiwarki nie indeksują, co najmniej do czasu, aż mapa przekierowań popracuje kilka tygodni bez błędów. Niezaliczone wygląda tak: stara strona usunięta w dniu startu albo nadal publiczna na subdomenie.

**19. Szybkość i dostępność mierzysz tak samo przed i po.**
Zaliczone, jeśli to samo narzędzie (na przykład Lighthouse) sprawdziło te same strony, na telefonie i komputerze, przed i po, a raporty są zapisane z datą i wersją narzędzia. Niezaliczone wygląda tak: „jest dużo szybciej” bez zapisanego raportu.

**20. Ktoś pilnuje pierwszych tygodni.**
Zaliczone, jeśli przez pierwszy miesiąc jedna osoba co kilka dni sprawdza błędy 404, indeksowanie i najważniejsze strony wejścia, z mapą przekierowań pod ręką. Niezaliczone wygląda tak: po przełączeniu nikt za to nie odpowiada.

---

## Kolumny mapy przekierowań

Szablon ma jeden wiersz na stary adres. Przykładowe wiersze dotyczą fikcyjnej strony (`example.test`).

| Kolumna | Co wpisać |
|---|---|
| `stary_adres` | Ścieżka na starej stronie |
| `typ` | strona, wpis, kategoria, tag, autor, załącznik, rss, przekierowanie z wtyczki |
| `wizyty_12m` | Wejścia na stronę w ostatnich 12 miesiącach |
| `klikniecia_z_wyszukiwarki_12m` | Kliknięcia z wyszukiwarki w ostatnich 12 miesiącach |
| `linki_z_zewnatrz` | tak albo nie |
| `decyzja` | zostaje, przenosimy, łączymy, usuwamy |
| `nowy_adres` | Docelowa ścieżka, pusta przy usuwaniu |
| `kod` | 301, 302, 410 albo 200 dla ścieżki, która zostaje |
| `wzorzec` | tak, jeśli reguła ma gwiazdkę |
| `powod` | Jedno zdanie, dlaczego |
| `test_lokalny` | ok albo błąd z lokalnego testu przekierowań |
| `test_na_kopii` | ok albo błąd na prywatnej kopii |
| `uwagi` | Wszystko, co przyda się następnej osobie |
