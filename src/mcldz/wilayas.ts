export type WilayaRegion = 'Centre' | 'Est' | 'Ouest' | 'Sud';

export interface WilayaInfo {
  code: string;
  name: string;
  region: WilayaRegion;
  shippingFeeDzd: number;
}

export const WILAYAS_58: WilayaInfo[] = [
  { code: '01', name: 'Adrar', region: 'Sud', shippingFeeDzd: 1100 },
  { code: '02', name: 'Chlef', region: 'Centre', shippingFeeDzd: 550 },
  { code: '03', name: 'Laghouat', region: 'Sud', shippingFeeDzd: 850 },
  { code: '04', name: 'Oum El Bouaghi', region: 'Est', shippingFeeDzd: 650 },
  { code: '05', name: 'Batna', region: 'Est', shippingFeeDzd: 650 },
  { code: '06', name: 'Béjaïa', region: 'Centre', shippingFeeDzd: 550 },
  { code: '07', name: 'Biskra', region: 'Sud', shippingFeeDzd: 750 },
  { code: '08', name: 'Béchar', region: 'Sud', shippingFeeDzd: 950 },
  { code: '09', name: 'Blida', region: 'Centre', shippingFeeDzd: 400 },
  { code: '10', name: 'Bouira', region: 'Centre', shippingFeeDzd: 500 },
  { code: '11', name: 'Tamanrasset', region: 'Sud', shippingFeeDzd: 1300 },
  { code: '12', name: 'Tébessa', region: 'Est', shippingFeeDzd: 700 },
  { code: '13', name: 'Tlemcen', region: 'Ouest', shippingFeeDzd: 700 },
  { code: '14', name: 'Tiaret', region: 'Ouest', shippingFeeDzd: 650 },
  { code: '15', name: 'Tizi Ouzou', region: 'Centre', shippingFeeDzd: 500 },
  { code: '16', name: 'Alger', region: 'Centre', shippingFeeDzd: 400 },
  { code: '17', name: 'Djelfa', region: 'Sud', shippingFeeDzd: 750 },
  { code: '18', name: 'Jijel', region: 'Est', shippingFeeDzd: 600 },
  { code: '19', name: 'Sétif', region: 'Est', shippingFeeDzd: 600 },
  { code: '20', name: 'Saïda', region: 'Ouest', shippingFeeDzd: 700 },
  { code: '21', name: 'Skikda', region: 'Est', shippingFeeDzd: 650 },
  { code: '22', name: 'Sidi Bel Abbès', region: 'Ouest', shippingFeeDzd: 650 },
  { code: '23', name: 'Annaba', region: 'Est', shippingFeeDzd: 650 },
  { code: '24', name: 'Guelma', region: 'Est', shippingFeeDzd: 650 },
  { code: '25', name: 'Constantine', region: 'Est', shippingFeeDzd: 600 },
  { code: '26', name: 'Médéa', region: 'Centre', shippingFeeDzd: 500 },
  { code: '27', name: 'Mostaganem', region: 'Ouest', shippingFeeDzd: 650 },
  { code: '28', name: "M'Sila", region: 'Centre', shippingFeeDzd: 650 },
  { code: '29', name: 'Mascara', region: 'Ouest', shippingFeeDzd: 650 },
  { code: '30', name: 'Ouargla', region: 'Sud', shippingFeeDzd: 900 },
  { code: '31', name: 'Oran', region: 'Ouest', shippingFeeDzd: 600 },
  { code: '32', name: 'El Bayadh', region: 'Sud', shippingFeeDzd: 850 },
  { code: '33', name: 'Illizi', region: 'Sud', shippingFeeDzd: 1400 },
  { code: '34', name: 'Bordj Bou Arréridj', region: 'Est', shippingFeeDzd: 600 },
  { code: '35', name: 'Boumerdès', region: 'Centre', shippingFeeDzd: 450 },
  { code: '36', name: 'El Tarf', region: 'Est', shippingFeeDzd: 700 },
  { code: '37', name: 'Tindouf', region: 'Sud', shippingFeeDzd: 1400 },
  { code: '38', name: 'Tissemsilt', region: 'Ouest', shippingFeeDzd: 650 },
  { code: '39', name: 'El Oued', region: 'Sud', shippingFeeDzd: 850 },
  { code: '40', name: 'Khenchela', region: 'Est', shippingFeeDzd: 700 },
  { code: '41', name: 'Souk Ahras', region: 'Est', shippingFeeDzd: 700 },
  { code: '42', name: 'Tipaza', region: 'Centre', shippingFeeDzd: 450 },
  { code: '43', name: 'Mila', region: 'Est', shippingFeeDzd: 650 },
  { code: '44', name: 'Aïn Defla', region: 'Centre', shippingFeeDzd: 500 },
  { code: '45', name: 'Naâma', region: 'Sud', shippingFeeDzd: 900 },
  { code: '46', name: 'Aïn Témouchent', region: 'Ouest', shippingFeeDzd: 650 },
  { code: '47', name: 'Ghardaïa', region: 'Sud', shippingFeeDzd: 850 },
  { code: '48', name: 'Relizane', region: 'Ouest', shippingFeeDzd: 650 },
  { code: '49', name: 'Timimoun', region: 'Sud', shippingFeeDzd: 1200 },
  { code: '50', name: 'Bordj Badji Mokhtar', region: 'Sud', shippingFeeDzd: 1450 },
  { code: '51', name: 'Ouled Djellal', region: 'Sud', shippingFeeDzd: 850 },
  { code: '52', name: 'Béni Abbès', region: 'Sud', shippingFeeDzd: 1100 },
  { code: '53', name: 'In Salah', region: 'Sud', shippingFeeDzd: 1250 },
  { code: '54', name: 'In Guezzam', region: 'Sud', shippingFeeDzd: 1500 },
  { code: '55', name: 'Touggourt', region: 'Sud', shippingFeeDzd: 850 },
  { code: '56', name: 'Djanet', region: 'Sud', shippingFeeDzd: 1450 },
  { code: '57', name: "El M'Ghair", region: 'Sud', shippingFeeDzd: 850 },
  { code: '58', name: 'El Meniaa', region: 'Sud', shippingFeeDzd: 1000 },
];

export function findWilayaByName(rawName: string): WilayaInfo | undefined {
  const clean = rawName.trim().toLowerCase();
  if (!clean) return undefined;
  return WILAYAS_58.find(
    (w) =>
      w.name.toLowerCase() === clean ||
      `${w.code} — ${w.name}`.toLowerCase() === clean ||
      w.code === clean,
  );
}
