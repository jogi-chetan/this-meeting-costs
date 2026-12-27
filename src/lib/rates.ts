import type { Group } from './model';

// Explicit, illustrative starter inputs. NOT compensation or FX benchmarks.
export const countries = {
  US: { name: 'United States', currency: 'USD', locale: 'en-US', quick: 75 },
  IN: { name: 'India', currency: 'INR', locale: 'en-IN', quick: 1800 },
  GB: { name: 'United Kingdom', currency: 'GBP', locale: 'en-GB', quick: 60 },
  DE: { name: 'Germany', currency: 'EUR', locale: 'en-IE', quick: 65 },
  SG: { name: 'Singapore', currency: 'SGD', locale: 'en-SG', quick: 85 },
  AE: { name: 'United Arab Emirates', currency: 'AED', locale: 'en-AE', quick: 250 },
  CA: { name: 'Canada', currency: 'CAD', locale: 'en-CA', quick: 90 },
  AU: { name: 'Australia', currency: 'AUD', locale: 'en-AU', quick: 100 },
} as const;
export type Country = keyof typeof countries;
const countryOrder: Country[] = ['US','IN','GB','DE','SG','AE','CA','AU'];
type Role = { name: string; function: string; rates: Record<Country, number> };
const role = (name: string, fn: string, values: number[]): Role => ({
  name, function: fn, rates: Object.fromEntries(countryOrder.map((code,i) => [code, values[i]!])) as Record<Country,number>
});
export const roles = [
  role('CEO','Leadership',[350,9000,270,290,380,1100,420,450]),
  role('CFO','Leadership',[300,7500,230,250,320,900,360,390]),
  role('CTO','Leadership',[300,7500,230,250,320,900,360,390]),
  role('COO','Leadership',[275,7000,220,230,300,850,330,370]),
  role('CRO','Leadership',[300,7400,230,250,325,900,365,395]),
  role('SVP','Leadership',[250,6000,195,210,270,780,300,330]),
  role('VP','Leadership',[200,5000,160,175,220,650,245,270]),
  role('AVP','Leadership',[150,3750,120,130,165,475,180,200]),
  role('Director','Leadership',[125,3125,100,110,138,400,155,175]),
  role('Engineering Manager','Engineering',[140,3200,110,125,155,450,170,190]),
  role('Architect','Engineering',[145,3500,115,130,160,460,175,195]),
  role('Senior Developer','Engineering',[100,2500,80,90,110,325,125,140]),
  role('Developer','Engineering',[75,1875,60,65,83,240,90,100]),
  role('QA Engineer','Engineering',[60,1300,48,50,65,190,75,85]),
  role('DevOps Engineer','Engineering',[100,2400,80,85,110,310,120,135]),
  role('VP of Sales','Sales',[200,5000,160,175,220,650,245,270]),
  role('Sales Director','Sales',[150,3750,120,130,165,475,185,210]),
  role('Sales Manager','Sales',[125,3000,100,110,138,380,155,175]),
  role('Account Executive','Sales',[100,2500,80,85,110,320,125,140]),
  role('SDR','Sales',[45,950,35,40,50,150,55,65]),
  role('BDR','Sales',[50,1100,40,45,55,160,60,70]),
  role('Solutions Architect','Presales',[145,3500,115,130,160,460,175,195]),
  role('Solution Engineer','Presales',[125,3125,100,110,138,395,150,170]),
  role('Presales Consultant','Presales',[115,2800,90,100,125,360,140,160]),
  role('VP of Customer Success','Customer Success',[200,5000,160,175,220,650,245,270]),
  role('CS Director','Customer Success',[135,3150,105,120,150,425,165,185]),
  role('Customer Success Manager','Customer Success',[80,2000,64,70,88,250,95,110]),
  role('Technical Account Manager','Customer Success',[110,2750,88,95,120,350,135,150]),
  role('CPO','Product',[300,7500,230,250,320,900,360,390]),
  role('Product Director','Product',[150,3750,120,130,165,475,185,200]),
  role('Product Manager','Product',[115,2750,90,100,125,365,140,155]),
  role('Product Designer','Product',[85,2000,68,75,95,265,105,120]),
  role('Program Manager','Project Management',[120,2900,95,105,130,375,145,165]),
  role('Project Manager','Project Management',[100,2500,80,85,110,320,125,140]),
  role('Scrum Master','Project Management',[80,2000,65,70,90,250,100,110]),
  role('Business Analyst','Project Management',[70,1600,55,60,75,210,85,95]),
  role('Partner','Consulting',[300,7500,240,250,330,950,365,400]),
  role('Principal','Consulting',[220,5000,170,190,240,680,265,295]),
  role('Senior Consultant','Consulting',[150,3500,120,130,165,470,180,200]),
  role('Consultant','Consulting',[100,2400,80,85,110,315,125,140]),
  role('Analyst','Consulting',[65,1400,50,55,70,200,80,90]),
  role('CMO','Marketing',[275,7000,220,230,300,850,330,360]),
  role('Marketing Director','Marketing',[140,3300,110,125,155,450,170,190]),
  role('Marketing Manager','Marketing',[95,2200,75,80,105,300,115,130]),
  role('Specialist','Marketing',[65,1450,50,55,70,200,80,90]),
];
export const presets = {
  Engineering: [['VP',1], ['AVP',1], ['Developer',3], ['Project Manager',1]],
  Sales: [['VP of Sales',1], ['Account Executive',4], ['Solution Engineer',2], ['Customer Success Manager',3]],
  Leadership: [['CEO',1], ['VP',2], ['Director',2]],
} as const;
export type Preset = keyof typeof presets;
export const suggestedRate = (designation: string, country: Country) =>
  roles.find(r => r.name.toLowerCase() === designation.trim().toLowerCase())?.rates[country];
export function makePreset(preset: Preset, country: Country, nextId: () => number, rateFor = (name: string) => suggestedRate(name,country)) : Group[] {
  return presets[preset].map(([designation, count]) => ({
    id: nextId(), designation, count: String(count), rate: String(rateFor(designation) ?? '')
  }));
}
