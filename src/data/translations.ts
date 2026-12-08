import type {
  EventCategory,
  GalleryCategory,
  InquiryGroup,
  InquiryStatus,
  Language,
  NewsCategory,
} from '../types/club';

export interface TranslationBundle {
  nav: {
    about: string;
    groups: string;
    tambura: string;
    events: string;
    gallery: string;
    contact: string;
    joinCta: string;
    menuOpen: string;
    menuClose: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    statFoundedLabel: string;
    statFoundedValue: string;
    statLocationLabel: string;
    statGroupsLabel: string;
    statGroupsValue: string;
    statNextLabel: string;
    statNextFallback: string;
  };
  about: {
    sectionKicker: string;
    title: string;
    lead: string;
    storyP1: string;
    storyP2: string;
    namesakeTitle: string;
    namesakeText: string;
    figureCaption: string;
    groupsTitle: string;
    groupsSubtitle: string;
    ageLabel: string;
    scheduleLabel: string;
    repertoireLabel: string;
    bookGroupTrial: string;
  };
  tambura: {
    sectionKicker: string;
    title: string;
    subtitle: string;
    description: string;
    scheduleTitle: string;
    scheduleDetail: string;
    instrumentsTitle: string;
    joinCta: string;
    instruments: { name: string; role: string; note: string }[];
  };
  events: {
    sectionKicker: string;
    title: string;
    subtitle: string;
    filters: Record<EventCategory | 'all', string>;
    empty: string;
    loading: string;
    newsTitle: string;
    newsCategories: Record<NewsCategory, string>;
    newsEmpty: string;
  };
  gallery: {
    sectionKicker: string;
    title: string;
    subtitle: string;
    filters: Record<GalleryCategory | 'all', string>;
    regionLabel: string;
    yearLabel: string;
    openLightbox: string;
    closeLightbox: string;
    empty: string;
  };
  join: {
    sectionKicker: string;
    title: string;
    subtitle: string;
    tabTrial: string;
    tabContact: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    groupLabel: string;
    groups: Record<InquiryGroup, string>;
    dateLabel: string;
    messageLabelTrial: string;
    messagePlaceholderTrial: string;
    messageLabelContact: string;
    messagePlaceholderContact: string;
    submitTrial: string;
    submitContact: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    newRequest: string;
    errorBanner: string;
    locationCardTitle: string;
    addressLabel: string;
    rehearsalLabel: string;
    emailCardLabel: string;
    phoneCardLabel: string;
    instagramCardLabel: string;
    openMaps: string;
  };
  footer: {
    tagline: string;
    heritageNote: string;
    rights: string;
    boardLogin: string;
    boardOpen: string;
  };
  board: {
    title: string;
    subtitle: string;
    signInPrompt: string;
    signInBtn: string;
    anonSignInBtn: string;
    linkGoogleBtn: string;
    anonSessionTitle: string;
    anonSessionBody: string;
    anonUidLabel: string;
    signOutBtn: string;
    closeBtn: string;
    noAccessTitle: string;
    noAccessBody: string;
    tabs: {
      events: string;
      news: string;
      gallery: string;
      inquiries: string;
      settings: string;
    };
    seedTitle: string;
    seedDesc: string;
    seedBtn: string;
    seeding: string;
    seedDone: string;
    addEvent: string;
    addNews: string;
    addGallery: string;
    save: string;
    cancel: string;
    edit: string;
    delete: string;
    published: string;
    draft: string;
    statusLabels: Record<InquiryStatus, string>;
    emptyInquiries: string;
    inviteTitle: string;
    inviteEmailLabel: string;
    inviteNameLabel: string;
    inviteBtn: string;
    uidInviteTitle: string;
    uidLabel: string;
    uidNameLabel: string;
    settingsSaved: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  de: {
    nav: {
      about: 'Über uns',
      groups: 'Gruppen',
      tambura: 'Tambura',
      events: 'Termine',
      gallery: 'Galerie',
      contact: 'Kontakt',
      joinCta: 'Probetraining',
      menuOpen: 'Menü öffnen',
      menuClose: 'Menü schließen',
    },
    hero: {
      kicker: 'Kroatischer Folkloreverein · Gegründet 1969',
      headline: 'Kroatische Tanzkultur, Tracht und Musik lebendig bewahrt.',
      subtitle:
        'Das Folklorni ansambl „Fra Filip Grabovac“ verbindet seit über fünf Jahrzehnten Generationen im Tanz, in der Tambura-Musik und in originalgetreuen Trachten.',
      primaryCta: 'Probetraining anfragen',
      secondaryCta: 'Termine entdecken',
      statFoundedLabel: 'Tradition seit',
      statFoundedValue: '1969 / 1970',
      statLocationLabel: 'Probenort',
      statGroupsLabel: 'Aktive Sektionen',
      statGroupsValue: '3 Tanzgruppen · Tambura',
      statNextLabel: 'Nächster Termin',
      statNextFallback: 'Wöchentliche Proben',
    },
    about: {
      sectionKicker: 'Geschichte & Herkunft',
      title: 'Über fünf Jahrzehnte kroatische Folklore in der Gemeinschaft.',
      lead: 'Seit unseren ersten Auftritten im Jahr 1969/1970 unter dem Dach der Kroatischen Katholischen Gemeinde Mainz pflegen wir regionale Tänze, mehrstimmigen Gesang und handgefertigte Trachten.',
      storyP1:
        'Was einst als kleine Jugendgruppe begann, ist heute eine feste kulturelle Heimat für Kinder ab drei Jahren, Jugendliche und erfahrene Tänzerinnen und Tänzer. Auf internationalen Festivals, Folkloretreffen in Deutschland und Kroatien sowie Gemeindefesten zeigen wir die ganze Vielfalt kroatischer Regionen.',
      storyP2:
        'Unser Repertoire spannt den Bogen von lebhaften slawonischen Kolo-Tänzen über Posavina und Zagorje bis zu den stolzen Melodien Dalmatiens und der Herzegowina.',
      namesakeTitle: 'Unser Namensgeber: Fra Filip Grabovac (1697–1749)',
      namesakeText:
        'Der Franziskanerpater, Dichter und Aufklärer aus Podosoje bei Vrlika setzte sich mit seinem Werk „Cvit razgovora naroda i jezika iliričkoga aliti rvackoga“ leidenschaftlich für Sprache, Kultur und Identität ein – ein Leitbild, das unseren Verein bis heute prägt.',
      figureCaption: 'Festzug mit traditionellen Fahnen und Trachten aus Dalmatien und Slawonien.',
      groupsTitle: 'Unsere Tanzgruppen',
      groupsSubtitle:
        'Wähle eine Altersgruppe, um Probenzeiten, Tanzregionen und passende Einstiegsmöglichkeiten zu sehen.',
      ageLabel: 'Altersgruppe',
      scheduleLabel: 'Probenzeit',
      repertoireLabel: 'Ausgewähltes Repertoire',
      bookGroupTrial: 'Probetraining für diese Gruppe anfragen',
    },
    tambura: {
      sectionKicker: 'Musik & Orchester',
      title: 'Tambura-Orchester & Gesangsproben',
      subtitle: 'Der warme Klang gezupfter Saiten trägt jeden Tanz.',
      description:
        'Unser Tamburaški sastav begleitet alle Tanzgruppen live auf der Bühne und gestaltet eigenständige Konzertprogramme. Ob Anfänger oder erfahrener Musiker – bei uns lernst du traditionelle Saiteninstrumente im Ensemble kennen.',
      scheduleTitle: 'Musikproben',
      scheduleDetail: 'Freitags ab 19:00 Uhr · Gemeinsame Ensemble-Proben nach Absprache',
      instrumentsTitle: 'Instrumente im Orchester',
      joinCta: 'Bei der Tambura mitspielen',
      instruments: [
        {
          name: 'Bisernica',
          role: 'Melodie-Sopran',
          note: 'Kleines, hell klingendes Lead-Instrument für flinke Verzierungen und Hauptmelodien.',
        },
        {
          name: 'Brač (Basprim)',
          role: 'Melodie & Harmonie',
          note: 'Trägt die warme Mittelstimme und führt den Tanzrhythmus im Zusammenspiel.',
        },
        {
          name: 'Bugarija (Kontra)',
          role: 'Rhythmischer Puls',
          note: 'Sorgt mit markanten Akkordschlägen für den typischen treibenden Folklore-Takt.',
        },
        {
          name: 'Berda (Kontrabass)',
          role: 'Fundament',
          note: 'Das große Bassinstrument verleiht dem gesamten Orchester Tiefe und Standfestigkeit.',
        },
      ],
    },
    events: {
      sectionKicker: 'Kalender & Berichte',
      title: 'Termine, Auftritte & Neuigkeiten',
      subtitle:
        'Kommende Bühnenauftritte, Folklorefestivals und aktuelle Berichte aus dem Vereinsleben.',
      filters: {
        all: 'Alle Termine',
        performance: 'Auftritte',
        festival: 'Festivals',
        rehearsal: 'Sonderproben',
        celebration: 'Vereinsfeste',
      },
      empty: 'Aktuell sind in dieser Kategorie keine veröffentlichten Termine eingetragen.',
      loading: 'Termine werden geladen …',
      newsTitle: 'Aktuelles aus dem Verein',
      newsCategories: {
        announcement: 'Ankündigung',
        report: 'Rückblick',
        heritage: 'Kultur & Tracht',
      },
      newsEmpty: 'Noch keine Neuigkeiten veröffentlicht.',
    },
    gallery: {
      sectionKicker: 'Archiv & Impressionen',
      title: 'Fotogalerie & Trachten-Einblicke',
      subtitle:
        'Bühnenmomente, Probenalltag und sorgfältig gehütete Volkstrachten aus verschiedenen kroatischen Regionen.',
      filters: {
        all: 'Alle Aufnahmen',
        stage: 'Bühnenauftritte',
        costumes: 'Trachten (Nošnje)',
        rehearsal: 'Proben & Gemeinschaft',
      },
      regionLabel: 'Region',
      yearLabel: 'Jahr',
      openLightbox: 'Detailansicht öffnen',
      closeLightbox: 'Ansicht schließen',
      empty: 'In dieser Kategorie sind derzeit keine Fotos veröffentlicht.',
    },
    join: {
      sectionKicker: 'Mitmachen & Kontakt',
      title: 'Werde Teil unserer Folklore-Familie',
      subtitle:
        'Ob unverbindliches Probetraining, neue Mitgliedschaft oder Buchungsanfrage für Ihre Veranstaltung – wir freuen uns auf deine Nachricht.',
      tabTrial: 'Probetraining & Mitgliedschaft',
      tabContact: 'Kontakt & Auftrittsanfrage',
      nameLabel: 'Vor- und Nachname',
      namePlaceholder: 'z. B. Luka Marić',
      emailLabel: 'E-Mail-Adresse',
      emailPlaceholder: 'name@beispiel.de',
      phoneLabel: 'Telefonnummer (optional)',
      phonePlaceholder: '+49 170 0000000',
      groupLabel: 'Interessierte Gruppe / Bereich',
      groups: {
        children: 'Kindergruppe (ab 3 Jahren)',
        youth: 'Jugendgruppe (11–16 Jahre)',
        adults: 'Erwachsenen-Ensemble (ab 16 Jahren)',
        tambura: 'Tambura-Orchester & Musik',
        general: 'Allgemeine Anfrage / Auftrittsbuchung',
      },
      dateLabel: 'Wunschtermin oder Anlass (optional)',
      messageLabelTrial: 'Kurze Info (Alter, Vorkenntnisse, Fragen)',
      messagePlaceholderTrial:
        'Wir möchten gerne am kommenden Freitag zum Probetraining vorbeikommen …',
      messageLabelContact: 'Deine Nachricht an den Vorstand',
      messagePlaceholderContact:
        'Schreib uns zu Auftritten, Kooperationen oder Fragen rund um den Verein …',
      submitTrial: 'Probetraining anfragen',
      submitContact: 'Nachricht absenden',
      submitting: 'Wird gesendet …',
      successTitle: 'Vielen Dank für deine Anfrage!',
      successBody:
        'Deine Nachricht wurde direkt an den Vorstand von FA Fra Filip Grabovac übermittelt. Wir melden uns in Kürze bei dir.',
      newRequest: 'Weitere Anfrage senden',
      errorBanner: 'Die Anfrage konnte leider nicht gespeichert werden. Bitte versuche es erneut.',
      locationCardTitle: 'Probenort & Erreichbarkeit',
      addressLabel: 'Adresse',
      rehearsalLabel: 'Reguläre Probenzeiten',
      emailCardLabel: 'E-Mail',
      phoneCardLabel: 'Telefon',
      instagramCardLabel: 'Instagram',
      openMaps: 'Route in Google Maps öffnen',
    },
    footer: {
      tagline: 'Kroatische Tradition, Tanz & Tambura seit 1969.',
      heritageNote: 'Folklorni ansambl „Fra Filip Grabovac“ · HKZ Mainz',
      rights: '© 2026 FA Fra Filip Grabovac. Alle Rechte vorbehalten.',
      boardLogin: 'Vorstand-Login',
      boardOpen: 'Vorstands-Portal öffnen',
    },
    board: {
      title: 'Vorstands-Portal',
      subtitle: 'Termine, Neuigkeiten, Galerie, Vereinsdaten und eingegangene Anfragen verwalten.',
      signInPrompt:
        'Melde dich mit deinem freigeschalteten Google-Vorstandskonto an, um Inhalte direkt zu bearbeiten.',
      signInBtn: 'Mit Google anmelden',
      anonSignInBtn: 'Anonym anmelden',
      linkGoogleBtn: 'Mit Google-Konto verknüpfen',
      anonSessionTitle: 'Anonyme Sitzung aktiv (Gast)',
      anonSessionBody:
        'Du bist anonym angemeldet. Aus Sicherheitsgründen hat eine anonyme Sitzung keinen automatischen Vorstands-Zugriff – du kannst dich direkt mit Google verknüpfen oder deine Sitzungs-ID einem Vorstandsmitglied geben.',
      anonUidLabel: 'Anonyme Sitzungs-ID (UID)',
      signOutBtn: 'Abmelden',
      closeBtn: 'Schließen',
      noAccessTitle: 'Kein Vorstands-Zugriff für dieses Konto',
      noAccessBody:
        'Dieses Google-Konto ist noch nicht als Vorstandsmitglied freigeschaltet. Bitte lass deine E-Mail-Adresse von einem bestehenden Vorstandsmitglied eintragen.',
      tabs: {
        events: 'Termine',
        news: 'Neuigkeiten',
        gallery: 'Galerie & Trachten',
        inquiries: 'Anfragen',
        settings: 'Vereinsdaten & Vorstand',
      },
      seedTitle: 'Datenbank-Startbefüllung',
      seedDesc:
        'Fügt die kuratierten Beispieltermine, Neuigkeiten, Galerie-Einträge und Basisdaten einmalig in Firestore ein, damit sie direkt bearbeitet werden können.',
      seedBtn: 'Startdaten in Datenbank laden',
      seeding: 'Wird gespeichert …',
      seedDone: 'Startdaten wurden erfolgreich geladen.',
      addEvent: 'Neuer Termin',
      addNews: 'Neuer Beitrag',
      addGallery: 'Neues Foto',
      save: 'Speichern',
      cancel: 'Abbrechen',
      edit: 'Bearbeiten',
      delete: 'Löschen',
      published: 'Veröffentlicht',
      draft: 'Entwurf',
      statusLabels: {
        new: 'Neu',
        contacted: 'Kontaktiert',
        resolved: 'Erledigt',
      },
      emptyInquiries: 'Derzeit liegen noch keine Anfragen vor.',
      inviteTitle: 'Weiteres Vorstandsmitglied freischalten',
      inviteEmailLabel: 'Google-E-Mail-Adresse',
      inviteNameLabel: 'Name im Vorstand',
      inviteBtn: 'Freischalten',
      uidInviteTitle: 'Anonyme / Geräte-UID freischalten',
      uidLabel: 'Benutzer-UID (z. B. aus anonymer Sitzung)',
      uidNameLabel: 'Bezeichnung (z. B. Vereins-Tablet)',
      settingsSaved: 'Vereinsdaten wurden aktualisiert.',
    },
  },
  hr: {
    nav: {
      about: 'O nama',
      groups: 'Skupine',
      tambura: 'Tambura',
      events: 'Nastupi',
      gallery: 'Galerija',
      contact: 'Kontakt',
      joinCta: 'Probni trening',
      menuOpen: 'Otvori izbornik',
      menuClose: 'Zatvori izbornik',
    },
    hero: {
      kicker: 'Hrvatsko folklorno društvo · Osnovano 1969.',
      headline: 'Hrvatska plesna baština, nošnja i glazba živopisno sačuvane.',
      subtitle:
        'Folklorni ansambl „Fra Filip Grabovac“ već više od pet desetljeća povezuje naraštaje kroz narodne plesove, tamburašku glazbu i izvorne narodne nošnje.',
      primaryCta: 'Prijava na probu',
      secondaryCta: 'Pogledaj nastupe',
      statFoundedLabel: 'Tradicija od',
      statFoundedValue: '1969. / 1970.',
      statLocationLabel: 'Mjesto proba',
      statGroupsLabel: 'Aktivne sekcije',
      statGroupsValue: '3 plesne skupine · Tambura',
      statNextLabel: 'Sljedeći događaj',
      statNextFallback: 'Redovite tjedne probe',
    },
    about: {
      sectionKicker: 'Povijest i korijeni',
      title: 'Više od pedeset godina hrvatskog folklora u iseljeništvu.',
      lead: 'Od prvih nastupa 1969./1970. godine u okrilju Hrvatske katoličke zajednice Mainz njegujemo zavičajne plesove, višeglasnu pjesmu i ručno izrađene narodne nošnje.',
      storyP1:
        'Ono što je započelo kao mala skupina mladih danas okuplja djecu od najmlađe dobi, mladež i odrasli izvedbeni sastav. Na smotrama folklora u Njemačkoj i domovini s ponosom predstavljamo bogatstvo hrvatske tradicije.',
      storyP2:
        'Naš program obuhvaća vedra slavonska kola, posavske i zagorske koreografije te dostojanstvene plesove Dalmacije i Hercegovine.',
      namesakeTitle: 'Naš imenjak: Fra Filip Grabovac (1697.–1749.)',
      namesakeText:
        'Franjevac, pjesnik i prosvjetitelj iz Podosoja kraj Vrlike u svom je djelu „Cvit razgovora naroda i jezika iliričkoga aliti rvackoga“ predano čuvao hrvatsku riječ i baštinu — nadahnuće koje naš ansambl nosi i danas.',
      figureCaption: 'Svečani mimohod sa zastavama i narodnim nošnjama Dalmacije i Slavonije.',
      groupsTitle: 'Naše folklorne skupine',
      groupsSubtitle:
        'Odaberite uzrast za pregled termina proba, koreografija i načina uključivanja.',
      ageLabel: 'Uzrast',
      scheduleLabel: 'Termin probe',
      repertoireLabel: 'Odabrani repertoar',
      bookGroupTrial: 'Prijavi se na probu ove skupine',
    },
    tambura: {
      sectionKicker: 'Glazba i orkestar',
      title: 'Tamburaški sastav i glazbene probe',
      subtitle: 'Topli zvuk tamburice prati svaki naš korak na pozornici.',
      description:
        'Naš tamburaški orkestar prati sve folklorne skupine uživo te izvodi samostalne koncertne skladbe. Dobrodošli su i početnici i iskusni svirači koji žele svirati u zajedništvu.',
      scheduleTitle: 'Glazbene probe',
      scheduleDetail: 'Petkom od 19:00 sati · Zajedničke probe s plesačima prema dogovoru',
      instrumentsTitle: 'Instrumenti u sastavu',
      joinCta: 'Pridruži se tamburašima',
      instruments: [
        {
          name: 'Bisernica',
          role: 'Vodeća melodija',
          note: 'Najmanja tambura svijetlog tona za brze ukrase i glavnu melodijsku liniju.',
        },
        {
          name: 'Brač (Basprim)',
          role: 'Melodija i pratnja',
          note: 'Daje topao srednji registar i vodi plesni ritam u suzvučju orkestra.',
        },
        {
          name: 'Bugarija (Kontra)',
          role: 'Ritamska pratnja',
          note: 'Prepoznatljivim akordima održava živahan i čvrst folklorni puls.',
        },
        {
          name: 'Berda (Bas)',
          role: 'Temelj orkestra',
          note: 'Dubokim tonom nosi harmoniju i stabilnost čitavoga tamburaškog zbora.',
        },
      ],
    },
    events: {
      sectionKicker: 'Kalendar i vijesti',
      title: 'Nastupi, smotre i novosti',
      subtitle: 'Nadolazeći scenski nastupi, smotre folklora i najnovije vijesti iz našeg društva.',
      filters: {
        all: 'Svi događaji',
        performance: 'Nastupi',
        festival: 'Smotre i festivali',
        rehearsal: 'Posebne probe',
        celebration: 'Proslave',
      },
      empty: 'Trenutno nema objavljenih događaja u ovoj kategoriji.',
      loading: 'Učitavanje događaja …',
      newsTitle: 'Vijesti iz ansambla',
      newsCategories: {
        announcement: 'Obavijest',
        report: 'Izvještaj',
        heritage: 'Baština i nošnja',
      },
      newsEmpty: 'Trenutno nema objavljenih novosti.',
    },
    gallery: {
      sectionKicker: 'Arhiva i dojmovi',
      title: 'Fotogalerija i narodne nošnje',
      subtitle:
        'Trenuci s pozornice, atmosfere s proba i detalji bogatih narodnih nošnji iz hrvatskih krajeva.',
      filters: {
        all: 'Sve fotografije',
        stage: 'Nastupi',
        costumes: 'Narodne nošnje',
        rehearsal: 'Probe i druženje',
      },
      regionLabel: 'Kraj / Regija',
      yearLabel: 'Godina',
      openLightbox: 'Povećaj fotografiju',
      closeLightbox: 'Zatvori prikaz',
      empty: 'Trenutno nema fotografija u ovoj kategoriji.',
    },
    join: {
      sectionKicker: 'Uključi se i kontakt',
      title: 'Postani dio naše folklorne obitelji',
      subtitle:
        'Bilo da želite doći na probni trening, upisati dijete ili pozvati ansambl na gostovanje — javite nam se.',
      tabTrial: 'Probni trening i članstvo',
      tabContact: 'Kontakt i upit za nastup',
      nameLabel: 'Ime i prezime',
      namePlaceholder: 'npr. Luka Marić',
      emailLabel: 'E-mail adresa',
      emailPlaceholder: 'ime@primjer.de',
      phoneLabel: 'Broj telefona (neobavezno)',
      phonePlaceholder: '+49 170 0000000',
      groupLabel: 'Željena sekcija / područje',
      groups: {
        children: 'Dječja skupina (od 3 godine)',
        youth: 'Skupina mladih (11–16 godina)',
        adults: 'Izvedbeni sastav (od 16 godina)',
        tambura: 'Tamburaški orkestar i glazba',
        general: 'Opći upit / Poziv na nastup',
      },
      dateLabel: 'Željeni termin ili prigoda (neobavezno)',
      messageLabelTrial: 'Kratka poruka (dob, iskustvo, pitanja)',
      messagePlaceholderTrial: 'Rado bismo došli na probni trening sljedećeg petka …',
      messageLabelContact: 'Vaša poruka upravi društva',
      messagePlaceholderContact: 'Pišite nam u vezi nastupa, suradnje ili upisa …',
      submitTrial: 'Pošalji prijavu za probu',
      submitContact: 'Pošalji poruku',
      submitting: 'Slanje u tijeku …',
      successTitle: 'Hvala na vašoj poruci!',
      successBody:
        'Vaš je upit uspješno zaprimljen u upravi FA Fra Filip Grabovac. Uskoro ćemo vam se javiti.',
      newRequest: 'Pošalji novi upit',
      errorBanner: 'Došlo je do pogreške pri spremanju poruke. Molimo pokušajte ponovno.',
      locationCardTitle: 'Mjesto proba i podaci',
      addressLabel: 'Adresa',
      rehearsalLabel: 'Redoviti termini proba',
      emailCardLabel: 'E-mail',
      phoneCardLabel: 'Telefon',
      instagramCardLabel: 'Instagram',
      openMaps: 'Otvori kartu u Google Maps',
    },
    footer: {
      tagline: 'Hrvatska tradicija, ples i tamburica od 1969. godine.',
      heritageNote: 'Folklorni ansambl „Fra Filip Grabovac“ · HKZ Mainz',
      rights: '© 2026 FA Fra Filip Grabovac. Sva prava pridržana.',
      boardLogin: 'Prijava za upravu',
      boardOpen: 'Otvori portal uprave',
    },
    board: {
      title: 'Portal uprave',
      subtitle: 'Uređivanje termina, vijesti, galerije, podataka društva i zaprimljenih upita.',
      signInPrompt:
        'Prijavite se ovlaštenim Google računom uprave kako biste izravno uređivali sadržaj stranice.',
      signInBtn: 'Prijava putem Googlea',
      anonSignInBtn: 'Anonimna prijava',
      linkGoogleBtn: 'Poveži s Google računom',
      anonSessionTitle: 'Aktivna anonimna sesija (Gost)',
      anonSessionBody:
        'Prijavljeni ste anonimno. Radi sigurnosti anonimna prijava nema automatski pristup upravi — povežite se s Google računom ili pošaljite svoj ID sesije članu uprave.',
      anonUidLabel: 'Anonimni ID sesije (UID)',
      signOutBtn: 'Odjava',
      closeBtn: 'Zatvori',
      noAccessTitle: 'Račun nema ovlasti uprave',
      noAccessBody:
        'Ovaj Google račun još nije dodan na popis uprave. Zamolite postojećeg člana uprave da unese vašu e-mail adresu.',
      tabs: {
        events: 'Nastupi',
        news: 'Vijesti',
        gallery: 'Galerija i nošnje',
        inquiries: 'Upiti',
        settings: 'Podaci i uprava',
      },
      seedTitle: 'Početno punjenje baze',
      seedDesc:
        'Jednokratno učitava pripremljene primjere događaja, vijesti, galerije i osnovnih podataka u bazu radi daljnjeg uređivanja.',
      seedBtn: 'Učitaj početne podatke',
      seeding: 'Spremanje …',
      seedDone: 'Početni podaci uspješno učitani.',
      addEvent: 'Novi događaj',
      addNews: 'Nova vijest',
      addGallery: 'Nova fotografija',
      save: 'Spremi',
      cancel: 'Odustani',
      edit: 'Uredi',
      delete: 'Obriši',
      published: 'Objavljeno',
      draft: 'Skica',
      statusLabels: {
        new: 'Novo',
        contacted: 'Kontaktirano',
        resolved: 'Riješeno',
      },
      emptyInquiries: 'Trenutno nema zaprimljenih upita.',
      inviteTitle: 'Ovlasti novog člana uprave',
      inviteEmailLabel: 'Google e-mail adresa',
      inviteNameLabel: 'Ime člana uprave',
      inviteBtn: 'Dodaj ovlast',
      uidInviteTitle: 'Ovlasti anonimni / UID uređaj',
      uidLabel: 'Korisnički UID',
      uidNameLabel: 'Naziv (npr. klupski tablet)',
      settingsSaved: 'Podaci društva su ažurirani.',
    },
  },
  en: {
    nav: {
      about: 'About',
      groups: 'Groups',
      tambura: 'Tambura',
      events: 'Events',
      gallery: 'Gallery',
      contact: 'Contact',
      joinCta: 'Trial Class',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
    },
    hero: {
      kicker: 'Croatian Folklore Ensemble · Founded 1969',
      headline: 'Croatian dance heritage, folk costume, and music kept alive.',
      subtitle:
        'Folklorni ansambl “Fra Filip Grabovac” has united generations through traditional Croatian dances, tamburica music, and authentic regional attire for over five decades.',
      primaryCta: 'Request a Trial',
      secondaryCta: 'Upcoming Events',
      statFoundedLabel: 'Heritage since',
      statFoundedValue: '1969 / 1970',
      statLocationLabel: 'Rehearsal Home',
      statGroupsLabel: 'Active Sections',
      statGroupsValue: '3 Dance Groups · Tambura',
      statNextLabel: 'Next Appearance',
      statNextFallback: 'Weekly Rehearsals',
    },
    about: {
      sectionKicker: 'Heritage & Roots',
      title: 'Over fifty years of Croatian folklore in the community.',
      lead: 'Since our first performances in 1969/1970 within the Croatian Catholic Community in Mainz, we have preserved regional dances, polyphonic singing, and handcrafted folk costumes.',
      storyP1:
        'What began as a small youth group now welcomes children from age three, teenagers, and adult performers. At international folklore festivals across Germany and Croatia, we bring the cultural diversity of Croatian regions to the stage.',
      storyP2:
        'Our repertoire spans lively Slavonian kolo dances, Posavina and Zagorje choreographies, and the proud coastal traditions of Dalmatia and Herzegovina.',
      namesakeTitle: 'Our Namesake: Fra Filip Grabovac (1697–1749)',
      namesakeText:
        'The Franciscan friar, poet, and cultural pioneer born near Vrlika championed Croatian language and heritage in his 1747 work—an enduring inspiration for our ensemble.',
      figureCaption: 'Ceremonial procession with woven banners and costumes from Dalmatia and Slavonia.',
      groupsTitle: 'Our Dance Groups',
      groupsSubtitle:
        'Select an age section to explore rehearsal schedules, regional repertoire, and trial options.',
      ageLabel: 'Age Group',
      scheduleLabel: 'Rehearsal Time',
      repertoireLabel: 'Featured Repertoire',
      bookGroupTrial: 'Request trial for this group',
    },
    tambura: {
      sectionKicker: 'Music & Orchestra',
      title: 'Tambura Orchestra & Music Rehearsals',
      subtitle: 'Warm plucked strings carry every step on stage.',
      description:
        'Our Tamburaški sastav accompanies all dance sections live and performs dedicated concert pieces. Both newcomers and experienced string players are warmly invited to join.',
      scheduleTitle: 'Music Rehearsals',
      scheduleDetail: 'Fridays from 19:00 · Joint stage rehearsals scheduled with dancers',
      instrumentsTitle: 'Instruments in Our Ensemble',
      joinCta: 'Join the Tambura Orchestra',
      instruments: [
        {
          name: 'Bisernica',
          role: 'Lead Soprano',
          note: 'Compact, bright-toned instrument carrying intricate ornaments and lead melodies.',
        },
        {
          name: 'Brač (Basprim)',
          role: 'Melody & Harmony',
          note: 'Delivers the warm middle register and guides the ensemble rhythm.',
        },
        {
          name: 'Bugarija (Kontra)',
          role: 'Rhythmic Pulse',
          note: 'Drives the unmistakable upbeat chord cadence of Croatian folk music.',
        },
        {
          name: 'Berda (Bass)',
          role: 'Acoustic Foundation',
          note: 'The upright tambura bass anchoring the entire orchestra with resonance.',
        },
      ],
    },
    events: {
      sectionKicker: 'Schedule & Reports',
      title: 'Events, Performances & News',
      subtitle: 'Upcoming stage appearances, folklore festivals, and stories from our ensemble.',
      filters: {
        all: 'All Events',
        performance: 'Performances',
        festival: 'Festivals',
        rehearsal: 'Special Rehearsals',
        celebration: 'Celebrations',
      },
      empty: 'No published events are currently listed in this category.',
      loading: 'Loading events …',
      newsTitle: 'Ensemble News',
      newsCategories: {
        announcement: 'Announcement',
        report: 'Report',
        heritage: 'Heritage & Costume',
      },
      newsEmpty: 'No news posts published yet.',
    },
    gallery: {
      sectionKicker: 'Archive & Impressions',
      title: 'Photo Gallery & Folk Costumes',
      subtitle:
        'Stage highlights, rehearsal moments, and intricate regional narodne nošnje from across Croatia.',
      filters: {
        all: 'All Photos',
        stage: 'On Stage',
        costumes: 'Folk Costumes',
        rehearsal: 'Rehearsals & Life',
      },
      regionLabel: 'Region',
      yearLabel: 'Year',
      openLightbox: 'Open full view',
      closeLightbox: 'Close view',
      empty: 'No photos are currently published in this category.',
    },
    join: {
      sectionKicker: 'Join & Contact',
      title: 'Become Part of Our Folklore Family',
      subtitle:
        'Whether you would like to attend a trial rehearsal, enroll a child, or invite our ensemble to your event—we would love to hear from you.',
      tabTrial: 'Trial Rehearsal & Membership',
      tabContact: 'General Contact & Booking',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g. Luka Marić',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@example.com',
      phoneLabel: 'Phone Number (optional)',
      phonePlaceholder: '+49 170 0000000',
      groupLabel: 'Preferred Section / Topic',
      groups: {
        children: 'Children Group (ages 3+)',
        youth: 'Youth Group (ages 11–16)',
        adults: 'Adult Performing Ensemble (16+)',
        tambura: 'Tambura Orchestra & Music',
        general: 'General Inquiry / Stage Booking',
      },
      dateLabel: 'Preferred Date or Occasion (optional)',
      messageLabelTrial: 'Short note (age, experience, questions)',
      messagePlaceholderTrial:
        'We would love to join the upcoming Friday trial rehearsal …',
      messageLabelContact: 'Your message for the board',
      messagePlaceholderContact:
        'Write to us regarding performances, partnerships, or club details …',
      submitTrial: 'Send Trial Request',
      submitContact: 'Send Message',
      submitting: 'Sending …',
      successTitle: 'Thank you for reaching out!',
      successBody:
        'Your request has been delivered directly to the FA Fra Filip Grabovac board. We will reply shortly.',
      newRequest: 'Send another inquiry',
      errorBanner: 'Could not save your inquiry. Please check your connection and try again.',
      locationCardTitle: 'Rehearsal Location & Details',
      addressLabel: 'Address',
      rehearsalLabel: 'Regular Rehearsals',
      emailCardLabel: 'Email',
      phoneCardLabel: 'Phone',
      instagramCardLabel: 'Instagram',
      openMaps: 'Open in Google Maps',
    },
    footer: {
      tagline: 'Croatian tradition, dance & tambura music since 1969.',
      heritageNote: 'Folklorni ansambl “Fra Filip Grabovac” · HKZ Mainz',
      rights: '© 2026 FA Fra Filip Grabovac. All rights reserved.',
      boardLogin: 'Board Login',
      boardOpen: 'Open Board Portal',
    },
    board: {
      title: 'Board Portal',
      subtitle: 'Manage events, news, gallery items, club settings, and incoming inquiries.',
      signInPrompt:
        'Sign in with an authorized board Google account to publish and update website content.',
      signInBtn: 'Sign in with Google',
      anonSignInBtn: 'Sign in anonymously',
      linkGoogleBtn: 'Link Google Account',
      anonSessionTitle: 'Anonymous Session Active (Guest)',
      anonSessionBody:
        'You are signed in anonymously. For security reasons, anonymous sessions do not grant automatic board access—link your Google account or share your session UID with a board administrator.',
      anonUidLabel: 'Anonymous Session UID',
      signOutBtn: 'Sign out',
      closeBtn: 'Close',
      noAccessTitle: 'Board access not enabled for this account',
      noAccessBody:
        'This Google account is not yet authorized as a board member. Please ask an existing board administrator to add your email.',
      tabs: {
        events: 'Events',
        news: 'News',
        gallery: 'Gallery & Costumes',
        inquiries: 'Inquiries',
        settings: 'Club Info & Board',
      },
      seedTitle: 'Starter Database Content',
      seedDesc:
        'Load the curated starter events, news posts, gallery records, and club settings into Firestore once so you can edit them directly.',
      seedBtn: 'Load Starter Data',
      seeding: 'Saving …',
      seedDone: 'Starter content saved to Firestore.',
      addEvent: 'New Event',
      addNews: 'New Post',
      addGallery: 'New Photo',
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      published: 'Published',
      draft: 'Draft',
      statusLabels: {
        new: 'New',
        contacted: 'Contacted',
        resolved: 'Resolved',
      },
      emptyInquiries: 'No inquiries received yet.',
      inviteTitle: 'Authorize Another Board Member',
      inviteEmailLabel: 'Google Email Address',
      inviteNameLabel: 'Board Member Name',
      inviteBtn: 'Authorize',
      uidInviteTitle: 'Authorize Anonymous / Device UID',
      uidLabel: 'User UID (e.g. from anonymous session)',
      uidNameLabel: 'Label (e.g. Club Tablet)',
      settingsSaved: 'Club settings updated.',
    },
  },
};
