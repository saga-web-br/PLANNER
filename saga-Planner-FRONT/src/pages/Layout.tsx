import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Box } from '@mui/material';

interface Props {
  children: React.ReactNode;
}

const Layout: React.FC<Props> = ({ children }) => {
  const location = useLocation();
  const [currentTime, setCurrentTime] = useState<string>('');

  // Verifica se está na página Home
  const isHomePage = location.pathname === '/';
  const isPortaria = location.pathname === '/portaria';
  // Efeito para o relógio (só roda na Home)
  useEffect(() => {
    if (!(isHomePage || isPortaria)) return; // só sai se NÃO for home nem portaria
  
    const timer = setInterval(() => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      setCurrentTime(timeString);
      console.log(timeString);
    }, 1000);
  
    return () => clearInterval(timer);
  }, [isHomePage, isPortaria]);
  

  return (
    
    <Box sx={{ position: 'relative', minHeight: '100vh' }}>
      {/* Mostra o relógio apenas na Home */}
      {(isHomePage || isPortaria) && (
  <Box
    sx={{
      position: 'fixed',
      top: 10,
      right: 20,
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '8px 16px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      zIndex: 1000,
      backdropFilter: 'blur(4px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      display: 'flex',
      alignItems: 'center',
    }}
  >
    <Box
  component="span"
  sx={{
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: '1.1rem',
    color: 'black',
  }}
>
  {currentTime}
</Box>
  </Box>
)}


      {/* Conteúdo principal */}
      {children}
    </Box>
  );
};

export default Layout;