import {
  Avatar,
  Box,
  IconButton,
  Skeleton,
  Tooltip,
  Typography,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { useNavigate } from 'react-router';

/**
 * UserIdentityCard — compact sidebar identity pill.
 *
 * Layout: [Avatar] [Name / Email] [LogoutIcon]
 * Clicking avatar or text navigates to profilePath.
 * Clicking logout calls onLogout.
 *
 * No data-fetching — all props come from useUserIdentityCard hook.
 */
export default function UserIdentityCard({ card, loading, onLogout, profilePath = '/profile' }) {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        mx: 2,
        mb: 2,
        px: 1.5,
        py: 1,
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        background: 'rgba(255, 255, 255, 0.03)',
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        minWidth: 0,
      }}
    >
      {/* Avatar — clickable, navigate to profile */}
      <Avatar
        onClick={() => navigate(profilePath)}
        sx={{
          width: 32,
          height: 32,
          fontSize: '0.75rem',
          fontWeight: 700,
          flexShrink: 0,
          cursor: 'pointer',
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          transition: 'opacity 0.2s',
          '&:hover': { opacity: 0.8 },
        }}
      >
        {!loading && card.initials}
      </Avatar>

      {/* Text block — takes remaining space, truncates */}
      <Box
        onClick={() => navigate(profilePath)}
        sx={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
      >
        {loading ? (
          <>
            <Skeleton variant="text" width="75%" height={14} />
            <Skeleton variant="text" width="55%" height={12} sx={{ mt: 0.25 }} />
          </>
        ) : (
          <>
            <Typography
              noWrap
              sx={{ fontSize: '0.8rem', fontWeight: 600, lineHeight: 1.3, color: 'text.primary' }}
            >
              {card.displayName ?? card.email ?? 'Guest'}
            </Typography>

            {card.displayName && card.email && (
              <Typography
                noWrap
                sx={{ fontSize: '0.68rem', lineHeight: 1.2, color: 'text.disabled' }}
              >
                {card.email}
              </Typography>
            )}
          </>
        )}
      </Box>

      {/* Logout — fixed width, never shrinks */}
      <Tooltip title="Logout" placement="top">
        <span>
          <IconButton
            size="small"
            onClick={onLogout}
            disabled={loading || card.isGuest}
            sx={{
              flexShrink: 0,
              color: 'text.disabled',
              '&:hover': { color: 'error.main', bgcolor: 'rgba(244,67,54,0.08)' },
            }}
          >
            <LogoutIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
}
