import { useState, type FormEvent } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { Navigate, useNavigate } from 'react-router-dom';
import BackButton from '../components/BackButton';
import BingoGame from '../components/BingoGame';
import { isAdminMode } from '../bingo/admin';
import { checkPreviewPassword, isPreviewUnlocked, unlockPreview } from '../bingo/previewPassword';
import { useBingoSchedule } from '../bingo/useBingoSchedule';
import { useRevealed } from '../bingo/useRevealed';

/** The game exactly as the players see it, even before it opens. Only for an admin who knows the password. */
export default function BingoPreviewPage() {
  const navigate = useNavigate();
  const [isAdmin] = useState(isAdminMode);
  const [unlocked, setUnlocked] = useState(isPreviewUnlocked);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const { revealed } = useRevealed();
  const { open } = useBingoSchedule();

  if (!isAdmin) return <Navigate to="/bingo" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setChecking(true);
    setError(null);
    try {
      if (await checkPreviewPassword(password)) {
        unlockPreview();
        setUnlocked(true);
      } else {
        setError('Hibás jelszó.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ismeretlen hiba');
    } finally {
      setChecking(false);
      setPassword('');
    }
  };

  if (!unlocked) {
    return (
      <Box sx={{ p: 2, maxWidth: 400, margin: '0 auto' }}>
        <BackButton />
        <Typography variant="h5" align="center" gutterBottom>
          Előnézet
        </Typography>
        <form onSubmit={submit}>
          <Stack spacing={2}>
            <Typography variant="body2" align="center">
              A játék előnézetéhez jelszó kell.
            </Typography>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Jelszó"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoFocus
              autoComplete="off"
            />
            <Button type="submit" variant="contained" disabled={checking || password === ''}>
              Belépés
            </Button>
          </Stack>
        </form>
      </Box>
    );
  }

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
