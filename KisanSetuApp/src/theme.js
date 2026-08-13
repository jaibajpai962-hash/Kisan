// Design tokens — mirrors the web app palette
export const Colors = {
  green:       '#1a7a30',
  greenDark:   '#145c24',
  greenLight:  '#e4f2e7',
  greenMid:    '#2e7d32',

  bg:          '#f0f4ed',
  surface:     '#ffffff',
  surfaceAlt:  '#eef1e9',

  text:        '#1c2b1e',
  textMuted:   '#5a6b5c',
  border:      '#d4ddd1',

  gold:        '#c47d0e',
  goldSoft:    '#fdf3dc',

  danger:      '#c0392b',
  dangerSoft:  '#fdecea',

  info:        '#2563eb',
  infoSoft:    '#eaf1ff',

  white:       '#ffffff',
};

export const Typography = {
  h1: { fontSize: 24, fontWeight: '700', color: Colors.text },
  h2: { fontSize: 20, fontWeight: '700', color: Colors.text },
  h3: { fontSize: 16, fontWeight: '600', color: Colors.text },
  body: { fontSize: 14, color: Colors.text },
  small: { fontSize: 12, color: Colors.textMuted },
  muted: { fontSize: 14, color: Colors.textMuted },
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
};
