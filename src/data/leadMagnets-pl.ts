// The five downloads in Polish. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words,
// the files and the links are here. The files are in public/downloads/pl/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_PL = magnetsInLanguage('pl', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Audyt drogi z formularza do CRM',
    inShort: 'Lista 15 punktów i arkusz testowych zgłoszeń. Sprawdzisz z nimi, czy zgłoszenie ze strony trafia do CRM ze źródłem, opiekunem i czasem odpowiedzi. Jeden formularz przejdziesz w jedno popołudnie.',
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
    points: ['7. O opiekunie decyduje jedna spisana reguła.', '8. Gdy żadna reguła nie pasuje, lead trafia do opiekuna zapasowego.', '12. Ponowne zgłoszenie łączy się z istniejącą osobą albo firmą.'],
    related: [
      { kind: 'Case', title: 'Z formularza do CRM', href: '/pl/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Leady milkną po pierwszej rozmowie', href: '/pl/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Twój CRM to droga książka adresowa', href: '/pl/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Bramka kontroli dla AI, które pisze w CRM',
    inShort: 'Dziesięć zasad, schemat propozycji zapisu i prompt oceniający. AI nie zmieni niczego w CRM, dopóki człowiek nie zatwierdzi konkretnej wersji. Rozwiązanie dla agentów przygotowujących aktualizacje leadów i spotkań.',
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
    points: ['2. Jedno miejsce zapisu.', '4. Każda wartość potrzebuje dowodu.', '8. Zgoda dotyczy jednej wersji i jednej czynności.'],
    related: [
      { kind: 'Article', title: 'Claude Duet: co robi sam, a o co musi zapytać', href: '/pl/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Napraw CRM bez zaczynania od zera', href: '/pl/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'Wdrażanie AI w sprzedaży zacznij od CRM', href: '/pl/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test widoczności w wyszukiwarkach AI',
    inShort: 'Arkusz z 30 pytaniami kupujących i metoda liczenia wyników. Sprawdzisz, czy AI podaje właściwą stronę z twojej witryny i czy przynosi to ruch. Powtarzaj test co miesiąc, zmieniając jedną rzecz naraz.',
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
    points: ['Wzmianka', 'Poprawne cytowanie', 'Poprawna odpowiedź'],
    related: [
      { kind: 'Article', title: 'Agent AI staje się klientem', href: '/pl/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing, po którym widać sprzedaż', href: '/pl/marketing/' },
      { kind: 'Problem', title: 'Nikt nie wierzy w te liczby', href: '/pl/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Checklista wyjścia z WordPressa',
    inShort: '20 punktów i szablon mapy przekierowań. Przeniesiesz stronę firmy z WordPressa bez utraty ruchu z wyszukiwarki, treści i zgód. Zacznij kilka tygodni przed przełączeniem domeny i sprawdź jeszcze raz dzień wcześniej.',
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
    points: ['1. Wszystkie stare adresy są na jednej liście.', '3. Każdy adres ma decyzję.', '6. Każde przekierowanie prowadzi do działającej strony w jednym skoku.'],
    related: [
      { kind: 'Case', title: 'Migracja strony', href: '/pl/work/website-migration/' },
      { kind: 'Article', title: 'Z WordPressa do Astro, z edytorem, z którego zespół korzysta', href: '/pl/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Migracja dużej strony B2B bez utraty pipeline\'u', href: '/pl/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Rejestr kosztów narzędzi SaaS',
    inShort: 'Arkusz, w którym każde płatne narzędzie ma jeden miesięczny wiersz, sprawdzany co miesiąc z księgowością. Od razu widzisz miesięczną sumę, ile jest w niej domysłów i których pozycji nikt nie umie wyjaśnić.',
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
    points: ['1. Jeden wiersz na narzędzie, darmowe też.', '3. Zapisz, na ile masz pewność.', '4. Księgowość nigdy nie nadpisuje rejestru.'],
    related: [
      { kind: 'Case', title: 'Rejestr kosztów narzędzi i dashboard wzrostu', href: '/pl/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Ile kosztują narzędzia SaaS i którym liczbom wzrostu ufać', href: '/pl/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Nikt nie wierzy w te liczby', href: '/pl/solutions/nobody-trusts-the-number/' },
    ],
  },
});
