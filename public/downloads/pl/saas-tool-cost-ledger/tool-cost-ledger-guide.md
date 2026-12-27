# Rejestr kosztów narzędzi SaaS: przewodnik

Rejestr wszystkich narzędzi, za które płaci firma: jedna miesięczna kwota na narzędzie, raz w miesiącu porównana z księgowością. Odpowiada na dwa pytania: ile miesięcznie kosztuje nasze oprogramowanie i których pozycji nikt nie umie wyjaśnić. Skoroszyt (`saas-tool-cost-ledger.xlsx`) liczy sam. Plik CSV (`tool-cost-ledger-sample.csv`) ma te same przykładowe wiersze dla narzędzi, które nie czytają formuł.

Wszystkie narzędzia, opiekunowie i kwoty w plikach są zmyślone.

---

## Zasady

**1. Jeden wiersz na narzędzie, darmowe też.**
Darmowy plan z limitem to koszt, który dopiero przyjdzie. Jeśli nie ma go na liście, nikt nie zauważy, kiedy zacznie kosztować.

**2. Wpisz cenę tak, jak ją płacisz.**
Kwota, waluta, okres (miesiąc, rok albo jednorazowo) i za co (całość albo użytkownik). Skoroszyt zamienia to na jedną miesięczną kwotę w euro: cenę roczną dzieli przez dwanaście, cenę za użytkownika mnoży przez liczbę użytkowników, a inną walutę przez kurs. Kurs wpisz w wierszu, żeby było widać, z jakiego kursu wyszła kwota.

**3. Zapisz, na ile masz pewność.**
Rodzaj kosztu to Stały (jest na fakturze), Szacunek (zależy od zużycia albo podany z pamięci), Nieznany (nikt nie znalazł faktury), Darmowe, Opłata albo Anulowane. Nieznana kwota zostaje oznaczona jako nieznana. Nigdy nie wpisuj zera, żeby suma wyglądała na pełną.

**4. Księgowość nigdy nie nadpisuje rejestru.**
Raz w miesiącu przepisz do kolumny z księgowością, ile według ksiąg kosztowało każde narzędzie. Kolumna Zgodność pokazuje, które wiersze mieszczą się w tolerancji z arkusza Ustawienia, a które wymagają wyjaśnienia. Zmieniaj rejestr dopiero wtedy, gdy ktoś obejrzał różnicę i zna powód: więcej użytkowników, nowa cena, spóźniona faktura, narzędzie, którego nikt nie wypowiedział.

**5. Każdy niezgodny wiersz dostaje następny krok.**
Zostaje, do przeglądu, rezygnujemy, budujemy (zastępujemy własnym) albo anulowane. Wiersz „rezygnujemy” zostaje do ostatniej zaksięgowanej faktury, a potem przechodzi na „anulowane”.

**6. Jeden opiekun na narzędzie, według roli.**
Wpisz rolę, nie osobę. Arkusz przetrwa wtedy zmiany w zespole.

**7. Policz domysły, zanim zaufasz sumie.**
Arkusz Podsumowanie pokazuje, jaką część miesięcznego kosztu potwierdza faktura. Jeśli połowa sumy to szacunki, suma jest przedziałem.

---

## Arkusze

| Arkusz | Co zawiera |
|---|---|
| Jak używać | Powyższe zasady w skrócie |
| Narzędzia | Jeden wiersz na narzędzie, z formułami na koszt miesięczny, różnicę i zgodność |
| Obszary | Koszt miesięczny, liczba narzędzi, domysły i wiersze do wyjaśnienia w każdym obszarze |
| Podsumowanie | Koszt miesięczny i roczny, potwierdzona część, wiersze do wyjaśnienia, narzędzia do rezygnacji, nieznane kwoty |
| Ustawienia | Waluta bazowa i tolerancja zgodności |

## Kolumny arkusza Narzędzia

| Kolumna | Co wpisać |
|---|---|
| Narzędzie | Nazwa produktu |
| Obszar | Do czego służy: sprzedaż, projektowanie, analityka, obsługa klienta i tak dalej |
| Opiekun | Rola, która o nim decyduje |
| Status | Zostaje, Do przeglądu, Rezygnujemy, Budujemy, Anulowane |
| Rodzaj kosztu | Stały, Szacunek, Nieznany, Darmowe, Opłata, Anulowane |
| Kwota, Waluta, Okres, Za co, Użytkownicy | Cena tak, jak ją płacisz |
| Kurs do EUR | Kurs użyty w tym wierszu |
| Koszt miesięczny, EUR | Formuła |
| Księgowość, zeszły miesiąc, EUR | Z ksiąg |
| Różnica, EUR | Formuła: księgowość minus koszt miesięczny |
| Zgodność | Formuła: Zgadza się, Do wyjaśnienia, Brak w księgach albo Zakończone |
| Przydatność 1 do 5 | Jak bardzo zespół by za nim tęsknił |
| Pokrywa się z | Narzędzie, które robi to samo |
| Następny krok | Jedno zdanie |

## Co robić co miesiąc

1. Wyeksportuj z księgowości, ile w zeszłym miesiącu kosztowało każde narzędzie.
2. Wklej kwoty do kolumny z księgowością. Nic więcej jeszcze nie zmieniaj.
3. Przefiltruj Zgodność na „Do wyjaśnienia”. Zapytaj każdego opiekuna o powód.
4. Popraw wiersz dopiero wtedy, gdy znasz powód. Wpisz go w kolumnie Następny krok.
5. Dopisz każde narzędzie, które jest w księgach, a nie ma go w rejestrze, nawet jeśli nikt się do niego jeszcze nie przyznaje.
6. Raz na kwartał przejrzyj kolumny Przydatność i Pokrywa się z. Tam są narzędzia, z których można zrezygnować.

Szablon: Wojciech Łuszczyński, wojciech.io.
