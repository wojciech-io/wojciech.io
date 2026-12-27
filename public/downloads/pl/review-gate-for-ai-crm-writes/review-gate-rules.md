# Bramka kontroli dla AI, które pisze w CRM

Strona zasad, schemat propozycji zapisu i prompt oceniający. Użyj ich, gdy AI przygotowuje zmianę w CRM, a człowiek ma ją zatwierdzić.

## Pomysł w trzech zdaniach

Model proponuje. Człowiek zatwierdza konkretną wersję. Zapisuje osobna usługa, a model nigdy nie ma danych dostępowych do zapisu w CRM.

## Dziesięć zasad

1. **Zacznij od jednego zadania, które da się cofnąć.** Wybierz miejsce, w którym ktoś i tak już sprawdza pracę, na przykład zapytanie ze strony, które wymaga krótkiej kwalifikacji i odpowiedzi. Nie zaczynaj od masowej aktualizacji.
2. **Jedno miejsce zapisu.** Do CRM pisze dokładnie jedna funkcja. Przyjmuje zatwierdzoną propozycję i nic innego. Żaden inny kod, prompt ani narzędzie nie może pisać.
3. **Propozycja to dane.** AI zwraca propozycję w schemacie z tego zestawu. Osoba sprawdzająca widzi obok siebie tekst źródłowy, wyciągnięte pola i czynność.
4. **Każda wartość potrzebuje dowodu.** Każde wypełnione pole ma dosłowny cytat ze źródła. Jeśli nie umiesz go wskazać, pole zostaje puste.
5. **Powiedziane i wywnioskowane są osobno.** „Porównujemy dostawców” uzasadnia notatkę o etapie zakupu. Nie mówi nic o budżecie. Wniosek modelu ma etykietę `inferred`. To, co kupujący powiedział, ma etykietę `observed`.
6. **Zapisz, kto to powiedział.** Każdy cytat ma podanego mówiącego: kupujący, sprzedawca albo system. Wrażenie sprzedawcy to nie wypowiedź kupującego. Obietnica sprzedawcy to nie potrzeba kupującego.
7. **Wypisz, czego brakuje.** Przy każdym braku jest pytanie, które go wypełni. Puste pole z pytaniem jest lepsze niż wiarygodnie brzmiący domysł.
8. **Zgoda dotyczy jednej wersji i jednej czynności.** Osoba sprawdzająca zatwierdza wersję N dla jednego miejsca docelowego. Każda zmiana tworzy wersję N+1, która potrzebuje nowej zgody. Usługa zapisu odrzuca niezgodność.
9. **Zapis musi dać się bezpiecznie powtórzyć.** Sprawdzaj uprawnienia w chwili zapisu, a nie w chwili powstania propozycji. Używaj klucza idempotencji, żeby powtórzone żądanie nie utworzyło drugiego rekordu.
10. **Zapisuj zgodę i wynik.** Kto zatwierdził którą wersję, kiedy i co odpowiedział CRM. Przyda się, gdy ktoś pierwszy raz zapyta, skąd w polu taka wartość.

## Co sprawdza miejsce zapisu

Usługa zapisu robi to, zanim dotknie CRM. Każdy z tych testów to kod, nie prompt.

| Test | Odrzuca, gdy |
|---|---|
| Schemat | Propozycja nie przechodzi walidacji z `write-proposal.schema.json` |
| Dowód | Cytatu nie ma dosłownie w źródle, na które wskazuje |
| Lista dozwolonych pól | Pola nie ma na liście dozwolonej dla docelowego obiektu |
| Zgoda | `approval` jest puste albo `approved_revision` różni się od `revision` |
| Uprawnienia | Osoba zatwierdzająca nie może pisać w tym obiekcie w CRM |
| Idempotencja | Klucz był już użyty |

## Oceniaj warstwami

| Warstwa | Co sprawdza | Narzędzie |
|---|---|---|
| Przydział, brakujące pola, uprawnienia | Reguły, które da się zapisać dokładnie | Testy w skrypcie z atrapą modelu, która zwraca stałe odpowiedzi |
| Wyciąganie danych ze źródła | Czy wartość wynika ze swojego cytatu | Prompt oceniający z tego zestawu i sprawdzenie dosłowności cytatu w kodzie |
| Niejasne dane wejściowe | Mgliste, sprzeczne albo wrogie teksty | Osobne testy z modelem na małym zbiorze trudnych przypadków, zapisywane po każdej zmianie promptu |
| Przydatność w praktyce | Czy osoba sprawdzająca oszczędza czas | Pilotaż pod kontrolą. Test lokalny na to nie odpowie. |

## Co mierzyć w pilotażu

Mierz to dla samego pilotażu. Nie podawaj żadnej z tych liczb jako wyniku, dopóki nie da jej sprawdzony pilotaż.

- Przyjęte szkice: jak często osoba sprawdzająca zatwierdza bez zmian.
- Liczba poprawek na przyjęty szkic.
- Pola bez pokrycia w źródle, znalezione przy sprawdzaniu.
- Czas do pierwszej przydatnej odpowiedzi.

## Zawartość zestawu

| Plik | Do czego |
|---|---|
| `write-proposal.schema.json` | JSON Schema (draft 2020-12) propozycji. Zawiera zasady 4 do 8, więc zła propozycja odpada w walidacji, zanim ktokolwiek ją przeczyta. |
| `example-proposal.json` | Poprawna propozycja dla fikcyjnego zapytania, z dwoma brakami. |
| `evaluator-prompt.md` | Prompt dla drugiego modelu, który ocenia propozycję względem źródła. Traktuje źródło jako dane i zgłasza każde ukryte w nim polecenie. |

Nazwy pól i wartości w schemacie są po angielsku, bo czyta je kod.

## Propozycja w skrócie

```
proposal_id, revision
source          typ + stałe odwołanie do tekstu źródłowego
destination     system, obiekt, operacja (create albo update), id rekordu
fields[]        pole, wartość, status (observed | inferred | missing),
                evidence[] (odwołanie do źródła, mówiący, dosłowny cytat)
gaps[]          pole + pytanie do zadania
proposed_action opis w jednym zdaniu + klucz idempotencji
approval        approved_by, approved_at, approved_revision (wypełnia człowiek)
```

Najważniejsze reguły schematu: pole `missing` musi mieć wartość null i żadnego dowodu. Pole `observed` albo `inferred` musi mieć wartość i co najmniej jeden cytat. Cytat przy `observed` musi pochodzić od kupującego albo z systemu, nigdy od sprzedawcy.

## Skąd to się wzięło

Z prototypu, który bierze zapytanie ze strony i zapisuje fakty, które umie uzasadnić, a potem odkłada szkic do kolejki do sprawdzenia. Powstał jako zadanie rekrutacyjne, ze scenariuszami testowymi na atrapie modelu i z osobno zapisanym testem na żywym modelu. Pokrewny pilotaż, który zamienia zatwierdzone notatki ze spotkania w szkic kwalifikacji, czeka na decyzję o przetwarzaniu danych. Zasady wyżej to wspólny projekt obu.

---

Chcesz taką bramkę dla swojego CRM i agenta? Umów rozmowę: wojciech.io/pl/contact.
