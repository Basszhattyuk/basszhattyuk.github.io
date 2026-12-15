import { useState, type ReactNode } from 'react';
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
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import BackButton from './BackButton';
import {
  createCard,
  getCorrectMarks,
  getMarked,
  getWinningLines,
  isBingoCard,
  matchesSearch,
  SIZE,
  type BingoCard,
} from '../bingo/bingo';
import bingoData from '../assets/data/bingo.json';
import memberData from '../assets/data/members.json';
import type { BingoData, Member, MemberData } from '../types/types';

const STORAGE_KEY = 'bingo-card-v5';
const questions = (bingoData as BingoData).questions;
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

interface BingoGameProps {
  /** Whether the correct answers are announced. Until then a pick is never checked or shown as right or wrong. */
  revealed: boolean;
  /** Shown under the title, for example the admin preview notice. */
  banner?: ReactNode;
}

/** The bingo card and the member dialog. Used by the player page and by the admin preview page. */
export default function BingoGame({ revealed, banner }: BingoGameProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [card, setCard] = useState<BingoCard>(loadCard);
  const [selected, setSelected] = useState<number | null>(null);
  const [search, setSearch] = useState('');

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
  const foundMembers = members.filter((member) => matchesSearch(member.name, search));

  const openSquare = (index: number) => {
    setSearch('');
    setSelected(index);
  };

  const closeDialog = () => setSelected(null);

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

  return (
    <Box sx={{ p: isMobile ? 1 : 4, pt: 0, maxWidth: 800, margin: '0 auto' }}>
      <BackButton />
      <Typography variant="h4" align="center" gutterBottom>
        BasszBingo
      </Typography>
      {banner}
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
              onClick={() => openSquare(index)}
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
          <DialogContent sx={{ pt: 0 }}>
            <TextField
              fullWidth
              size="small"
              type="search"
              label="Keresés névre"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              autoFocus={!isMobile}
              autoComplete="off"
              sx={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#fff', pt: 1, pb: 1 }}
            />
            {foundMembers.length === 0 && <Typography sx={{ py: 2 }}>Nincs találat.</Typography>}
            <List>
              {foundMembers.map((member) => (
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
