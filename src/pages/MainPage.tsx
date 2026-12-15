import { Box, Stack, useMediaQuery, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import BasszButton from '../components/BasszButton';
import { isAdminMode } from '../bingo/admin';
import { useBingoSchedule } from '../bingo/useBingoSchedule';

export default function MainPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { open: bingoOpen } = useBingoSchedule();

  return (
    <Box sx={{ p: isMobile ? 2 : 4, pt: 0, maxWidth: 800, margin: '0 auto' }}>
      <Stack spacing={3}>
        <BasszButton variant="contained" onClick={() => navigate('/bingo')} disabled={!bingoOpen && !isAdminMode()}>
          BasszBingo
        </BasszButton>
        <BasszButton variant="contained" onClick={() => navigate('/register')}>
          Hattyú akarok lenni!
        </BasszButton>
        <BasszButton variant="contained" onClick={() => navigate('/adatok')} disabled={true}>
          Téli Majális
        </BasszButton>
        <BasszButton variant="contained" onClick={() => navigate('/szabalyzatok')}>
          Diáknapok szabályzat (2025-2026)
        </BasszButton>
        <BasszButton variant="contained" onClick={() => navigate('/rigmusok')}>
          Rigmusok
        </BasszButton>
        {/*}
        <BasszButton variant="contained" onClick={() => navigate('/city-tour')}>
          City-Tour
        </BasszButton>
        <BasszButton variant="contained" onClick={() => navigate('/klan-tour')}>
          Klán-Tour
        </BasszButton>
        */}
        <BasszButton variant="contained" onClick={() => navigate('/elerhetosegek')}>
          Elérhetőségek
        </BasszButton>
        <BasszButton variant="contained" onClick={() => navigate('/adatok')} disabled={true}>
          Regisztráció és adatok
        </BasszButton>
        <BasszButton variant="contained" onClick={() => navigate('/polok-hoodie')} disabled={true}>
          Pólók és hoodiek
        </BasszButton>
      </Stack>
    </Box>
  );
}
