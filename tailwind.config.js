const color = (nombre) => `rgb(var(--color-${nombre}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primario: { DEFAULT: color('primario'), oscuro: color('primario-oscuro'), claro: color('primario-claro') },
        intenso: color('intenso'),
        bosque: color('bosque'),
        hueso: color('hueso'),
        crema: color('crema'),
        activo: color('activo'),
        banner: color('banner'),
        gris: { DEFAULT: color('gris'), claro: color('gris-claro') },
        exito: color('exito'),
        error: color('error'),
        pendiente: { DEFAULT: color('pendiente'), fondo: color('pendiente-fondo') },
      },
      fontFamily: { sans: ['var(--fuente-base)'] },
      fontSize: {
        h1: ['var(--texto-h1)', { lineHeight: '2.5rem', fontWeight: '700' }],
        h2: ['var(--texto-h2)', { lineHeight: '2.25rem', fontWeight: '600' }],
        h3: ['var(--texto-h3)', { lineHeight: '2rem', fontWeight: '600' }],
        h4: ['var(--texto-h4)', { lineHeight: '1.75rem', fontWeight: '500' }],
        cuerpo: ['var(--texto-cuerpo)', { lineHeight: '1.5rem' }],
        badge: ['var(--texto-badge)', { lineHeight: '1.25rem', fontWeight: '500' }],
        insignia: ['var(--texto-insignia)', { lineHeight: '1rem', fontWeight: '600' }],
      },
      borderRadius: { campo: 'var(--radio-campo)', tarjeta: 'var(--radio-tarjeta)', boton: 'var(--radio-boton)' },
    },
  },
  plugins: [],
}
