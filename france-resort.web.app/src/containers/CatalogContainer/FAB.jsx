import { useState } from 'react';
import {
  Box, CircularProgress, ClickAwayListener, Divider, Fab, Fade,
  Stack, Tooltip, Typography,
} from '@mui/material';
import AddIcon   from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { DOMAIN_COLORS, DOMAIN_LABELS } from './config.js';

/**
 * @typedef {{
 *   key:      string,
 *   label:    string,
 *   context:  string,
 *   color:    string,
 *   onCreate: () => Promise<void>,
 * }} CreateOption
 */

export default function CatalogFAB({ options = [] }) {
  const [menuOpen,  setMenuOpen]  = useState(false);
  const [creating,  setCreating]  = useState(/** @type {string | null} */ (null));

  const handleOptionClick = async (opt) => {
    if (creating) return;
    setMenuOpen(false);
    setCreating(opt.key);
    try {
      await opt.onCreate();
    } finally {
      setCreating(null);
    }
  };

  if (!options.length) return null;

  /** @type {Map<string, CreateOption[]>} */
  const groups = options.reduce((map, opt) => {
    const key = opt.context ?? 'other';
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(opt);
    return map;
  }, new Map());

  const isBusy = creating !== null;

  return (
    <ClickAwayListener onClickAway={() => setMenuOpen(false)}>
      <Box
        sx={{
          position: 'fixed',
          bottom: { xs: 80, md: 28 },
          right:  { xs: 16, md: 28 },
          zIndex: 1300,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 1.5,
        }}
      >
        {/* ── Option menu ─────────────────────────────────────────────────── */}
        <Fade in={menuOpen} unmountOnExit timeout={160}>
          <Box
            sx={{
              borderRadius:   '14px',
              bgcolor:        'rgba(10,10,10,0.96)',
              backdropFilter: 'blur(24px) saturate(180%)',
              border:         '1px solid rgba(255,255,255,0.08)',
              boxShadow:      '0 8px 32px rgba(0,0,0,0.65)',
              overflow:       'hidden',
              minWidth:       200,
            }}
          >
            {[...groups.entries()].map(([contextKey, opts], groupIdx) => {
              const contextColor = DOMAIN_COLORS[contextKey] ?? '#888';
              const contextLabel = DOMAIN_LABELS[contextKey] ?? contextKey;

              return (
                <Box key={contextKey}>
                  {groupIdx > 0 && (
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
                  )}

                  <Box sx={{ px: 2, pt: 1.25, pb: 0.5 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color:         contextColor,
                        fontWeight:    700,
                        fontSize:      '0.68rem',
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        opacity:       0.85,
                      }}
                    >
                      {contextLabel}
                    </Typography>
                  </Box>

                  <Stack sx={{ pb: 0.75 }}>
                    {opts.map(opt => {
                      const isThisCreating = creating === opt.key;
                      return (
                        <Box
                          key={opt.key}
                          onClick={() => handleOptionClick(opt)}
                          sx={{
                            display:    'flex',
                            alignItems: 'center',
                            gap:        1.25,
                            px:         2,
                            py:         0.75,
                            cursor:     isBusy ? 'default' : 'pointer',
                            userSelect: 'none',
                            opacity:    isBusy && !isThisCreating ? 0.45 : 1,
                            transition: 'background-color 0.12s ease, opacity 0.15s ease',
                            '&:hover':  { bgcolor: isBusy ? 'transparent' : 'rgba(255,255,255,0.04)' },
                          }}
                        >
                          {isThisCreating
                            ? <CircularProgress size={7} sx={{ color: opt.color ?? contextColor, flexShrink: 0 }} />
                            : (
                              <Box
                                sx={{
                                  width:        7,
                                  height:       7,
                                  borderRadius: '50%',
                                  bgcolor:      opt.color ?? contextColor,
                                  flexShrink:   0,
                                }}
                              />
                            )
                          }
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.82rem' }}
                          >
                            {opt.label}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>
              );
            })}
          </Box>
        </Fade>

        {/* ── FAB button ───────────────────────────────────────────────────── */}
        <Tooltip title={menuOpen ? 'Закрити' : 'Створити'} placement="left">
          <Fab
            color="primary"
            onClick={() => !isBusy && setMenuOpen(v => !v)}
            sx={{
              bgcolor:    'primary.main',
              color:      '#000',
              boxShadow:  '0 4px 24px rgba(212,175,55,0.35)',
              transition: 'transform 0.2s ease',
              transform:  menuOpen ? 'rotate(45deg)' : 'none',
              '&:hover':  { bgcolor: 'primary.light' },
            }}
          >
            {isBusy
              ? <CircularProgress size={22} thickness={5} sx={{ color: '#000' }} />
              : menuOpen ? <CloseIcon /> : <AddIcon />
            }
          </Fab>
        </Tooltip>
      </Box>
    </ClickAwayListener>
  );
}
