import { useState } from 'react';
import { Alert, Box, Button, Chip, Stack, TextField, Typography } from '@mui/material';
import { clearAdminToken, loadAdminToken, saveAdminToken, setSwitches, type Switches } from '../bingo/revealSwitch';
import type { BingoQuestion } from '../types/types';

interface BingoAdminPanelProps {
  questions: BingoQuestion[];
  /** Whether the answers are announced (the switch or the file flag), for the status text. */
  revealed: boolean;
  /** The raw values of the shared switches; the buttons write them back. */
  switches: Switches;
  /** The opening time has passed, so the game is open whatever the switches say. */
  openByTime: boolean;
  /** Called after the switch was changed, so the page reads the new value. */
  onChanged: () => void;
  onExit: () => void;
}

/** What the admin sees instead of the game: the reveal button and all the correct answers. */
export default function BingoAdminPanel({
  questions,
  revealed,
  switches,
  openByTime,
  onChanged,
  onExit,
}: BingoAdminPanelProps) {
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

  const change = async (next: Switches, question: string) => {
    if (!window.confirm(question)) return;
    setBusy(true);
    setError(null);
    try {
      await setSwitches(token, next);
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ismeretlen hiba');
    } finally {
      setBusy(false);
    }
  };

  const changeRevealed = (value: boolean) =>
    change(
      { ...switches, revealed: value },
      value
        ? 'Biztosan kihirdeted a helyes válaszokat mindenkinek?'
        : 'Biztosan visszavonod a kihirdetést? A játékosok újra nem látják a válaszokat.',
    );

  const changeOpened = (value: boolean) =>
    change(
      { ...switches, opened: value },
      value
        ? 'Biztosan megnyitod a játékot mindenkinek, az időzítő lejárta előtt?'
        : 'Biztosan visszazárod a játékot? A játékosok újra a visszaszámlálót látják, amíg az idő le nem jár.',
    );

  const gameStatus = openByTime
    ? 'nyitva (az időzítő lejárt)'
    : switches.opened
      ? 'nyitva (az admin megnyitotta)'
      : 'zárva, a játékosok a visszaszámlálót látják';

  return (
    <Stack spacing={2}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
        <Chip label="Admin mód" color="warning" size="small" />
        <Button size="small" onClick={onExit}>
          Kilépés
        </Button>
      </Box>

      <Typography align="center">
        Játék: <strong>{gameStatus}</strong>
        <br />
        Válaszok: <strong>{revealed ? 'KI vannak hirdetve' : 'rejtettek'}</strong>
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      {token ? (
        <Stack spacing={1}>
          {!openByTime && (
            <Button
              variant="contained"
              color={switches.opened ? 'inherit' : 'success'}
              disabled={busy}
              onClick={() => changeOpened(!switches.opened)}
            >
              {switches.opened ? 'Játék visszazárása (vissza az időzítőre)' : 'Játék megnyitása most'}
            </Button>
          )}
          <Button
            variant="contained"
            color={revealed ? 'inherit' : 'error'}
            disabled={busy}
            onClick={() => changeRevealed(!revealed)}
          >
            {revealed ? 'Kihirdetés visszavonása' : 'Helyes válaszok kihirdetése mindenkinek'}
          </Button>
          <Typography variant="caption" align="center">
            A játékosok általában 1–2 percen belül, az oldal frissítése nélkül is látják a változást (a GitHub
            gyorsítótára miatt nem azonnal).
          </Typography>
          <Button size="small" onClick={forgetToken}>
            Token törlése erről az eszközről
          </Button>
        </Stack>
      ) : (
        <Stack spacing={1}>
          <Typography variant="body2">
            A játék megnyitásához és a kihirdetéshez egy GitHub token kell (Gists: read and write jogosultsággal).
            Egyszer kell megadni, ezen az eszközön marad.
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
