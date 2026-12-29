# Car Service

Add any car and see which checks are due, by date and odometer. Data is saved in the browser (`localStorage`); there is no server.

```bash
npm install
npm run dev      # develop
npm run build    # type-check and build to dist/
npm run lint
```

- `src/data/parts.ts`: parts, advice, check intervals and which fuels each part applies to
- `src/data/assemblies.ts`: which parts work together, in order
- `src/data/systems.ts`: the pipes, hoses, wires and cables of each assembly, and where they end
- `src/data/insides.ts`: the pieces inside the engine and the gearbox, with sources
- `src/data/vento.ts`: the Volkswagen Vento 1.6 TDI manual, with a source for every block
- `src/lib/status.ts`: works out overdue, due soon and up to date
- `src/lib/store.ts`: saved cars and logged checks
- `src/views/`: the screens
- `src/three/`: the 3D drawing. `Spares.tsx` draws the mechanical parts, `Gearbox.tsx` the gearbox and gear lever, `Insides.tsx` the inner pieces, `Links.tsx` the pipes and wires, `carModel.ts` dresses the body, `CarDrawing.tsx` shows them

## Credits

`public/models/vento.glb` is adapted from [Volkswagen Polo sedan](https://sketchfab.com/3d-models/004bef020bb34445b2b31e97552cd421) by poormancantaffordto3dmodels, licensed CC BY 4.0. Keep the credit under the drawing.

The models in `public/models/parts/` are adapted from the ones below, all licensed CC BY 4.0. They show similar parts, not original VW parts. The credits shown on the site are in `src/data/credits.ts`.

- [Alternator](https://sketchfab.com/3d-models/aa66f85cff60443ea36c93a8ccd9ef84) by Brett Dow
- [Basic Turbo Charger](https://sketchfab.com/3d-models/414dd8615bb24b798807fd187cedfe73) by Angus Whitburn
- [PB178 Wix Air Filter SM](https://sketchfab.com/3d-models/c3adea2b73564ffaa5156085a629823f) by SCANIMAT
- [Battery Box](https://sketchfab.com/3d-models/2a6f9eb562e44c7598984526adddf8e6) by Diana Liu
- [Brake Shoe](https://sketchfab.com/3d-models/c2b2e708f2fd4bd297c353776abb39a9) by Addere Creations
- [brake_pads](https://sketchfab.com/3d-models/bcfcf3678ddb49c89f871d934475ec28) by SCANIMAT
- [Clutch LUK](https://sketchfab.com/3d-models/f5c6a1dd30a94d47925ce073fb041424) by SCANIMAT
- [clutch basket luk](https://sketchfab.com/3d-models/0d29644534ea4e818f6a28a0bb014300) by SCANIMAT
- [clutch_bearing_luk](https://sketchfab.com/3d-models/d50408a1d4f94ea3bfca167664cf7ca9) by SCANIMAT
- [PB179 FUEL FILTER SM](https://sketchfab.com/3d-models/17ef0d92a6f147df91132dc9a1506ed3) by SCANIMAT
- [Exhuast muffler](https://sketchfab.com/3d-models/3163e0c9ef224901a33568113f62582d) by Silver10211
- [CV Joint](https://sketchfab.com/3d-models/5374202ad612455ab0ade980bd507cc0) by StevenVE
- [Dual-flow Radiator](https://sketchfab.com/3d-models/c636a988e9974ba28b2a4beb6679f589) by Steven Samuel
- [Volkswagen Rim](https://sketchfab.com/3d-models/c5798e6b29d046c798c38647455dfab2) by PolyTigr
- [Sparkplug](https://sketchfab.com/3d-models/9be21efd2c134312bdd0833e288c79be) by tok124
- [Car Tyre](https://sketchfab.com/3d-models/7082e523f27d4c14ae9e76c29ba4ca75) by Anwar Ali
- [Steering Knuckle](https://sketchfab.com/3d-models/bcd4bad5d6b34da7a353907a4512698b) by miketator
