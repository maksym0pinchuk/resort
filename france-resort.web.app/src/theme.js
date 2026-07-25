import { createTheme, responsiveFontSizes } from '@mui/material/styles';

let theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      // "Champagne Gold" — виглядає дорого і не ріже очі
      main: '#D4AF37', 
      light: '#E5C76B',
      dark: '#AA8831',
      contrastText: '#000000', // Текст на золотих кнопках має бути чорним для читабельності
    },
    secondary: {
      main: '#A6A6A6', // Сріблястий для другорядних елементів
    },
    background: {
      default: '#070707', // Ще глибший чорний
      paper: 'rgba(30, 30, 30, 0.4)', // Трохи тепліший підтон для "скла"
    },
    text: {
      primary: '#F5F5F5', // Не чисто білий, а "Off-white"
      secondary: 'rgba(245, 245, 245, 0.6)',
    },
    divider: 'rgba(212, 175, 55, 0.15)', // Розділювачі з легким золотим відтінком
  },
  shape: {
    borderRadius: 14,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          // Тонка золотиста межа створює ефект дорогого виробу
          border: '1px solid rgba(212, 175, 55, 0.12)', 
          backgroundImage: 'none',
          boxShadow: '0 10px 40px 0 rgba(0, 0, 0, 0.5)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          textTransform: 'none',
          fontWeight: 700,
          padding: '10px 24px',
          transition: 'all 0.3s ease',
        },
        containedPrimary: {
          // Ефект металевого відблиску на золотій кнопці
          background: 'linear-gradient(135deg, #D4AF37 0%, #F1D37E 50%, #AA8831 100%)',
          backgroundSize: '200% auto',
          color: '#000',
          '&:hover': {
            backgroundPosition: 'right center',
            boxShadow: '0 0 20px rgba(212, 175, 55, 0.4)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(212, 175, 55, 0.08)',
          border: '1px solid rgba(212, 175, 55, 0.2)',
          color: '#E5C76B',
          fontWeight: 500,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            backgroundColor: 'rgba(212, 175, 55, 0.1)',
            borderRight: '3px solid #D4AF37',
            '&:hover': {
              backgroundColor: 'rgba(212, 175, 55, 0.15)',
            },
          },
        },
      },
    },
  },
  typography: {
    fontFamily: '"Exo 2", sans-serif',
    h1: { fontWeight: 800, color: '#D4AF37' },
    h4: { fontWeight: 700, letterSpacing: '0.02em' },
    h6: { fontWeight: 600 },
    // Оновив logotype під золото
    logotype: { 
      fontSize: '18px', 
      fontWeight: '700', 
      fontFamily: '"Exo 2", sans-serif',
      color: '#D4AF37',
      textShadow: '0 0 10px rgba(212, 175, 55, 0.3)'
    }
  }
});

theme = responsiveFontSizes(theme);

export { theme };