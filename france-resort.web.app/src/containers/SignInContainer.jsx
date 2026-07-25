// SignInContainer.js
import { useState, useEffect, memo } from 'react';
import { 
  Typography, 
  TextField, 
  Button, 
  Box, 
  Stack, 
  Paper,
  Fade,
  InputAdornment,
  IconButton
} from '@mui/material';
import { authService } from '../singletons.js';
import { useNavigate } from "react-router";
import Logo from '../components/Logo';

import LockOpenIcon from "@mui/icons-material/LockOpen";
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

//////////////////////////////////////////////////////////////
// REUSING THE SAME MINIMAL STYLE
//////////////////////////////////////////////////////////////

const LoginField = memo(({ label, value, onChange, type = "text", ...props }) => (
  <TextField
    label={label}
    type={type}
    value={value}
    onChange={onChange}
    variant="standard"
    fullWidth
    slotProps={{ inputLabel: { shrink: true } }}
    sx={{
      "& .MuiInputLabel-root": { color: "text.secondary", fontWeight: 500 },
      "& .MuiInput-root": {
        fontSize: "1rem", fontWeight: 500, py: 1,
        "&:before": { borderBottomColor: "rgba(255, 255, 255, 0.12)" },
        "&:hover:not(.Mui-disabled):before": { borderBottomColor: "rgba(255, 255, 255, 0.3)" },
        "&:after": { borderBottomColor: "primary.main" },
      },
    }}
    {...props}
  />
));

export default function SignInContainer() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSignInButtonDisabled, setIsSignInButtonDisabled] = useState(true);
    
    const navigate = useNavigate();
    async function handleSignIn() {
        try {
            await authService.createSession({ email, password });
            // Переконайтеся, що locale визначена, або використовуйте прямий шлях
            navigate("/", { replace: true });
        } catch (error) {
            console.error("Sign in failed:", error);
            alert("Невірна електронна адреса або пароль");
        }
    }

    useEffect(() => {
        setIsSignInButtonDisabled(!(email.trim().length && password.trim().length));
    }, [email, password]);

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            p: 2,
            background: "radial-gradient(circle at top left, #1a1a2e 0%, #0a0a0a 60%, #000000 100%)"
        }}>
            
            <Fade in={true} timeout={600}>

                <Paper
                    sx={{
                        p: { xs: 4, md: 6 },
                        width: '100%',
                        maxWidth: '400px',
                        position: "relative",
                        overflow: "hidden",
                        transition: "all 0.3s ease",
                        // Стиль картки як у Workspace
                        "&:hover": {
                            boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
                            border: "1px solid rgba(255,255,255,0.1)",
                        },
                    }}
                >
                    {/* Золота смужка зліва */}
                    <Box sx={{ 
                        position: "absolute", left: 0, top: 0, bottom: 0, 
                        width: "4px", bgcolor: "primary.main", opacity: 0.7 
                    }} />

                    <Stack spacing={5}>
                        <Stack spacing={1} sx={{ alignItems: "center" }}>
                            <Box sx={{ p: 4, mb: 2 }}>
 <Stack direction="row" spacing={2} sx={{alignItems: "center"}}>                                    <Logo />
                                    <Box>
                                        <Typography variant="subtitle2" fontWeight="800" sx={{ lineHeight: 1, letterSpacing: 0.5 }}>
                                            FRANCE RESORT
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 400, opacity: 0.6 }}>
                                            Staff system
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Box>
                            <Typography variant='h5' fontWeight={700} textAlign="center">
                                Вхід до системи
                            </Typography>
                            <Typography variant='body2' color="text.secondary" textAlign="center">
                                Керування готельно-ресторанним комплексом в одному місці
                            </Typography>
                        </Stack>

                        <Stack spacing={3}>
                            <LoginField 
                                label='Електронна адреса'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoFocus
                            />
                            <LoginField
                                label='Пароль'
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                slotProps={{
                                    input: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    sx={{ color: 'text.secondary' }}
                                                >
                                                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }
                                }}
                            />
                        </Stack>

                        <Button 
                            disabled={isSignInButtonDisabled} 
                            variant='contained' 
                            fullWidth
                            size="large"
                            onClick={handleSignIn}
                            sx={{
                                py: 1.5,
                                fontWeight: 700,
                                borderRadius: 2,
                                transition: 'all 0.3s',
                                '&:not(:disabled)': {
                                    boxShadow: '0 4px 15px rgba(212, 175, 55, 0.2)',
                                    '&:hover': {
                                        boxShadow: '0 6px 20px rgba(212, 175, 55, 0.4)',
                                        transform: 'translateY(-2px)'
                                    }
                                }
                            }}
                        >
                            Увійти
                        </Button>
                    </Stack>
                </Paper>
            </Fade>
        </Box>
    );
}