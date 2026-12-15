import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItemButton,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import BackButton from '../components/BackButton';
import BingoAdminPanel from '../components/BingoAdminPanel';
import { isAdminMode, leaveAdminMode } from '../bingo/admin';
import {
  createCard,
  getCorrectMarks,
  getMarked,
  getWinningLines,
  isBingoCard,
  SIZE,
  type BingoCard,
} from '../bingo/bingo';
import { BINGO_OPENS_LABEL, formatRemaining } from '../bingo/schedule';
import { useBingoSchedule } from '../bingo/useBingoSchedule';
import { useRevealed } from '../bingo/useRevealed';
import bingoData from '../assets/data/bingo.json';
import memberData from '../assets/data/members.json';
import type { BingoData, Member, MemberData } from '../types/types';

const STORAGE_KEY = 'bingo-card-v5';
const { questions, revealAnswers } = bingoData as BingoData;
const questionTexts = questions.map((question) => question.text);
const correctAnswers = new Map(questions.map((question) => [question.text, question.answers]));
const members = [...(memberData as MemberData).members].sort((a, b) => a.name.localeCompare(b.name, 'hu'));

function loadCard(): BingoCard {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (isBingoCard(stored)) return stored;
  } catch {
    // unreadable or blocked storage: fall through and make a new card
  }
  return createCard(questionTexts);
}

function saveCard(card: BingoCard) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(card));
  } catch {
    // storage may be blocked (private mode); the game still works until the page is closed
  }
}

export default function BingoPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [card, setCard] = useState<BingoCard>(loadCard);
  const [selected, setSelected] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(isAdminMode);
  const { revealed: switchRevealed, refresh } = useRevealed();
  const { open, remainingMs } = useBingoSchedule();

  // Until the answers are revealed, a pick is never checked or shown as right or wrong.
  // They are revealed when the admin presses the button (the shared switch) or revealAnswers is set in bingo.json.
  const revealed = switchRevealed || revealAnswers === true;

  const answeredMarks = getMarked(card);
  // after the reveal only correct answers count
  const correctMarks = getCorrectMarks(card, (question) => correctAnswers.get(question));
  const winningLines = getWinningLines(revealed ? correctMarks : answeredMarks);
  const winningCells = new Set(winningLines.flat());
  const hasLine = winningLines.length > 0;

  const selectedQuestion = selected === null ? null : card.cells[selected];
  const selectedAnswer = selected === null ? null : card.answers[selected];
  const correctNames = selectedQuestion === null ? undefined : correctAnswers.get(selectedQuestion);
  const hasAnswerList = correctNames !== undefined && correctNames.length > 0;

  const closeDialog = () => setSelected(null);

  const exitAdmin = () => {
    leaveAdminMode();
    setIsAdmin(false);
  };

  const answer = (member: Member) => {
    if (selected === null) return;
    const answers = card.answers.map((value, i) => (i === selected ? member.name : value));
    const next = { ...card, answers };
    setCard(next);
    saveCard(next);
    closeDialog();
  };

  const squareColors = (index: number) => {
    const answered = card.answers[index] !== null;
    if (revealed) {
      if (!answered) return { background: '#f5f5f5', border: '#bdbdbd', color: 'inherit' };
      return correctMarks[index]
        ? { background: '#2e7d32', border: '#2e7d32', color: '#fff' }
        : { background: '#9e9e9e', border: '#757575', color: '#fff' };
    }
    return answered
      ? { background: '#d40201', border: '#d40201', color: '#fff' }
      : { background: '#f5f5f5', border: '#d40201', color: 'inherit' };
  };

  // the admin does not play: the page is the control panel
  if (isAdmin) {
    return (
      <Box sx={{ p: isMobile ? 1 : 4, pt: 0, maxWidth: 800, margin: '0 auto' }}>
        <BackButton />
        <Typography variant="h4" align="center" gutterBottom>
          BasszBingo
        </Typography>
        <BingoAdminPanel questions={questions} revealed={revealed} onChanged={refresh} onExit={exitAdmin} />
      </Box>
    );
  }

  // the bingo opens at a set time; until then the page is only a countdown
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

  return (
    <Box sx={{ p: isMobile ? 1 : 4, pt: 0, maxWidth: 800, margin: '0 auto' }}>
      <BackButton />
      <Typography variant="h4" align="center" gutterBottom>
        BasszBingo
      </Typography>
      <Typography align="center" sx={{ mb: 2 }}>
        {revealed
          ? 'Kihirdettük a helyes válaszokat! Koppints egy mezőre, és nézd meg az eredményt. Csak a helyes válaszok számítanak.'
          : 'Válaszolj a kérdésekre: koppints egy mezőre, és válassz egy hattyút. A helyes válaszokat később hirdetjük ki. Egy teljes sor, oszlop vagy átló nyer!'}
      </Typography>

      {hasLine && (
        <Alert severity={revealed ? 'success' : 'info'} sx={{ mb: 2 }}>
          {revealed ? 'BINGÓ! Nyertél, hattyú!' : 'Teljes sort töltöttél ki! A kihirdetéskor kiderül, hogy nyertél-e.'}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${SIZE}, 1fr)`,
          gap: isMobile ? 0.5 : 1,
          mb: 3,
        }}
      >
        {card.cells.map((cell, index) => {
          const answer = card.answers[index];
          const colors = squareColors(index);
          const isWinning = revealed && winningCells.has(index);
          return (
            <ButtonBase
              key={index}
              onClick={() => setSelected(index)}
              aria-label={answer !== null ? `${cell} ${answer}` : cell}
              sx={{
                aspectRatio: '1',
                p: 0.5,
                overflow: 'hidden',
                border: '2px solid',
                borderColor: colors.border,
                outline: isWinning ? '3px solid #f9a825' : 'none',
                outlineOffset: '-1px',
                borderRadius: 1,
                backgroundColor: colors.background,
                color: colors.color,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 0.5,
                fontSize: isMobile ? '0.7rem' : '0.95rem',
                lineHeight: 1.15,
                textAlign: 'center',
                wordBreak: 'break-word',
                hyphens: 'auto',
              }}
            >
              <span>{cell}</span>
              {answer !== null && <strong>{answer}</strong>}
            </ButtonBase>
          );
        })}
      </Box>

      <Dialog open={selected !== null} onClose={closeDialog} fullWidth maxWidth="xs">
        <DialogTitle>{selectedQuestion}</DialogTitle>
        {revealed ? (
          <>
            <DialogContent>
              <Typography sx={{ mb: 2 }}>
                {selectedAnswer === null ? (
                  'Erre a kérdésre nem válaszoltál.'
                ) : (
                  <>
                    A válaszod: <strong>{selectedAnswer}</strong>{' '}
                    {selected !== null && correctMarks[selected] ? '✓ helyes' : '✗ nem jó'}
                  </>
                )}
              </Typography>
              <Typography variant="subtitle2">Helyes válasz:</Typography>
              {hasAnswerList ? (
                <List dense>
                  {correctNames.map((name) => (
                    <ListItemText key={name} primary={name} sx={{ pl: 1 }} />
                  ))}
                </List>
              ) : (
                <Typography>Bárki jó.</Typography>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={closeDialog}>Bezár</Button>
            </DialogActions>
          </>
        ) : (
          <DialogContent>
            <List>
              {members.map((member) => (
                <ListItemButton
                  key={member.name}
                  selected={selectedAnswer === member.name}
                  onClick={() => answer(member)}
                >
                  <ListItemText primary={member.name} />
                </ListItemButton>
              ))}
            </List>
          </DialogContent>
        )}
      </Dialog>
    </Box>
  );
}
