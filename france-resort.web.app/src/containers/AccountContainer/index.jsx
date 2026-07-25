import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import LogoutIcon        from '@mui/icons-material/Logout';
import PersonIcon        from '@mui/icons-material/Person';
import ShieldIcon        from '@mui/icons-material/Shield';
import CheckCircleIcon   from '@mui/icons-material/CheckCircle';
import CancelIcon        from '@mui/icons-material/Cancel';
import useUserContextWorkspace from '../../hooks/useUserContextWorkspace';

const PERMISSION_LABELS = [
  { key: 'canCreateEvent', label: 'Створення замовлень' },
  { key: 'canEditEvent',   label: 'Редагування замовлень' },
  { key: 'canDeleteEvent', label: 'Видалення замовлень' },
];

/**
 * AccountContainer — full-page account / profile view.
 *
 * Data flows exclusively through viewUserContextWorkspace use case.
 * This component has zero awareness of auth, access control, or infrastructure.
 */
export default function AccountContainer() {
  const { workspace, loading, handleLogout } = useUserContextWorkspace();

  const displayName = workspace.fields.find(f => f.key === 'displayName')?.value;
  const email       = workspace.fields.find(f => f.key === 'email')?.value;

  const initials = resolveInitials(displayName, email);

  const logoutAction = workspace.actions.find(a => a.key === 'logout');

  return (
    <Box sx={{ maxWidth: 560, mx: 'auto', pt: { xs: 3, md: 6 }, px: 2 }}>

      {/* Header card */}
      <Box
        sx={{
          borderRadius: '24px',
          border: '1px solid rgba(255,255,255,0.07)',
          background: 'rgba(255,255,255,0.03)',
          backdropFilter: 'blur(20px)',
          p: { xs: 3, md: 4 },
          mb: 3,
        }}
      >
        <Stack direction="row" spacing={3} sx={{ alignItems: "center" }}>
          {/* Avatar */}
          {loading ? (
            <Skeleton variant="circular" width={72} height={72} sx={{ flexShrink: 0 }} />
          ) : (
            <Avatar
              sx={{
                width: 72,
                height: 72,
                fontSize: '1.5rem',
                fontWeight: 700,
                flexShrink: 0,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
              }}
            >
              {initials}
            </Avatar>
          )}

          {/* Identity */}
          <Box sx={{ minWidth: 0, flex: 1 }}>
            {loading ? (
              <>
                <Skeleton variant="text" width="60%" height={28} sx={{ mb: 0.5 }} />
                <Skeleton variant="text" width="80%" height={18} />
              </>
            ) : (
              <>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  noWrap
                  sx={{ lineHeight: 1.2, mb: 0.25 }}
                >
                  {displayName ?? email ?? 'Guest'}
                </Typography>

                {displayName && email && (
                  <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
                    {email}
                  </Typography>
                )}

                {workspace.isGuest && (
                  <Chip label="Guest" size="small" sx={{ mt: 0.75, height: 20, fontSize: '0.7rem' }} />
                )}
              </>
            )}
          </Box>
        </Stack>
      </Box>

      {/* Fields section */}
      <Box
        sx={{
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.07)',
          background: 'rgba(255,255,255,0.02)',
          overflow: 'hidden',
          mb: 3,
        }}
      >
        <Stack
          direction="row"
 
          spacing={1}
          sx={{ px: 3, py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.05)' }}
        >
          <PersonIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
          <Typography variant="overline" sx={{ fontSize: '0.65rem', letterSpacing: 1.2, color: 'text.disabled', fontWeight: 700 }}>
            Profile
          </Typography>
        </Stack>

        {workspace.fields.map((field, index) => (
          <Box key={field.key}>
            <Box sx={{ px: 3, py: 2 }}>
              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.68rem', letterSpacing: 0.5 }}>
                {field.label}
              </Typography>
              <Box sx={{ mt: 0.25 }}>
                {loading ? (
                  <Skeleton variant="text" width="50%" height={20} />
                ) : (
                  <Typography variant="body2" fontWeight={500} sx={{ color: field.value ? 'text.primary' : 'text.disabled' }}>
                    {field.value ?? '—'}
                  </Typography>
                )}
              </Box>
            </Box>
            {index < workspace.fields.length - 1 && (
              <Divider sx={{ borderColor: 'rgba(255,255,255,0.04)', mx: 3 }} />
            )}
          </Box>
        ))}
      </Box>

      {/* Permissions section */}
      <Box
        sx={{
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.07)',
          background: 'rgba(255,255,255,0.02)',
          overflow: 'hidden',
          mb: 3,
        }}
      >
        <Stack
          direction="row"
 
          spacing={1}
          sx={{ px: 3, py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.05)' }}
        >
          <ShieldIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
          <Typography variant="overline" sx={{ fontSize: '0.65rem', letterSpacing: 1.2, color: 'text.disabled', fontWeight: 700 }}>
            Доступ
          </Typography>
        </Stack>

        {PERMISSION_LABELS.map((perm, index) => {
          const granted = workspace.permissions[perm.key];
          return (
            <Box key={perm.key}>
              <Stack
                direction="row"
 
 
                sx={{ px: 3, py: 1.75 }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                  {perm.label}
                </Typography>

                {loading ? (
                  <Skeleton variant="rounded" width={64} height={22} sx={{ borderRadius: '8px' }} />
                ) : (
 <Stack direction="row" spacing={0.75} sx={{alignItems: "center"}}>                    {granted ? (
                      <CheckCircleIcon sx={{ fontSize: 15, color: 'success.main' }} />
                    ) : (
                      <CancelIcon sx={{ fontSize: 15, color: 'text.disabled' }} />
                    )}
                    <Typography
                      variant="caption"
                      fontWeight={600}
                      sx={{ color: granted ? 'success.main' : 'text.disabled', fontSize: '0.72rem' }}
                    >
                      {granted ? 'Дозволено' : 'Немає доступу'}
                    </Typography>
                  </Stack>
                )}
              </Stack>
              {index < PERMISSION_LABELS.length - 1 && (
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.04)', mx: 3 }} />
              )}
            </Box>
          );
        })}
      </Box>

      {/* Actions */}
      {logoutAction && (
        <Button
          fullWidth
          variant="outlined"
          color="error"
          startIcon={<LogoutIcon />}
          disabled={loading || !logoutAction.enabled}
          onClick={handleLogout}
          sx={{
            borderRadius: '14px',
            py: 1.25,
            borderColor: 'rgba(244,67,54,0.3)',
            color: 'error.main',
            fontWeight: 600,
            letterSpacing: 0.5,
            '&:hover': {
              borderColor: 'error.main',
              background: 'rgba(244,67,54,0.06)',
            },
          }}
        >
          {logoutAction.label}
        </Button>
      )}

    </Box>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveInitials(displayName, email) {
  if (displayName) {
    const parts = displayName.trim().split(/\s+/);
    return parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : parts[0].slice(0, 2).toUpperCase();
  }
  if (email) return email[0].toUpperCase();
  return '?';
}
