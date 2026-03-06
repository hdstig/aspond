export const LANGUAGE_COOKIE_NAME = "aspond-language";
export const APP_LANGUAGES = ["nn", "nb", "se", "en"] as const;
export const DEFAULT_LANGUAGE = "nn" as const;

export type AppLanguage = (typeof APP_LANGUAGES)[number];

export type LanguageOption = {
  code: AppLanguage;
  htmlLang: string;
  label: string;
};

export type AppDictionary = {
  languageSwitcher: {
    label: string;
  };
  common: {
    openMap: string;
    admin: string;
    readMore: string;
    openDetailPage: string;
    backToMap: string;
    requiredField: string;
    viewPublicSite: string;
    logout: string;
    publishedCabinsLabel: string;
    withImagesLabel: string;
    totalCapacityLabel: string;
    totalCapacityValue: (total: number) => string;
    built: (year: number) => string;
    sleeps: (count: number) => string;
    area: (value: number) => string;
    imageOf: (name: string) => string;
    publishedStatus: string;
    draftStatus: string;
    addressFallback: string;
  };
  home: {
    overviewEyebrow: string;
    heroLead: string;
    heroText: string;
    heroNote: string;
    simpleTitle: string;
    simpleBody: string;
    adminTitle: string;
    adminBody: string;
    storageTitle: string;
    storageBody: string;
    mapEyebrow: string;
    mapTitle: string;
    mapCopy: string;
    mapEmptyTitle: string;
    mapEmptyBody: string;
    catalogEyebrow: string;
    catalogTitle: string;
  };
  map: {
    loadingTitle: string;
    loadingBody: string;
    selectedCabinEyebrow: string;
    noCabinsTitle: string;
    noCabinsBody: string;
  };
  detail: {
    eyebrow: string;
    aboutCabinTitle: string;
    aboutPropertyTitle: string;
    galleryEyebrow: string;
    galleryTitle: string;
    noImagesTitle: string;
    noImagesBody: string;
  };
  adminLogin: {
    eyebrow: string;
    title: string;
    copy: string;
    requiredLegend: string;
    email: string;
    password: string;
    submit: string;
  };
  admin: {
    eyebrow: string;
    title: string;
    headerCopy: string;
    signedInAs: (name: string, email: string) => string;
    newEyebrow: string;
    newTitle: string;
    newCopy: string;
    existingEyebrow: string;
    existingTitle: string;
    existingCopy: string;
    createCabin: string;
    saveChanges: string;
    imageEyebrow: string;
    imageTitle: string;
    imageFile: string;
    altText: string;
    caption: string;
    uploadImage: string;
    deleteImage: string;
    noCaption: string;
    noImagesYet: string;
    deleteCabin: string;
    deleteCabinConfirm: (name: string) => string;
    emptyTitle: string;
    emptyBody: string;
  };
  adminForm: {
    loadingTitle: string;
    loadingBody: string;
    requiredLegend: string;
    defaultErrorSummary: string;
    name: string;
    slug: string;
    address: string;
    searchAddress: string;
    useSelectedPoint: string;
    addressHelp: string;
    searchLoading: string;
    searchTooShort: string;
    searchReady: (count: number) => string;
    searchEmpty: string;
    reverseEmpty: string;
    reversePrefilled: (label: string) => string;
    addressSelected: (label: string) => string;
    searchIdle: string;
    latitude: string;
    longitude: string;
    coordinatesHelp: string;
    selectedPosition: string;
    mapTitle: string;
    mapBody: string;
    yearBuilt: string;
    sleeps: string;
    areaSqm: string;
    shortDescription: string;
    description: string;
    propertyInfo: string;
    isPublished: string;
    savePending: string;
  };
  actions: {
    nameRequired: string;
    nameTooLong: string;
    slugRequired: string;
    slugTooLong: string;
    slugInvalid: string;
    shortDescriptionTooLong: string;
    descriptionTooLong: string;
    propertyInfoTooLong: string;
    addressTooLong: string;
    latitudeRequired: string;
    latitudeInvalid: string;
    latitudeRange: string;
    longitudeRequired: string;
    longitudeInvalid: string;
    longitudeRange: string;
    yearBuiltInteger: string;
    yearBuiltRange: string;
    sleepsInteger: string;
    sleepsRange: string;
    areaInteger: string;
    areaRange: string;
    fixMarkedFields: string;
    loginMissingCredentials: string;
    loginInvalidCredentials: string;
    loginSuccess: string;
    logoutSuccess: string;
    slugInUse: string;
    chooseDifferentSlug: string;
    missingCabinIdUpdate: string;
    cabinMissing: string;
    slugInUseOther: string;
    chooseUniqueSlug: string;
    cabinCreated: string;
    cabinUpdated: string;
    missingCabinIdDelete: string;
    cabinDeleted: string;
    missingCabinIdUpload: string;
    selectImageFirst: string;
    altTextRequired: string;
    missingImageIdDelete: string;
    imageMissing: string;
    imageUploaded: string;
    imageDeleted: string;
  };
  contentFallback: {
    shortDescription: string;
    description: string;
    propertyInfo: string;
  };
  addressApi: {
    invalidCoordinates: string;
    searchTooShort: string;
    unavailable: string;
  };
};

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: "nn",
    htmlLang: "nn",
    label: "Nynorsk",
  },
  {
    code: "nb",
    htmlLang: "nb",
    label: "Bokmål",
  },
  {
    code: "se",
    htmlLang: "se",
    label: "Nordsamisk",
  },
  {
    code: "en",
    htmlLang: "en",
    label: "English",
  },
];

const DICTIONARY: Record<AppLanguage, AppDictionary> = {
  nn: {
    languageSwitcher: {
      label: "Språk",
    },
    common: {
      openMap: "Opne kartet",
      admin: "Admin",
      readMore: "Les meir",
      openDetailPage: "Opne detaljside",
      backToMap: "Tilbake til kartet",
      requiredField: "påkravd",
      viewPublicSite: "Sjå offentleg side",
      logout: "Logg ut",
      publishedCabinsLabel: "publiserte hytter",
      withImagesLabel: "med bilete",
      totalCapacityLabel: "samla kapasitet",
      totalCapacityValue: (total) => `${total} sengeplassar`,
      built: (year) => `Bygd ${year}`,
      sleeps: (count) => `Plass til ${count}`,
      area: (value) => `${value} m2`,
      imageOf: (name) => `Bilete av ${name}`,
      publishedStatus: "Publisert",
      draftStatus: "Kladd",
      addressFallback: "Aspond",
    },
    home: {
      overviewEyebrow: "Offentleg oversikt",
      heroLead: "Kartet gjer det lett å finne hyttene, lese om eigedomane og sjå bilete utan innlogging.",
      heroText:
        "Klikk på markørane i kartet for å opne informasjon om kvar hytte. Kvar hytte har eiga detaljside med tekst, eigedomsinformasjon og bilete.",
      heroNote:
        "Offentleg lesing krev ikkje innlogging. Redigering og opplasting er avgrensa til administratorar.",
      simpleTitle: "Planlagt for enkel bruk",
      simpleBody:
        "Kartet fungerer som hovudinngang, medan listene og detaljsidene gjer det lett å lese meir om kvar eigedom.",
      adminTitle: "Adminområde",
      adminBody:
        "Administratorar kan registrere nye hytter, justere koordinatar, oppdatere tekst og laste opp lokale biletfiler.",
      storageTitle: "Lokal lagring",
      storageBody:
        "Denne MVP-en lagrar data i SQLite lokalt og brukar PostgreSQL i Docker, medan bilete ligg i public/uploads.",
      mapEyebrow: "Kart og informasjon",
      mapTitle: "Hytter på Aspond",
      mapCopy:
        "Vel ein markør i kartet eller klikk på ei hytte i lista. Sidepanelet viser bilete, nøkkeldata og lenkje vidare til den fulle eigedomssida.",
      mapEmptyTitle: "Ingen hytter er publiserte enno",
      mapEmptyBody: "Logg inn som admin for å leggje inn den første hytta.",
      catalogEyebrow: "Oversikt",
      catalogTitle: "Publiserte hytter",
    },
    map: {
      loadingTitle: "Kartet lastar",
      loadingBody: "Markerane og sidepanelet kjem straks til syne.",
      selectedCabinEyebrow: "Vald hytte",
      noCabinsTitle: "Ingen hytter å vise",
      noCabinsBody: "Legg inn hytter i adminområdet for å fylle kartet.",
    },
    detail: {
      eyebrow: "Hytte og eigedom",
      aboutCabinTitle: "Om hytta",
      aboutPropertyTitle: "Om eigedomen",
      galleryEyebrow: "Galleri",
      galleryTitle: "Bilete frå hytta",
      noImagesTitle: "Ingen bilete enno",
      noImagesBody: "Administrator kan laste opp bilete frå adminområdet.",
    },
    adminLogin: {
      eyebrow: "Admin",
      title: "Logg inn",
      copy: "Berre administratorar kan leggje til eller endre informasjon om hyttene.",
      requiredLegend: "Felt merkte med * er påkravde.",
      email: "E-post",
      password: "Passord",
      submit: "Logg inn",
    },
    admin: {
      eyebrow: "Adminområde",
      title: "Hytter på Aspond",
      headerCopy:
        "Innlogga som administrator. Her kan du leggje til hytter, justere koordinatar, søkje opp adresser og administrere bilete.",
      signedInAs: (name, email) => `Innlogga som ${name} (${email}).`,
      newEyebrow: "Ny registrering",
      newTitle: "Legg til ny hytte",
      newCopy: "Berre hyttenamn, slug og posisjon er påkravde. Andre felt kan fyllast ut seinare.",
      existingEyebrow: "Eksisterande innhald",
      existingTitle: "Rediger hytter",
      existingCopy:
        "Endringar vert lagra direkte i databasen. Lokalt opplasta bilete vert lagt i public/uploads.",
      createCabin: "Opprett hytte",
      saveChanges: "Lagre endringar",
      imageEyebrow: "Bilete",
      imageTitle: "Galleri",
      imageFile: "Biletfil",
      altText: "Alt-tekst",
      caption: "Bilettekst",
      uploadImage: "Last opp bilete",
      deleteImage: "Slett bilete",
      noCaption: "Ingen bilettekst",
      noImagesYet: "Ingen bilete lasta opp enno.",
      deleteCabin: "Slett hytte",
      deleteCabinConfirm: (name) => `Er du sikker på at du vil slette hytta "${name}"? Dette kan ikkje angrast.`,
      emptyTitle: "Ingen hytter registrerte enno",
      emptyBody: "Bruk skjemaet over for å opprette den første hytta.",
    },
    adminForm: {
      loadingTitle: "Kartveljaren lastar",
      loadingBody: "Du kan snart klikke i kartet eller dra markøren for å setje posisjonen.",
      requiredLegend: "Felt merkte med * er påkravde. Koordinatar kan skrivast manuelt.",
      defaultErrorSummary: "Skjemaet har feil som må rettast.",
      name: "Hyttenamn",
      slug: "Slug",
      address: "Adresse eller område",
      searchAddress: "Søk adresse",
      useSelectedPoint: "Bruk vald kartpunkt",
      addressHelp: "Søk i Kartverket eller klikk i kartet for å førehandsfylle næraste adresse.",
      searchLoading: "Hentar adresseforslag frå Kartverket...",
      searchTooShort: "Skriv minst to teikn før du søkjer etter adresse.",
      searchReady: (count) => `${count} adresseforslag klare.`,
      searchEmpty: "Ingen adresser matcha søket ditt.",
      reverseEmpty: "Fann ingen nærliggande adresse for dette punktet.",
      reversePrefilled: (label) => `Næraste adresse er førehandsfylt: ${label}.`,
      addressSelected: (label) => `Adresse vald: ${label}.`,
      searchIdle: "Ingen aktive adresseoppslag.",
      latitude: "Breiddegrad",
      longitude: "Lengdegrad",
      coordinatesHelp: "Klikk i kartet, dra markøren eller skriv koordinatar manuelt.",
      selectedPosition: "Vald posisjon",
      mapTitle: "Vel posisjon i kartet",
      mapBody: "Kartklikk oppdaterer koordinatane og prøver å finne næraste adresse automatisk.",
      yearBuilt: "Byggjeår",
      sleeps: "Sengeplassar",
      areaSqm: "Areal i m2",
      shortDescription: "Kort skildring",
      description: "Om hytta",
      propertyInfo: "Om eigedomen",
      isPublished: "Publiser hytta offentleg",
      savePending: "Lagrar...",
    },
    actions: {
      nameRequired: "Hyttenamn er påkravd.",
      nameTooLong: "Hyttenamn kan ikkje vere lengre enn 120 teikn.",
      slugRequired: "Slug er påkravd.",
      slugTooLong: "Slug kan ikkje vere lengre enn 60 teikn.",
      slugInvalid: "Slug må bruke små bokstavar, tal og bindestrek.",
      shortDescriptionTooLong: "Kort skildring kan ikkje vere lengre enn 280 teikn.",
      descriptionTooLong: "Skildringa kan ikkje vere lengre enn 5000 teikn.",
      propertyInfoTooLong: "Eigedomsinformasjonen kan ikkje vere lengre enn 5000 teikn.",
      addressTooLong: "Adresse kan ikkje vere lengre enn 180 teikn.",
      latitudeRequired: "Breiddegrad er påkravd.",
      latitudeInvalid: "Breiddegrad må vere eit gyldig tal.",
      latitudeRange: "Breiddegrad må vere mellom -90 og 90.",
      longitudeRequired: "Lengdegrad er påkravd.",
      longitudeInvalid: "Lengdegrad må vere eit gyldig tal.",
      longitudeRange: "Lengdegrad må vere mellom -180 og 180.",
      yearBuiltInteger: "Byggjeår må vere eit heiltal.",
      yearBuiltRange: "Byggjeår må vere mellom 1800 og 2100.",
      sleepsInteger: "Sengeplassar må vere eit heiltal.",
      sleepsRange: "Sengeplassar må vere mellom 0 og 50.",
      areaInteger: "Areal må vere eit heiltal.",
      areaRange: "Areal må vere mellom 0 og 3000.",
      fixMarkedFields: "Rett opp dei markerte felta og prøv igjen.",
      loginMissingCredentials: "Skriv inn både e-post og passord.",
      loginInvalidCredentials: "Feil e-post eller passord.",
      loginSuccess: "Innlogginga var vellukka.",
      logoutSuccess: "Du er logga ut.",
      slugInUse: "Slug er allereie i bruk.",
      chooseDifferentSlug: "Vel ein annan slug for du lagrar.",
      missingCabinIdUpdate: "Manglar hytte-ID for oppdatering.",
      cabinMissing: "Hytta finst ikkje lenger.",
      slugInUseOther: "Slug er allereie i bruk av ei anna hytte.",
      chooseUniqueSlug: "Vel ein unik slug for du lagrar.",
      cabinCreated: "Ny hytte er lagd til.",
      cabinUpdated: "Hytta er oppdatert.",
      missingCabinIdDelete: "Manglar hytte-ID for sletting.",
      cabinDeleted: "Hytta er sletta.",
      missingCabinIdUpload: "Manglar hytte-ID for biletopplasting.",
      selectImageFirst: "Vel ei biletfil for du lastar opp.",
      altTextRequired: "Alt-tekst er påkravd for bilete.",
      missingImageIdDelete: "Manglar bilet-ID for sletting.",
      imageMissing: "Biletet finst ikkje lenger.",
      imageUploaded: "Biletet er lasta opp.",
      imageDeleted: "Biletet er sletta.",
    },
    contentFallback: {
      shortDescription: "Informasjon om hytta kjem snart.",
      description: "Meir informasjon om hytta kjem snart.",
      propertyInfo: "Meir informasjon om eigedomen kjem snart.",
    },
    addressApi: {
      invalidCoordinates: "Manglar gyldige koordinatar for oppslag.",
      searchTooShort: "Skriv minst to teikn for å søkje etter adresse.",
      unavailable: "Klarte ikkje å hente adresser frå Kartverket akkurat no.",
    },
  },
  nb: {
    languageSwitcher: {
      label: "Språk",
    },
    common: {
      openMap: "Åpne kartet",
      admin: "Admin",
      readMore: "Les mer",
      openDetailPage: "Åpne detaljside",
      backToMap: "Tilbake til kartet",
      requiredField: "påkrevd",
      viewPublicSite: "Se offentlig side",
      logout: "Logg ut",
      publishedCabinsLabel: "publiserte hytter",
      withImagesLabel: "med bilder",
      totalCapacityLabel: "samlet kapasitet",
      totalCapacityValue: (total) => `${total} sengeplasser`,
      built: (year) => `Bygget ${year}`,
      sleeps: (count) => `Plass til ${count}`,
      area: (value) => `${value} m2`,
      imageOf: (name) => `Bilde av ${name}`,
      publishedStatus: "Publisert",
      draftStatus: "Kladd",
      addressFallback: "Aspond",
    },
    home: {
      overviewEyebrow: "Offentlig oversikt",
      heroLead: "Kartet gjør det lett å finne hyttene, lese om eiendommene og se bilder uten innlogging.",
      heroText:
        "Klikk på markørene i kartet for å åpne informasjon om hver hytte. Hver hytte har sin egen detaljside med tekst, eiendomsinformasjon og bilder.",
      heroNote:
        "Offentlig lesing krever ikke innlogging. Redigering og opplasting er begrenset til administratorer.",
      simpleTitle: "Laget for enkel bruk",
      simpleBody:
        "Kartet fungerer som hovedinngang, mens listene og detaljsidene gjør det lett å lese mer om hver eiendom.",
      adminTitle: "Adminområde",
      adminBody:
        "Administratorer kan registrere nye hytter, justere koordinater, oppdatere tekst og laste opp lokale bildefiler.",
      storageTitle: "Lokal lagring",
      storageBody:
        "Denne MVP-en lagrer data i SQLite lokalt og bruker PostgreSQL i Docker, mens bilder ligger i public/uploads.",
      mapEyebrow: "Kart og informasjon",
      mapTitle: "Hytter på Aspond",
      mapCopy:
        "Velg en markør i kartet eller klikk på en hytte i listen. Sidepanelet viser bilder, nøkkeldata og lenke videre til hele eiendomssiden.",
      mapEmptyTitle: "Ingen hytter er publisert ennå",
      mapEmptyBody: "Logg inn som admin for å legge inn den første hytta.",
      catalogEyebrow: "Oversikt",
      catalogTitle: "Publiserte hytter",
    },
    map: {
      loadingTitle: "Kartet laster",
      loadingBody: "Markørene og sidepanelet vises straks.",
      selectedCabinEyebrow: "Valgt hytte",
      noCabinsTitle: "Ingen hytter å vise",
      noCabinsBody: "Legg inn hytter i adminområdet for å fylle kartet.",
    },
    detail: {
      eyebrow: "Hytte og eiendom",
      aboutCabinTitle: "Om hytta",
      aboutPropertyTitle: "Om eiendommen",
      galleryEyebrow: "Galleri",
      galleryTitle: "Bilder fra hytta",
      noImagesTitle: "Ingen bilder ennå",
      noImagesBody: "Administrator kan laste opp bilder fra adminområdet.",
    },
    adminLogin: {
      eyebrow: "Admin",
      title: "Logg inn",
      copy: "Bare administratorer kan legge til eller endre informasjon om hyttene.",
      requiredLegend: "Felt merket med * er påkrevde.",
      email: "E-post",
      password: "Passord",
      submit: "Logg inn",
    },
    admin: {
      eyebrow: "Adminområde",
      title: "Hytter på Aspond",
      headerCopy:
        "Innlogget som administrator. Her kan du legge til hytter, justere koordinater, søke opp adresser og administrere bilder.",
      signedInAs: (name, email) => `Innlogget som ${name} (${email}).`,
      newEyebrow: "Ny registrering",
      newTitle: "Legg til ny hytte",
      newCopy: "Bare hyttenavn, slug og posisjon er påkrevde. Andre felt kan fylles ut senere.",
      existingEyebrow: "Eksisterende innhold",
      existingTitle: "Rediger hytter",
      existingCopy:
        "Endringer lagres direkte i databasen. Lokalt opplastede bilder legges i public/uploads.",
      createCabin: "Opprett hytte",
      saveChanges: "Lagre endringer",
      imageEyebrow: "Bilder",
      imageTitle: "Galleri",
      imageFile: "Bildefil",
      altText: "Alt-tekst",
      caption: "Bildetekst",
      uploadImage: "Last opp bilde",
      deleteImage: "Slett bilde",
      noCaption: "Ingen bildetekst",
      noImagesYet: "Ingen bilder lastet opp ennå.",
      deleteCabin: "Slett hytte",
      deleteCabinConfirm: (name) => `Er du sikker på at du vil slette hytta "${name}"? Dette kan ikke angres.`,
      emptyTitle: "Ingen hytter registrert ennå",
      emptyBody: "Bruk skjemaet over for å opprette den første hytta.",
    },
    adminForm: {
      loadingTitle: "Kartvelgeren laster",
      loadingBody: "Du kan snart klikke i kartet eller dra markøren for å sette posisjonen.",
      requiredLegend: "Felt merket med * er påkrevde. Koordinater kan skrives manuelt.",
      defaultErrorSummary: "Skjemaet har feil som må rettes.",
      name: "Hyttenavn",
      slug: "Slug",
      address: "Adresse eller område",
      searchAddress: "Søk adresse",
      useSelectedPoint: "Bruk valgt kartpunkt",
      addressHelp: "Søk i Kartverket eller klikk i kartet for å forhåndsutfylle nærmeste adresse.",
      searchLoading: "Henter adresseforslag fra Kartverket...",
      searchTooShort: "Skriv minst to tegn før du søker etter adresse.",
      searchReady: (count) => `${count} adresseforslag klare.`,
      searchEmpty: "Ingen adresser matchet søket ditt.",
      reverseEmpty: "Fant ingen nærliggende adresse for dette punktet.",
      reversePrefilled: (label) => `Nærmeste adresse er forhåndsutfylt: ${label}.`,
      addressSelected: (label) => `Adresse valgt: ${label}.`,
      searchIdle: "Ingen aktive adresseoppslag.",
      latitude: "Breddegrad",
      longitude: "Lengdegrad",
      coordinatesHelp: "Klikk i kartet, dra markøren eller skriv koordinater manuelt.",
      selectedPosition: "Valgt posisjon",
      mapTitle: "Velg posisjon i kartet",
      mapBody: "Kartklikk oppdaterer koordinatene og prøver å finne nærmeste adresse automatisk.",
      yearBuilt: "Byggeår",
      sleeps: "Sengeplasser",
      areaSqm: "Areal i m2",
      shortDescription: "Kort beskrivelse",
      description: "Om hytta",
      propertyInfo: "Om eiendommen",
      isPublished: "Publiser hytta offentlig",
      savePending: "Lagrer...",
    },
    actions: {
      nameRequired: "Hyttenavn er påkrevd.",
      nameTooLong: "Hyttenavn kan ikke være lengre enn 120 tegn.",
      slugRequired: "Slug er påkrevd.",
      slugTooLong: "Slug kan ikke være lengre enn 60 tegn.",
      slugInvalid: "Slug må bruke små bokstaver, tall og bindestrek.",
      shortDescriptionTooLong: "Kort beskrivelse kan ikke være lengre enn 280 tegn.",
      descriptionTooLong: "Beskrivelsen kan ikke være lengre enn 5000 tegn.",
      propertyInfoTooLong: "Eiendomsinformasjonen kan ikke være lengre enn 5000 tegn.",
      addressTooLong: "Adresse kan ikke være lengre enn 180 tegn.",
      latitudeRequired: "Breddegrad er påkrevd.",
      latitudeInvalid: "Breddegrad må være et gyldig tall.",
      latitudeRange: "Breddegrad må være mellom -90 og 90.",
      longitudeRequired: "Lengdegrad er påkrevd.",
      longitudeInvalid: "Lengdegrad må være et gyldig tall.",
      longitudeRange: "Lengdegrad må være mellom -180 og 180.",
      yearBuiltInteger: "Byggeår må være et heltall.",
      yearBuiltRange: "Byggeår må være mellom 1800 og 2100.",
      sleepsInteger: "Sengeplasser må være et heltall.",
      sleepsRange: "Sengeplasser må være mellom 0 og 50.",
      areaInteger: "Areal må være et heltall.",
      areaRange: "Areal må være mellom 0 og 3000.",
      fixMarkedFields: "Rett opp de markerte feltene og prøv igjen.",
      loginMissingCredentials: "Skriv inn både e-post og passord.",
      loginInvalidCredentials: "Feil e-post eller passord.",
      loginSuccess: "Innloggingen var vellykket.",
      logoutSuccess: "Du er logget ut.",
      slugInUse: "Slug er allerede i bruk.",
      chooseDifferentSlug: "Velg en annen slug for du lagrer.",
      missingCabinIdUpdate: "Mangler hytte-ID for oppdatering.",
      cabinMissing: "Hytta finnes ikke lenger.",
      slugInUseOther: "Slug er allerede i bruk av en annen hytte.",
      chooseUniqueSlug: "Velg en unik slug for du lagrer.",
      cabinCreated: "Ny hytte er lagt til.",
      cabinUpdated: "Hytta er oppdatert.",
      missingCabinIdDelete: "Mangler hytte-ID for sletting.",
      cabinDeleted: "Hytta er slettet.",
      missingCabinIdUpload: "Mangler hytte-ID for bildeopplasting.",
      selectImageFirst: "Velg en bildefil for du laster opp.",
      altTextRequired: "Alt-tekst er påkrevd for bilder.",
      missingImageIdDelete: "Mangler bilde-ID for sletting.",
      imageMissing: "Bildet finnes ikke lenger.",
      imageUploaded: "Bildet er lastet opp.",
      imageDeleted: "Bildet er slettet.",
    },
    contentFallback: {
      shortDescription: "Informasjon om hytta kommer snart.",
      description: "Mer informasjon om hytta kommer snart.",
      propertyInfo: "Mer informasjon om eiendommen kommer snart.",
    },
    addressApi: {
      invalidCoordinates: "Mangler gyldige koordinater for oppslag.",
      searchTooShort: "Skriv minst to tegn for å søke etter adresse.",
      unavailable: "Klarte ikke å hente adresser fra Kartverket akkurat nå.",
    },
  },
  se: {
    languageSwitcher: {
      label: "Giella",
    },
    common: {
      openMap: "Raba kártta",
      admin: "Admin",
      readMore: "Loga eanet",
      openDetailPage: "Raba sierrasiiddu",
      backToMap: "Ruovttoluotta kártii",
      requiredField: "bákkolaš",
      viewPublicSite: "Cájet almmolaš siiddu",
      logout: "Olggos",
      publishedCabinsLabel: "almmuhuvvon hyttat",
      withImagesLabel: "govvain",
      totalCapacityLabel: "ollislaš kapasitehta",
      totalCapacityValue: (total) => `${total} seaŋggabáikki`,
      built: (year) => `Huksejuvvon ${year}`,
      sleeps: (count) => `Saji ${count}`,
      area: (value) => `${value} m2`,
      imageOf: (name) => `Govva ${name} birra`,
      publishedStatus: "Almmuhuvvon",
      draftStatus: "Háhka",
      addressFallback: "Aspond",
    },
    home: {
      overviewEyebrow: "Almmolaš oaidnámuš",
      heroLead:
        "Kárta dahká álkit gávdnat hyttáid, lohkat opmodatdieđuid ja geahččat govvaid sisačáliheami haga.",
      heroText:
        "Deaddil merkkuid kárttas vai rahpat dieđuid juohke hytta birra. Juohke hyttas lea sierra siidu teavsttain, opmodatdieđuin ja govvain.",
      heroNote:
        "Almmolaš lohkan ii dárbbaš sisačáliheami. Rievdadeapmi ja viežžan lea dušše admin-olbmuide.",
      simpleTitle: "Ráhkaduvvon álkkibut geavaheapmái",
      simpleBody:
        "Kárta doaibmá váldosisaboahtin, ja listtat ja sierrasiiddut dahket álkkibut lohkat eanet juohke opmodaga birra.",
      adminTitle: "Adminguovlu",
      adminBody:
        "Admin-olbmot sáhttet registreret ođđa hyttáid, muddet koordinátaid, ođasmahttit teavstta ja viežžat báikkálaš govvafáillaid.",
      storageTitle: "Báikkálaš vurken",
      storageBody:
        "Dát MVP vurke dieđuid SQLite:s báikkálaččat ja geavaha PostgreSQL:a Dockeris, ja govvadat leat public/uploads:s.",
      mapEyebrow: "Kárta ja dieđut",
      mapTitle: "Hyttat Aspond:s",
      mapCopy:
        "Vállje merke kárttas dahje deaddil hytta listtas. Báhccánpanealla čájeha govvaid, guovddášdieđuid ja liŋkka olles opmodatsiidui.",
      mapEmptyTitle: "Eai leat almmuhuvvon hyttat vel",
      mapEmptyBody: "Sisačálit adminin vai lasihat vuosttaš hytta.",
      catalogEyebrow: "Oaidnámuš",
      catalogTitle: "Almmuhuvvon hyttat",
    },
    map: {
      loadingTitle: "Kárta lea viežžamin",
      loadingBody: "Merkkat ja diehtopanealla boahtet oidnosii fargga.",
      selectedCabinEyebrow: "Válljejuvvon hytte",
      noCabinsTitle: "Eai leat hyttat oidnosii",
      noCabinsBody: "Lasit hyttáid adminguovllus vai deavdit kártta.",
    },
    detail: {
      eyebrow: "Hytte ja opmodat",
      aboutCabinTitle: "Hytta birra",
      aboutPropertyTitle: "Opmodaga birra",
      galleryEyebrow: "Galleriija",
      galleryTitle: "Govat hyttas",
      noImagesTitle: "Eai leat govat vel",
      noImagesBody: "Admin sáhttá viežžat govvaid adminguovllus.",
    },
    adminLogin: {
      eyebrow: "Admin",
      title: "Sisačálit",
      copy: "Dušše admin-olbmot sáhttet lasihit dahje rievdadit dieđuid hyttáid birra.",
      requiredLegend: "Giettit mat leat merkojuvvon * leat bákkolaččat.",
      email: "E-poasta",
      password: "Beassansátni",
      submit: "Sisačálit",
    },
    admin: {
      eyebrow: "Adminguovlu",
      title: "Hyttat Aspond:s",
      headerCopy:
        "Sisačállon adminin. Dás sáhtát lasihit hyttáid, muddet koordinátaid, ohcat čujuhusaid ja hálddašit govvaid.",
      signedInAs: (name, email) => `Sisačállon: ${name} (${email}).`,
      newEyebrow: "Ođđa registreren",
      newTitle: "Lasit ođđa hytta",
      newCopy: "Dušše hyttenamma, slugga ja saji leat bákkolaččat. Eará giettit sáhttet dievdit maŋŋil.",
      existingEyebrow: "Gárvvis sisdoallu",
      existingTitle: "Rievdat hyttaid",
      existingCopy: "Rievdadusat vurkejuvvojit njuolga databásii. Báikkálaččat viežžon govat biddjojuvvojit public/uploads.",
      createCabin: "Lasit hytta",
      saveChanges: "Vurke rievdadusaid",
      imageEyebrow: "Govat",
      imageTitle: "Galleriija",
      imageFile: "Govvafaila",
      altText: "Alt-teaksta",
      caption: "Govvateaksta",
      uploadImage: "Viežža govva",
      deleteImage: "Sihko govva",
      noCaption: "Ii leat govvateaksta",
      noImagesYet: "Eai leat govat viežžojuvvon vel.",
      deleteCabin: "Sihko hytta",
      deleteCabinConfirm: (name) => `Leatgo sihkkar ahte háliidat sihkut hytta "${name}"? Dán ii sáhte máhcahit.`,
      emptyTitle: "Eai leat hyttat registrerejuvvon vel",
      emptyBody: "Geavat skovi bajábealde vai ráhkadat vuosttaš hytta.",
    },
    adminForm: {
      loadingTitle: "Kárttaválljeaddji lea viežžamin",
      loadingBody: "Don sáhtát fargga deaddilit kárttas dahje geassit merkoha vai bidjat saji.",
      requiredLegend: "Giettit mat leat merkojuvvon * leat bákkolaččat. Koordináhtat sáhttet čállot gieđahallat.",
      defaultErrorSummary: "Skovis leat meattáhusat maid galgá divvut.",
      name: "Hyttanamma",
      slug: "Slugga",
      address: "Čujuhus dahje guovlu",
      searchAddress: "Ohcat čujuhusa",
      useSelectedPoint: "Geavat válljejuvvon kárttabáikki",
      addressHelp: "Ohcat Kartverket:s dahje deaddil kárttas vai ovdditdievddat lahkosaš čujuhusa.",
      searchLoading: "Viežžamin čujuhusárvalusaid Kartverket:s...",
      searchTooShort: "Čále unnimusat guokte mearkka ovdalgo ohcat čujuhusa.",
      searchReady: (count) => `${count} čujuhusárvalusa gárvvis.`,
      searchEmpty: "Ii gávdnan čujuhusaid dán ohcama várás.",
      reverseEmpty: "Ii gávdnan lahkosaš čujuhusa dán báikki várás.",
      reversePrefilled: (label) => `Lahkámus čujuhus lea ovdditdievdojuvvon: ${label}.`,
      addressSelected: (label) => `Čujuhus válljejuvvon: ${label}.`,
      searchIdle: "Eai leat aktiivalaš čujuhusohcamat.",
      latitude: "Govdodatgráda",
      longitude: "Guhkkodatgráda",
      coordinatesHelp: "Deaddil kárttas, geassit merkoha dahje čále koordináhta gieđahallat.",
      selectedPosition: "Válljejuvvon saji",
      mapTitle: "Vállje saji kárttas",
      mapBody: "Kárttadeaddileapmi ođasmahttá koordinátaid ja geahččala gávdnat lahkámus čujuhusa automáhtalaččat.",
      yearBuilt: "Huksenjahki",
      sleeps: "Seaŋggabáikkit",
      areaSqm: "Areal m2",
      shortDescription: "Oanehis válddahus",
      description: "Hytta birra",
      propertyInfo: "Opmodaga birra",
      isPublished: "Almmut hytta almmolaččat",
      savePending: "Vurken...",
    },
    actions: {
      nameRequired: "Hyttanamma lea bákkolaš.",
      nameTooLong: "Hyttanamma ii sáhte leat guhkit go 120 mearkka.",
      slugRequired: "Slugga lea bákkolaš.",
      slugTooLong: "Slugga ii sáhte leat guhkit go 60 mearkka.",
      slugInvalid: "Slugga ferte geavahit unna bustávaid, nummáriid ja bindestaga.",
      shortDescriptionTooLong: "Oanehis válddahus ii sáhte leat guhkit go 280 mearkka.",
      descriptionTooLong: "Válddahus ii sáhte leat guhkit go 5000 mearkka.",
      propertyInfoTooLong: "Opmodatdieđut ii sáhte leat guhkit go 5000 mearkka.",
      addressTooLong: "Čujuhus ii sáhte leat guhkit go 180 mearkka.",
      latitudeRequired: "Govdodatgráda lea bákkolaš.",
      latitudeInvalid: "Govdodatgráda ferte leat gustojeaddji nummár.",
      latitudeRange: "Govdodatgráda ferte leat gaskal -90 ja 90.",
      longitudeRequired: "Guhkkodatgráda lea bákkolaš.",
      longitudeInvalid: "Guhkkodatgráda ferte leat gustojeaddji nummár.",
      longitudeRange: "Guhkkodatgráda ferte leat gaskal -180 ja 180.",
      yearBuiltInteger: "Huksenjahki ferte leat ollonummár.",
      yearBuiltRange: "Huksenjahki ferte leat gaskal 1800 ja 2100.",
      sleepsInteger: "Seaŋggabáikkit fertejit leat ollonummár.",
      sleepsRange: "Seaŋggabáikkit fertejit leat gaskal 0 ja 50.",
      areaInteger: "Areal ferte leat ollonummár.",
      areaRange: "Areal ferte leat gaskal 0 ja 3000.",
      fixMarkedFields: "Divvut merkojuvvon giettit ja geahččal fas.",
      loginMissingCredentials: "Čále sihke e-poastta ja beassansáni.",
      loginInvalidCredentials: "Boasto e-poasta dahje beassansátni.",
      loginSuccess: "Sisačáliheapmi lihkostuvai.",
      logoutSuccess: "Don leat olggosčállon.",
      slugInUse: "Slugga lea juo geavahusas.",
      chooseDifferentSlug: "Vállje eará slugga ovdalgo vurket.",
      missingCabinIdUpdate: "Hytta-ID váilu ođasmahttimii.",
      cabinMissing: "Hytta ii leat šat.",
      slugInUseOther: "Slugga lea juo eará hytta geavahusas.",
      chooseUniqueSlug: "Vállje sierra slugga ovdalgo vurket.",
      cabinCreated: "Ođđa hytta lea lasihuvvon.",
      cabinUpdated: "Hytta lea ođasmahtton.",
      missingCabinIdDelete: "Hytta-ID váilu sihkkumii.",
      cabinDeleted: "Hytta lea sihkojuvvon.",
      missingCabinIdUpload: "Hytta-ID váilu govvaviežžamii.",
      selectImageFirst: "Vállje govvafáilla ovdalgo viežžat.",
      altTextRequired: "Alt-teaksta lea bákkolaš govvii.",
      missingImageIdDelete: "Govva-ID váilu sihkkumii.",
      imageMissing: "Govva ii leat šat.",
      imageUploaded: "Govva lea viežžojuvvon.",
      imageDeleted: "Govva lea sihkojuvvon.",
    },
    contentFallback: {
      shortDescription: "Dieđut hytta birra boahtet fargga.",
      description: "Eanet dieđut hytta birra boahtet fargga.",
      propertyInfo: "Eanet dieđut opmodaga birra boahtet fargga.",
    },
    addressApi: {
      invalidCoordinates: "Váilot gustojeaddji koordináhtat dán ohcamii.",
      searchTooShort: "Čále unnimusat guokte mearkka vai ohcat čujuhusa.",
      unavailable: "Ii lihkostan viežžat čujuhusaid Kartverket:s dán háve.",
    },
  },
  en: {
    languageSwitcher: {
      label: "Language",
    },
    common: {
      openMap: "Open map",
      admin: "Admin",
      readMore: "Read more",
      openDetailPage: "Open detail page",
      backToMap: "Back to map",
      requiredField: "required",
      viewPublicSite: "View public site",
      logout: "Log out",
      publishedCabinsLabel: "published cabins",
      withImagesLabel: "with images",
      totalCapacityLabel: "total capacity",
      totalCapacityValue: (total) => `${total} beds`,
      built: (year) => `Built ${year}`,
      sleeps: (count) => `Sleeps ${count}`,
      area: (value) => `${value} m2`,
      imageOf: (name) => `Image of ${name}`,
      publishedStatus: "Published",
      draftStatus: "Draft",
      addressFallback: "Aspond",
    },
    home: {
      overviewEyebrow: "Public overview",
      heroLead: "The map makes it easy to find the cabins, read about the properties, and view images without logging in.",
      heroText:
        "Click the markers on the map to open information about each cabin. Every cabin has its own detail page with text, property information, and images.",
      heroNote:
        "Public reading does not require sign-in. Editing and uploads are restricted to administrators.",
      simpleTitle: "Built for easy use",
      simpleBody:
        "The map works as the main entry point, while lists and detail pages make it easy to read more about each property.",
      adminTitle: "Admin area",
      adminBody:
        "Administrators can register new cabins, adjust coordinates, update text, and upload local image files.",
      storageTitle: "Local storage",
      storageBody:
        "This MVP stores data in SQLite locally and uses PostgreSQL in Docker, while images live in public/uploads.",
      mapEyebrow: "Map and information",
      mapTitle: "Cabins on Aspond",
      mapCopy:
        "Select a marker on the map or click a cabin in the list. The side panel shows images, key facts, and a link to the full property page.",
      mapEmptyTitle: "No cabins have been published yet",
      mapEmptyBody: "Sign in as admin to add the first cabin.",
      catalogEyebrow: "Overview",
      catalogTitle: "Published cabins",
    },
    map: {
      loadingTitle: "Loading map",
      loadingBody: "Markers and the side panel will appear shortly.",
      selectedCabinEyebrow: "Selected cabin",
      noCabinsTitle: "No cabins to show",
      noCabinsBody: "Add cabins in the admin area to populate the map.",
    },
    detail: {
      eyebrow: "Cabin and property",
      aboutCabinTitle: "About the cabin",
      aboutPropertyTitle: "About the property",
      galleryEyebrow: "Gallery",
      galleryTitle: "Images from the cabin",
      noImagesTitle: "No images yet",
      noImagesBody: "An administrator can upload images from the admin area.",
    },
    adminLogin: {
      eyebrow: "Admin",
      title: "Sign in",
      copy: "Only administrators can add or change information about the cabins.",
      requiredLegend: "Fields marked with * are required.",
      email: "Email",
      password: "Password",
      submit: "Sign in",
    },
    admin: {
      eyebrow: "Admin area",
      title: "Cabins on Aspond",
      headerCopy:
        "Signed in as administrator. Here you can add cabins, adjust coordinates, look up addresses, and manage images.",
      signedInAs: (name, email) => `Signed in as ${name} (${email}).`,
      newEyebrow: "New entry",
      newTitle: "Add new cabin",
      newCopy: "Only cabin name, slug, and position are required. Other fields can be filled in later.",
      existingEyebrow: "Existing content",
      existingTitle: "Edit cabins",
      existingCopy:
        "Changes are saved directly to the database. Locally uploaded images are stored in public/uploads.",
      createCabin: "Create cabin",
      saveChanges: "Save changes",
      imageEyebrow: "Images",
      imageTitle: "Gallery",
      imageFile: "Image file",
      altText: "Alt text",
      caption: "Caption",
      uploadImage: "Upload image",
      deleteImage: "Delete image",
      noCaption: "No caption",
      noImagesYet: "No images have been uploaded yet.",
      deleteCabin: "Delete cabin",
      deleteCabinConfirm: (name) => `Are you sure you want to delete the cabin "${name}"? This cannot be undone.`,
      emptyTitle: "No cabins have been registered yet",
      emptyBody: "Use the form above to create the first cabin.",
    },
    adminForm: {
      loadingTitle: "Loading map picker",
      loadingBody: "You will soon be able to click on the map or drag the marker to set the position.",
      requiredLegend: "Fields marked with * are required. Coordinates can also be entered manually.",
      defaultErrorSummary: "The form contains errors that must be fixed.",
      name: "Cabin name",
      slug: "Slug",
      address: "Address or area",
      searchAddress: "Search address",
      useSelectedPoint: "Use selected map point",
      addressHelp: "Search Kartverket or click the map to prefill the nearest address.",
      searchLoading: "Fetching address suggestions from Kartverket...",
      searchTooShort: "Enter at least two characters before searching for an address.",
      searchReady: (count) => `${count} address suggestions ready.`,
      searchEmpty: "No addresses matched your search.",
      reverseEmpty: "No nearby address was found for this point.",
      reversePrefilled: (label) => `Nearest address prefilled: ${label}.`,
      addressSelected: (label) => `Address selected: ${label}.`,
      searchIdle: "No active address lookups.",
      latitude: "Latitude",
      longitude: "Longitude",
      coordinatesHelp: "Click the map, drag the marker, or type coordinates manually.",
      selectedPosition: "Selected position",
      mapTitle: "Choose position on the map",
      mapBody: "Map clicks update the coordinates and try to find the nearest address automatically.",
      yearBuilt: "Year built",
      sleeps: "Beds",
      areaSqm: "Area in m2",
      shortDescription: "Short description",
      description: "About the cabin",
      propertyInfo: "About the property",
      isPublished: "Publish cabin publicly",
      savePending: "Saving...",
    },
    actions: {
      nameRequired: "Cabin name is required.",
      nameTooLong: "Cabin name cannot be longer than 120 characters.",
      slugRequired: "Slug is required.",
      slugTooLong: "Slug cannot be longer than 60 characters.",
      slugInvalid: "Slug must use lowercase letters, numbers, and hyphens.",
      shortDescriptionTooLong: "Short description cannot be longer than 280 characters.",
      descriptionTooLong: "Description cannot be longer than 5000 characters.",
      propertyInfoTooLong: "Property information cannot be longer than 5000 characters.",
      addressTooLong: "Address cannot be longer than 180 characters.",
      latitudeRequired: "Latitude is required.",
      latitudeInvalid: "Latitude must be a valid number.",
      latitudeRange: "Latitude must be between -90 and 90.",
      longitudeRequired: "Longitude is required.",
      longitudeInvalid: "Longitude must be a valid number.",
      longitudeRange: "Longitude must be between -180 and 180.",
      yearBuiltInteger: "Year built must be a whole number.",
      yearBuiltRange: "Year built must be between 1800 and 2100.",
      sleepsInteger: "Beds must be a whole number.",
      sleepsRange: "Beds must be between 0 and 50.",
      areaInteger: "Area must be a whole number.",
      areaRange: "Area must be between 0 and 3000.",
      fixMarkedFields: "Fix the highlighted fields and try again.",
      loginMissingCredentials: "Enter both email and password.",
      loginInvalidCredentials: "Incorrect email or password.",
      loginSuccess: "Sign-in was successful.",
      logoutSuccess: "You have been logged out.",
      slugInUse: "Slug is already in use.",
      chooseDifferentSlug: "Choose a different slug before saving.",
      missingCabinIdUpdate: "Missing cabin ID for update.",
      cabinMissing: "The cabin no longer exists.",
      slugInUseOther: "Slug is already used by another cabin.",
      chooseUniqueSlug: "Choose a unique slug before saving.",
      cabinCreated: "New cabin created.",
      cabinUpdated: "Cabin updated.",
      missingCabinIdDelete: "Missing cabin ID for deletion.",
      cabinDeleted: "Cabin deleted.",
      missingCabinIdUpload: "Missing cabin ID for image upload.",
      selectImageFirst: "Choose an image file before uploading.",
      altTextRequired: "Alt text is required for images.",
      missingImageIdDelete: "Missing image ID for deletion.",
      imageMissing: "The image no longer exists.",
      imageUploaded: "Image uploaded.",
      imageDeleted: "Image deleted.",
    },
    contentFallback: {
      shortDescription: "Information about the cabin will be added soon.",
      description: "More information about the cabin will be added soon.",
      propertyInfo: "More information about the property will be added soon.",
    },
    addressApi: {
      invalidCoordinates: "Missing valid coordinates for address lookup.",
      searchTooShort: "Enter at least two characters to search for an address.",
      unavailable: "Could not fetch addresses from Kartverket right now.",
    },
  },
};

export function normalizeLanguage(value: string | null | undefined): AppLanguage {
  if (!value) {
    return DEFAULT_LANGUAGE;
  }

  return APP_LANGUAGES.includes(value as AppLanguage) ? (value as AppLanguage) : DEFAULT_LANGUAGE;
}

export function getDictionary(language: AppLanguage) {
  return DICTIONARY[language];
}

export function getLanguageOption(language: AppLanguage) {
  return LANGUAGE_OPTIONS.find((option) => option.code === language) ?? LANGUAGE_OPTIONS[0];
}
