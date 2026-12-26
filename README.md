# OHOR: a 3D menswear shop

**Live → https://xojiakbar3031.github.io/ohor/**

![Hero: a sneaker hanging on a string](media/hero.jpg)

A concept shop in Uzbek. The brand, products and prices are made up; ordering is
switched off until a real Telegram username is set.

| Section | What happens |
|---|---|
| Hero | a 3D sneaker hangs with its price tag; drag to turn it, pick a colour and the whole page follows |
| Wardrobe | scrolling opens a lit walnut wardrobe, the sneaker flies to its shelf, the camera walks past the clothes |
| Outfit builder | swap jacket, trousers and shoes on a rail; the total updates |
| Catalogue | filters, colour dots, product dialog with sizes |

![Wardrobe](media/wardrobe.jpg)
![Outfit builder](media/look.jpg)

## How it is built

Three.js, vanilla JavaScript and CSS, bundled with esbuild. One WebGL canvas draws two scenes:
the wardrobe inside a widening scissor rectangle, then the sneaker on top. Garments are photo
cut-outs on curved planes, so they catch light and cast shadows. `prefers-reduced-motion` is
respected, and rendering pauses when the scene is off screen.

```bash
npm install
npm run build      # writes dist/, open dist/index.html directly
```

Products, prices and the Telegram username live in `src/products.js`.

## Credits

- Sneaker: [Materials Variants Shoe](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe)
  © 2021 Shopify, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); textures downsized
- Photographs: Unsplash; backgrounds removed, some garments recoloured, logos removed
- Walnut texture: Poly Haven (CC0)
- Fonts: Bodoni Moda, Hanken Grotesk (SIL OFL)

Code: MIT. The MIT licence covers the code only; the model, photographs and fonts keep the licences above.
