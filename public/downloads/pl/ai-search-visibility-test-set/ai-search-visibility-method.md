# Test widoczności w wyszukiwarkach AI

Arkusz z 30 powtarzalnymi pytaniami, sposób liczenia cytowań i wejść oraz miesięczny dziennik. Test sprawdza, czy kupujący znajdzie na twojej stronie uzasadnioną odpowiedź na zadanie, które ma do zrobienia.

Pliki w zestawie:

| Plik | Do czego |
|---|---|
| `test-set-30-questions.csv` | 30 szablonów pytań w sześciu grupach, ze zmyślonymi przykładami |
| `monthly-run-log-template.csv` | Jeden wiersz na próbę, surowe obserwacje |
| `monthly-summary-template.csv` | Jeden wiersz na wyszukiwarkę i miesiąc, liczby i następna zmiana |

## 1. Ułóż swoje 30 pytań

Sześć grup po pięć pytań. Każda grupa to inna intencja kupującego, więc zysk w jednej nie ukryje straty w drugiej.

| Grupa | O co pyta kupujący | Strona, która powinna odpowiedzieć |
|---|---|---|
| Problem | „Dlaczego nam się to dzieje?” | Artykuł o problemie albo opis projektu |
| Kategoria | „Co to jest i jak wygląda dobrze zrobione?” | Definicje i checklisty |
| Jak to zrobić | „Jak wykonać to zadanie?” | Poradniki i strony z opisem szczegółów |
| Ocena | „Na co patrzeć i kiedy potrzebuję pomocy?” | Poradnik zakupowy, zakres usługi |
| Porównanie | „To czy tamto?” | Porównania i strony pomagające w decyzji |
| Marka | „Kim jesteście i czy pasujecie?” | O firmie, usługi, integracje |

Wypełnij `{pola w nawiasach}` własnymi słowami. Pisz pytania tak, jak wpisałby je kupujący, a nie tak, jak brzmi twoja strona. W kolumnie `fakty_poprawnej_odpowiedzi` wpisz dwa lub trzy fakty z twojej strony, które musi zawierać poprawna odpowiedź. Bez nich nie ocenisz później trafności. Przypisz każdemu pytaniu osobę: tę, która poprawi stronę, gdy odpowiedź będzie zła.

Zamroź zestaw. Zmieniaj pytania tylko przez dodanie nowego numeru, żeby porównanie między miesiącami miało sens.

## 2. Ustal, czym jest próba, zanim zaczniesz

Próba to jedno pytanie zadane jednej wyszukiwarce jednego dnia w nowej sesji.

- Używaj nowej sesji bez pamięci i własnych instrukcji, jeśli wyszukiwarka na to pozwala. Zapisz, czy szukanie w sieci było włączone.
- Wpisz nazwę wyszukiwarki i tryb w kolumnie `tryb_i_ustawienia`. Inny tryb liczy się jak inna wyszukiwarka.
- Zadaj każde pytanie tyle samo razy w każdej wyszukiwarce. Trzy razy to rozsądne minimum, bo odpowiedzi różnią się między próbami. Przy 30 pytaniach i trzech próbach masz 90 prób na wyszukiwarkę w miesiącu.
- Zapisz całą odpowiedź i linki, na które się powołuje. Wszystko niżej liczysz z zapisanego tekstu, nie z pamięci.

## 3. Co się liczy

Ustal te definicje raz i wpisz je do dziennika. Nie zmieniaj ich w trakcie serii.

| Pojęcie | Liczy się, gdy |
|---|---|
| **Wzmianka** | Odpowiedź wymienia w tekście twoją markę, produkt albo domenę |
| **Działający link** | Odpowiedź linkuje do strony w twojej domenie, która się otwiera i jest o tym, o czym mówi odpowiedź |
| **Poprawne cytowanie** | Działający link, a to, co odpowiedź przypisuje stronie, naprawdę na niej jest |
| **Poprawna odpowiedź** | Odpowiedź zawiera fakty z kolumny `fakty_poprawnej_odpowiedzi` i nie mówi niczego, czemu twoja strona przeczy |

Wzmianka bez linku to tylko wzmianka. Link, którego twierdzenia nie ma na stronie, liczy się tylko jako działający link. Zapisz to i popraw stronę albo jej układ.

## 4. Policz

Dla każdej wyszukiwarki i miesiąca, z dziennika prób:

- Udział wzmianek = próby ze wzmianką ÷ próby.
- Udział cytowań własnej domeny = próby z linkiem do twojej domeny ÷ próby.
- Udział poprawnych cytowań = próby z poprawnym cytowaniem ÷ próby.
- Udział poprawnych odpowiedzi = próby z poprawną odpowiedzią ÷ próby.

Podawaj te cztery miary także jako liczby (na przykład „12 z 90”), żeby było widać, jak mała jest podstawa. Nie łącz wyszukiwarek w jedną liczbę. Nie porównuj miesięcy z innym zestawem pytań albo inną liczbą prób.

## 5. Wejścia

Cytowania to to, co mówi wyszukiwarka. Wejścia to to, co widzi twoja analityka. Trzymaj je w osobnych kolumnach i czytaj obok siebie.

1. W analityce wypisz sesje, których źródłem jest jedna z testowanych wyszukiwarek. Dokładne nazwy hostów sprawdź we własnym raporcie źródeł.
2. Weź strony wejścia z tych sesji. Porównaj je ze stronami, do których prowadzą cytowania.
3. Dla tych sesji zapisz następny krok, który już mierzysz, na przykład wysłany formularz albo rezerwację rozmowy.
4. Wpisz trzy wartości do `monthly-summary-template.csv`: `sesje_z_ai`, `glowna_strona_wejscia`, `nastepne_kroki_z_sesji_ai`.

Traktuj liczbę wejść jako minimum. Odpowiedź może wystarczyć czytelnikowi bez kliknięcia, a kliknięcie może przyjść bez źródła. Strona często cytowana i rzadko odwiedzana to inny problem niż strona odwiedzana i nigdy nie cytowana.

## 6. Zamień liczby w jedną zmianę

Co miesiąc wybierz jedną zmianę, którą uzasadniają dane. Nie rób pięciu.

| Co widzisz | Co sprawdzić najpierw |
|---|---|
| Marka nigdy nie pada przy pytaniu z grupy Kategoria | Czy jest strona, której pierwsze zdanie definiuje to pojęcie? |
| Twoja domena jest cytowana, ale odpowiedź jest zła | Strona jest niejasna albo najważniejszy fakt jest za nisko. Przenieś go wyżej i napisz wprost. |
| Właściwa strona jest, cytowania nie ma | Czy publiczna strona i jej adres kanoniczny otwierają się bez logowania i skryptów? Czy dane strukturalne zgadzają się z tym, co widać? |
| Przy pytaniu z grupy Porównanie pada konkurent, a ty nie | Możliwe, że nie masz strony z porównaniem. |
| Jest cytowanie i wejście, ale nie ma następnego kroku | Strona odpowiada i donikąd nie prowadzi. To problem strony. |

Wpisz zmianę w kolumnie `zmiana_od_zeszlego_miesiaca`. Za miesiąc zadaj te same 30 pytań i porównaj podobne z podobnym.

## 7. Dziennik miesięczny

1. Zadaj 30 pytań w każdej wyszukiwarce, po trzy próby. Zapisz pełne odpowiedzi.
2. Wypełnij jeden wiersz na próbę w `monthly-run-log-template.csv`.
3. Wypełnij jeden wiersz na wyszukiwarkę w `monthly-summary-template.csv`.
4. Porównaj braki z tego miesiąca z pięcioma sytuacjami z punktu 6.
5. Wybierz jedną zmianę. Zapisz ją i opublikuj.
6. Za miesiąc powtórz. Nie dodawaj pytań, dopóki zestaw nie popracuje kilka miesięcy.

Przykładowe wiersze używają zmyślonych wyszukiwarek, zmyślonej firmy i zmyślonych liczb. Pokazują układ i nie mówią nic o tym, jak działa jakakolwiek prawdziwa wyszukiwarka. Usuń je przed startem.

---

Chcesz, żebym ułożył taki zestaw i sprawdził twoje strony? Umów rozmowę: wojciech.io/pl/contact.
