// Every font family the design system ships, by accessor. Values are the exact
// family names the fonts register under (they must never change — they are
// what `fontFamily` resolves against, and the Hebrew liturgical faces are
// persisted by name through `Typeface`). Pure data: safe to import anywhere,
// including build tooling. The actual font assets live in fonts.ts.
export const FontFamily = {
  // Hebrew liturgical / reading faces
  TaameyFrank: 'Taamey Frank CLM',
  TaameyFrankBold: 'TaameyFrankCLM-Bold',
  // Shofar ships a Demi-Bold with transparent te'amim, so its bold is generated
  // from the regular (see README).
  Shofar: 'Shofar',
  ShofarBold: 'Shofar Bold',
  MekorotVilna: 'Mekorot-Vilna',
  MekorotVilnaBold: 'Mekorot-Vilna-Bold',
  EzraSIL: 'Ezra SIL SR',
  EzraSILBold: 'Ezra SIL SR Bold',
  Hadasim: 'Hadasim CLM',
  HadasimBold: 'Hadasim CLM Bold',
  David: 'David CLM',
  DavidBold: 'David CLM Bold',
  // Cardo — the one Google Fonts Hebrew face with real OpenType niqqud and
  // te'amim support.
  Cardo: 'Cardo_400Regular',
  CardoBold: 'Cardo_700Bold',
  // Cardo's own bold draws only some Hebrew letters bold; this one is
  // generated from the regular so every letter matches (see README).
  CardoHebrewBold: 'Cardo-Hebrew-Bold',
  // Editorial serif for the Latin/Hebrew chrome ramp (`pageHeader`, `item`).
  FrankRuhlLibre: 'FrankRuhlLibre_400Regular',
  FrankRuhlLibreBold: 'FrankRuhlLibre_700Bold',
  // Display weight for one-word headlines over a photo (`displayLarge`).
  FrankRuhlLibreBlack: 'FrankRuhlLibre_900Black',
  // Ktav Rashi (semi-cursive) script for commentary text.
  NotoRashiHebrew: 'NotoRashiHebrew_400Regular',
  NotoRashiHebrewBold: 'NotoRashiHebrew_700Bold',
  // More selectable Hebrew reading faces (see `Typeface`).
  NotoSerifHebrew: 'NotoSerifHebrew_400Regular',
  NotoSerifHebrewBold: 'NotoSerifHebrew_700Bold',
  Rubik: 'Rubik',
  RubikBold: 'Rubik-Bold',
  // Latin reading faces — translations and other long-form English (see
  // `LatinTypeface`). Each ships regular, bold and italic.
  SourceSerif4: 'SourceSerif4_400Regular',
  SourceSerif4Bold: 'SourceSerif4_700Bold',
  SourceSerif4Italic: 'SourceSerif4_400Regular_Italic',
  CrimsonPro: 'CrimsonPro_400Regular',
  CrimsonProBold: 'CrimsonPro_700Bold',
  CrimsonProItalic: 'CrimsonPro_400Regular_Italic',
  LibreBaskerville: 'LibreBaskerville_400Regular',
  LibreBaskervilleBold: 'LibreBaskerville_700Bold',
  LibreBaskervilleItalic: 'LibreBaskerville_400Regular_Italic',
  Inter: 'Inter_400Regular',
  InterBold: 'Inter_700Bold',
  InterItalic: 'Inter_400Regular_Italic',
  // Ktav STaM, the script of a sefer Torah: letters only, no nikud or
  // te'amim (see `Text`'s `stam`).
  StamAshkenaz: 'Stam Ashkenaz CLM',
  StamSefarad: 'Stam Sefarad CLM',
  // Registered but not yet wired to a token or a selectable typeface.
  SiddurIcons: 'SiddurIcons',
} as const

export type FontFamily = (typeof FontFamily)[keyof typeof FontFamily]
