# Audyt drogi z formularza do CRM

Lista 15 punktów, za każdym razem dla jednego formularza. Pokazuje, czy zgłoszenie ze strony trafia do CRM z właściwym źródłem, właściwą osobą i włączonym zegarem. Używaj jej razem z arkuszem testowych zgłoszeń (`test-submission-sheet.csv`).

**Jak używać.** Wybierz jeden formularz. Przejdź 15 punktów po kolei. Przy każdym wpisz: zaliczone, niezaliczone albo nie dotyczy, i zapisz, co widzisz, a nie co twoim zdaniem robi system. Potem wyślij testowe zgłoszenie i wypełnij jeden wiersz arkusza. Powtórz dla następnego formularza.

**Zasada stopu.** Niezaliczony punkt 7, 8, 12 albo 15 oznacza, że leady mogą ginąć albo leżeć bez opiekuna. Napraw je przed wszystkim innym.

---

## 1. Pola

**1. Każde pole formularza ma dokładnie jedno pole w CRM.**
Zaliczone, jeśli masz spisaną tabelę: pole formularza, obiekt w CRM, pole w CRM i typ. Niezaliczone wygląda tak: pole „gdzieś się zapisuje” i nikt nie umie powiedzieć gdzie.

**2. Wymagane znaczy wymagane po obu stronach.**
Zaliczone, jeśli pole wymagane w formularzu nigdy nie trafia do CRM puste albo trafia z widoczną wartością domyślną, na przykład „nie podano”. Niezaliczone wygląda tak: puste pole, które handlowiec czyta jako „nikt nie zapytał”.

**3. Dłuższy tekst trafia tam, gdzie ktoś go przeczyta.**
Zaliczone, jeśli wiadomość, opcja „inne” i każda długa odpowiedź są w polu widocznym na rekordzie i nie są ucięte. Niezaliczone wygląda tak: prośba klienta istnieje tylko w mailu z powiadomieniem.

## 2. Źródło i UTM

**4. Wartości UTM z pierwszej wizyty są zapisane na rekordzie.**
Zaliczone, jeśli source, medium, campaign, content i term zapisują się przy pierwszym wejściu, trafiają na leada i późniejsza wizyta ich nie nadpisuje. Niezaliczone wygląda tak: każdy lead ma źródło „direct” albo źródło ostatniego kliknięcia przed formularzem.

**5. Rekord mówi, który to formularz i która strona.**
Zaliczone, jeśli identyfikator formularza i adres strony są zapisane przy leadzie. Niezaliczone wygląda tak: trzy formularze dają leady, których nie da się odróżnić.

**6. Zgoda jest zapisana jako wartość i godzina.**
Zaliczone, jeśli na rekordzie jest odpowiedź na pytanie o zgodę i moment jej udzielenia. Niezaliczone wygląda tak: pole do zaznaczenia jest w formularzu i nigdzie więcej.

## 3. Opiekun

**7. O opiekunie decyduje jedna spisana reguła.**
Zaliczone, jeśli dla każdego formularza umiesz podać regułę w jednym zdaniu (według regionu, segmentu, produktu albo po kolei) i CRM się jej trzyma. Niezaliczone wygląda tak: leada bierze ten, kto pierwszy go zauważy.

**8. Gdy żadna reguła nie pasuje, lead trafia do opiekuna zapasowego.**
Zaliczone, jeśli zgłoszenie, do którego nie pasuje żadna reguła, trafia do jednej osoby albo do kolejki, którą ktoś przegląda codziennie. Niezaliczone wygląda tak: widok „nieprzypisane”, którego nikt nie otwiera.

**9. Opiekun dowiaduje się tam, gdzie pracuje.**
Zaliczone, jeśli powiadomienie przychodzi w narzędziu, które opiekun ma otwarte (zadanie w CRM, kanał na czacie, telefon), z linkiem do rekordu. Niezaliczone wygląda tak: mail na wspólną skrzynkę.

## 4. Czas odpowiedzi

**10. Każdy formularz ma docelowy czas odpowiedzi, a rekord ma zegar.**
Zaliczone, jeśli czas jest spisany dla każdego formularza, a CRM zapisuje „wysłano o” i „pierwsza odpowiedź o”. Niezaliczone wygląda tak: obietnica na stronie i żadnego pola, które ją mierzy.

**11. O przekroczonym czasie dowiaduje się szef albo zastępca.**
Zaliczone, jeśli lead po terminie wysyła alert do szefa albo do zastępcy opiekuna. Niezaliczone wygląda tak: raport, na który ktoś ma zerkać w poniedziałki.

## 5. Rekord

**12. Ponowne zgłoszenie łączy się z istniejącą osobą albo firmą.**
Zaliczone, jeśli dwa zgłoszenia z tego samego adresu aktualizują jeden kontakt albo się z nim łączą, a drugie widać jako nową aktywność. Niezaliczone wygląda tak: dwa kontakty albo drugie zgłoszenie, które po cichu nadpisało pierwsze.

**13. Rekord wystarcza do działania, a potwierdzenie mówi prawdę.**
Zaliczone, jeśli opiekun bez otwierania innego narzędzia widzi, kto pyta, o co, z której strony i co dalej, a wiadomość do nadawcy zgadza się z tym, co naprawdę się stanie. Niezaliczone wygląda tak: „odpowiemy w ciągu dnia” w formularzu, który trafia do kolejki bez terminu.

**14. Zdarzenie pomiarowe wysyła się raz na zgłoszenie.**
Zaliczone, jeśli jedno zgłoszenie daje jedno zdarzenie konwersji z identyfikatorem formularza. Niezaliczone wygląda tak: zero zdarzeń (blokada reklam, zepsuta reguła) albo dwa (odświeżona strona z podziękowaniem).

## 6. Test

**15. Po każdej zmianie idzie testowe zgłoszenie, a wynik jest zapisany.**
Zaliczone, jeśli po każdej zmianie formularza, pól w CRM albo reguły przydziału ktoś wysyła testowe zgłoszenie i wpisuje je do arkusza, a wszystkie formularze są sprawdzane w stałym rytmie. Niezaliczone wygląda tak: o awarii dowiadujesz się od klienta.

---

## Wynik

| Wynik | Co to znaczy |
|---|---|
| Wszystkie 15 zaliczone | Drogę zgłoszenia da się prześledzić. Trzymaj się rytmu testów. |
| Niezaliczone tylko punkty 1 do 6, 9, 10, 11, 13, 14 | Leady docierają i mają opiekuna, ale tracisz kontekst albo nie możesz mierzyć. Naprawiaj w kolejności listy. |
| Niezaliczony punkt 7, 8, 12 albo 15 | Leady mogą ginąć albo się dublować. Wstrzymaj inne prace przy tym formularzu. |

Trzymaj w zestawie testów te trzy scenariusze. Sprawdzają miejsca, w których droga do CRM psuje się najczęściej.

1. **Zwykłe zgłoszenie** z parametrami UTM w adresie.
2. **Powracająca osoba bez UTM**, ten sam adres e-mail co istniejący kontakt.
3. **Brak pasującej reguły**, na przykład region albo segment, którego reguły nie obejmują.

## Arkusz testowych zgłoszeń

`test-submission-sheet.csv` ma jeden wiersz na test. Kolumny:

| Kolumna | Co wpisujesz |
|---|---|
| `id_testu` | Kolejny numer |
| `data`, `tester` | Kiedy i kto testował |
| `formularz`, `adres_strony` | Który formularz, na której stronie |
| `scenariusz` | Zwykłe, powrót bez UTM, brak reguły, długi tekst, po godzinach |
| `wyslany_email`, `utm_*` | Adres testowy i wartości UTM wpisane w adresie |
| `oczekiwany_opiekun`, `faktyczny_opiekun` | Z reguły przydziału i z CRM |
| `rekord_crm` | Link albo numer rekordu, który powstał lub się zmienił |
| `utm_w_crm`, `zgoda_w_crm` | Tak albo nie, po przeczytaniu rekordu |
| `minuty_do_rekordu`, `minuty_do_powiadomienia` | Zmierzone zegarkiem, nie na oko |
| `potwierdzenie_zgodne` | Tak albo nie |
| `liczba_zdarzen` | Odczytana z podglądu tagów albo z logu zdarzeń |
| `duplikat` | Tak albo nie |
| `wynik` | Zaliczone albo niezaliczone |
| `kto_naprawia`, `uwagi` | Kto to naprawi i co było widać |

Przykładowe wiersze używają zmyślonego formularza i adresów example.test. Usuń je przed startem.

Używaj adresów testowych, które kontrolujesz, i posprzątaj testowe rekordy, żeby nie weszły do raportów.

---

Chcesz, żebym zrobił to na twoim systemie? Umów rozmowę: wojciech.io/pl/contact.
