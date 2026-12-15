import { useState } from 'react';
import { Alert, Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/BackButton';
import BingoAdminPanel from '../components/BingoAdminPanel';
import BingoGame from '../components/BingoGame';
import { isAdminMode, leaveAdminMode } from '../bingo/admin';
import { lockPreview } from '../bingo/previewPassword';
import { BINGO_OPENS_LABEL, formatRemaining } from '../bingo/schedule';
import { useBingoSchedule } from '../bingo/useBingoSchedule';
import { useRevealed } from '../bingo/useRevealed';
import bingoData from '../assets/data/bingo.json';
import type { BingoData } from '../types/types';

const questions = (bingoData as BingoData).questions;

export default function BingoPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(isAdminMode);
  const { revealed, refresh } = useRevealed();
  const { open, remainingMs } = useBingoSchedule();

  const exitAdmin = () => {
    leaveAdminMode();
    lockPreview();
    setIsAdmin(false);
  };

  // the admin does not play: the page is the control panel, the game itself is on the preview page
  if (isAdmin) {
    return (
      <Box sx={{ p: isMobile ? 1 : 4, pt: 0, maxWidth: 800, margin: '0 auto' }}>
        <BackButton />
        <Typography variant="h4" align="center" gutterBottom>
          BasszBingo
        </Typography>
        <BingoAdminPanel
          questions={questions}
          revealed={revealed}
          onChanged={refresh}
          onPreview={() => navigate('/bingo-preview')}
          onExit={exitAdmin}
        />
      </Box>
    );
  }

  // the bingo opens at a set time; until then players only see a countdown
  if (!open) {
    return (
      <Box sx={{ p: isMobile ? 1 : 4, pt: 0, maxWidth: 800, margin: '0 auto' }}>
        <BackButton />
        <Typography variant="h4" align="center" gutterBottom>
          BasszBingo
        </Typography>
        <Alert severity="info">
          A BasszBingo {BINGO_OPENS_LABEL}-kor nyílik meg. Hátralévő idő:{' '}
          <strong>{formatRemaining(remainingMs)}</strong>
        </Alert>
      </Box>
    );
  }

  return <BingoGame revealed={revealed} />;
}
