import bomberSand from './img/bomber-sand.webp';
import bomberTerra from './img/bomber-terra.webp';
import bomberOlive from './img/bomber-olive.webp';
import bomberNavy from './img/bomber-navy.webp';
import denimIndigo from './img/denim-indigo.webp';
import denimBlack from './img/denim-black.webp';
import tee from './img/tee-black.webp';
import shirtBlue from './img/shirt-blue.webp';
import shirtWine from './img/shirt-wine.webp';
import boots from './img/boots.webp';
import jeansIndigo from './img/jeans-indigo.webp';
import jeansBlack from './img/jeans-black.webp';
import jeansSand from './img/jeans-sand.webp';
import sneakerMidnight from './img/sneaker-midnight.webp';
import sneakerBeach from './img/sneaker-beach.webp';
import sneakerStreet from './img/sneaker-street.webp';
export const pics = { bomberSand, bomberTerra, bomberOlive, bomberNavy, denimIndigo, denimBlack, tee, shirtBlue, shirtWine, boots, jeansIndigo, jeansBlack, jeansSand, sneakerMidnight, sneakerBeach, sneakerStreet };

// Mahsulotlar. Narxlar demo uchun o‘ylab topilgan.
export const TELEGRAM = ''; // do‘kon username'i, masalan 'ohor_shop'. Bo‘sh bo‘lsa tugma demo xabarini ko‘rsatadi.
const J = ['S', 'M', 'L', 'XL'], F = ['40', '41', '42', '43', '44'];
export const products = {
  bomberSand:  { model: 'bomber', kind: 'outer', hex: '#c4b28e', name: 'Bomber kurtka', color: 'Qum rang', price: 690000, sizes: J, text: "Yengil, shamol o‘tkazmaydi. Oldi zanjirli, yengida cho‘ntagi bor." },
  bomberTerra: { model: 'bomber', kind: 'outer', hex: '#b8684a', name: 'Bomber kurtka', color: "G‘isht rang", price: 690000, sizes: J, text: "Yengil, shamol o‘tkazmaydi. Oldi zanjirli, yengida cho‘ntagi bor." },
  bomberOlive: { model: 'bomber', kind: 'outer', hex: '#4d5739', name: 'Bomber kurtka', color: 'Zaytun', price: 690000, sizes: J, text: "Yengil, shamol o‘tkazmaydi. Oldi zanjirli, yengida cho‘ntagi bor." },
  bomberNavy:  { model: 'bomber', kind: 'outer', hex: '#26355f', name: 'Bomber kurtka', color: "To‘q ko‘k", price: 690000, sizes: J, text: "Yengil, shamol o‘tkazmaydi. Oldi zanjirli, yengida cho‘ntagi bor." },
  denimIndigo: { model: 'denim', kind: 'outer', hex: '#28375c', name: 'Jinsi kurtka', color: 'Indigo', price: 840000, sizes: J, text: "Qalin jinsi, yoqasi chiyduxoba. Ichi astarli, kuzga mos." },
  denimBlack:  { model: 'denim', kind: 'outer', hex: '#2a2928', name: 'Jinsi kurtka', color: 'Qora', price: 840000, sizes: J, text: "Qalin jinsi, yoqasi chiyduxoba. Ichi astarli, kuzga mos." },
  tee:         { model: 'tee', kind: 'tops', hex: '#1d1d1d', name: 'Futbolka', color: 'Qora', price: 180000, sizes: J, text: "Zich paxta. Yuvganda cho‘zilmaydi, yoqasi shaklini saqlaydi." },
  shirtBlue:   { model: 'shirt', kind: 'tops', hex: '#4c6a86', name: "Ko‘ylak", color: "Ko‘k", price: 320000, sizes: J, text: "Yumshoq shambre mato, mayda naqshli. Yengi tirsakdan pastda." },
  shirtWine:   { model: 'shirt', kind: 'tops', hex: '#6e2433', name: "Ko‘ylak", color: 'Olcha rang', price: 320000, sizes: J, text: "Yumshoq shambre mato, mayda naqshli. Yengi tirsakdan pastda." },
  boots:       { model: 'boots', kind: 'feet', hex: '#4a2e22', name: 'Charm etik', color: 'Jigarrang', price: 1150000, sizes: F, text: "Bog‘ichli, tumshug‘i qo‘sh tikuvli. Qor va loyga chidaydi." },
  jeansIndigo: { model: 'jeans', kind: 'legs', hex: '#1f2b3d', name: 'Jinsi shim', color: 'To‘q ko‘k', price: 390000, sizes: J, text: "To‘g‘ri bichim, poychasi sal keng. Beshta cho‘ntakli." },
  jeansBlack: { model: 'jeans', kind: 'legs', hex: '#2d2c2d', name: 'Jinsi shim', color: 'Qora', price: 390000, sizes: J, text: "To‘g‘ri bichim, poychasi sal keng. Beshta cho‘ntakli." },
  jeansSand: { model: 'jeans', kind: 'legs', hex: '#b89c70', name: 'Jinsi shim', color: 'Qum rang', price: 390000, sizes: J, text: "To‘g‘ri bichim, poychasi sal keng. Beshta cho‘ntakli." },
  sneakerMidnight: { model: 'sneaker', kind: 'feet', hex: '#2a86bd', name: 'Krossovka', color: 'Ko‘k', price: 760000, sizes: F, text: "Kundalik yurish uchun yengil krossovka. To‘qima ustki qismi, qalin oq tagi bor." },
  sneakerBeach: { model: 'sneaker', kind: 'feet', hex: '#d8a9ab', name: 'Krossovka', color: 'Pushti', price: 760000, sizes: F, text: "Kundalik yurish uchun yengil krossovka. To‘qima ustki qismi, qalin oq tagi bor." },
  sneakerStreet: { model: 'sneaker', kind: 'feet', hex: '#38363a', name: 'Krossovka', color: 'Qora', price: 760000, sizes: F, text: "Kundalik yurish uchun yengil krossovka. To‘qima ustki qismi, qalin oq tagi bor." },
};
export const som = (n) => n.toString().replace(/\B(?=(\d{3})+$)/g, ' ') + " so‘m";
