// The five downloads in Polish. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words,
// the files and the links are here. The files are in public/downloads/pl/. Rules: see leadMagnets.ts.
import { LEAD_MAGNETS, type LeadMagnet } from './leadMagnets';

type Words = Omit<LeadMagnet, 'slug' | 'gated' | 'cover' | 'published' | 'updated' | 'card' | 'files'> & {
  /** Label and note, in the order of the English files. */
  files: [label: string, note: string][];
};

/** The day the Polish page and its files first went live. */
const PUBLISHED = '2026-12-27';

const WORDS: Record<string, Words> = {
  'form-to-crm-handoff-audit': {
    title: 'Audyt drogi z formularza do CRM',
    inShort: 'Lista 15 punktów i arkusz testowych zgłoszeń. Sprawdzisz z nimi, czy zgłoszenie ze strony trafia do CRM ze źródłem, opiekunem i czasem odpowiedzi. Jeden formularz przejdziesz w jedno popołudnie.',
    gets: [
      'Listę 15 punktów w sześciu grupach: pola, źródło i UTM, opiekun, czas odpowiedzi, rekord i test. Przy każdym podaję warunek zaliczenia i przykład błędu.',
      'Cztery punkty stopu. Błąd w nich oznacza, że leady mogą ginąć, więc wiesz, co naprawić najpierw.',
      'Arkusz z jednym wierszem na test, także z polami, które większość firm pomija: UTM z pierwszej wizyty, zgoda, zmierzony czas do powiadomienia opiekuna, liczba zdarzeń.',
      'Scenariusze testów dla słabych miejsc: powracająca osoba bez UTM, lead bez pasującej reguły, bardzo długa wiadomość.',
      'Przykładowe wiersze na fikcyjnych danych, żeby było widać wypełniony arkusz, zanim zaczniesz.',
    ],
    files: [
      ['Checklista', '15 punktów, zasada stopu, ocena, kolumny arkusza (Markdown)'],
      ['Arkusz testowych zgłoszeń', 'Jeden wiersz na test, z fikcyjnymi przykładami (CSV)'],
    ],
    offer: {
      heading: 'Audyt w tydzień',
      body: 'Wolisz, żebym zrobił to za ciebie? W pięć dni roboczych sprawdzam drogę każdego formularza od strony aż do CRM, układam błędy według wagi i spisuję regułę przydziału. Stały zakres, tylko odczyt.',
    },
    cta: { heading: 'Mam to sprawdzić u ciebie w tydzień?', button: 'Umów rozmowę' },
    meta: {
      title: 'Audyt formularza i CRM: checklista 15 punktów',
      description: 'Checklista 15 punktów i arkusz testów. Sprawdź, czy zgłoszenie z formularza trafia do CRM ze źródłem, opiekunem i czasem odpowiedzi.',
    },
    kind: 'Checklista',
    sample: {
      heading: 'Trzy z czterech punktów stopu',
      items: [
        { t: '7. O opiekunie decyduje jedna spisana reguła.', d: 'Zaliczone, jeśli dla każdego formularza umiesz podać regułę w jednym zdaniu i CRM się jej trzyma. Niezaliczone: leada bierze ten, kto pierwszy go zauważy.' },
        { t: '8. Gdy żadna reguła nie pasuje, lead trafia do opiekuna zapasowego.', d: 'Zaliczone, jeśli takie zgłoszenie trafia do jednej osoby albo do kolejki, którą ktoś przegląda codziennie. Niezaliczone: widok „nieprzypisane”, którego nikt nie otwiera.' },
        { t: '12. Ponowne zgłoszenie łączy się z istniejącą osobą albo firmą.', d: 'Zaliczone, jeśli dwa zgłoszenia z tego samego adresu dają jeden kontakt. Niezaliczone: dwa kontakty albo drugie zgłoszenie, które po cichu nadpisało pierwsze.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Z formularza do CRM', href: '/pl/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Leady milkną po pierwszej rozmowie', href: '/pl/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Twój CRM to droga książka adresowa', href: '/pl/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Bramka kontroli dla AI, które pisze w CRM',
    inShort: 'Dziesięć zasad, schemat propozycji zapisu i prompt oceniający. AI nie zmieni niczego w CRM, dopóki człowiek nie zatwierdzi konkretnej wersji. Rozwiązanie dla agentów przygotowujących aktualizacje leadów i spotkań.',
    gets: [
      'Stronę z dziesięcioma zasadami: jedno miejsce zapisu, dowód dla każdego pola, zgoda na konkretną wersję i zapis, który można bezpiecznie powtórzyć.',
      'JSON Schema propozycji. Odrzuca pole z wartością i bez dowodu oraz „powiedziane”, które pochodzi od sprzedawcy.',
      'Poprawny przykład propozycji dla fikcyjnego zapytania, wraz z brakami i pytaniami, które pomogą je uzupełnić.',
      'Prompt oceniający, który porównuje propozycję ze źródłem i zgłasza każde polecenie ukryte w tekście.',
      'Tabelę testów, które usługa zapisu powinna robić w kodzie, i plan testów w warstwach: od skryptów po pilotaż pod kontrolą.',
    ],
    files: [
      ['Zasady i plan testów', 'Dziesięć zasad, testy miejsca zapisu, ocena w warstwach (Markdown)'],
      ['Schemat propozycji zapisu', 'JSON Schema, draft 2020-12, opisy po polsku'],
      ['Przykładowa propozycja', 'Poprawna propozycja dla fikcyjnego zapytania'],
      ['Prompt oceniający', 'Porównuje propozycję ze źródłem'],
    ],
    offer: {
      heading: 'Audyt w tydzień',
      body: 'Masz w procesie krok, w którym AI przygotowuje zmiany w CRM? W pięć dni roboczych sprawdzam miejsce zapisu, dowody i zgody na niejednoznacznych danych, a na koniec oddaję listę braków według wagi. Stały zakres, tylko odczyt.',
    },
    cta: { heading: 'Mam sprawdzić twój krok z AI w tydzień?', button: 'Umów rozmowę' },
    meta: {
      title: 'Bramka kontroli dla AI, które pisze w CRM',
      description: 'Dziesięć zasad, schemat propozycji zapisu i prompt oceniający. Między szkicem przygotowanym przez AI a zmianą w CRM zawsze staje człowiek.',
    },
    kind: 'Schemat i zasady',
    sample: {
      heading: 'Trzy z dziesięciu zasad',
      items: [
        { t: '2. Jedno miejsce zapisu.', d: 'Do CRM pisze dokładnie jedna funkcja. Przyjmuje zatwierdzoną propozycję i nic innego.' },
        { t: '4. Każda wartość potrzebuje dowodu.', d: 'Każde wypełnione pole ma dosłowny cytat ze źródła. Jeśli nie umiesz go wskazać, pole zostaje puste.' },
        { t: '8. Zgoda dotyczy jednej wersji i jednej czynności.', d: 'Osoba sprawdzająca zatwierdza wersję N dla jednego miejsca docelowego. Każda zmiana tworzy wersję N+1, która wymaga nowej zgody.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Claude Duet: co robi sam, a o co musi zapytać', href: '/pl/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Napraw CRM bez zaczynania od zera', href: '/pl/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'Wdrażanie AI w sprzedaży zacznij od CRM', href: '/pl/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test widoczności w wyszukiwarkach AI',
    inShort: 'Arkusz z 30 pytaniami kupujących i metoda liczenia wyników. Sprawdzisz, czy AI podaje właściwą stronę z twojej witryny i czy przynosi to ruch. Powtarzaj test co miesiąc, zmieniając jedną rzecz naraz.',
    gets: [
      '30 szablonów pytań w sześciu grupach (problem, kategoria, jak to zrobić, ocena, porównanie, marka), żeby wzrost w jednej nie ukrył spadku w drugiej.',
      'Definicje próby, wzmianki, działającego linku, poprawnego cytowania i poprawnej odpowiedzi, żeby dwie osoby liczyły tak samo.',
      'Metodę, która zestawia cytowania w AI z wejściami i dalszymi działaniami z analityki, bez mieszania obu rzeczy.',
      'Miesięczny dziennik prób i podsumowanie z przykładami dla fikcyjnej firmy.',
      'Tabelę: co widzisz i co sprawdzić najpierw. Są w niej niejasna strona, fakt schowany za nisko, brak strony z porównaniem i publiczny adres, którego nie da się pobrać.',
    ],
    files: [
      ['Metoda', 'Grupy pytań, definicje, liczenie, wejścia (Markdown)'],
      ['Arkusz 30 pytań', 'Szablony z fikcyjnymi przykładami (CSV)'],
      ['Miesięczny dziennik prób', 'Jeden wiersz na próbę (CSV)'],
      ['Podsumowanie miesiąca', 'Jeden wiersz na wyszukiwarkę i miesiąc (CSV)'],
    ],
    cta: { heading: 'Mam zrobić ten test na twoich stronach?', button: 'Umów rozmowę' },
    meta: {
      title: 'Widoczność w AI: test z 30 pytań i sposób liczenia',
      description: 'Arkusz 30 pytań, sposób liczenia i miesięczny dziennik. Sprawdź, czy odpowiedzi AI podają właściwą stronę z twojej witryny.',
    },
    kind: 'Zestaw testowy',
    sample: {
      heading: 'Jak zestaw liczy odpowiedzi',
      items: [
        { t: 'Wzmianka', d: 'Odpowiedź wymienia w tekście twoją markę, produkt albo domenę. Wzmianka bez linku to tylko wzmianka.' },
        { t: 'Poprawne cytowanie', d: 'Odpowiedź linkuje do działającej strony w twojej domenie, a to, co jej przypisuje, naprawdę na niej jest.' },
        { t: 'Poprawna odpowiedź', d: 'Odpowiedź zawiera fakty wpisane przy tym pytaniu i nie podaje niczego, czemu przeczy twoja strona.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Agent AI staje się klientem', href: '/pl/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing, po którym widać sprzedaż', href: '/pl/marketing/' },
      { kind: 'Problem', title: 'Nikt nie wierzy w te liczby', href: '/pl/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Checklista wyjścia z WordPressa',
    inShort: '20 punktów i szablon mapy przekierowań. Przeniesiesz stronę firmy z WordPressa bez utraty ruchu z wyszukiwarki, treści i zgód. Zacznij kilka tygodni przed przełączeniem domeny i sprawdź jeszcze raz dzień wcześniej.',
    gets: [
      'Listę 20 punktów w sześciu grupach: spis adresów, mapa przekierowań, treść, zgody i pomiar, wydanie i powrót, przełączenie domeny. Przy każdym punkcie masz warunek zaliczenia i opis błędu.',
      'Pięć punktów stopu. Błąd w którymś może kosztować ruch, treść albo zgody, więc domena czeka, aż wszystkie będą zaliczone.',
      'Szablon mapy przekierowań z jednym wierszem na stary adres: dane, decyzja, cel, kod odpowiedzi i dwie kolumny testów.',
      'Przykładowe wiersze dla fikcyjnej strony: reguła ze wzorcem, stare przekierowanie z wtyczki skrócone do jednego skoku i połączona strona, która nie przeszła pierwszego testu.',
      'Rzeczy, które łatwo przeoczyć: stare adresy plików linkowane z innych stron, pomiar działający przed zgodą i narzędzia edycji widoczne na produkcji.',
    ],
    files: [
      ['Checklista', '20 punktów, zasada stopu, kolumny mapy przekierowań (Markdown)'],
      ['Szablon mapy przekierowań', 'Jeden wiersz na stary adres, z fikcyjnymi przykładami (CSV)'],
    ],
    cta: { heading: 'Przenosisz stronę? Mam sprawdzić mapę przekierowań?', button: 'Umów rozmowę' },
    meta: {
      title: 'Migracja z WordPressa: checklista i mapa przekierowań',
      description: '20 punktów i szablon mapy przekierowań. Przenieś stronę firmy z WordPressa bez utraty ruchu z wyszukiwarki, treści i zgód.',
    },
    kind: 'Checklista',
    sample: {
      heading: 'Trzy z dwudziestu punktów',
      items: [
        { t: '1. Wszystkie stare adresy są na jednej liście.', d: 'Zaliczone, jeśli jeden arkusz ma każdy adres, pod którym odpowiada stara strona. Niezaliczone: lista tylko z mapy strony, bez większości załączników i tagów.' },
        { t: '3. Każdy adres ma decyzję.', d: 'Zaliczone, jeśli każdy wiersz mówi: zostaje, przenosimy, łączymy albo usuwamy, i podaje powód. Niezaliczone: „przekierujemy wszystko na stronę główną”.' },
        { t: '6. Każde przekierowanie prowadzi do działającej strony w jednym skoku.', d: 'Zaliczone, jeśli test przechodzi przez każdą regułę i zgłasza łańcuch, pętlę albo cel bez kodu 200. Niezaliczone: mapa sprawdzona przez kliknięcie dziesięciu linków.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Migracja strony', href: '/pl/work/website-migration/' },
      { kind: 'Article', title: 'Z WordPressa do Astro, z edytorem, z którego zespół korzysta', href: '/pl/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Migracja dużej strony B2B bez utraty pipeline\'u', href: '/pl/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Rejestr kosztów narzędzi SaaS',
    inShort: 'Arkusz, w którym każde płatne narzędzie ma jeden miesięczny wiersz, sprawdzany co miesiąc z księgowością. Od razu widzisz miesięczną sumę, ile jest w niej domysłów i których pozycji nikt nie umie wyjaśnić.',
    gets: [
      'Skoroszyt z pięcioma arkuszami: jak używać, narzędzia, obszary, podsumowanie i ustawienia. Formuły zamieniają ceny roczne, za użytkownika i w obcej walucie na jedną miesięczną kwotę.',
      'Kolumnę zgodności, która porównuje każdy wiersz z księgowością i oznacza rozbieżności przekraczające ustalony próg.',
      'Podsumowanie z kosztem miesięcznym i rocznym, częścią potwierdzoną fakturą, wierszami do wyjaśnienia i kwotami, których nikt nie zna.',
      'Przewodnik z siedmioma zasadami, opisem kolumn i sześcioma krokami na każdy miesiąc.',
      'Dwanaście fikcyjnych narzędzi jako przykład, w tym duplikat, szacunek, nieznana kwota i darmowy plan z limitem.',
    ],
    files: [
      ['Skoroszyt', 'Pięć arkuszy z formułami, fikcyjne wiersze (Excel, otworzysz też w Google Sheets i Numbers)'],
      ['Przewodnik', 'Siedem zasad, kolumny, kroki na każdy miesiąc (Markdown)'],
      ['Przykładowe wiersze', 'Te same wiersze z policzonym kosztem miesięcznym (CSV)'],
    ],
    cta: { heading: 'Chcesz wiedzieć, ile kosztują twoje narzędzia i z których zrezygnować?', button: 'Umów rozmowę' },
    meta: {
      title: 'Koszty narzędzi SaaS: miesięczny arkusz do pobrania',
      description: 'Szablon arkusza: każde narzędzie to jedna linijka na miesiąc, porównana z księgowością. Widzisz też, ile w sumie jest domysłów.',
    },
    kind: 'Szablon arkusza',
    sample: {
      heading: 'Trzy z siedmiu zasad',
      items: [
        { t: '1. Jeden wiersz na narzędzie, darmowe też.', d: 'Darmowy plan z limitem to koszt, który dopiero przyjdzie. Jeśli nie ma go na liście, nikt nie zauważy, kiedy zacznie kosztować.' },
        { t: '3. Zapisz, na ile masz pewność.', d: 'Nieznana kwota zostaje oznaczona jako nieznana. Nigdy nie wpisuj zera, żeby suma wyglądała na pełną.' },
        { t: '4. Księgowość nigdy nie nadpisuje rejestru.', d: 'Zmieniaj rejestr dopiero wtedy, gdy ktoś obejrzał różnicę i zna powód: więcej użytkowników, nowa cena, spóźniona faktura.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Rejestr kosztów narzędzi i dashboard wzrostu', href: '/pl/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Ile kosztują narzędzia SaaS i którym liczbom wzrostu ufać', href: '/pl/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Nikt nie wierzy w te liczby', href: '/pl/solutions/nobody-trusts-the-number/' },
    ],
  },
};

export const LEAD_MAGNETS_PL: LeadMagnet[] = LEAD_MAGNETS.map((en) => {
  const { files, ...words } = WORDS[en.slug];
  return {
    ...en,
    ...words,
    published: PUBLISHED,
    updated: en.updated > PUBLISHED ? en.updated : PUBLISHED,
    files: files.map(([label, note], i) => ({ label, note, href: en.files[i].href.replace('/downloads/', '/downloads/pl/') })),
  };
});
