export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primario: { DEFAULT: '#0B8F16', oscuro: '#006400', claro: '#E8F5E9' },
        intenso: '#117D2E',
        bosque: '#1E1E1E',
        hueso: '#FFFFFF',
        crema: '#FCFCF8',
        activo: '#F4D53F',
        banner: '#006400',
        gris: { DEFAULT: '#7A7A7A', claro: '#D9D9D9' },
        exito: '#34C759',
        error: '#D80F22',
        pendiente: { DEFAULT: '#E5B800', fondo: '#FFF7D6' },
      },
      fontFamily: { sans: ['Poppins', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'] },
      fontSize: {
        h1: ['32px', { lineHeight: '40px', fontWeight: '700' }],
        h2: ['28px', { lineHeight: '36px', fontWeight: '600' }],
        h3: ['24px', { lineHeight: '32px', fontWeight: '600' }],
        h4: ['20px', { lineHeight: '28px', fontWeight: '500' }],
        cuerpo: ['16px', { lineHeight: '24px' }],
        badge: ['14px', { lineHeight: '20px', fontWeight: '500' }],
        insignia: ['12px', { lineHeight: '16px', fontWeight: '600' }],
      },
    },
  },
  plugins: [],
}
