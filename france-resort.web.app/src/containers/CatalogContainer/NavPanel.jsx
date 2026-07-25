import { Box, Typography } from '@mui/material';
import { CATALOG_CONTEXT_LIST } from './config.js';

const GOLD = '#d4af37';

export default function NavPanel({ context, activeType, onSelect }) {
  return (
    <Box
      sx={{
        width: 200,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid rgba(255,255,255,0.05)',
        overflowY: 'auto',
        py: 2,
        px: 1.5,
        gap: 0.25,
      }}
    >
      <Typography
        sx={{
          px: 1,
          mb: 1,
          fontSize: '0.6rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'text.disabled',
          fontWeight: 700,
        }}
      >
        Каталог
      </Typography>

      {CATALOG_CONTEXT_LIST.map(ctx => {
        const isActiveCtx = context === ctx.key;

        return (
          <Box key={ctx.key}>

            {/* ── Context ── */}
            <Box
              onClick={() => onSelect(ctx.key, ctx.types[0]?.key ?? null)}
              sx={{
                px: 1,
                py: '6px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                mb: 0.25,
                bgcolor: isActiveCtx ? 'rgba(255,255,255,0.06)' : 'transparent',
                transition: 'background-color 0.15s',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' },
              }}
            >
              {/* active indicator bar */}
              <Box
                sx={{
                  width: 2,
                  height: 14,
                  borderRadius: 1,
                  bgcolor: isActiveCtx ? GOLD : 'transparent',
                  flexShrink: 0,
                  transition: 'background-color 0.15s',
                }}
              />
              <Typography
                sx={{
                  fontSize: '0.83rem',
                  fontWeight: isActiveCtx ? 600 : 400,
                  color: isActiveCtx ? 'text.primary' : 'text.secondary',
                  lineHeight: 1.3,
                  transition: 'color 0.15s',
                }}
              >
                {ctx.label}
              </Typography>
            </Box>

            {/* ── Types ── */}
            {isActiveCtx && ctx.types.map(type => {
              const isActiveType = activeType === type.key;
              return (
                <Box
                  key={type.key}
                  onClick={() => onSelect(ctx.key, type.key)}
                  sx={{
                    pl: '22px',
                    pr: 1,
                    py: '5px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    mb: 0.25,
                    bgcolor: isActiveType ? `${GOLD}14` : 'transparent',
                    transition: 'background-color 0.15s',
                    '&:hover': { bgcolor: isActiveType ? `${GOLD}1a` : 'rgba(255,255,255,0.03)' },
                  }}
                >
                  <Box
                    sx={{
                      width: 3,
                      height: 3,
                      borderRadius: '50%',
                      bgcolor: isActiveType ? GOLD : 'rgba(255,255,255,0.2)',
                      flexShrink: 0,
                      transition: 'background-color 0.15s',
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: '0.76rem',
                      fontWeight: isActiveType ? 600 : 400,
                      color: isActiveType ? GOLD : 'text.disabled',
                      lineHeight: 1.3,
                      transition: 'color 0.15s',
                    }}
                  >
                    {type.label}
                  </Typography>
                </Box>
              );
            })}

          </Box>
        );
      })}
    </Box>
  );
}
