import type {
  BoardPermissions,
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
    switchToDark: string;
    switchToLight: string;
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
    methodGoogle: string;
    methodEmail: string;
    signInBtn: string;
    emailLabel: string;
    passwordLabel: string;
    emailLoginTab: string;
    emailRegisterTab: string;
    emailResetTab: string;
    emailLoginBtn: string;
    emailRegisterBtn: string;
    emailResetBtn: string;
    emailResetSent: string;
    emailVerifySent: string;
    verifyTitle: string;
    verifyBody: string;
    verifyResendBtn: string;
    verifyCheckBtn: string;
    signOutBtn: string;
    closeBtn: string;
    noAccessTitle: string;
    noAccessBody: string;
    tabs: {
      overview: string;
      members: string;
      events: string;
      news: string;
      gallery: string;
      inquiries: string;
      settings: string;
    };
    overview: {
      totalMembersTitle: string;
      activeMembersSub: string;
      passiveLabel: string;
      boardTeamTitle: string;
      boardTeamSub: string;
      registrationsTitle: string;
      trialsSub: string;
      contactsLabel: string;
      openInquiriesTitle: string;
      resolutionRateSub: string;
      byGroupHeading: string;
      membersColLabel: string;
      inquiriesColLabel: string;
      statusBreakdownHeading: string;
      languageBreakdownHeading: string;
      contentSummaryHeading: string;
      eventsPublished: string;
      newsPublished: string;
      galleryPublished: string;
      repliedCountLabel: string;
      openMembersTabBtn: string;
      membersSectionTitle: string;
      membersSectionDesc: string;
      membersEmpty: string;
      addMemberBtn: string;
      editMemberTitle: string;
      memberNamePlaceholder: string;
      memberNumberLabel: string;
      memberNumberPlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      memberGroupLabel: string;
      memberStatusLabel: string;
      memberActive: string;
      memberPassive: string;
      memberYearPlaceholder: string;
      memberEmailPlaceholder: string;
      memberNotePlaceholder: string;
      adoptAsMemberBtn: string;
      memberAdded: string;
      memberUpdated: string;
      groupTambura: string;
      searchMembersPlaceholder: string;
      filterAllGroups: string;
      allowedGroupsLabel: string;
      allGroupsLabel: string;
      noMemberWriteRightsHint: string;
      noMemberGroupMatches: string;
      contactColLabel: string;
      actionsColLabel: string;
      readOnlyLabel: string;
      exportHeading: string;
      exportAllBtn: string;
      exportDoneMsg: string;
      scopedStatsHint: string;
      noAssignedGroupsHint: string;
    };
    inquiryTools: {
      searchPlaceholder: string;
      allStatuses: string;
      allTypes: string;
      typeTrial: string;
      typeContact: string;
      allGroups: string;
      sortLabel: string;
      sortNewest: string;
      sortOldest: string;
      sortNameAsc: string;
      sortStatusPriority: string;
      resetFilters: string;
      showingCount: string;
      noMatches: string;
      noAssignedGroupsHint: string;
      replyBtn: string;
      editReplyBtn: string;
      replyComposerTitle: string;
      replySubjectLabel: string;
      replyBodyLabel: string;
      replyStatusAfterLabel: string;
      replySaveOnlyBtn: string;
      replyOpenMailBtn: string;
      replyCopyBtn: string;
      replyCopiedMsg: string;
      replySavedMsg: string;
      repliedBadge: string;
      repliedByPrefix: string;
      newCountLabel: string;
      contactedCountLabel: string;
      retentionScheduledPrefix: string;
      retentionWarningSentBadge: string;
      smtpActiveNotice: string;
      smtpInactiveNotice: string;
    };
    seedTitle: string;
    seedDesc: string;
    seedBtn: string;
    seeding: string;
    seedDone: string;
    seedAlreadyDone: string;
    actionError: string;
    addEvent: string;
    addNews: string;
    addGallery: string;
    galleryUpload: {
      dropTitle: string;
      dropHint: string;
      pickBtn: string;
      processing: string;
      uploadedBadge: string;
      urlLabel: string;
      presetsLabel: string;
      errInvalidType: string;
      errTooLarge: string;
      errFailed: string;
    };
    save: string;
    cancel: string;
    edit: string;
    delete: string;
    moveUp: string;
    moveDown: string;
    orderLabel: string;
    orderSaved: string;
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
    roleSuperAdmin: string;
    roleBoard: string;
    selfProtectedBadge: string;
    superAdminOnlyHint: string;
    noPermissionsAssigned: string;
    permissionsUpdated: string;
    permissionsHeading: string;
    memberGroupsHeading: string;
    memberGroupsEmptyHint: string;
    permLabels: Record<keyof BoardPermissions, string>;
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
      switchToDark: 'Dunkelmodus aktivieren',
      switchToLight: 'Hellmodus aktivieren',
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
        'Melde dich mit deinem freigeschalteten Vorstandskonto per Google oder E-Mail-Adresse an.',
      methodGoogle: 'Google',
      methodEmail: 'E-Mail',
      signInBtn: 'Mit Google anmelden',
      emailLabel: 'E-Mail-Adresse',
      passwordLabel: 'Passwort (mind. 6 Zeichen)',
      emailLoginTab: 'Anmelden',
      emailRegisterTab: 'Registrieren',
      emailResetTab: 'Passwort vergessen',
      emailLoginBtn: 'Mit E-Mail anmelden',
      emailRegisterBtn: 'Konto erstellen',
      emailResetBtn: 'Reset-Link senden',
      emailResetSent: 'Falls ein Konto existiert, wurde eine E-Mail zum Zurücksetzen gesendet.',
      emailVerifySent:
        'Wir haben eine Bestätigungs-E-Mail gesendet. Bitte klicke auf den Link in deinem Postfach.',
      verifyTitle: 'E-Mail-Adresse bestätigen',
      verifyBody:
        'Bitte bestätige zuerst deine E-Mail-Adresse über den zugesandten Link, damit deine Vorstands-Berechtigung aktiv wird.',
      verifyResendBtn: 'Bestätigungs-E-Mail senden',
      verifyCheckBtn: 'Status jetzt prüfen',
      signOutBtn: 'Abmelden',
      closeBtn: 'Schließen',
      noAccessTitle: 'Kein Vorstands-Zugriff für dieses Konto',
      noAccessBody:
        'Dieses Konto ist noch nicht als Vorstandsmitglied freigeschaltet. Bitte lass deine E-Mail-Adresse oder Benutzer-UID vom Vorstand eintragen.',
      tabs: {
        overview: 'Statistiken',
        members: 'Mitglieder',
        events: 'Termine',
        news: 'Neuigkeiten',
        gallery: 'Galerie & Trachten',
        inquiries: 'Anfragen',
        settings: 'Vereinsdaten & Vorstand',
      },
      overview: {
        totalMembersTitle: 'Aktive Mitglieder',
        activeMembersSub: 'Erfasste Mitglieder gesamt',
        passiveLabel: 'Passiv / Ruhend',
        boardTeamTitle: 'Vorstandsteam',
        boardTeamSub: 'Freigeschaltete Konten',
        registrationsTitle: 'Anmeldungen & Anfragen',
        trialsSub: 'Probetraining',
        contactsLabel: 'Kontakt',
        openInquiriesTitle: 'Offene Anfragen',
        resolutionRateSub: 'Erledigungsquote',
        byGroupHeading: 'Mitglieder & Anfragen nach Sektion',
        membersColLabel: 'Mitglieder',
        inquiriesColLabel: 'Anfragen',
        statusBreakdownHeading: 'Status der Anfragen',
        languageBreakdownHeading: 'Sprachen der Anfragen',
        contentSummaryHeading: 'Veröffentlichte Inhalte',
        eventsPublished: 'Termine',
        newsPublished: 'Neuigkeiten',
        galleryPublished: 'Galerie',
        repliedCountLabel: 'Bereits beantwortet',
        openMembersTabBtn: 'Mitglieder verwalten',
        membersSectionTitle: 'Mitgliederverzeichnis',
        membersSectionDesc:
          'Verwalte aktive und passive Mitglieder inkl. Mitglieds- und Telefonnummer für deine freigeschalteten Gruppen.',
        membersEmpty: 'Noch keine Mitglieder im Verzeichnis hinterlegt.',
        addMemberBtn: 'Mitglied hinzufügen',
        editMemberTitle: 'Mitglied bearbeiten',
        memberNamePlaceholder: 'Vor- und Nachname',
        memberNumberLabel: 'Nr.',
        memberNumberPlaceholder: 'Mitglieds-Nr. (optional)',
        phoneLabel: 'Tel.-Nummer',
        phonePlaceholder: '+49 170 0000000',
        memberGroupLabel: 'Sektion',
        memberStatusLabel: 'Status',
        memberActive: 'Aktiv',
        memberPassive: 'Passiv',
        memberYearPlaceholder: 'Eintritt (z. B. 2024)',
        memberEmailPlaceholder: 'E-Mail (optional)',
        memberNotePlaceholder: 'Notiz (optional)',
        adoptAsMemberBtn: 'Als Mitglied übernehmen',
        memberAdded: 'Mitglied im Verzeichnis gespeichert.',
        memberUpdated: 'Mitgliedsdaten aktualisiert.',
        groupTambura: 'Tambura-Orchester',
        searchMembersPlaceholder: 'Suche nach Name, Nr., Telefon oder E-Mail …',
        filterAllGroups: 'Alle Gruppen',
        allowedGroupsLabel: 'Freigeschaltete Gruppen',
        allGroupsLabel: 'Alle Sektionen (Super-Admin)',
        noMemberWriteRightsHint:
          'Diesem Konto ist aktuell keine Gruppe zugewiesen. Daher können keine Mitglieder eingesehen, bearbeitet oder exportiert werden.',
        noMemberGroupMatches: 'Keine Mitglieder für den aktuellen Filter gefunden.',
        contactColLabel: 'Kontakt',
        actionsColLabel: 'Aktionen',
        readOnlyLabel: 'Nur Ansicht',
        exportHeading: 'Mitgliederliste als CSV exportieren',
        exportAllBtn: 'Alle Gruppen',
        exportDoneMsg: 'Export heruntergeladen:',
        scopedStatsHint: 'Es werden nur Kennzahlen deiner freigeschalteten Gruppen angezeigt.',
        noAssignedGroupsHint:
          'Diesem Konto ist noch keine Gruppe zugewiesen. Bitte wende dich an den Super-Admin.',
      },
      inquiryTools: {
        searchPlaceholder: 'Suche nach Name, E-Mail, Nachricht oder Antwort …',
        allStatuses: 'Alle Status',
        allTypes: 'Alle Typen',
        typeTrial: 'Probetraining',
        typeContact: 'Kontakt / Auftritt',
        allGroups: 'Alle Gruppen',
        sortLabel: 'Sortierung',
        sortNewest: 'Neueste zuerst',
        sortOldest: 'Älteste zuerst',
        sortNameAsc: 'Name (A–Z)',
        sortStatusPriority: 'Dringlichkeit (Neu zuerst)',
        resetFilters: 'Filter zurücksetzen',
        showingCount: 'Anfragen sichtbar',
        noMatches: 'Keine Anfragen entsprechen den aktuellen Filterkriterien.',
        noAssignedGroupsHint:
          'Diesem Konto ist aktuell keine Gruppe zugewiesen. Daher sind keine Gruppen-Anfragen sichtbar.',
        replyBtn: 'Direkt antworten',
        editReplyBtn: 'Antwort bearbeiten',
        replyComposerTitle: 'Direkte Antwort verfassen',
        replySubjectLabel: 'Betreff',
        replyBodyLabel: 'Antworttext',
        replyStatusAfterLabel: 'Status nach Antwort',
        replySaveOnlyBtn: 'Antwort speichern',
        replyOpenMailBtn: 'Per E-Mail senden & speichern',
        replyCopyBtn: 'Text kopieren',
        replyCopiedMsg: 'Antworttext in die Zwischenablage kopiert.',
        replySavedMsg: 'Antwort gespeichert und Status aktualisiert.',
        repliedBadge: 'Beantwortet',
        repliedByPrefix: 'Antwort von',
        newCountLabel: 'Neu',
        contactedCountLabel: 'Kontaktiert',
        retentionScheduledPrefix: 'Auto-Löschung (6 Mon.) am',
        retentionWarningSentBadge: 'Vorwarnung per E-Mail gesendet',
        smtpActiveNotice:
          'E-Mail-Versand aktiv: Alle freigeschalteten Gruppenmitglieder erhalten automatisch eine E-Mail bei neuen Anfragen sowie vor der 6-Monats-Löschung erledigter Anfragen.',
        smtpInactiveNotice:
          'Automatischer E-Mail-Versand pausiert (SMTP-Serverdaten fehlen in den Secrets). Erledigte Anfragen werden erst nach Versand einer Vorwarn-E-Mail gelöscht.',
      },
      seedTitle: 'Datenbank-Startbefüllung',
      seedDesc:
        'Fügt die kuratierten Beispieltermine, Neuigkeiten, Galerie-Einträge und Basisdaten einmalig in Firestore ein, damit sie direkt bearbeitet werden können.',
      seedBtn: 'Startdaten in Datenbank laden',
      seeding: 'Wird gespeichert …',
      seedDone: 'Startdaten wurden erfolgreich geladen.',
      seedAlreadyDone: 'Alle Startdaten sind bereits in der Datenbank vorhanden.',
      actionError: 'Aktion konnte nicht gespeichert werden. Bitte Eingaben und Berechtigungen prüfen.',
      addEvent: 'Neuer Termin',
      addNews: 'Neuer Beitrag',
      addGallery: 'Neues Foto',
      galleryUpload: {
        dropTitle: 'Foto direkt vom Gerät hochladen',
        dropHint: 'JPG, PNG oder WebP per Drag & Drop oder Klick (wird automatisch optimiert)',
        pickBtn: 'Datei auswählen',
        processing: 'Bild wird optimiert …',
        uploadedBadge: 'Direkt hochgeladen',
        urlLabel: 'Oder Bild-URL / Vereinsarchiv verwenden',
        presetsLabel: 'Vereinsarchiv-Vorlagen',
        errInvalidType: 'Bitte wähle eine gültige Bilddatei (JPG, PNG oder WebP).',
        errTooLarge: 'Die Bilddatei ist zu groß (max. 25 MB).',
        errFailed: 'Das Bild konnte nicht verarbeitet werden. Bitte versuche eine andere Datei.',
      },
      save: 'Speichern',
      cancel: 'Abbrechen',
      edit: 'Bearbeiten',
      delete: 'Löschen',
      moveUp: 'Nach oben',
      moveDown: 'Nach unten',
      orderLabel: 'Position / Reihenfolge',
      orderSaved: 'Reihenfolge gespeichert.',
      published: 'Veröffentlicht',
      draft: 'Entwurf',
      statusLabels: {
        new: 'Neu',
        contacted: 'Kontaktiert',
        resolved: 'Erledigt',
      },
      emptyInquiries: 'Derzeit liegen noch keine Anfragen vor.',
      inviteTitle: 'Weiteres Vorstandsmitglied per E-Mail freischalten',
      inviteEmailLabel: 'E-Mail-Adresse (Google / E-Mail)',
      inviteNameLabel: 'Name im Vorstand',
      inviteBtn: 'Freischalten',
      uidInviteTitle: 'Vorstands-UID direkt freischalten',
      uidLabel: 'Benutzer-UID',
      uidNameLabel: 'Name / Bezeichnung',
      settingsSaved: 'Vereinsdaten wurden aktualisiert.',
      roleSuperAdmin: 'Super-Admin',
      roleBoard: 'Vorstand',
      selfProtectedBadge: 'Eigenes Konto (geschützt)',
      superAdminOnlyHint: 'Bestehende Berechtigungen kann nur der Super-Admin ändern.',
      noPermissionsAssigned:
        'Diesem Vorstandskonto sind derzeit keine Einzelberechtigungen zugewiesen. Bitte wende dich an den Super-Admin.',
      permissionsUpdated: 'Berechtigungen aktualisiert.',
      permissionsHeading: 'Berechtigungen',
      memberGroupsHeading: 'Erlaubte Gruppen (Mitglieder, Anfragen & Statistiken)',
      memberGroupsEmptyHint:
        'Bitte mindestens eine Gruppe wählen, damit Mitglieder, Anfragen und Statistiken sichtbar sind.',
      permLabels: {
        manageEvents: 'Termine',
        manageNews: 'Neuigkeiten',
        manageGallery: 'Galerie',
        manageInquiries: 'Anfragen',
        manageMembers: 'Mitglieder verwalten',
        manageSettings: 'Vereinsdaten',
        manageAccess: 'Zugriffe vergeben',
      },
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
      switchToDark: 'Uključi tamni način',
      switchToLight: 'Uključi svijetli način',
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
        'Prijavite se ovlaštenim računom uprave putem Googlea ili e-mail adrese.',
      methodGoogle: 'Google',
      methodEmail: 'E-mail',
      signInBtn: 'Prijava putem Googlea',
      emailLabel: 'E-mail adresa',
      passwordLabel: 'Lozinka (najmanje 6 znakova)',
      emailLoginTab: 'Prijava',
      emailRegisterTab: 'Registracija',
      emailResetTab: 'Zaboravljena lozinka',
      emailLoginBtn: 'Prijava e-mailom',
      emailRegisterBtn: 'Izradi račun',
      emailResetBtn: 'Pošalji poveznicu',
      emailResetSent: 'Ako račun postoji, poslana je poruka za ponovno postavljanje lozinke.',
      emailVerifySent:
        'Poslali smo poruku za potvrdu e-mail adrese. Molimo otvorite poveznicu u svom sandučiću.',
      verifyTitle: 'Potvrdite e-mail adresu',
      verifyBody:
        'Najprije potvrdite svoju e-mail adresu putem poslane poveznice kako bi ovlasti uprave postale aktivne.',
      verifyResendBtn: 'Pošalji potvrdu ponovno',
      verifyCheckBtn: 'Provjeri status',
      signOutBtn: 'Odjava',
      closeBtn: 'Zatvori',
      noAccessTitle: 'Račun nema ovlasti uprave',
      noAccessBody:
        'Ovaj račun još nije dodan na popis uprave. Zamolite upravu da unese vašu e-mail adresu ili korisnički UID.',
      tabs: {
        overview: 'Statistika',
        members: 'Članovi',
        events: 'Nastupi',
        news: 'Vijesti',
        gallery: 'Galerija i nošnje',
        inquiries: 'Upiti',
        settings: 'Podaci i uprava',
      },
      overview: {
        totalMembersTitle: 'Aktivni članovi',
        activeMembersSub: 'Ukupno upisanih članova',
        passiveLabel: 'Pasivni / Mirovanje',
        boardTeamTitle: 'Uprava društva',
        boardTeamSub: 'Ovlašteni računi',
        registrationsTitle: 'Prijave i upiti',
        trialsSub: 'Probni trening',
        contactsLabel: 'Kontakt',
        openInquiriesTitle: 'Otvoreni upiti',
        resolutionRateSub: 'Postotak riješenih',
        byGroupHeading: 'Članovi i upiti po sekcijama',
        membersColLabel: 'Članovi',
        inquiriesColLabel: 'Upiti',
        statusBreakdownHeading: 'Status upita',
        languageBreakdownHeading: 'Jezici upita',
        contentSummaryHeading: 'Objavljeni sadržaji',
        eventsPublished: 'Nastupi',
        newsPublished: 'Vijesti',
        galleryPublished: 'Galerija',
        repliedCountLabel: 'Već odgovoreno',
        openMembersTabBtn: 'Upravljaj članovima',
        membersSectionTitle: 'Popis članova društva',
        membersSectionDesc:
          'Upravljajte aktivnim i pasivnim članovima uključujući članski i telefonski broj za svoje odobrene skupine.',
        membersEmpty: 'Još nema upisanih članova u evidenciji.',
        addMemberBtn: 'Dodaj člana',
        editMemberTitle: 'Uredi člana',
        memberNamePlaceholder: 'Ime i prezime',
        memberNumberLabel: 'Br.',
        memberNumberPlaceholder: 'Članski broj (neobavezno)',
        phoneLabel: 'Broj telefona',
        phonePlaceholder: '+49 170 0000000',
        memberGroupLabel: 'Sekcija',
        memberStatusLabel: 'Status',
        memberActive: 'Aktivan',
        memberPassive: 'Pasivan',
        memberYearPlaceholder: 'Godina upisa (npr. 2024)',
        memberEmailPlaceholder: 'E-mail (neobavezno)',
        memberNotePlaceholder: 'Bilješka (neobavezno)',
        adoptAsMemberBtn: 'Preuzmi kao člana',
        memberAdded: 'Član je spremljen u evidenciju.',
        memberUpdated: 'Podaci o članu su ažurirani.',
        groupTambura: 'Tamburaški orkestar',
        searchMembersPlaceholder: 'Pretraži po imenu, broju, telefonu ili e-mailu …',
        filterAllGroups: 'Sve skupine',
        allowedGroupsLabel: 'Dopuštene skupine',
        allGroupsLabel: 'Sve sekcije (Super-admin)',
        noMemberWriteRightsHint:
          'Ovom računu trenutačno nije dodijeljena nijedna skupina pa članove nije moguće pregledavati, uređivati niti izvoziti.',
        noMemberGroupMatches: 'Nema članova za odabrani filtar.',
        contactColLabel: 'Kontakt',
        actionsColLabel: 'Radnje',
        readOnlyLabel: 'Samo pregled',
        exportHeading: 'Izvoz popisa članova u CSV',
        exportAllBtn: 'Sve skupine',
        exportDoneMsg: 'Izvoz preuzet:',
        scopedStatsHint: 'Prikazuju se samo podaci za vaše odobrene skupine.',
        noAssignedGroupsHint:
          'Ovom računu još nije dodijeljena nijedna skupina. Obratite se super-adminu.',
      },
      inquiryTools: {
        searchPlaceholder: 'Pretraži po imenu, e-mailu, poruci ili odgovoru …',
        allStatuses: 'Svi statusi',
        allTypes: 'Sve vrste',
        typeTrial: 'Probni trening',
        typeContact: 'Kontakt / Nastup',
        allGroups: 'Sve skupine',
        sortLabel: 'Sortiranje',
        sortNewest: 'Najnoviji prvo',
        sortOldest: 'Najstariji prvo',
        sortNameAsc: 'Ime (A–Ž)',
        sortStatusPriority: 'Prioritet (Novo prvo)',
        resetFilters: 'Poništi filtre',
        showingCount: 'vidljivih upita',
        noMatches: 'Nijedan upit ne odgovara odabranim filtrima.',
        noAssignedGroupsHint:
          'Ovom računu trenutačno nije dodijeljena nijedna skupina pa upiti nisu vidljivi.',
        replyBtn: 'Odgovori izravno',
        editReplyBtn: 'Uredi odgovor',
        replyComposerTitle: 'Sastavi izravni odgovor',
        replySubjectLabel: 'Predmet',
        replyBodyLabel: 'Tekst odgovora',
        replyStatusAfterLabel: 'Status nakon odgovora',
        replySaveOnlyBtn: 'Spremi odgovor',
        replyOpenMailBtn: 'Pošalji e-mailom i spremi',
        replyCopyBtn: 'Kopiraj tekst',
        replyCopiedMsg: 'Tekst odgovora kopiran u međuspremnik.',
        replySavedMsg: 'Odgovor je spremljen i status ažuriran.',
        repliedBadge: 'Odgovoreno',
        repliedByPrefix: 'Odgovorio/la',
        newCountLabel: 'Novo',
        contactedCountLabel: 'Kontaktirano',
        retentionScheduledPrefix: 'Automatsko brisanje (6 mj.)',
        retentionWarningSentBadge: 'Upozorenje poslano e-mailom',
        smtpActiveNotice:
          'Slanje e-mailova je aktivno: Ovlašteni članovi skupine automatski primaju e-mail za nove upite i prije brisanja riješenih upita nakon 6 mjeseci.',
        smtpInactiveNotice:
          'Slanje e-mailova pauzirano (nedostaju SMTP podaci u tajnama). Riješeni upiti neće biti obrisani prije uspješnog slanja e-mail upozorenja.',
      },
      seedTitle: 'Početno punjenje baze',
      seedDesc:
        'Jednokratno učitava pripremljene primjere događaja, vijesti, galerije i osnovnih podataka u bazu radi daljnjeg uređivanja.',
      seedBtn: 'Učitaj početne podatke',
      seeding: 'Spremanje …',
      seedDone: 'Početni podaci uspješno učitani.',
      seedAlreadyDone: 'Svi početni podaci već postoje u bazi.',
      actionError: 'Spremanje nije uspjelo. Provjerite unos i ovlasti.',
      addEvent: 'Novi događaj',
      addNews: 'Nova vijest',
      addGallery: 'Nova fotografija',
      galleryUpload: {
        dropTitle: 'Učitaj fotografiju izravno s uređaja',
        dropHint: 'JPG, PNG ili WebP povlačenjem ili klikom (automatska optimizacija)',
        pickBtn: 'Odaberi datoteku',
        processing: 'Obrada slike u tijeku …',
        uploadedBadge: 'Izravno učitano',
        urlLabel: 'Ili unesite URL slike / odaberite iz arhive',
        presetsLabel: 'Predlošci iz arhive društva',
        errInvalidType: 'Molimo odaberite valjanu slikovnu datoteku (JPG, PNG ili WebP).',
        errTooLarge: 'Datoteka je prevelika (maks. 25 MB).',
        errFailed: 'Sliku nije moguće obraditi. Pokušajte s drugom datotekom.',
      },
      save: 'Spremi',
      cancel: 'Odustani',
      edit: 'Uredi',
      delete: 'Obriši',
      moveUp: 'Pomakni gore',
      moveDown: 'Pomakni dolje',
      orderLabel: 'Redoslijed / Pozicija',
      orderSaved: 'Redoslijed je spremljen.',
      published: 'Objavljeno',
      draft: 'Skica',
      statusLabels: {
        new: 'Novo',
        contacted: 'Kontaktirano',
        resolved: 'Riješeno',
      },
      emptyInquiries: 'Trenutno nema zaprimljenih upita.',
      inviteTitle: 'Ovlasti člana uprave putem e-maila',
      inviteEmailLabel: 'E-mail adresa (Google / E-mail)',
      inviteNameLabel: 'Ime člana uprave',
      inviteBtn: 'Dodaj ovlast',
      uidInviteTitle: 'Ovlasti korisnički UID',
      uidLabel: 'Korisnički UID',
      uidNameLabel: 'Ime / Oznaka',
      settingsSaved: 'Podaci društva su ažurirani.',
      roleSuperAdmin: 'Super-admin',
      roleBoard: 'Uprava',
      selfProtectedBadge: 'Vlastiti račun (zaštićeno)',
      superAdminOnlyHint: 'Postojeće ovlasti može mijenjati samo super-admin.',
      noPermissionsAssigned:
        'Ovom računu uprave trenutačno nisu dodijeljene pojedinačne ovlasti. Obratite se super-adminu.',
      permissionsUpdated: 'Ovlasti su ažurirane.',
      permissionsHeading: 'Ovlasti',
      memberGroupsHeading: 'Dopuštene skupine (Članovi, upiti i statistika)',
      memberGroupsEmptyHint:
        'Odaberite barem jednu skupinu kako bi članovi, upiti i statistika bili vidljivi.',
      permLabels: {
        manageEvents: 'Nastupi',
        manageNews: 'Vijesti',
        manageGallery: 'Galerija',
        manageInquiries: 'Upiti',
        manageMembers: 'Upravljanje članovima',
        manageSettings: 'Podaci društva',
        manageAccess: 'Upravljanje pristupom',
      },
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
      switchToDark: 'Switch to dark mode',
      switchToLight: 'Switch to light mode',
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
        'Sign in with an authorized board account using Google or Email & Password.',
      methodGoogle: 'Google',
      methodEmail: 'Email',
      signInBtn: 'Sign in with Google',
      emailLabel: 'Email Address',
      passwordLabel: 'Password (min. 6 characters)',
      emailLoginTab: 'Sign In',
      emailRegisterTab: 'Register',
      emailResetTab: 'Forgot Password',
      emailLoginBtn: 'Sign in with Email',
      emailRegisterBtn: 'Create Account',
      emailResetBtn: 'Send Reset Link',
      emailResetSent: 'If an account exists, a password reset email has been sent.',
      emailVerifySent:
        'Verification email sent. Please open the confirmation link in your inbox.',
      verifyTitle: 'Verify Your Email Address',
      verifyBody:
        'Please confirm your email address using the verification link before board permissions take effect.',
      verifyResendBtn: 'Send Verification Email',
      verifyCheckBtn: 'Check Verification Status',
      signOutBtn: 'Sign out',
      closeBtn: 'Close',
      noAccessTitle: 'Board access not enabled for this account',
      noAccessBody:
        'This account is not yet authorized as a board member. Ask the board administrator to add your email or UID.',
      tabs: {
        overview: 'Statistics',
        members: 'Members',
        events: 'Events',
        news: 'News',
        gallery: 'Gallery & Costumes',
        inquiries: 'Inquiries',
        settings: 'Club Info & Board',
      },
      overview: {
        totalMembersTitle: 'Active Members',
        activeMembersSub: 'Registered members total',
        passiveLabel: 'Passive / Inactive',
        boardTeamTitle: 'Board Team',
        boardTeamSub: 'Authorized accounts',
        registrationsTitle: 'Registrations & Inquiries',
        trialsSub: 'Trial classes',
        contactsLabel: 'Contact',
        openInquiriesTitle: 'Open Inquiries',
        resolutionRateSub: 'Resolution rate',
        byGroupHeading: 'Members & Inquiries by Section',
        membersColLabel: 'Members',
        inquiriesColLabel: 'Inquiries',
        statusBreakdownHeading: 'Inquiry Status',
        languageBreakdownHeading: 'Inquiry Languages',
        contentSummaryHeading: 'Published Content',
        eventsPublished: 'Events',
        newsPublished: 'News',
        galleryPublished: 'Gallery',
        repliedCountLabel: 'Already replied',
        openMembersTabBtn: 'Manage Members',
        membersSectionTitle: 'Club Member Roster',
        membersSectionDesc:
          'Manage active and passive ensemble members including member ID and phone number for your assigned sections.',
        membersEmpty: 'No club members added to the roster yet.',
        addMemberBtn: 'Add Member',
        editMemberTitle: 'Edit Member',
        memberNamePlaceholder: 'Full name',
        memberNumberLabel: 'No.',
        memberNumberPlaceholder: 'Member No. (optional)',
        phoneLabel: 'Phone Number',
        phonePlaceholder: '+49 170 0000000',
        memberGroupLabel: 'Section',
        memberStatusLabel: 'Status',
        memberActive: 'Active',
        memberPassive: 'Passive',
        memberYearPlaceholder: 'Joined year (e.g. 2024)',
        memberEmailPlaceholder: 'Email (optional)',
        memberNotePlaceholder: 'Note (optional)',
        adoptAsMemberBtn: 'Add as Member',
        memberAdded: 'Member saved to club roster.',
        memberUpdated: 'Member details updated.',
        groupTambura: 'Tambura Orchestra',
        searchMembersPlaceholder: 'Search by name, number, phone, or email …',
        filterAllGroups: 'All sections',
        allowedGroupsLabel: 'Assigned sections',
        allGroupsLabel: 'All sections (Super Admin)',
        noMemberWriteRightsHint:
          'No section is currently assigned to this account, so no members can be viewed, edited, or exported.',
        noMemberGroupMatches: 'No members match the current filters.',
        contactColLabel: 'Contact',
        actionsColLabel: 'Actions',
        readOnlyLabel: 'Read-only',
        exportHeading: 'Export member roster as CSV',
        exportAllBtn: 'All sections',
        exportDoneMsg: 'Export downloaded:',
        scopedStatsHint: 'Only statistics for your assigned sections are shown.',
        noAssignedGroupsHint:
          'No section is assigned to this account yet. Please contact the Super Admin.',
      },
      inquiryTools: {
        searchPlaceholder: 'Search by name, email, message, or reply …',
        allStatuses: 'All statuses',
        allTypes: 'All types',
        typeTrial: 'Trial Class',
        typeContact: 'Contact / Booking',
        allGroups: 'All sections',
        sortLabel: 'Sort order',
        sortNewest: 'Newest first',
        sortOldest: 'Oldest first',
        sortNameAsc: 'Name (A–Z)',
        sortStatusPriority: 'Priority (New first)',
        resetFilters: 'Reset filters',
        showingCount: 'inquiries shown',
        noMatches: 'No inquiries match the current filter criteria.',
        noAssignedGroupsHint:
          'No section is currently assigned to this account, so no group inquiries are visible.',
        replyBtn: 'Reply directly',
        editReplyBtn: 'Edit reply',
        replyComposerTitle: 'Compose direct reply',
        replySubjectLabel: 'Subject',
        replyBodyLabel: 'Reply message',
        replyStatusAfterLabel: 'Status after reply',
        replySaveOnlyBtn: 'Save reply',
        replyOpenMailBtn: 'Send via email & save',
        replyCopyBtn: 'Copy text',
        replyCopiedMsg: 'Reply text copied to clipboard.',
        replySavedMsg: 'Reply saved and inquiry status updated.',
        repliedBadge: 'Replied',
        repliedByPrefix: 'Replied by',
        newCountLabel: 'New',
        contactedCountLabel: 'Contacted',
        retentionScheduledPrefix: 'Auto-deletion (6 mo) on',
        retentionWarningSentBadge: 'Warning email sent',
        smtpActiveNotice:
          'Email notifications active: Authorized group members automatically receive emails for new inquiries and before 6-month cleanup of resolved inquiries.',
        smtpInactiveNotice:
          'Automatic emails paused (SMTP credentials missing in Secrets). Resolved inquiries are protected from deletion until the warning email has been sent.',
      },
      seedTitle: 'Starter Database Content',
      seedDesc:
        'Load the curated starter events, news posts, gallery records, and club settings into Firestore once so you can edit them directly.',
      seedBtn: 'Load Starter Data',
      seeding: 'Saving …',
      seedDone: 'Starter content saved to Firestore.',
      seedAlreadyDone: 'Starter content is already present in Firestore.',
      actionError: 'Could not save changes. Please verify your input and permissions.',
      addEvent: 'New Event',
      addNews: 'New Post',
      addGallery: 'New Photo',
      galleryUpload: {
        dropTitle: 'Upload photo directly from device',
        dropHint: 'Drag & drop or pick a JPG, PNG, or WebP file (automatically optimized)',
        pickBtn: 'Choose image file',
        processing: 'Optimizing image …',
        uploadedBadge: 'Uploaded directly',
        urlLabel: 'Or use an image URL / preset',
        presetsLabel: 'Ensemble archive presets',
        errInvalidType: 'Please select a valid image file (JPG, PNG, or WebP).',
        errTooLarge: 'Image file is too large (max 25 MB).',
        errFailed: 'Could not process this image. Please try another file.',
      },
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      moveUp: 'Move up',
      moveDown: 'Move down',
      orderLabel: 'Position / Order',
      orderSaved: 'Order saved.',
      published: 'Published',
      draft: 'Draft',
      statusLabels: {
        new: 'New',
        contacted: 'Contacted',
        resolved: 'Resolved',
      },
      emptyInquiries: 'No inquiries received yet.',
      inviteTitle: 'Authorize Board Member by Email',
      inviteEmailLabel: 'Email Address (Google / Email)',
      inviteNameLabel: 'Board Member Name',
      inviteBtn: 'Authorize',
      uidInviteTitle: 'Authorize User UID Directly',
      uidLabel: 'User UID',
      uidNameLabel: 'Name / Label',
      settingsSaved: 'Club settings updated.',
      roleSuperAdmin: 'Super Admin',
      roleBoard: 'Board',
      selfProtectedBadge: 'Your Account (Protected)',
      superAdminOnlyHint: 'Only the Super Admin can modify existing member permissions.',
      noPermissionsAssigned:
        'No individual permissions are currently assigned to this board account. Please contact the Super Admin.',
      permissionsUpdated: 'Permissions updated.',
      permissionsHeading: 'Permissions',
      memberGroupsHeading: 'Allowed Sections (Members, Inquiries & Stats)',
      memberGroupsEmptyHint:
        'Select at least one section so members, inquiries, and statistics are accessible.',
      permLabels: {
        manageEvents: 'Events',
        manageNews: 'News',
        manageGallery: 'Gallery',
        manageInquiries: 'Inquiries',
        manageMembers: 'Manage Members',
        manageSettings: 'Club Info',
        manageAccess: 'Manage Access',
      },
    },
  },
};
