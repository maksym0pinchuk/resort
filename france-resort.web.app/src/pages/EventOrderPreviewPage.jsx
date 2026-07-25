// pages/EventOrderPreviewPage.jsx
import { useState, useEffect } from "react";
import { useParams } from "react-router";
import {
  Box,
  Typography,
  Stack,
  Divider,
  CircularProgress,
  Chip,
  Grid,
  IconButton,
  Tooltip,
} from "@mui/material";
import PeopleOutlineIcon    from "@mui/icons-material/PeopleOutlined";
import AccessTimeIcon       from "@mui/icons-material/AccessTime";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import RestaurantMenuIcon   from "@mui/icons-material/RestaurantMenu";
import BadgeOutlinedIcon    from "@mui/icons-material/BadgeOutlined";
import PhoneIcon            from "@mui/icons-material/Phone";
import EmailOutlinedIcon    from "@mui/icons-material/EmailOutlined";
import PersonOutlineIcon    from "@mui/icons-material/PersonOutlined";
import NotesIcon            from "@mui/icons-material/Notes";
import PrintOutlinedIcon    from "@mui/icons-material/PrintOutlined";
import dayjs from "dayjs";
import "dayjs/locale/uk";

import getEventOrderTree from "../../../../applications/EventManager/getEventOrderTree";
import { useRepository } from "../hooks/useRepository";
import PreviewPrintStyles from "../components/PreviewPrintStyles";
import { ProductMenuTable } from "../components/ProductRow";

dayjs.locale("uk");

// ─── Helpers ──────────────────────────────────────────────────────────────────

const GOLD = "rgba(212,175,55,";

function fmt(price) {
  if (!price || price <= 0) return null;
  return `${price.toLocaleString("uk-UA")} ₴`;
}

function fmtTime(iso) {
  return iso ? dayjs(iso).format("HH:mm") : null;
}

function fmtDate(iso) {
  return iso ? dayjs(iso).format("D MMMM YYYY") : null;
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function EventOrderPreviewPage() {
  const { bookingId }  = useParams();
  const repository   = useRepository();
  const [tree, setTree]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!bookingId || !repository) return;
    setLoading(true);
    getEventOrderTree({ repository, eventOrderId: bookingId })
      .then((result) => { if (!result) setNotFound(true); else setTree(result); })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [bookingId, repository]);

  if (loading) {
    return (
      <Box sx={{ display:"flex", justifyContent:"center", alignItems:"center", minHeight:"100vh" }}>
        <CircularProgress sx={{ color:"primary.main" }} />
      </Box>
    );
  }

  if (notFound || !tree) {
    return (
      <Box sx={{ display:"flex", justifyContent:"center", alignItems:"center", minHeight:"100vh" }}>
        <Typography variant="body1" sx={{ opacity:0.4 }}>Замовлення не знайдено</Typography>
      </Box>
    );
  }

  const totalPrice = tree.serviceOrders.reduce((sum, s) => sum + (s.totalPrice ?? 0), 0);
  const dateStr    = fmtDate(tree.timeRange?.start);
  const timeStart  = fmtTime(tree.timeRange?.start);
  const timeEnd    = fmtTime(tree.timeRange?.end);

  return (
    <Box className="preview-root" sx={{ bgcolor:"background.default", minHeight:"100vh" }}>
      <PreviewPrintStyles />

      {/* ── Золота верхня смужка ─────────────────────────────── */}
      <Box sx={{ height:3, background:`linear-gradient(90deg, ${GOLD}0.7) 0%, ${GOLD}0.3) 60%, transparent 100%)` }} />

      <Box sx={{ maxWidth:900, mx:"auto", px:{ xs:2, sm:3, md:4 }, py:{ xs:4, md:6 } }}>

        {/* ── Шапка ────────────────────────────────────────────── */}
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb:5 }}>
          <Typography variant="overline" sx={{ letterSpacing:"0.2em", opacity:0.3, fontWeight:700, fontSize:"0.65rem" }}>
            France Resort
          </Typography>
          <Chip
            className="preview-order-chip"
            label="Замовлення"
            size="small"
            sx={{ bgcolor:`${GOLD}0.12)`, color:"primary.main", fontWeight:700, fontSize:"0.7rem", letterSpacing:"0.06em", border:`1px solid ${GOLD}0.2)` }}
          />
        </Stack>

        {/* ── Заголовок ─────────────────────────────────────────── */}
        <Typography variant="h3" fontWeight={800} sx={{ mb:2, lineHeight:1.15, fontSize:{ xs:"1.8rem", sm:"2.2rem", md:"2.6rem" } }}>
          {tree.title || "Замовлення на подію"}
        </Typography>

        {/* Мета: дата, час, гості */}
 <Stack direction="row" gap={1.5} sx={{flexWrap: "wrap", mb:3 }}>
          {dateStr && (
            <MetaChip icon={<AccessTimeIcon />} label={dateStr} />
          )}
          {timeStart && timeEnd && (
            <MetaChip icon={<AccessTimeIcon />} label={`${timeStart} – ${timeEnd}`} />
          )}
          {tree.guestCount > 0 && (
            <MetaChip icon={<PeopleOutlineIcon />} label={`${tree.guestCount} гостей`} />
          )}
        </Stack>

        {/* Опис */}
        {tree.description && (
          <Typography variant="body1" sx={{ opacity:0.6, mb:3, fontStyle:"italic", lineHeight:1.6 }}>
            {tree.description}
          </Typography>
        )}

        {/* ── Контактна інформація ─────────────────────────────── */}
        <Grid container spacing={2} sx={{ mb:2 }}>
          {(tree.customer?.name || tree.customer?.phone || tree.customer?.email) && (
            <Grid size={{ xs:12, sm:6 }}>
              <ContactCard
                label="Замовник"
                name={tree.customer.name}
                phone={tree.customer.phone}
                email={tree.customer.email}
              />
            </Grid>
          )}
          {(tree.manager?.name || tree.manager?.phone || tree.manager?.email) && (
            <Grid size={{ xs:12, sm:6 }}>
              <ContactCard
                label="Менеджер"
                name={tree.manager.name}
                phone={tree.manager.phone}
                email={tree.manager.email}
              />
            </Grid>
          )}
        </Grid>

        {/* Нотатки до події */}
        {tree.notes && <NotesBlock text={tree.notes} sx={{ mb:2 }} />}

        <Divider sx={{ my:4, borderColor:"rgba(255,255,255,0.07)" }} />

        {/* ── Перелік послуг ────────────────────────────────────── */}
        {tree.serviceOrders.length === 0 ? (
          <Typography variant="body2" sx={{ opacity:0.3, textAlign:"center", py:6 }}>Послуги не додано</Typography>
        ) : (
          <Stack spacing={5}>
            {tree.serviceOrders.map((service, i) => (
              <ServiceSection key={service.id ?? i} service={service} index={i} />
            ))}
          </Stack>
        )}

        {/* ── Підсумок ─────────────────────────────────────────── */}
        {totalPrice > 0 && (
          <>
            <Divider sx={{ my:4, borderColor:"rgba(255,255,255,0.07)" }} />
 <Stack direction="row" spacing={2} sx={{alignItems: "baseline", justifyContent: "flex-end"}}>              <Typography variant="body2" sx={{ opacity:0.4, letterSpacing:"0.05em", textTransform:"uppercase", fontSize:"0.7rem" }}>
                Загальна сума
              </Typography>
              <Typography
                className="preview-price"
                variant="h4"
                fontWeight={800}
                color="primary.main"
                sx={{ fontVariantNumeric:"tabular-nums", fontSize:{ xs:"1.6rem", sm:"2rem" } }}
              >
                {fmt(totalPrice)}
              </Typography>
            </Stack>
          </>
        )}

        {/* ── Підпис ───────────────────────────────────────────── */}
        <Typography variant="caption" sx={{ display:"block", mt:6, textAlign:"center", opacity:0.15, letterSpacing:"0.1em" }}>
          France Resort · france-resort.web.app
        </Typography>
      </Box>

      {/* ── Мобільний sticky-підсумок ────────────────────────── */}
      {totalPrice > 0 && (
        <Box
          className="no-print"
          sx={{
            display:{ xs:"flex", md:"none" },
            position:"fixed", bottom:0, left:0, right:0,
            bgcolor:"rgba(10,10,10,0.92)",
            backdropFilter:"blur(12px)",
            borderTop:`1px solid ${GOLD}0.2)`,
            px:2, py:1.5,
            justifyContent:"space-between",
            alignItems:"center",
          }}
        >
          <Typography variant="caption" sx={{ opacity:0.4, textTransform:"uppercase", letterSpacing:"0.08em" }}>Загальна сума</Typography>
          <Typography variant="h6" fontWeight={800} color="primary.main" sx={{ fontVariantNumeric:"tabular-nums" }}>
            {fmt(totalPrice)}
          </Typography>
        </Box>
      )}

      {/* ── Кнопка друку ─────────────────────────────────────── */}
      <Tooltip title="Друк / PDF" placement="left">
        <IconButton
          className="no-print"
          onClick={() => window.print()}
          sx={{
            position:"fixed", bottom:{ xs:totalPrice > 0 ? 72 : 16, md:24 }, right:16,
            bgcolor:"rgba(255,255,255,0.06)",
            border:`1px solid ${GOLD}0.2)`,
            color:"primary.main",
            backdropFilter:"blur(8px)",
            "&:hover":{ bgcolor:"rgba(255,255,255,0.1)" },
          }}
        >
          <PrintOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

// ─── MetaChip ─────────────────────────────────────────────────────────────────

function MetaChip({ icon, label }) {
  return (
    <Stack
      className="preview-meta-chip"
 direction="row" spacing={0.6} 
      sx={{ bgcolor:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"20px", px:1.5, py:0.5 }}
    >
      <Box sx={{ opacity:0.4, display:"flex", "& svg":{ fontSize:13 } }}>{icon}</Box>
      <Typography variant="caption" sx={{ opacity:0.7, fontWeight:500 }}>{label}</Typography>
    </Stack>
  );
}

// ─── ContactCard ──────────────────────────────────────────────────────────────

function ContactCard({ label, name, phone, email }) {
  return (
    <Box className="preview-contact-card" sx={{ p:2, border:"1px solid rgba(255,255,255,0.07)", borderRadius:2, bgcolor:"rgba(255,255,255,0.02)", height:"100%" }}>
      <Typography variant="overline" sx={{ opacity:0.3, fontSize:"0.6rem", letterSpacing:"0.14em" }}>{label}</Typography>
      <Stack spacing={0.75} sx={{ mt:1 }}>
        {name && (
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <PersonOutlineIcon sx={{ fontSize:15, opacity:0.35 }} />
            <Typography variant="body2" fontWeight={600}>{name}</Typography>
          </Stack>
        )}
        {phone && (
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <PhoneIcon sx={{ fontSize:13, opacity:0.35 }} />
            <Typography variant="body2" sx={{ opacity:0.6 }}>{phone}</Typography>
          </Stack>
        )}
        {email && (
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <EmailOutlinedIcon sx={{ fontSize:13, opacity:0.35 }} />
            <Typography variant="body2" sx={{ opacity:0.6 }}>{email}</Typography>
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

// ─── NotesBlock ───────────────────────────────────────────────────────────────

function NotesBlock({ text, sx }) {
  if (!text) return null;
  return (
    <Box className="preview-notes" sx={{ display:"flex", gap:1.5, alignItems:"flex-start", opacity:0.55, ...sx }}>
      <NotesIcon sx={{ fontSize:15, mt:"2px", flexShrink:0 }} />
      <Typography variant="body2" sx={{ fontStyle:"italic", lineHeight:1.6 }}>{text}</Typography>
    </Box>
  );
}

// ─── ServiceSection ───────────────────────────────────────────────────────────

function ServiceSection({ service, index }) {
  const { location, restaurant, staff } = service;
  const timeStart = fmtTime(service.timeRange?.start);
  const timeEnd   = fmtTime(service.timeRange?.end);

  const menuItems = restaurant?.items ?? [];

  return (
    <Box className="preview-service">
      {/* Заголовок послуги */}
 <Stack direction="row" gap={2} sx={{alignItems: "flex-start", justifyContent: "space-between", mb:1.5 }}>
        <Box>
          <Typography variant="overline" sx={{ opacity:0.3, fontSize:"0.6rem", letterSpacing:"0.14em" }}>
            Послуга {index + 1}
          </Typography>
          <Typography variant="h6" fontWeight={700} sx={{ lineHeight:1.3 }}>
            {service.title || "Послуга"}
          </Typography>
        </Box>
        {service.totalPrice > 0 && (
          <Typography
            className="preview-price"
            variant="h6" color="primary.main" fontWeight={700}
            sx={{ fontVariantNumeric:"tabular-nums", flexShrink:0, mt:"auto" }}
          >
            {fmt(service.totalPrice)}
          </Typography>
        )}
      </Stack>

      {/* Мета послуги */}
 <Stack direction="row" gap={1} sx={{flexWrap: "wrap", mb:2 }}>
        {timeStart && timeEnd && <MetaChip icon={<AccessTimeIcon />} label={`${timeStart} – ${timeEnd}`} />}
        {service.guestCount > 0 && <MetaChip icon={<PeopleOutlineIcon />} label={`${service.guestCount} гостей`} />}
      </Stack>

      {service.notes && <NotesBlock text={service.notes} sx={{ mb:2 }} />}

      {/* Блоки: локація + обслуговування поруч, меню на повну ширину */}
      <Stack spacing={1.5}>

        {/* Локація та обслуговування — в ряд на десктопі */}
        {(location || staff) && (
          <Grid container spacing={1.5}>
            {location && (
              <Grid size={{ xs:12, sm: staff ? 6 : 12 }}>
                <SubCard icon={<LocationOnOutlinedIcon />} label="Локація" price={location.totalPrice} sx={{ height:"100%" }}>
                  {location.title && (
                    <Typography variant="body2" sx={{ opacity:0.8, mt:0.75, fontWeight:500 }}>
                      {location.title}
                    </Typography>
                  )}
                </SubCard>
              </Grid>
            )}
            {staff && (
              <Grid size={{ xs:12, sm: location ? 6 : 12 }}>
                <SubCard icon={<BadgeOutlinedIcon />} label="Обслуговування" price={staff.totalPrice} sx={{ height:"100%" }}>
                  {staff.guestCount > 0 && (
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mt:0.75, opacity:0.5 }}>
                      <PeopleOutlineIcon sx={{ fontSize:13 }} />
                      <Typography variant="caption">{staff.guestCount} осіб персоналу</Typography>
                    </Stack>
                  )}
                  {staff.staffItems?.length > 0 && (
                    <Stack spacing={0.5} sx={{ mt:1 }}>
                      {staff.staffItems.map((item, i) => {
                        const snap = item.offerSnapshot ?? {};
                        return (
 <Stack key={i} direction="row" gap={1} sx={{alignItems: "baseline", justifyContent: "space-between"}}>                            <Stack direction="row" spacing={0.75} sx={{ alignItems: "baseline", minWidth:0 }}>
                              <Typography variant="body2" sx={{ opacity:0.85 }}>
                                {snap.title || "Персонал"}
                              </Typography>
                              {snap.role && (
                                <Typography variant="caption" sx={{ opacity:0.35 }}>{snap.role}</Typography>
                              )}
                              {item.quantity > 1 && (
                                <Typography variant="caption" sx={{ opacity:0.4, fontVariantNumeric:"tabular-nums", flexShrink:0 }}>
                                  × {item.quantity}
                                </Typography>
                              )}
                            </Stack>
                            {item.totalPrice > 0 && (
                              <Typography variant="caption" sx={{ opacity:0.5, flexShrink:0, fontVariantNumeric:"tabular-nums" }}>
                                {fmt(item.totalPrice)}
                              </Typography>
                            )}
                          </Stack>
                        );
                      })}
                    </Stack>
                  )}
                </SubCard>
              </Grid>
            )}
          </Grid>
        )}

        {/* Меню — повна ширина */}
        {menuItems.length > 0 && (
          <SubCard icon={<RestaurantMenuIcon />} label="Меню" price={restaurant.totalPrice}>
            <ProductMenuTable items={menuItems} />
          </SubCard>
        )}
      </Stack>
    </Box>
  );
}

// ─── SubCard ──────────────────────────────────────────────────────────────────

function SubCard({ icon, label, price, children, sx }) {
  return (
    <Box
      className="preview-card"
      sx={{
        p:2,
        border:"1px solid rgba(255,255,255,0.06)",
        borderRadius:2,
        bgcolor:"rgba(255,255,255,0.015)",
        ...sx,
      }}
    >
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
          <Box className="preview-icon-accent" sx={{ opacity:0.35, color:"primary.main", display:"flex", "& svg":{ fontSize:14 } }}>{icon}</Box>
          <Typography variant="overline" sx={{ opacity:0.35, fontSize:"0.6rem", letterSpacing:"0.14em", lineHeight:1 }}>
            {label}
          </Typography>
        </Stack>
        {price > 0 && (
          <Typography className="preview-price" variant="body2" fontWeight={600} sx={{ fontVariantNumeric:"tabular-nums" }}>
            {fmt(price)}
          </Typography>
        )}
      </Stack>
      {children}
    </Box>
  );
}

