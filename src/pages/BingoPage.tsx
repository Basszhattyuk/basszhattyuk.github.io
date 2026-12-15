import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItemButton,
  ListItemText,
  Snackbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import BackButton from '../components/BackButton';
import { isAdminMode, leaveAdminMode } from '../bingo/admin';
import {
  createCard,
  getMarked,
  getWinningLines,
  isCorrectAnswer,
  parseCard,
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
    const card = parseCard(stored);
    if (card) return card;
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
  const [reveal, setReveal] = useState(false);
  // every tap bumps the id, so tapping the same name again shows the toast again
  const [feedback, setFeedback] = useState<{ id: number; severity: 'success' | 'error'; text: string } | null>(null);

  const winningLines = getWinningLines(getMarked(card));
  const winningCells = new Set(winningLines.flat());
  const hasWon = winningLines.length > 0;
  const selectedQuestion = selected === null ? null : card.cells[selected];
  const wrongNames = selected === null ? [] : card.wrong[selected];
  const correctNames = selectedQuestion === null ? undefined : correctAnswers.get(selectedQuestion);
  const hasAnswerList = correctNames !== undefined && correctNames.length > 0;
  const showCorrect = isAdmin && reveal && hasAnswerList;
  // while revealing, the correct members come first so they are visible without scrolling
  const listedMembers = showCorrect
    ? [
        ...members.filter((m) => correctNames.includes(m.name)),
        ...members.filter((m) => !correctNames.includes(m.name)),
      ]
    : members;

  const openSquare = (index: number) => {
    setReveal(false);
    setSelected(index);
  };

  const exitAdmin = () => {
    leaveAdminMode();
    setIsAdmin(false);
    setReveal(false);
  };

  const closeDialog = () => setSelected(null);

  const showFeedback = (severity: 'success' | 'error', text: string) =>
    setFeedback((previous) => ({ id: (previous?.id ?? 0) + 1, severity, text }));

  const answer = (member: Member) => {
    if (selected === null) return;
    if (!isCorrectAnswer(correctAnswers.get(card.cells[selected]), member.name)) {
      if (!wrongNames.includes(member.name)) {
        const wrong = card.wrong.map((names, i) => (i === selected ? [...names, member.name] : names));
        const next = { ...card, wrong };
        setCard(next);
        saveCard(next);
      }
      showFeedback('error', `${member.name}: nem jó válasz, próbáld újra!`);
      return;
    }
    showFeedback('success', `${member.name}: helyes!`);
    const answers = card.answers.map((value, i) => (i === selected ? member.name : value));
    const next = { ...card, answers };
    setCard(next);
    saveCard(next);
    closeDialog();
  };

  return (
    <Box sx={{ p: isMobile ? 1 : 4, pt: 0, maxWidth: 800, margin: '0 auto' }}>
      <BackButton />
      <Typography variant="h4" align="center" gutterBottom>
        Hattyú Bingó
      </Typography>
      <Typography align="center" sx={{ mb: 2 }}>
        Válaszolj a kérdésekre: koppints egy mezőre, és válassz egy hattyút. Egy teljes sor, oszlop vagy átló nyer!
      </Typography>

      {isAdmin && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, mb: 2 }}>
          <Chip label="Admin mód" color="warning" size="small" />
          <Button size="small" onClick={exitAdmin}>
            Kilépés
          </Button>
        </Box>
      )}

      {hasWon && (
        <Alert severity="success" sx={{ mb: 2 }}>
          BINGÓ! Nyertél, hattyú!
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
          const isMarked = answer !== null;
          const isWinning = winningCells.has(index);
          return (
            <ButtonBase
              key={index}
              onClick={() => openSquare(index)}
              aria-label={isMarked ? `${cell} ${answer}` : cell}
              sx={{
                aspectRatio: '1',
                p: 0.5,
                overflow: 'hidden',
                border: '2px solid',
                borderColor: isWinning ? '#2e7d32' : '#d40201',
                borderRadius: 1,
                backgroundColor: isWinning ? '#2e7d32' : isMarked ? '#d40201' : '#f5f5f5',
                color: isMarked ? '#fff' : 'inherit',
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
              {isMarked && <strong>{answer}</strong>}
            </ButtonBase>
          );
        })}
      </Box>

      <Dialog open={selected !== null} onClose={closeDialog} fullWidth maxWidth="xs">
        <DialogTitle>{selectedQuestion}</DialogTitle>
        <DialogContent>
          <List>
            {listedMembers.map((member) => {
              const isWrong = wrongNames.includes(member.name);
              const isCorrect = showCorrect && correctNames.includes(member.name);
              return (
                <ListItemButton
                  key={member.name}
                  onClick={() => answer(member)}
                  sx={
                    isCorrect
                      ? { backgroundColor: '#e8f5e9', color: '#1b5e20' }
                      : isWrong
                        ? { backgroundColor: '#fdecea', color: '#b71c1c' }
                        : undefined
                  }
                >
                  <ListItemText
                    primary={member.name}
                    secondary={isCorrect ? 'Helyes válasz' : isWrong ? 'Nem jó válasz' : undefined}
                  />
                </ListItemButton>
              );
            })}
          </List>
        </DialogContent>
        {isAdmin && (
          <DialogActions sx={{ justifyContent: 'space-between', px: 3 }}>
            <Typography variant="caption">
              {reveal && !hasAnswerList ? 'Nincs megadott lista: bárki jó.' : 'Admin'}
            </Typography>
            <Button onClick={() => setReveal((value) => !value)}>
              {reveal ? 'Elrejt' : 'Mutasd a helyes választ'}
            </Button>
          </DialogActions>
        )}
      </Dialog>

      <Snackbar
        key={feedback?.id}
        open={feedback !== null}
        autoHideDuration={2000}
        onClose={(_event, reason) => {
          if (reason !== 'clickaway') setFeedback(null);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={feedback?.severity ?? 'success'} variant="filled" sx={{ width: '100%' }}>
          {feedback?.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
