---
name: skeuomorphism
description: >-
  Transform web UIs, components, tabs, and background images into rich tactile skeuomorphism.
  Use when the user asks to convert an application, tab, card, button, or background to
  skeuomorphic design (physical textures, bevels, specular highlights, recessed wells,
  stitched leather, brushed metal, warm wood, embossed typography, and realistic shadows).
---

# Skeuomorphism UI & Background Conversion Skill

Use this skill to redesign flat, glassmorphic, or neon interfaces into authentic, tactile **skeuomorphic** designs with physical depth, real-world materials, and cohesive lighting.

## Core Design Principles

1. **Consistent Global Light Source**: Assume a single top-down light source (angled slightly from the top center).
   - **Raised surfaces** (cards, buttons, active tabs, badges): Bright 1px top inner specular highlight (`inset 0 1px 0 rgba(255,255,255,0.22)`), darker bottom edge/bevel (`inset 0 -2px 0 rgba(0,0,0,0.55)`), and multi-layered drop shadows underneath.
   - **Recessed surfaces** (inputs, search bars, tab tracks, progress troughs, code/report wells): Dark top inner shadow (`inset 0 3px 6px rgba(0,0,0,0.8)`), subtle 1px bottom catchlight (`inset 0 -1px 0 rgba(255,255,255,0.12)`).
2. **Real-World Materials & Micro-Textures**:
   - Replace `backdrop-filter: blur(...)` and flat translucent fills with opaque or near-opaque rich material gradients:
     - **Brushed Gunmetal / Anodized Slate**: Multi-stop vertical gradients (`#2b323c` → `#1b2028`) with fine horizontal grain/noise.
     - **Stitched Espresso / Saddle Leather**: Warm dark leather (`#261d17` → `#17110d`) with dashed inner stitching (`outline: 1px dashed rgba(212, 163, 94, 0.25); outline-offset: -6px;`).
     - **Brushed Brass / Amber Gold**: Metallic highlights (`#f5c469` → `#b7791f`) for primary accents, medallions, and active LED/indicator clasps.
     - **Cotton Parchment / Cream Cardstock**: Warm paper gradients (`#faf4e6` → `#eadec4`) for printable documents and certificates.
3. **Tactile Interactive States**:
   - **Physical Push Buttons**: Thick 3D bottom lip (`box-shadow` + `border-bottom`), glossy top curvature, and physical depress on `:active` (`transform: translateY(2px)` with reduced drop shadow).
   - **Segmented / Folder Tab Bars**: Recessed dark track (`.skeuo-tab-rail`) holding raised beveled tabs (`.skeuo-tab`), with a glowing amber/emerald/cobalt hardware LED dot or brass indicator on the active tab.
4. **Engraved & Embossed Typography**:
   - Headings: Crisp subtle drop shadow (`text-shadow: 0 2px 3px rgba(0,0,0,0.85)`).
   - Labels/engraved text: Subtle bottom catchlight (`text-shadow: 0 -1px 0 rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.08)`).
5. **Skeuomorphic Background Images**:
   - Replace futuristic/neon/flat abstract wallpapers with realistic overhead or studio material textures (mahogany/walnut desk, stitched leather mat, brushed metal console, linen/felt board, embossed cotton parchment).
   - Apply distinct yet cohesive material backdrops across pages and tab sections so each view feels like a crafted physical workspace.

## Implementation Checklist

1. **Audit & Replace Background Assets**:
   - Locate global CSS backgrounds, hero banners, tab containers, and printable templates (e.g. certificates).
   - Generate or supply tactile skeuomorphic textures for main, hero, AI studio/console, dashboard, and certificate views.
2. **Update Design Tokens & Global CSS**:
   - Define material surface gradients, bevel shadows, recessed well shadows, stitched borders, and metallic button tokens in `tokens.css` / `global.css` / `index.css`.
   - Convert legacy `.glass-card`, `.btn-primary`, `.btn-secondary`, `.input-field` classes so existing components inherit skeuomorphic depth immediately.
3. **Refactor Navigation, Tabs & Cards**:
   - Replace translucent `bg-slate-900/80 backdrop-blur-*` and neon `shadow-[0_0_...]` classes across pages and components with `.skeuo-card`, `.skeuo-panel`, `.skeuo-well`, `.skeuo-tab-rail`, `.skeuo-tab`, and `.skeuo-btn-*`.
   - Ensure every tab bar (Admin, Instructor, Student, AI Features, Quiz Studio) uses physical recessed tracks and raised beveled tabs.
4. **Verify Build & Contrast**:
   - Run the frontend build (`npm run build`) to confirm zero CSS/JSX errors and verify text readability against all textured backgrounds.
