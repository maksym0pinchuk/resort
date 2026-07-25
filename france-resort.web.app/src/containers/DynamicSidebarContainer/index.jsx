// containers/DynamicSidebarContainer.jsx
// Динамічна сайдбара, яка рендерить меню на основі NavigationRegistry та ролей користувача

import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  BottomNavigation,
  BottomNavigationAction,
  Typography,
  useTheme,
  useMediaQuery,
  Stack,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import { useNavigate, useLocation } from "react-router";
import Logo from "../../components/Logo";
import UserIdentityCard from "../../components/UserIdentityCard";
import useUserIdentityCard from "../../hooks/useUserIdentityCard";
import { useNavigation } from "../../navigation";

const drawerWidth = 260;

/**
 * DynamicSidebarContainer генерує сайдбар на основі:
 *  1. Поточного модуля (визначається за URL)
 *  2. Ролей користувача (отримується з NavigationContext)
 *  3. NavigationRegistry конфігів
 * 
 * На мобільних пристроях рендерить BottomNavigation,
 * на десктопі — бічну панель з меню.
 */
export default function DynamicSidebarContainer() {
  const navigate = useNavigate();
  const location = useLocation();
  const { mainSidebar, pathPrefix } = useNavigation();
  const { card, loading, handleLogout } = useUserIdentityCard();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Витягуємо усі пункти меню для визначення активного пункту
  const allItems = mainSidebar.flatMap((g) => g.items);

  // Абсолютний шлях: item.path починається з "/", інакше — відносний до pathPrefix.
  const getItemUrl = (item) =>
    item.path.startsWith("/") ? item.path : `/${pathPrefix}/${item.path}`;

  // Знаходимо активний пункт меню за поточним маршрутом
  const activeItem = allItems.find((item) =>
    location.pathname.startsWith(getItemUrl(item))
  );

  // 📱 МОБІЛЬНА ВЕРСІЯ — Bottom Navigation
  if (isMobile) {
    return (
      <Box
        component="div"
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1200,
          background: "transparent",
          p: 1.5,
        }}
      >
        <BottomNavigation
          value={activeItem?.path || ""}
          showLabels
          sx={{
            borderRadius: "24px",
            backgroundColor: "rgba(15, 15, 15, 0.85)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            height: 72,
            boxShadow: "0 -10px 40px rgba(0,0,0,0.4)",
            "& .MuiBottomNavigationAction-root": {
              color: "text.secondary",
              transition: "all 0.3s",
              "&.Mui-selected": {
                color: "primary.main",
                "& .MuiSvgIcon-root": { transform: "scale(1.2)" },
              },
            },
          }}
        >
          {allItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <BottomNavigationAction
                key={item.path}
                label={item.label}
                icon={<IconComponent />}
                value={item.path}
                onClick={() => navigate(getItemUrl(item))}
              />
            );
          })}
          <BottomNavigationAction
            label="Профіль"
            icon={<PersonIcon />}
            onClick={() => navigate("/profile")}
          />
          <BottomNavigationAction
            label="Вийти"
            icon={<LogoutIcon />}
            onClick={handleLogout}
            disabled={card.isGuest}
            sx={{ "&:hover": { color: "error.main" } }}
          />
        </BottomNavigation>
      </Box>
    );
  }

  // 🖥️ ДЕСКТОПНА ВЕРСІЯ — Sidebar
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          backgroundColor: "rgba(5, 5, 5, 0.4)",
          backdropFilter: "blur(30px)",
          borderRight: "1px solid rgba(255, 255, 255, 0.05)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        },
      }}
    >
      <Box>
        {/* Logo Area */}
        <Box sx={{ p: 4, mb: 2 }}>
 <Stack direction="row" spacing={2} sx={{alignItems: "center"}}>            <Logo />
            <Box>
              <Typography
                variant="subtitle2"
                fontWeight="800"
                sx={{ lineHeight: 1, letterSpacing: 0.5 }}
              >
                FRANCE RESORT
              </Typography>

            </Box>
          </Stack>
        </Box>

        {/* Navigation Groups */}
        <Box sx={{ px: 2 }}>
          {mainSidebar.map((group, groupIndex) => (
            <Box
              key={group.label}
              sx={{ mb: groupIndex < mainSidebar.length - 1 ? 2 : 0 }}
            >
              <Typography
                variant="overline"
                sx={{
                  px: 1.5,
                  mb: 0.5,
                  display: "block",
                  fontSize: "0.65rem",
                  letterSpacing: 1.2,
                  color: "text.disabled",
                  fontWeight: 700,
                }}
              >
                {group.label}
              </Typography>
              <List disablePadding>
                {group.items.map((item) => {
                  const isActive = location.pathname.startsWith(getItemUrl(item));
                  const IconComponent = item.icon;
                  return (
                    <ListItemButton
                      key={item.path}
                      selected={isActive}
                      onClick={() => navigate(getItemUrl(item))}
                      sx={{
                        borderRadius: "14px",
                        mb: 0.5,
                        py: 1.25,
                        transition:
                          "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        color: isActive ? "primary.main" : "text.secondary",
                        "&.Mui-selected": {
                          backgroundColor: "rgba(212, 175, 55, 0.08)",
                          "&:hover": {
                            backgroundColor: "rgba(212, 175, 55, 0.12)",
                          },
                        },
                        "&:hover": {
                          backgroundColor: "rgba(255, 255, 255, 0.03)",
                          transform: "translateX(4px)",
                          color: "text.primary",
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          color: isActive
                            ? "primary.main"
                            : "text.secondary",
                          minWidth: "42px",
                        }}
                      >
                        <IconComponent />
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        slotProps={{
                          primary: {
                            fontWeight: isActive ? 700 : 500,
                            fontSize: "0.9rem",
                            letterSpacing: 0.3,
                          },
                        }}
                      />
                    </ListItemButton>
                  );
                })}
              </List>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Footer — User Identity */}
      <UserIdentityCard
        card={card}
        loading={loading}
        onLogout={handleLogout}
        profilePath="/profile"
      />
    </Drawer>
  );
}
