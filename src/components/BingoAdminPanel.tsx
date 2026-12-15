import { useState } from 'react';
import { Alert, Box, Button, Chip, Stack, TextField, Typography } from '@mui/material';
import { clearAdminToken, loadAdminToken, saveAdminToken, setRevealed } from '../bingo/revealSwitch';
import type { BingoQuestion } from '../types/types';

interface BingoAdminPanelProps {
  questions: BingoQuestion[];
  revealed: boolean;
  /** Called after the switch was changed, so the page reads the new value. */
  onChanged: () => void;
  /** Show the game the way the players see it, even before it opens. */
  onPreview: () => void;
  onExit: () => void;
}

/** What the admin sees instead of the game: the reveal button and all the correct answers. */
export default function BingoAdminPanel({ questions, revealed, onChanged, onPreview, onExit }: BingoAdminPanelProps) {
  const [token, setToken] = useState(loadAdminToken);
  const [tokenInput, setTokenInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveToken = () => {
    const value = tokenInput.trim();
    if (!value) return;
    saveAdminToken(value);
    setToken(value);
    setTokenInput('');
    setError(null);
  };

  const forgetToken = () => {
    clearAdminToken();
    setToken('');
  };

  const change = async (value: boolean) => {
    const question = value
      ? 'Biztosan kihirdeted a helyes válaszokat mindenkinek?'
      : 'Biztosan visszavonod a kihirdetést? A játékosok újra nem látják a válaszokat.';
    if (!window.confirm(question)) return;
    setBusy(true);
    setError(null);
    try {
      await setRevealed(token, value);
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ismeretlen hiba');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
        <Chip label="Admin mód" color="warning" size="small" />
        <Button size="small" onClick={onExit}>
          Kilépés
        </Button>
      </Box>

      <Button variant="outlined" onClick={onPreview}>
        Játék megtekintése
      </Button>

      <Typography align="center">
        Jelenleg: <strong>{revealed ? 'a helyes válaszok KI vannak hirdetve' : 'a helyes válaszok rejtettek'}</strong>
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      {token ? (
        <Stack spacing={1}>
          <Button
            variant="contained"
            color={revealed ? 'inherit' : 'error'}
            disabled={busy}
            onClick={() => change(!revealed)}
          >
            {revealed ? 'Kihirdetés visszavonása' : 'Helyes válaszok kihirdetése mindenkinek'}
          </Button>
          <Typography variant="caption" align="center">
            A játékosok általában 1–2 percen belül, az oldal frissítése nélkül is látják az eredményt (a GitHub
            gyorsítótára miatt nem azonnal).
          </Typography>
          <Button size="small" onClick={forgetToken}>
            Token törlése erről az eszközről
          </Button>
        </Stack>
      ) : (
        <Stack spacing={1}>
          <Typography variant="body2">
            A kihirdetéshez egy GitHub token kell (Gists: read and write jogosultsággal). Egyszer kell megadni, ezen az
            eszközön marad.
          </Typography>
          <TextField
            label="GitHub token"
            type="password"
            size="small"
            value={tokenInput}
            onChange={(event) => setTokenInput(event.target.value)}
            autoComplete="off"
          />
          <Button variant="contained" onClick={saveToken} disabled={!tokenInput.trim()}>
            Token mentése
          </Button>
        </Stack>
      )}

      <Typography variant="h6">Helyes válaszok</Typography>
      {questions.map((question) => (
        <Typography key={question.text} variant="body2">
          <strong>{question.text}</strong>
          <br />
          {question.answers && question.answers.length > 0 ? question.answers.join(', ') : 'Bárki jó.'}
        </Typography>
      ))}
    </Stack>
  );
}
