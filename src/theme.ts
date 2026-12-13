export const colors = {
  sage: '#7E9C78',
  sageDark: '#5E7A59',
  sageLight: '#EEF3EC',
  ink: '#2F3A2E',
  quiet: '#6B7468',
  paper: '#FAF9F5',
  card: '#FFFFFF',
  line: '#E6E3DA',
  rouge: '#A8605A',
  blue: '#6F8AA3',
  gold: '#C4A15E',
  rose: '#D3A6A2',
  apricot: '#D9A57E',
};

export const typeInfo: Record<string, { label: string; color: string; icon: string }> = {
  thrift: { label: 'Thrift', color: colors.sage, icon: 'shirt-outline' },
  charity: { label: 'Charity shop', color: colors.sageDark, icon: 'heart-outline' },
  vintage: { label: 'Vintage', color: colors.apricot, icon: 'sparkles-outline' },
  consignment: { label: 'Consignment', color: colors.blue, icon: 'pricetag-outline' },
  flea: { label: 'Flea market', color: colors.rouge, icon: 'storefront-outline' },
  market: { label: 'Market', color: colors.rouge, icon: 'storefront-outline' },
  antiques: { label: 'Antiques', color: colors.gold, icon: 'time-outline' },
  estate: { label: 'Estate sale', color: colors.gold, icon: 'home-outline' },
  swap: { label: 'Swap', color: colors.rose, icon: 'swap-horizontal-outline' },
  seller: { label: 'Independent seller', color: colors.blue, icon: 'person-outline' },
};

export const typeOf = (t: string) => typeInfo[t] ?? { label: t, color: colors.quiet, icon: 'location-outline' };
