export interface PosPrintingOptions {
  name?: boolean;
  description?: boolean;
  rccm?: boolean;
  national_identification?: boolean;
  num_impot?: boolean;
  autorisation_fct?: boolean;
  adresse?: boolean;
  phone?: boolean;
  mail?: boolean;
  website?: boolean;
  logo?: boolean;
  category?: boolean;
  vat_rate?: boolean;
  uuid?: boolean;
  invoicefooter?: boolean;
  totalht?: boolean;
  tva?: boolean;
  reduction?: boolean;
  netToPay?: boolean;
  back?: boolean;
  totalReceived?: boolean;
  customerName?: boolean;
  phoneNumber?: boolean;
  totalPoints?: boolean;
  totalBonus?: boolean;
  totalCautions?: boolean;
  cashMode?: boolean;
  bankMode?: boolean;
  mobileMode?: boolean;
  invoiceDoubleCopy?: boolean;
  paperWidthMm?: number;
  // largeur papier
  paperWidth?: '58mm' | '80mm' | string;

  // page / marges
  pageMarginMm?: number;
  bodyPaddingMm?: number;

  // police générale
  baseFontFamily?: string;
  baseFontSizePx?: number;
  baseLineHeight?: number;
  baseFontWeight?: number;

  // marque / entête
  brandFontSizePx?: number;
  brandFontWeight?: number;
  brandLetterSpacingPx?: number;

  // badge copie
  copyBadgeFontSizePx?: number;
  copyBadgeFontWeight?: number;
  copyBadgePaddingYpx?: number;
  copyBadgePaddingXpx?: number;
  copyBadgeBorderPx?: number;

  // titre facture
  invoiceTitleFontSizePx?: number;
  invoiceTitleFontWeight?: number;
  invoiceTitleLetterSpacingPx?: number;

  // numéro facture
  invoiceNoFontSizePx?: number;
  invoiceNoFontWeight?: number;

  // meta
  metaFontSizePx?: number;
  metaSpacingYpx?: number;

  // séparateurs
  dividerThicknessPx?: number;
  dividerMarginYpx?: number;

  // tableaux
  tableHeaderFontSizePx?: number;
  tableHeaderFontWeight?: number;
  itemNameFontSizePx?: number;
  itemNameFontWeight?: number;
  itemMetaFontSizePx?: number;
  itemTotalFontWeight?: number;
  itemPaddingBottomPx?: number;

  // résumé
  summaryFontSizePx?: number;
  summaryRowPaddingYpx?: number;
  totalBoxFontSizePx?: number;
  totalBoxPaddingYpx?: number;
  totalBoxBorderPx?: number;

  // infos / note / footer
  infoFontSizePx?: number;
  footerMessageFontSizePx?: number;
  footerMessageFontWeight?: number;
  thanksFontSizePx?: number;
  thanksFontWeight?: number;
  versionFontSizePx?: number;

  // découpe
  cutSpaceMm?: number;
  cutSpaceSmallMm?: number;
  cutLineFontSizePx?: number;
  cutLineFontWeight?: number;
  cutLineLetterSpacingPx?: number;

  // largeur réelle ticket
  receiptWidth?: string;
}
