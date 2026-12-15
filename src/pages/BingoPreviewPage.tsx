import { useState } from 'react';
import { Alert, Button } from '@mui/material';
import { Navigate, useNavigate } from 'react-router-dom';
import BingoGame from '../components/BingoGame';
import { isAdminMode } from '../bingo/admin';
import { useBingoSchedule } from '../bingo/useBingoSchedule';
import { useRevealed } from '../bingo/useRevealed';

/** The game exactly as the players see it, even before it opens. Only for an admin (see admin.ts). */
export default function BingoPreviewPage() {
  const navigate = useNavigate();
  const [isAdmin] = useState(isAdminMode);
  const { revealed } = useRevealed();
  const { open } = useBingoSchedule();

  if (!isAdmin) return <Navigate to="/bingo" replace />;

  return (
    <BingoGame
      revealed={revealed}
      banner={
        <Alert
          severity="warning"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => navigate('/bingo')}>
              Admin panel
            </Button>
          }
        >
          Admin előnézet: így látják a játékosok.{' '}
          {open ? 'A játék már nyitva van.' : 'A játékosok még csak a visszaszámlálót látják.'}
        </Alert>
      }
    />
  );
}
