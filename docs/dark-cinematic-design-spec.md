# CineVault 2.0 — Premium Blue-Grey Editorial Design Specification

**Document Version:** 2.0.0 (Supersedes Dark Obsidian Specification)  
**Status:** APPROVED ARCHITECTURAL PALETTE & DESIGN DIRECTION  
**Visual Direction:** Premium Blue-Grey Editorial  
**Approved Primary Background:** `#446879`

---

## 1. Executive Summary & Design Vision

CineVault 2.0 has established its definitive visual identity: the **Premium Blue-Grey Editorial Design System**.

The approved palette creates a cohesive, sophisticated cinema journal atmosphere where high-resolution film photography, rich backdrops, white content cards, and clear regional release schedules take center stage.

### Core Design Principles
1. **Cohesive Blue-Grey Atmosphere:** The primary canvas background is `#446879`, alternating with `#385665` for rhythmic section contrast, complemented by `#527789` for interactive elements and pills.
2. **High-Contrast White Surfaces:** Media poster cards and provider tiles use crisp `#FFFFFF` surfaces with `#202020` primary typography, ensuring optimal contrast and readability.
3. **Authentic Release Intelligence:** Real TMDB release dates with clear optical separation between **Theatrical Screenings** and **Digital/OTT Drops**. Zero fabricated showtimes or artificial ticket booking counters.
4. **Community-Driven Consensus:** Curated studio metadata melded with user-driven **Community Verdicts** ("Masterpiece", "Must Watch", "Banger").
5. **Restrained Editorial Polish:** Micro-interactions, refined borders (`#6D8795`), subtle backdrops, and zero cheap purple gradients or excessive blur.

---

## 2. Color Palette & Design Tokens

```
┌────────────────────────────────────────────────────────────────────────┐
│ APPROVED PREMIUM BLUE-GREY EDITORIAL PALETTE                           │
├───────────────────┬───────────┬────────────────────────────────────────┤
│ Token Name        │ HEX Code  │ Purpose / Role                         │
├───────────────────┼───────────┼────────────────────────────────────────┤
│ `primary-canvas`  │ `#446879` │ Base primary website canvas background │
│ `alternate-canvas`│ `#385665` │ Supporting alternate section contrast  │
│ `surface-pill`    │ `#527789` │ Active pills, badge frames & filters   │
│ `content-card`    │ `#FFFFFF` │ White cards for posters & providers    │
│ `rule-border`     │ `#6D8795` │ Structural section dividers & outlines │
├───────────────────┼───────────┼────────────────────────────────────────┤
│ `text-canvas`     │ `#FFFFFF` │ Primary headings on blue-grey canvas   │
│ `text-secondary`  │ `#C4D2D9` │ Monospace labels & muted canvas text   │
│ `text-body`       │ `#E1E9ED` │ Synopsis & descriptive canvas body     │
├───────────────────┼───────────┼────────────────────────────────────────┤
│ `text-card-head`  │ `#202020` │ Titles & headlines inside white cards  │
│ `text-card-sub`   │ `#686868` │ Metadata & roles inside white cards    │
├───────────────────┼───────────┼────────────────────────────────────────┤
│ `accent-gold`     │ `#D4AF37` │ Star rating icon fill                  │
│ `accent-brand`    │ `#304957` │ Dark blue-grey primary brand text/btn  │
└───────────────────┴───────────┴────────────────────────────────────────┘
```

---

## 3. Component Architecture & Section Guidelines

### Main Discovery Canvas (`#446879`)
Applied to:
- Main homepage discovery sections (`DiscoveryHome.tsx`)
- Cinematic Hero Spotlight (`CinematicHero.tsx`)
- Top Navigation Bar (`Navbar.tsx`)
- Cast & Crew Section (`CastCarousel.tsx`)
- Universal Footer (`Footer.tsx`)

### Alternate Section Canvas (`#385665`)
Applied to:
- Coming Soon (`ComingSoon.tsx`)
- Top Rated Movies (`TopRatedSection.tsx`)
- Release Calendar Radar (`ReleaseCalendar.tsx`)
- Watchlist Teaser (`WatchlistTeaser.tsx`)
- Motion Picture Trailer Player (`TrailerPlayer.tsx`)
- Where to Watch Streaming Providers (`WhereToWatch.tsx`)

### White Content Cards (`#FFFFFF`)
Applied to:
- Discovery movie and TV cards (`MovieCard.tsx`)
- Cast actor portrait cards (`CastCarousel.tsx`)
- Director & crew leadership highlight cards (`CastCarousel.tsx`)
- Streaming provider tiles (`WhereToWatch.tsx`)
- Community Verdict submission cards (`CommunityVerdictsShowcase.tsx`)
