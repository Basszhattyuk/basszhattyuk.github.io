import { useState } from 'react';
import { Alert, Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import BackButton from '../components/BackButton';
import BingoAdminPanel from '../components/BingoAdminPanel';
import BingoGame from '../components/BingoGame';
import { isAdminMode, leaveAdminMode } from '../bingo/admin';
import { BINGO_OPENS_LABEL, formatRemaining } from '../bingo/schedule';
import { useBingoSchedule } from '../bingo/useBingoSchedule';
import { useSwitches } from '../bingo/useSwitches';
import bingoData from '../assets/data/bingo.json';
import type { BingoData } from '../types/types';

const questions = (bingoData as BingoData).questions;

export default function BingoPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [isAdmin, setIsAdmin] = useState(isAdminMode);
  const { revealed, opened, switches, refresh } = useSwitches();
  const { open: openByTime, remainingMs } = useBingoSchedule();
  // the game is available after the opening time, or earlier when the admin opened it
  const open = openByTime || opened;

  const exitAdmin = () => {
    leaveAdminMode();
    setIsAdmin(false);
  };

  // the admin does not play: the page is the control panel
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
          switches={switches}
          openByTime={openByTime}
          onChanged={refresh}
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
