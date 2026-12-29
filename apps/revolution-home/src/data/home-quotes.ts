import type { PreviewLocaleKey } from '../../../../src/data/revolution-i18n/locales';

export const ON_HOME = ['Daniel Kajak', 'Rob Sikorski'] as const;
// Only translated pages render these controls, so the English shell cannot supply their keys.
export const quoteLabels = {
  source: 'Translated from English',
  original: 'Show original',
  translation: 'Show translation',
};

type Translations = Record<Exclude<PreviewLocaleKey, 'en'>, string>;

export const quotes: Record<typeof ON_HOME[number], Translations> = {
  'Daniel Kajak': {
    pl: '„W danych zawsze jest w najwyższej formie: każdy raport trafia w punkt i można się założyć, że już szuka odpowiedzi, co stoi za każdą liczbą. Najbardziej wyróżnia go to, jak dobrze zgrywa się z naszym zespołem sprzedaży.”',
    de: '„Wenn es um Daten geht, ist er immer in Bestform. Jeder Bericht trifft ins Schwarze und Sie können sicher sein, dass er bereits den Gründen hinter jeder Zahl nachgeht. Besonders fällt auf, wie gut er sich mit unserem Vertriebsteam abstimmt.“',
    es: '«Cuando se trata de datos, siempre está en plena forma. Cada informe da en el clavo y puedes apostar a que ya está investigando el porqué de cada cifra. Lo que más destaca es lo bien que se coordina con nuestro equipo de ventas.»',
    it: '«Quando si tratta di dati, è sempre al meglio. Ogni report centra il punto e puoi scommettere che sta già cercando di capire il perché di ogni numero. Quello che spicca di più è la sua sintonia con il nostro team di vendita.»',
    dk: '»Når det gælder data, er han altid i topform. Hver rapport rammer plet, og du kan være sikker på, at han allerede er ved at undersøge, hvad der ligger bag hvert eneste tal. Det mest bemærkelsesværdige er, hvor godt han spiller sammen med vores salgsteam.«',
    no: '«Når det gjelder data, er han alltid i toppform. Hver rapport treffer blink, og du kan være sikker på at han allerede undersøker hva som ligger bak hvert eneste tall. Det som skiller seg mest ut, er hvor godt han samarbeider med salgsteamet vårt.»',
    jp: '「データのことになると、彼はいつも本領を発揮します。どのレポートも的を射ていて、その時にはもう、一つひとつの数字の背景にある『なぜ』を掘り下げているはずです。何より印象的なのは、私たちの営業チームと本当に息が合っていることです。」',
    ar: '«حين يتعلق الأمر بالبيانات، يكون دائمًا في أفضل حالاته. كل تقرير يقدّمه يصيب الهدف، ويمكنك أن تراهن على أنه بدأ بالفعل يبحث عن السبب وراء كل رقم. وأكثر ما يميّزه هو مدى انسجامه مع فريق المبيعات لدينا.»',
  },
  'Rob Sikorski': {
    pl: '„Wojtek miał udział w określaniu i realizacji szeregu inicjatyw marketingu cyfrowego, które pomogły w utrzymaniu klientów i budowaniu lejka sprzedaży.”',
    de: '„Wojtek war an der Konzeption und Umsetzung mehrerer Initiativen im digitalen Marketing beteiligt, die zur Kundenbindung und zum Aufbau einer Vertriebspipeline beitrugen.“',
    es: '«Wojtek contribuyó a definir y poner en marcha varias iniciativas de marketing digital que ayudaron a retener a los clientes y a crear una cartera de oportunidades de venta.»',
    it: '«Wojtek ha contribuito a definire e realizzare diverse iniziative di marketing digitale che hanno aiutato a fidelizzare i clienti e a costruire una pipeline di vendita.»',
    dk: '»Wojtek var med til at udforme og gennemføre en række digitale marketinginitiativer, der bidrog til at fastholde kunder og opbygge en salgspipeline.«',
    no: '«Wojtek var med på å utforme og gjennomføre flere digitale markedsføringstiltak som bidro til å beholde kunder og bygge opp en salgspipeline.»',
    jp: '「Wojtekは、顧客の継続利用と営業パイプラインの構築に役立った複数のデジタルマーケティング施策の立案と実行に携わりました。」',
    ar: '«ساهم فويتك في تحديد عدد من مبادرات التسويق الرقمي وتنفيذها، وساعدت هذه المبادرات في الاحتفاظ بالعملاء وبناء مسار للمبيعات.»',
  },
};
