import { PLAYERS } from '../src/data/players.js';

const byName = new Map();
for (const p of PLAYERS) {
  byName.set(p.name.toLowerCase(), new Set(p.criteria || p.tags || []));
}

console.log('Toplam oyuncu:', PLAYERS.length);
console.log('Örnek etiketler:', PLAYERS.slice(0, 3).map(p => ({ name: p.name, tags: p.criteria || p.tags })));

const mustExist = [
  'Gheorghe Hagi', 'Alex de Souza', 'Didier Drogba', 'Wesley Sneijder',
  'Thierry Henry', 'Dennis Bergkamp', 'Ronaldinho', 'Zinedine Zidane',
  'Samuel Eto\'o', 'Paolo Maldini', 'Andrea Pirlo', 'Kaká',
  'Cristiano Ronaldo', 'Lionel Messi', 'Neymar', 'Kylian Mbappé',
  'Arda Turan', 'Burak Yılmaz', 'Hakan Şükür', 'Sergen Yalçın',
  'Ricardo Quaresma', 'Pepe', 'Mesut Özil', 'Luka Modrić',
  'Eden Hazard', 'Frank Lampard', 'Steven Gerrard', 'Wayne Rooney',
  'Zlatan Ibrahimović', 'Karim Benzema', 'Robert Lewandowski', 'Erling Haaland'
];

const missing = mustExist.filter(name => !byName.has(name.toLowerCase()));
console.log(`\nKontrol edilen yıldız: ${mustExist.length} | Eksik: ${missing.length}`);
if (missing.length) console.log('Veri setinde hiç olmayanlar:', missing);
