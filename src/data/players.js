import { columnPool, managerPool } from './boardConfig.js'

const supportedCriteria = new Set([...columnPool, ...managerPool].map(({ id }) => id))
const p = (id, name, criteria) => ({ id, name, criteria: criteria.split(' ').filter((tag) => supportedCriteria.has(tag)) })

// Tags describe senior club / competition careers and direct club or national
// team coaching links. Keep criteria IDs aligned with boardConfig.js.
const rawPlayersData = [
  // Turkish football and crossovers
  p('arda_guler', 'Arda Güler', 'fenerbahce super_lig real_madrid la_liga champions_league carlo_ancelotti'),
  p('mesut_ozil', 'Mesut Özil', 'fenerbahce super_lig premier_league la_liga champions_league real_madrid arsene_wenger jose_mourinho'),
  p('ilkay_gundogan', 'İlkay Gündoğan', 'galatasaray barcelona premier_league super_lig la_liga champions_league pep_guardiola jurgen_klopp'),
  p('hakan_calhanoglu', 'Hakan Çalhanoğlu', 'champions_league fatih_terim'),
  p('arda_turan', 'Arda Turan', 'galatasaray super_lig la_liga champions_league barcelona fatih_terim'),
  p('burak_yilmaz', 'Burak Yılmaz', 'galatasaray besiktas super_lig champions_league fatih_terim senol_gunes'),
  p('cenk_tosun', 'Cenk Tosun', 'besiktas premier_league super_lig champions_league fatih_terim senol_gunes'),
  p('caglar_soyuncu', 'Çağlar Söyüncü', 'fenerbahce premier_league super_lig champions_league senol_gunes'),
  p('merih_demiral', 'Merih Demiral', 'super_lig champions_league senol_gunes'),
  p('ferdi_kadioglu', 'Ferdi Kadıoğlu', 'fenerbahce super_lig premier_league'),
  p('edin_dzeko', 'Edin Džeko', 'fenerbahce super_lig premier_league champions_league jose_mourinho'),
  p('dusan_tadic', 'Dušan Tadić', 'fenerbahce super_lig premier_league champions_league jose_mourinho'),
  p('fred', 'Fred', 'fenerbahce super_lig premier_league champions_league jose_mourinho'),
  p('sofyan_amrabat', 'Sofyan Amrabat', 'fenerbahce super_lig champions_league jose_mourinho'),
  p('allan_saint_maximin', 'Allan Saint-Maximin', 'fenerbahce super_lig premier_league jose_mourinho'),
  p('victor_osimhen', 'Victor Osimhen', 'galatasaray super_lig champions_league'),
  p('mauro_icardi', 'Mauro Icardi', 'galatasaray super_lig champions_league'),
  p('dries_mertens', 'Dries Mertens', 'galatasaray super_lig champions_league'),
  p('davinson_sanchez', 'Davinson Sánchez', 'galatasaray super_lig premier_league champions_league jose_mourinho'),
  p('hakim_ziyech', 'Hakim Ziyech', 'galatasaray super_lig premier_league champions_league'),
  p('michy_batshuayi', 'Michy Batshuayi', 'galatasaray fenerbahce super_lig premier_league la_liga champions_league'),
  p('rafa_silva', 'Rafa Silva', 'besiktas super_lig champions_league'),
  p('ciro_immobile', 'Ciro Immobile', 'besiktas super_lig champions_league'),
  p('gedson_fernandes', 'Gedson Fernandes', 'besiktas super_lig champions_league senol_gunes'),
  p('alex_oxlade_chamberlain', 'Alex Oxlade-Chamberlain', 'besiktas premier_league champions_league arsene_wenger jurgen_klopp'),
  p('arthur_masuaku', 'Arthur Masuaku', 'besiktas super_lig premier_league senol_gunes'),
  p('gabriel_paulista', 'Gabriel Paulista', 'besiktas super_lig premier_league la_liga champions_league'),
  p('vincent_aboubakar', 'Vincent Aboubakar', 'besiktas super_lig champions_league senol_gunes'),
  p('ricardo_quaresma', 'Ricardo Quaresma', 'besiktas super_lig la_liga champions_league senol_gunes'),
  p('pepe', 'Pepe', 'besiktas real_madrid la_liga champions_league jose_mourinho carlo_ancelotti'),
  p('guti', 'Guti', 'real_madrid la_liga champions_league'),
  p('roberto_carlos', 'Roberto Carlos', 'real_madrid la_liga champions_league'),
  p('nicolas_anelka', 'Nicolas Anelka', 'fenerbahce premier_league la_liga champions_league real_madrid arsene_wenger carlo_ancelotti'),
  p('robin_van_persie', 'Robin van Persie', 'fenerbahce premier_league champions_league arsene_wenger'),
  p('nani', 'Nani', 'fenerbahce premier_league super_lig champions_league'),
  p('dirk_kuyt', 'Dirk Kuyt', 'fenerbahce premier_league super_lig champions_league'),
  p('raul_meireles', 'Raul Meireles', 'fenerbahce premier_league super_lig champions_league'),
  p('emre_belozoglu', 'Emre Belözoğlu', 'galatasaray fenerbahce super_lig premier_league la_liga champions_league fatih_terim senol_gunes'),
  p('tugay_kerimoglu', 'Tugay Kerimoğlu', 'galatasaray super_lig premier_league fatih_terim'),
  p('hakan_sukur', 'Hakan Şükür', 'galatasaray super_lig premier_league champions_league fatih_terim'),
  p('rustu_recber', 'Rüştü Reçber', 'fenerbahce besiktas barcelona super_lig la_liga champions_league fatih_terim senol_gunes'),
  p('sergen_yalcin', 'Sergen Yalçın', 'besiktas galatasaray fenerbahce super_lig fatih_terim senol_gunes'),
  p('nihat_kahveci', 'Nihat Kahveci', 'besiktas la_liga super_lig champions_league senol_gunes'),
  p('tuncay_sanli', 'Tuncay Şanlı', 'fenerbahce super_lig premier_league senol_gunes'),
  p('nuri_sahin', 'Nuri Şahin', 'super_lig la_liga champions_league fatih_terim jurgen_klopp'),
  p('hamit_altintop', 'Hamit Altıntop', 'super_lig la_liga champions_league real_madrid fatih_terim jose_mourinho senol_gunes'),
  p('didier_drogba', 'Didier Drogba', 'galatasaray premier_league super_lig champions_league fatih_terim jose_mourinho carlo_ancelotti'),
  p('wesley_sneijder', 'Wesley Sneijder', 'galatasaray super_lig la_liga champions_league real_madrid jose_mourinho'),
  p('felipe_melo', 'Felipe Melo', 'galatasaray super_lig la_liga champions_league fatih_terim'),
  p('fernando_muslera', 'Fernando Muslera', 'galatasaray super_lig champions_league fatih_terim'),
  p('emmanuel_eboue', 'Emmanuel Eboué', 'galatasaray premier_league super_lig champions_league arsene_wenger fatih_terim'),
  p('lukas_podolski', 'Lukas Podolski', 'galatasaray premier_league super_lig champions_league arsene_wenger'),
  p('bafetimbi_gomis', 'Bafétimbi Gomis', 'galatasaray super_lig champions_league fatih_terim'),
  p('juan_mata', 'Juan Mata', 'galatasaray super_lig premier_league la_liga champions_league jose_mourinho'),
  p('wilfried_zaha', 'Wilfried Zaha', 'galatasaray super_lig premier_league'),
  p('tanguy_ndombele', 'Tanguy Ndombele', 'galatasaray super_lig premier_league champions_league jose_mourinho'),
  p('serge_aurier', 'Serge Aurier', 'galatasaray super_lig premier_league champions_league jose_mourinho'),
  p('oguzhan_ozyakup', 'Oğuzhan Özyakup', 'besiktas super_lig champions_league senol_gunes fatih_terim'),
  p('mohamed_elneny', 'Mohamed Elneny', 'besiktas premier_league super_lig champions_league arsene_wenger'),

  // Wenger, Guardiola and Premier League era
  p('cesc_fabregas', 'Cesc Fàbregas', 'arsene_wenger pep_guardiola premier_league la_liga champions_league barcelona jose_mourinho'),
  p('thierry_henry', 'Thierry Henry', 'arsene_wenger pep_guardiola premier_league la_liga champions_league barcelona'),
  p('dennis_bergkamp', 'Dennis Bergkamp', 'arsene_wenger premier_league champions_league'),
  p('patrick_vieira', 'Patrick Vieira', 'arsene_wenger premier_league champions_league'),
  p('alexis_sanchez', 'Alexis Sánchez', 'arsene_wenger premier_league champions_league'),
  p('aaron_ramsey', 'Aaron Ramsey', 'arsene_wenger premier_league champions_league'),
  p('olivier_giroud', 'Olivier Giroud', 'arsene_wenger premier_league champions_league'),
  p('theo_walcott', 'Theo Walcott', 'arsene_wenger premier_league champions_league'),
  p('santi_cazorla', 'Santi Cazorla', 'arsene_wenger premier_league la_liga champions_league'),
  p('mesut_ozil_arsenal', 'Mesut Özil', 'arsene_wenger real_madrid la_liga premier_league champions_league'),
  p('samir_nasri', 'Samir Nasri', 'arsene_wenger premier_league champions_league'),
  p('alexandre_song', 'Alex Song', 'arsene_wenger premier_league la_liga champions_league barcelona'),
  p('emmanuel_adebayor', 'Emmanuel Adebayor', 'arsene_wenger jose_mourinho premier_league la_liga champions_league real_madrid'),
  p('alex_oxlade_chamberlain_arsenal', 'Alex Oxlade-Chamberlain', 'arsene_wenger premier_league champions_league'),
  p('ilkay_gundogan_city', 'İlkay Gündoğan', 'pep_guardiola galatasaray premier_league super_lig champions_league'),
  p('fernando_reges', 'Fernando Reges', 'pep_guardiola galatasaray super_lig premier_league champions_league'),
  p('jason_denayer', 'Jason Denayer', 'pep_guardiola galatasaray super_lig premier_league champions_league'),
  p('angelino', 'Angeliño', 'pep_guardiola galatasaray super_lig champions_league'),
  p('leroy_sane', 'Leroy Sané', 'pep_guardiola galatasaray super_lig premier_league champions_league'),
  p('adriano_correia', 'Adriano Correia', 'pep_guardiola besiktas barcelona super_lig la_liga champions_league'),
  p('kevin_de_bruyne', 'Kevin De Bruyne', 'pep_guardiola premier_league champions_league'),
  p('erling_haaland', 'Erling Haaland', 'pep_guardiola premier_league champions_league'),
  p('sergio_aguero', 'Sergio Agüero', 'pep_guardiola premier_league champions_league'),
  p('bernardo_silva', 'Bernardo Silva', 'pep_guardiola premier_league champions_league'),
  p('rodri', 'Rodri', 'pep_guardiola premier_league la_liga champions_league'),
  p('raheem_sterling', 'Raheem Sterling', 'pep_guardiola premier_league champions_league'),
  p('riyad_mahrez', 'Riyad Mahrez', 'pep_guardiola premier_league champions_league'),
  p('kyle_walker', 'Kyle Walker', 'pep_guardiola premier_league champions_league'),
  p('joao_cancelo', 'João Cancelo', 'pep_guardiola premier_league la_liga champions_league'),
  p('ederson', 'Ederson', 'pep_guardiola premier_league champions_league'),
  p('phil_foden', 'Phil Foden', 'pep_guardiola premier_league champions_league'),
  p('david_silva', 'David Silva', 'pep_guardiola premier_league champions_league'),
  p('yaya_toure', 'Yaya Touré', 'pep_guardiola premier_league la_liga champions_league barcelona'),
  p('lionel_messi', 'Lionel Messi', 'pep_guardiola barcelona la_liga champions_league'),
  p('xavi', 'Xavi', 'pep_guardiola barcelona la_liga champions_league'),
  p('andres_iniesta', 'Andrés Iniesta', 'pep_guardiola barcelona la_liga champions_league'),
  p('sergio_busquets', 'Sergio Busquets', 'pep_guardiola barcelona la_liga champions_league'),
  p('gerard_pique', 'Gerard Piqué', 'pep_guardiola barcelona la_liga premier_league champions_league'),
  p('dani_alves', 'Dani Alves', 'pep_guardiola barcelona la_liga champions_league'),
  p('samuel_etoo', 'Samuel Eto\'o', 'pep_guardiola jose_mourinho barcelona la_liga premier_league champions_league'),
  p('zlatan_ibrahimovic', 'Zlatan Ibrahimović', 'pep_guardiola jose_mourinho barcelona la_liga champions_league'),
  p('pedro', 'Pedro', 'pep_guardiola barcelona la_liga champions_league'),
  p('david_villa', 'David Villa', 'pep_guardiola barcelona la_liga champions_league'),

  // Madrid, Barcelona and European competition crossovers
  p('toni_kroos', 'Toni Kroos', 'pep_guardiola carlo_ancelotti real_madrid la_liga champions_league'),
  p('luka_modric', 'Luka Modrić', 'jose_mourinho carlo_ancelotti real_madrid la_liga champions_league'),
  p('karim_benzema', 'Karim Benzema', 'jose_mourinho carlo_ancelotti real_madrid la_liga champions_league'),
  p('cristiano_ronaldo', 'Cristiano Ronaldo', 'real_madrid premier_league la_liga champions_league jose_mourinho carlo_ancelotti'),
  p('gareth_bale', 'Gareth Bale', 'real_madrid premier_league la_liga champions_league jose_mourinho carlo_ancelotti'),
  p('sergio_ramos', 'Sergio Ramos', 'real_madrid la_liga champions_league jose_mourinho carlo_ancelotti'),
  p('marcelo', 'Marcelo', 'real_madrid la_liga champions_league jose_mourinho carlo_ancelotti'),
  p('casemiro', 'Casemiro', 'real_madrid premier_league la_liga champions_league carlo_ancelotti'),
  p('vinicius_junior', 'Vinícius Júnior', 'real_madrid la_liga champions_league carlo_ancelotti'),
  p('jude_bellingham', 'Jude Bellingham', 'real_madrid la_liga champions_league carlo_ancelotti'),
  p('kylian_mbappe', 'Kylian Mbappé', 'real_madrid la_liga champions_league'),
  p('luis_suarez', 'Luis Suárez', 'barcelona la_liga premier_league champions_league'),
  p('ronaldinho', 'Ronaldinho', 'barcelona la_liga champions_league'),

  // Liverpool / Klopp and Premier League connections
  p('mohamed_salah', 'Mohamed Salah', 'jurgen_klopp premier_league champions_league'),
  p('sadio_mane', 'Sadio Mané', 'jurgen_klopp premier_league champions_league'),
  p('roberto_firmino', 'Roberto Firmino', 'jurgen_klopp premier_league champions_league'),
  p('virgil_van_dijk', 'Virgil van Dijk', 'jurgen_klopp premier_league champions_league'),
  p('trent_alexander_arnold', 'Trent Alexander-Arnold', 'jurgen_klopp premier_league champions_league'),
  p('alisson', 'Alisson', 'jurgen_klopp premier_league champions_league'),
  p('xherdan_shaqiri', 'Xherdan Shaqiri', 'jurgen_klopp premier_league champions_league'),
  p('divock_origi', 'Divock Origi', 'jurgen_klopp premier_league champions_league'),
  p('loris_karius', 'Loris Karius', 'jurgen_klopp premier_league champions_league'),
  p('jordan_henderson', 'Jordan Henderson', 'jurgen_klopp premier_league champions_league'),
  p('fabinho', 'Fabinho', 'jurgen_klopp premier_league champions_league'),
  p('james_milner', 'James Milner', 'jurgen_klopp premier_league champions_league'),
  p('sadio_mane_salzburg', 'Sadio Mané', 'jurgen_klopp premier_league champions_league'),
  p('robert_lewandowski', 'Robert Lewandowski', 'jurgen_klopp carlo_ancelotti champions_league'),
  p('mats_hummels', 'Mats Hummels', 'jurgen_klopp champions_league'),
  p('marco_reus', 'Marco Reus', 'jurgen_klopp champions_league'),
  p('mario_gotze', 'Mario Götze', 'jurgen_klopp champions_league'),
  p('shinji_kagawa', 'Shinji Kagawa', 'jurgen_klopp besiktas super_lig premier_league champions_league'),

  // Mourinho, Ancelotti and Turkish national team links
  p('frank_lampard', 'Frank Lampard', 'jose_mourinho premier_league champions_league'),
  p('didier_drogba_chelsea', 'Didier Drogba', 'jose_mourinho premier_league champions_league'),
  p('john_terry', 'John Terry', 'jose_mourinho premier_league champions_league'),
  p('wayne_rooney', 'Wayne Rooney', 'jose_mourinho premier_league champions_league'),
  p('eden_hazard', 'Eden Hazard', 'jose_mourinho premier_league la_liga champions_league real_madrid'),
  p('xabi_alonso', 'Xabi Alonso', 'carlo_ancelotti real_madrid la_liga champions_league premier_league'),
  p('andrea_pirlo', 'Andrea Pirlo', 'carlo_ancelotti champions_league'),
  p('james_rodriguez', 'James Rodríguez', 'carlo_ancelotti real_madrid la_liga premier_league champions_league'),
  p('david_beckham', 'David Beckham', 'real_madrid la_liga premier_league champions_league'),
  p('marco_materazzi', 'Marco Materazzi', 'jose_mourinho champions_league'),
  p('oguzhan_ozyakup_nt', 'Oğuzhan Özyakup', 'fatih_terim senol_gunes besiktas super_lig champions_league'),
  p('gokhan_tore', 'Gökhan Töre', 'fatih_terim senol_gunes besiktas super_lig premier_league'),
  p('caner_erkin', 'Caner Erkin', 'fatih_terim senol_gunes besiktas fenerbahce super_lig champions_league'),
  p('selcuk_inan', 'Selçuk İnan', 'fatih_terim galatasaray super_lig champions_league'),
  p('hakan_sukur_nt', 'Hakan Şükür', 'fatih_terim galatasaray super_lig premier_league champions_league'),
  p('nuri_sahin_nt', 'Nuri Şahin', 'fatih_terim super_lig premier_league la_liga real_madrid champions_league jurgen_klopp'),
  p('arjen_robben', 'Arjen Robben', 'pep_guardiola jose_mourinho carlo_ancelotti real_madrid premier_league la_liga champions_league'),
  p('xabi_alonso', 'Xabi Alonso', 'pep_guardiola jose_mourinho carlo_ancelotti real_madrid premier_league la_liga champions_league'),
  p('angel_di_maria', 'Ángel Di María', 'jose_mourinho carlo_ancelotti real_madrid premier_league la_liga champions_league'),
  p('iker_casillas', 'Iker Casillas', 'jose_mourinho carlo_ancelotti real_madrid la_liga champions_league'),
  p('fabio_coentrao', 'Fábio Coentrão', 'jose_mourinho carlo_ancelotti real_madrid la_liga champions_league'),
  p('raphael_varane', 'Raphaël Varane', 'jose_mourinho carlo_ancelotti real_madrid premier_league la_liga champions_league'),
  p('sami_khedira', 'Sami Khedira', 'jose_mourinho carlo_ancelotti real_madrid la_liga champions_league'),
  p('alvaro_arbeloa', 'Álvaro Arbeloa', 'jose_mourinho carlo_ancelotti real_madrid premier_league la_liga champions_league'),
  p('fernando_torres', 'Fernando Torres', 'jose_mourinho premier_league la_liga champions_league'),
  p('philippe_coutinho', 'Philippe Coutinho', 'jurgen_klopp barcelona premier_league la_liga champions_league'),
  p('thiago_alcantara', 'Thiago Alcântara', 'pep_guardiola jurgen_klopp carlo_ancelotti barcelona premier_league la_liga champions_league'),
  p('emre_can', 'Emre Can', 'jurgen_klopp premier_league champions_league'),
  p('okan_buruk', 'Okan Buruk', 'fatih_terim galatasaray super_lig champions_league'),
  p('bulent_korkmaz', 'Bülent Korkmaz', 'fatih_terim galatasaray super_lig champions_league'),
  p('hasan_sas', 'Hasan Şaş', 'fatih_terim galatasaray super_lig champions_league'),
  p('umit_davala', 'Ümit Davala', 'fatih_terim galatasaray super_lig champions_league'),
  p('hakan_balta', 'Hakan Balta', 'fatih_terim galatasaray super_lig champions_league'),
  p('sabri_sarioglu', 'Sabri Sarıoğlu', 'fatih_terim galatasaray super_lig champions_league'),
  p('semih_kaya', 'Semih Kaya', 'fatih_terim galatasaray super_lig champions_league'),
  p('umut_bulut', 'Umut Bulut', 'fatih_terim galatasaray super_lig champions_league'),
  p('gokhan_gonul', 'Gökhan Gönül', 'senol_gunes besiktas fenerbahce super_lig champions_league'),
  p('necip_uysal', 'Necip Uysal', 'senol_gunes besiktas super_lig champions_league'),
  p('atiba_hutchinson', 'Atiba Hutchinson', 'senol_gunes besiktas super_lig champions_league'),
  p('talisca', 'Talisca', 'senol_gunes besiktas super_lig champions_league'),
  p('ryan_babel', 'Ryan Babel', 'senol_gunes besiktas galatasaray super_lig premier_league champions_league'),
  p('demba_ba', 'Demba Ba', 'jose_mourinho besiktas super_lig premier_league champions_league'),
]

const normalizeName = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ıİ]/g, 'i').replace(/[şŞ]/g, 's').replace(/[ğĞ]/g, 'g').replace(/[üÜ]/g, 'u').replace(/[öÖ]/g, 'o').replace(/[çÇ]/g, 'c').replace(/[ćĆ]/g, 'c').replace(/[šŠ]/g, 's').replace(/[éÉ]/g, 'e').replace(/[áÁ]/g, 'a').replace(/[óÓ]/g, 'o').toLowerCase().replace(/[^a-z0-9]/g, '')
const slug = (name) => normalizeName(name).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
const addGroup = (criteria, names) => names.split('|').map((name) => name.trim()).filter(Boolean).forEach((name) => rawPlayersData.push(p(slug(name), name, criteria)))

// Additional cross-era players grouped by documented nationality, competition,
// clubs and managers. The existing entries above retain their more granular tags.
addGroup('brazil', 'Ronaldo Nazário|Roberto Carlos|Kaká|Cafu|Rivaldo|Marcelo|Casemiro|Vinícius Júnior|Rodrygo|Endrick')
addGroup('france', 'Zinedine Zidane|Karim Benzema|Raphaël Varane|Aurélien Tchouaméni|Eduardo Camavinga|Kylian Mbappé')
addGroup('argentina', 'Ángel Di María|Lionel Messi|Julián Álvarez|Rodrigo De Paul')
addGroup('premier_league arsenal arsene_wenger', 'Robert Pires|Ashley Cole|Sol Campbell|Dennis Bergkamp|Patrick Vieira|Thierry Henry|Cesc Fàbregas|Robin van Persie|Alexis Sánchez|Aaron Ramsey|Olivier Giroud|Theo Walcott|Santi Cazorla|Samir Nasri|Alex Song|Emmanuel Adebayor')
addGroup('premier_league chelsea', 'Didier Drogba|Claude Makélélé|Frank Lampard|John Terry|Ashley Cole|Eden Hazard|Cesc Fàbregas|Nicolas Anelka|Ricardo Quaresma|Petr Čech|Michael Essien|Florent Malouda|Salomon Kalou|Joe Cole|Branislav Ivanović|Nemanja Matić|Diego Costa|Willian|Oscar|Pedro|Juan Mata|N\u0027Golo Kanté|Jorginho|Mason Mount|Reece James|Cole Palmer|Enzo Fernández|Moisés Caicedo|Nicolas Jackson|Christopher Nkunku')
addGroup('premier_league', 'David Beckham|Wayne Rooney|Rio Ferdinand|Paul Scholes|Ryan Giggs|Nemanja Vidić|Patrice Evra|Edwin van der Sar|Carlos Tévez|Michael Carrick|Cristiano Ronaldo|Gary Neville|Peter Schmeichel|Roy Keane|Dimitar Berbatov|Robin van Persie|Bruno Fernandes|Marcus Rashford|Casemiro|Lisandro Martínez|Matthijs de Ligt|Mohamed Salah|Sadio Mané|Roberto Firmino|Virgil van Dijk|Trent Alexander-Arnold|Alexis Mac Allister|Dominik Szoboszlai|Luis Díaz|Darwin Núñez|Steven Gerrard|Xabi Alonso|Fernando Torres|Javier Mascherano|Jamie Carragher|Jordan Henderson|Fabinho|James Milner|Gareth Bale|Luka Modrić|Son Heung-min|Harry Kane|Erling Haaland|Kevin De Bruyne|Yaya Touré|David Silva|Vincent Kompany|Rodri|Phil Foden|Bukayo Saka|Declan Rice|Martin Ødegaard|William Saliba|Raheem Sterling|Riyad Mahrez|Kyle Walker|João Cancelo|Ederson|Bernardo Silva|Sergio Agüero|Petr Čech')
addGroup('la_liga champions_league barcelona', 'Luís Figo|Carles Puyol|Andrés Iniesta|Xavi Hernández|Sergio Busquets|Gerard Piqué|Dani Alves|Jordi Alba|Pedro Rodríguez|David Villa|Samuel Eto\u0027o|Ronaldinho|Neymar|Luis Suárez|Ivan Rakitić|Arturo Vidal|Raphinha|Pedri|Gavi|Jules Koundé|Ronald Araújo|Dani Olmo|Pau Cubarsí|Lamine Yamal|Robert Lewandowski|Antoine Griezmann|Ousmane Dembélé|Rivaldo|Thierry Henry|Zlatan Ibrahimović|Javier Mascherano|Marc-André ter Stegen|Éric Abidal|Yaya Touré|Cesc Fàbregas|Philippe Coutinho|Adriano Correia')
addGroup('la_liga champions_league real_madrid', 'Raúl González|Iker Casillas|Sergio Ramos|Pepe|Toni Kroos|Luka Modrić|Karim Benzema|Gareth Bale|Marcelo|Cristiano Ronaldo|Ángel Di María|Mesut Özil|Xabi Alonso|Casemiro|Vinícius Júnior|Jude Bellingham|Thibaut Courtois|Antonio Rüdiger|Federico Valverde|Eduardo Camavinga|Aurélien Tchouaméni|Rodrygo|Endrick|David Beckham|Roberto Carlos|Ronaldo Nazário|Zinedine Zidane|Guti|Fernando Hierro|Fabio Cannavaro|Claude Makélélé|Álvaro Morata|Isco|Marco Asensio|Raphaël Varane|Keylor Navas|Álvaro Arbeloa')
addGroup('serie_a', 'Paolo Maldini|Andrea Pirlo|Gianluigi Buffon|Alessandro Del Piero|Francesco Totti|Pavel Nedvěd|Clarence Seedorf|Filippo Inzaghi|Andriy Shevchenko|Hernán Crespo|Gabriel Batistuta|Javier Zanetti|Esteban Cambiasso|Diego Milito|Adriano|Maicon|Júlio César|Ronaldo Nazário|Cafu|Kaká|Rivaldo|Zlatan Ibrahimović|Thiago Silva|Ronaldinho|Marco Materazzi|Gennaro Gattuso|Alessandro Nesta|Giorgio Chiellini|Leonardo Bonucci|Gonzalo Higuaín|Carlos Tévez|Arturo Vidal|Álvaro Morata|Cristiano Ronaldo|Lautaro Martínez|Nicolò Barella|Alessandro Bastoni|Federico Dimarco|Marcus Thuram|Yann Sommer|Rafael Leão|Theo Hernández|Mike Maignan|Christian Pulisic|Tammy Abraham|Dušan Vlahović|Teun Koopmeiners|Gleison Bremer|Edin Džeko|Romelu Lukaku|Paulo Dybala|Victor Osimhen|Khvicha Kvaratskhelia|Ciro Immobile|Sergej Milinković-Savić|Gianluigi Donnarumma|Gianluca Vialli|Roberto Baggio|Fabio Cannavaro|Lilian Thuram|Patrick Vieira|Zinedine Zidane|David Trezeguet')
addGroup('bundesliga champions_league bayern_munich', 'Arjen Robben|Franck Ribéry|Thomas Müller|Manuel Neuer|Philipp Lahm|Bastian Schweinsteiger|Robert Lewandowski|David Alaba|Joshua Kimmich|Mats Hummels|Toni Kroos|Mario Götze|Kingsley Coman|Serge Gnabry|Leroy Sané|Alphonso Davies|Kim Min-jae|Dayot Upamecano|Harry Kane|Jamal Musiala|Michael Ballack|Oliver Kahn|Bixente Lizarazu|Lothar Matthäus|Stefan Effenberg|Roy Makaay|Luca Toni|Miroslav Klose|Douglas Costa|Thiago Alcântara|Xabi Alonso|Sadio Mané|Eric Maxim Choupo-Moting|Sven Ulreich|Leon Goretzka|Jérôme Boateng|Mehdi Benatia|Rafinha|Zé Roberto|Willy Sagnol|Hasan Salihamidzic')
addGroup('serie_a champions_league inter', 'Javier Zanetti|Esteban Cambiasso|Diego Milito|Adriano|Maicon|Júlio César|Wesley Sneijder|Samuel Eto\u0027o|Zlatan Ibrahimović|Lautaro Martínez|Nicolò Barella|Alessandro Bastoni|Federico Dimarco|Marcus Thuram|Yann Sommer|Romelu Lukaku|Christian Eriksen|Ivan Perišić|Mauro Icardi|Ronaldo Nazário|Roberto Carlos|Clarence Seedorf|Hernán Crespo|Patrick Vieira|Luis Figo|Dejan Stanković|Marco Materazzi|Thiago Motta|Achraf Hakimi|Edin Džeko|Hakan Çalhanoğlu')
addGroup('serie_a champions_league ac_milan', 'Paolo Maldini|Andrea Pirlo|Clarence Seedorf|Filippo Inzaghi|Andriy Shevchenko|Kaká|Cafu|Rivaldo|Ronaldo Nazário|Zlatan Ibrahimović|Ronaldinho|Thiago Silva|Alessandro Nesta|Gennaro Gattuso|Massimo Ambrosini|Dida|Rui Costa|Hernán Crespo|David Beckham|Robinho|Mario Balotelli|Olivier Giroud|Rafael Leão|Theo Hernández|Mike Maignan|Christian Pulisic|Alvaro Morata|Tammy Abraham|Alexis Saelemaekers|Sandro Tonali|Fikayo Tomori|Simon Kjær|Franck Kessié|Pierre-Emerick Aubameyang|Zvonimir Boban|George Weah')
addGroup('serie_a champions_league juventus', 'Gianluigi Buffon|Alessandro Del Piero|Pavel Nedvěd|Zinedine Zidane|David Trezeguet|Edgar Davids|Lilian Thuram|Fabio Cannavaro|Andrea Pirlo|Giorgio Chiellini|Leonardo Bonucci|Arturo Vidal|Carlos Tévez|Álvaro Morata|Cristiano Ronaldo|Paulo Dybala|Federico Chiesa|Dušan Vlahović|Teun Koopmeiners|Gleison Bremer|Wojciech Szczęsny|Claudio Marchisio|Gianluca Zambrotta|Patrick Vieira|Zlatan Ibrahimović|Michael Laudrup|Roberto Baggio|Filippo Inzaghi|Dani Alves|Sami Khedira|Mario Mandžukić|Juan Cuadrado|Adrien Rabiot|Weston McKennie|Kenan Yıldız|Thiago Motta')
addGroup('champions_league psg', 'Zlatan Ibrahimović|Thiago Silva|Marco Verratti|Marquinhos|Edinson Cavani|Neymar|Kylian Mbappé|Ángel Di María|Ousmane Dembélé|Achraf Hakimi|Vitinha|Bradley Barcola|Warren Zaïre-Emery|Gianluigi Donnarumma|David Beckham|Ronaldinho|Claude Makélélé|George Weah|Nicolas Anelka|Dani Alves|Lionel Messi|Sergio Ramos|Keylor Navas|Javier Pastore|Thiago Motta|Blaise Matuidi|Presnel Kimpembe|Kingsley Coman|Mamadou Sakho|Lucas Moura|Ezequiel Lavezzi|Kylian Mbappé|Randal Kolo Muani|Fabián Ruiz|Nuno Mendes|Gonçalo Ramos')
addGroup('super_lig', 'Okan Buruk|Gheorghe Hagi|Alex de Souza|Fernando Muslera|Felipe Melo|Bafétimbi Gomis|Ryan Babel|Talisca|Burak Yılmaz|Selçuk İnan|Hakan Çalhanoğlu|Arda Turan|Emre Belözoğlu|Sergen Yalçın|Nihat Kahveci|Tuncay Şanlı|Rüştü Reçber|Tugay Kerimoğlu|Hasan Şaş|Ümit Davala|Bülent Korkmaz|Ergün Penbe|Hakan Şükür|Gökhan Gönül|Caner Erkin|Volkan Demirel|Nuri Şahin|Hamit Altıntop|Yunus Akgün|Kerem Aktürkoğlu|Abdülkerim Bardakcı|Barış Alper Yılmaz|Victor Osimhen|Mauro Icardi|Dries Mertens|Davinson Sánchez|Lucas Torreira|Gabriel Sara|Roland Sallai|İsmail Jakobs|Semih Kaya|Sabri Sarıoğlu|Hakan Balta|Umut Bulut|Mert Günok|Oğuzhan Özyakup|Necip Uysal|Atiba Hutchinson|Gökhan Töre|Semih Kılıçsoy|Gedson Fernandes|Ernest Muçi|Vincent Aboubakar|Demba Ba|Ricardo Quaresma|Rafa Silva|Ciro Immobile|Tuncay Şanlı|Ümit Karan|Arda Güler|Kenan Yıldız|Ferdi Kadıoğlu|Çağlar Söyüncü|Merih Demiral|İrfan Can Kahveci|İsmail Yüksek|Mert Müldür|Cengiz Ünder|Edin Džeko|Dušan Tadić|Fred|Sebastian Szymański|Youssef En-Nesyri|Sofyan Amrabat|Allan Saint-Maximin|Dominik Livaković|Mesut Özil|Nicolas Anelka|Mateja Kežman|Diego Lugano|Deivid|Moussa Sow|Dirk Kuyt|Raul Meireles|Bruno Alves|Nani')
addGroup('turkiye', 'Arda Güler|Kenan Yıldız|Hakan Çalhanoğlu|Çağlar Söyüncü|Merih Demiral|Ferdi Kadıoğlu|İrfan Can Kahveci|İsmail Yüksek|Mert Müldür|Cengiz Ünder|Barış Alper Yılmaz|Yunus Akgün|Kerem Aktürkoğlu|Orkun Kökçü|Semih Kılıçsoy|Abdülkerim Bardakcı|Oğuzhan Özyakup|Selçuk İnan|Nuri Şahin|Hamit Altıntop|Emre Belözoğlu|Tugay Kerimoğlu|Rüştü Reçber|Volkan Demirel|Gökhan Gönül|Caner Erkin|Tuncay Şanlı|Nihat Kahveci|Hakan Şükür|Sergen Yalçın|Okan Buruk|Hasan Şaş|Bülent Korkmaz|Ergün Penbe|Ümit Davala|Burak Yılmaz')
addGroup('brazil', 'Alisson Becker|Ederson|Roberto Firmino|Gabriel Jesus|Gabriel Martinelli|Richarlison|Thiago Silva|Willian|Oscar|Fernandinho|Fabinho|Douglas Luiz|Raphinha|Antony|Casemiro|Fred|Bruno Guimarães|Lucas Paquetá|João Gomes|Andreas Pereira|Gabriel Magalhães|Éder Militão|Marquinhos|Dani Alves|Neymar|Kaká|Ronaldinho|Rivaldo|Cafu|Roberto Carlos|Adriano|Júlio César|Maicon|Juninho Pernambucano|Gilberto Silva|Dida|Lucio|Zico|Romário|Ronaldo Nazário')
addGroup('france', 'Patrick Vieira|Thierry Henry|Robert Pires|Nicolas Anelka|Claude Makélélé|Olivier Giroud|N\u0027Golo Kanté|Paul Pogba|Eric Cantona|Didier Deschamps|Laurent Blanc|Marcel Desailly|Lilian Thuram|David Trezeguet|Franck Ribéry|Karim Benzema|Antoine Griezmann|Kylian Mbappé|Raphaël Varane|Eduardo Camavinga|Aurélien Tchouaméni|Jules Koundé|Ousmane Dembélé|William Saliba|Ibrahima Konaté|Christopher Nkunku|Bacary Sagna|Patrice Evra|Louis Saha|Sylvain Wiltord|Moussa Sissoko|Sadio Mané|Yaya Touré|Kolo Touré|Riyad Mahrez|Eric Abidal|Kingsley Coman|Mike Maignan')
addGroup('argentina', 'Lionel Messi|Julián Álvarez|Sergio Agüero|Carlos Tévez|Ángel Di María|Javier Mascherano|Hernán Crespo|Gabriel Batistuta|Diego Maradona|Pablo Zabaleta|Emiliano Martínez|Enzo Fernández|Alexis Mac Allister|Lisandro Martínez|Alejandro Garnacho|Nicolás Otamendi|Rodrigo De Paul|Lautaro Martínez|Paulo Dybala|Mauro Icardi|Gonzalo Higuaín|Juan Sebastián Verón|Javier Zanetti|Esteban Cambiasso|Diego Milito|Walter Samuel|Pablo Aimar|Javier Saviola|Ángel Correa|Giovani Lo Celso|Leandro Paredes|Nicolás Tagliafico|Cristian Romero|Marcos Rojo|Gabriel Heinze')
addGroup('brazil', 'Vinícius Júnior|Rodrygo|Endrick|Raphinha|Ronaldinho|Neymar|Dani Alves|Marcelo|Casemiro|Roberto Carlos|Ronaldo Nazário|Rivaldo|Cafu|Adriano|Kaká|Éder Militão|Sávio|Giovani|Renato|Sylvinho|Júlio Baptista|Diego Ribas|Philippe Coutinho|Arthur Melo|Douglas|Paulinho|Willian José|Malcom|Luizão|Dida|Belletti|Ramires|Robinho|Raphinha')
addGroup('bundesliga champions_league borussia_dortmund', 'Marco Reus|Mats Hummels|Robert Lewandowski|Mario Götze|Shinji Kagawa|Jude Bellingham|Erling Haaland|Jadon Sancho|Ousmane Dembélé|Pierre-Emerick Aubameyang|Ilkay Gündoğan|Henrikh Mkhitaryan|Christian Pulisic|Sokratis Papastathopoulos|Raphaël Guerreiro|Thomas Meunier|Karim Adeyemi|Julian Brandt|Nuri Şahin|Łukasz Piszczek|Neven Subotić|Roman Weidenfeller|Kevin Großkreutz|Felipe Santana|Ivan Perišić|Axel Witsel|Mario Mandžukić')
addGroup('premier_league chelsea', 'Reece James|Cole Palmer|Mason Mount|John Terry|Frank Lampard|Didier Drogba|Eden Hazard|Petr Čech|Michael Essien|Claude Makélélé|N\u0027Golo Kanté|Enzo Fernández|Moisés Caicedo|Nicolas Jackson|Christopher Nkunku|Thiago Silva|Willian|Oscar|Juan Mata|Pedro Rodríguez|Olivier Giroud|Kai Havertz|Ramires|David Luiz|Branislav Ivanović|Ashley Cole|Ricardo Carvalho|Joe Cole|Arjen Robben|Salomon Kalou|Florent Malouda|César Azpilicueta|Diego Costa|Nemanja Matić|Timo Werner|Jorginho|Ruben Loftus-Cheek|Andriy Shevchenko|Fernando Torres|Samuel Eto\u0027o|Alexandre Pato')
addGroup('premier_league', 'Harry Kane|Son Heung-min|Gareth Bale|Luka Modrić|Dimitar Berbatov|Robbie Keane|Ledley King|Michael Carrick|David Ginola|Teddy Sheringham|Christian Eriksen|Dele Alli|James Maddison|Richarlison|Pedro Porro|Virgil van Dijk|Sadio Mané|Mohamed Salah|Luis Díaz|Darwin Núñez|Alexis Mac Allister|Dominik Szoboszlai|Trent Alexander-Arnold|Steven Gerrard|Fernando Torres|Xabi Alonso|Javier Mascherano|Robbie Fowler|Michael Owen|Jamie Carragher|Jordan Henderson|Roberto Firmino|Andy Robertson|Thiago Alcântara|Wayne Rooney|Cristiano Ronaldo|David Beckham|Ryan Giggs|Paul Scholes|Eric Cantona|Roy Keane|Rio Ferdinand|Nemanja Vidić|Patrice Evra|Edwin van der Sar|Bruno Fernandes|Marcus Rashford|Bukayo Saka|Declan Rice|Martin Ødegaard|William Saliba|Cesc Fàbregas|Thierry Henry|Dennis Bergkamp|Patrick Vieira|Robert Pires|Ashley Cole|Sol Campbell|Robin van Persie|Alexis Sánchez|Aaron Ramsey|Olivier Giroud|Theo Walcott|Santi Cazorla|Samir Nasri|Kevin De Bruyne|Erling Haaland|Sergio Agüero|Bernardo Silva|Rodri|Raheem Sterling|Riyad Mahrez|Kyle Walker|João Cancelo|Ederson|Phil Foden|Yaya Touré|David Silva|Vincent Kompany|Petr Čech|John Terry|Frank Lampard|Didier Drogba|Eden Hazard|Cole Palmer|Reece James|N\u0027Golo Kanté|Claude Makélélé|Michael Essien|Mason Mount|Enzo Fernández|Moisés Caicedo')

addGroup('real_madrid la_liga champions_league zinedine_zidane', 'Karim Benzema|Cristiano Ronaldo|Sergio Ramos|Marcelo|Luka Modrić|Toni Kroos|Casemiro|Raphaël Varane|Gareth Bale|Isco|Dani Carvajal|Keylor Navas|Ángel Di María|Mesut Özil|Pepe|Xabi Alonso|James Rodríguez|Álvaro Morata|Nacho Fernández|Lucas Vázquez|Marco Asensio|Federico Valverde|Vinícius Júnior|Rodrygo|Thibaut Courtois|Eden Hazard')
addGroup('la_liga champions_league diego_simeone', 'Antoine Griezmann|Julián Álvarez|Jan Oblak|Koke|Rodrigo De Paul|Alexander Sørloth|Fernando Torres|Diego Costa|Diego Godín|Gabi Fernández|Saúl Ñíguez|Yannick Carrasco|Ángel Correa|José Giménez|Thomas Partey|João Félix|Mario Mandžukić|Arda Turan|David Villa|Radamel Falcao|Tiago Mendes|Juanfran Torres|Stefan Savić|Marcos Llorente|Luis Suárez|Geoffrey Kondogbia')
addGroup('besiktas super_lig sergen_yalcin', 'Mert Günok|Ersin Destanoğlu|Domagoj Vida|Valentin Rosier|Rıdvan Yılmaz|Atiba Hutchinson|Josef de Souza|Dorukhan Toköz|Rachid Ghezzal|Cyle Larin|Vincent Aboubakar|Necip Uysal|Oğuzhan Özyakup|Cenk Tosun|Kevin N’Koudou|Ajdin Hasić|Gökhan Töre|Fabrice N’Sakala|Welinton|Francisco Montero|Michy Batshuayi|Miralem Pjanić|Adem Ljajić|Alex Teixeira|Bernard Mensah')
addGroup('galatasaray super_lig okan_buruk', 'Fernando Muslera|Mauro Icardi|Dries Mertens|Lucas Torreira|Davinson Sánchez|Hakim Ziyech|Wilfried Zaha|Kerem Aktürkoğlu|Barış Alper Yılmaz|Yunus Akgün|Abdülkerim Bardakcı|Victor Osimhen|Gabriel Sara|Roland Sallai|Ismail Jakobs|Sacha Boey|Victor Nelsson|Kaan Ayhan|Berkan Kutlu|Kerem Demirbay|Tete|Sérgio Oliveira|Bafétimbi Gomis|Ryan Babel')
addGroup('sergen_yalcin besiktas super_lig premier_league bundesliga champions_league chelsea fenerbahce galatasaray la_liga', 'Michy Batshuayi')
addGroup('sergen_yalcin besiktas super_lig barcelona la_liga juventus serie_a champions_league', 'Miralem Pjanić')
addGroup('sergen_yalcin besiktas super_lig premier_league champions_league', 'Rachid Ghezzal')
addGroup('sergen_yalcin besiktas super_lig champions_league', 'Vincent Aboubakar|Domagoj Vida|Atiba Hutchinson')
addGroup('sergen_yalcin besiktas super_lig fenerbahce brazil', 'Josef de Souza')
addGroup('sergen_yalcin besiktas super_lig premier_league champions_league turkiye', 'Cenk Tosun')
addGroup('sergen_yalcin besiktas super_lig serie_a inter', 'Adem Ljajić')
addGroup('sergen_yalcin besiktas super_lig premier_league', 'Georges-Kévin N’Koudou')
addGroup('sergen_yalcin besiktas super_lig france la_liga', 'Valentin Rosier')
addGroup('sergen_yalcin besiktas super_lig france', 'Fabrice N’Sakala')
addGroup('sergen_yalcin besiktas super_lig brazil', 'Welinton|Alex Teixeira')
addGroup('sergen_yalcin besiktas super_lig la_liga diego_simeone champions_league', 'Francisco Montero')
addGroup('sergen_yalcin besiktas super_lig premier_league bundesliga champions_league jurgen_klopp', 'Loris Karius')
addGroup('sergen_yalcin besiktas super_lig la_liga diego_simeone', 'Bernard Mensah')
addGroup('sergen_yalcin super_lig premier_league bundesliga fenerbahce', 'Papiss Cissé')
addGroup('sergen_yalcin super_lig premier_league fenerbahce', 'Steven Caulker')
addGroup('sergen_yalcin super_lig champions_league', 'Anastasios Bakasetas')
addGroup('sergen_yalcin super_lig bundesliga', 'Junior Fernandes')
addGroup('sergen_yalcin super_lig brazil serie_a', 'Guilherme')
addGroup('sergen_yalcin super_lig serie_a fenerbahce', 'Salih Uçan')
addGroup('sergen_yalcin super_lig galatasaray chelsea premier_league', 'Gökhan Töre')
addGroup('sergen_yalcin super_lig argentina', 'Lucas Villafáñez')
addGroup('sergen_yalcin inter serie_a', 'Okan Buruk')
addGroup('sergen_yalcin galatasaray super_lig real_madrid barcelona la_liga champions_league', 'Gheorghe Hagi')
addGroup('sergen_yalcin okan_buruk super_lig turkiye', 'Mert Günok')
addGroup('okan_buruk super_lig turkiye premier_league la_liga real_madrid brazil', 'Robinho')
addGroup('okan_buruk super_lig turkiye premier_league france arsene_wenger pep_guardiola', 'Gaël Clichy')
addGroup('okan_buruk super_lig turkiye premier_league fenerbahce jurgen_klopp', 'Martin Škrtel')
addGroup('okan_buruk super_lig turkiye premier_league brazil', 'Rafael da Silva')
addGroup('okan_buruk super_lig premier_league bundesliga champions_league', 'Demba Ba')
addGroup('okan_buruk super_lig turkiye champions_league', 'İrfan Can Kahveci|Emre Belözoğlu')
addGroup('okan_buruk super_lig turkiye la_liga barcelona', 'Arda Turan')
addGroup('okan_buruk super_lig serie_a lazio champions_league', 'Fernando Muslera')
addGroup('okan_buruk super_lig serie_a inter psg champions_league argentina', 'Mauro Icardi')
addGroup('okan_buruk super_lig premier_league champions_league', 'Davinson Sánchez|Lucas Torreira')
addGroup('okan_buruk super_lig premier_league chelsea champions_league', 'Hakim Ziyech')
addGroup('okan_buruk super_lig serie_a champions_league', 'Dries Mertens|Victor Osimhen')
addGroup('okan_buruk super_lig la_liga serie_a real_madrid chelsea champions_league', 'Álvaro Morata')
addGroup('brazil series_a', 'Guilherme')
addGroup('jose_mourinho', 'Didier Drogba|Frank Lampard|John Terry|Claude Makélélé|Ricardo Carvalho|Petr Čech|Eden Hazard|Mesut Özil|Cristiano Ronaldo|Sergio Ramos|Ángel Di María|Pepe|Wesley Sneijder|Samuel Eto’o|Javier Zanetti|Esteban Cambiasso|Diego Milito|Zlatan Ibrahimović|Wayne Rooney|Paul Pogba|Nemanja Matić|David de Gea|Son Heung-min|Harry Kane|Dele Alli|Edin Džeko|Dušan Tadić|Fred|Sofyan Amrabat|Çağlar Söyüncü|Youssef En-Nesyri|Mauro Icardi|Alexis Sánchez|Henrikh Mkhitaryan|Romelu Lukaku|Victor Lindelöf')
addGroup('galatasaray super_lig champions_league real_madrid barcelona la_liga', 'Gheorghe Hagi')
addGroup('fenerbahce super_lig brazil', 'Alex de Souza')
addGroup('besiktas super_lig', 'Ernest Muçi')
addGroup('turkiye', 'Kenan Yıldız')
addGroup('premier_league la_liga real_madrid champions_league', 'Ruud van Nistelrooy')
addGroup('bayern_munich bundesliga besiktas super_lig champions_league', 'Mario Gómez')
addGroup('fenerbahce super_lig', 'Pierre van Hooijdonk')
addGroup('bundesliga champions_league premier_league', 'Florian Wirtz')
addGroup('fatih_terim', 'Nihat Kahveci|Tuncay Şanlı|Rüştü Reçber|Emre Belözoğlu|Arda Turan|Hamit Altıntop|Nuri Şahin|Hakan Çalhanoğlu|Burak Yılmaz|Selçuk İnan|Caner Erkin|Gökhan Gönül|Volkan Demirel|Hakan Şükür|Bülent Korkmaz|Hasan Şaş|Ümit Davala|Ergün Penbe|Okan Buruk|Sergen Yalçın|Tugay Kerimoğlu|Hakan Balta|Sabri Sarıoğlu|Semih Kaya|Umut Bulut|Oğuzhan Özyakup|Cengiz Ünder|Çağlar Söyüncü|İrfan Can Kahveci|Merih Demiral|Yunus Akgün|Kerem Aktürkoğlu|Barış Alper Yılmaz|Abdülkerim Bardakcı|Rui Costa|Gabriel Batistuta|Paolo Maldini|Andrea Pirlo|Filippo Inzaghi|Andriy Shevchenko|Clarence Seedorf|Gennaro Gattuso')
addGroup('senol_gunes', 'Nihat Kahveci|Tuncay Şanlı|Rüştü Reçber|Tugay Kerimoğlu|Emre Belözoğlu|Okan Buruk|Hakan Şükür|Hasan Şaş|Ümit Davala|Bülent Korkmaz|Ergün Penbe|Sergen Yalçın|Hakan Çalhanoğlu|Burak Yılmaz|Selçuk İnan|Cengiz Ünder|Çağlar Söyüncü|Merih Demiral|Orkun Kökçü|Kerem Aktürkoğlu|Barış Alper Yılmaz|Ferdi Kadıoğlu|İrfan Can Kahveci|Mert Günok|Oğuzhan Özyakup|Gökhan Gönül|Caner Erkin|Ricardo Quaresma|Talisca|Vincent Aboubakar|Ryan Babel|Atiba Hutchinson|Demba Ba|Cenk Tosun|Gedson Fernandes|Semih Kılıçsoy|Necip Uysal|Gökhan Töre')

// National-team and club-manager links, merged across duplicate and group records.
const managerCareerLinks = {
  fatih_terim: new Set('nihatkahveci tuncaysanli rusturecber emrebelozoglu ardaturan hamitaltintop nurisahin hakancalhanoglu burakyilmaz selcukinan canererkin gokhangonul volkandemirel mehmettopal semihsenturk gokdenizkaradeniz mehmetaurelio colinkazimrichards tugaykerimoglu hakansukur bulentkorkmaz hasansas umitdavala ergunpenbe okanburuk sergenyalcin alpayozalan cenktosun oguzhanozyakup olcaysahan volkansen cengizunder caglarsoyuncu enesunal irfancankahveci yusufyazici merihdemiral kaanayhan okayyokuslu emremor yunusmalli mevluterdinc ruicosta gabrielbatistuta francescotoldo paolomaldini andreapirlo filippoinzaghi andriyshevchenko clarenceseedorf gennarogattuso'.split(/\s+/)),
  senol_gunes: new Set('nihatkahveci rusturecber tugaykerimoglu yildiraybasturk ilhanmansiz emrebelozoglu okanburuk hakansukur hasansas umitdavala bulentkorkmaz ergunpenbe alpayozalan fatihakyel umitozat tuncaysanli sergenyalcin hakancalhanoglu burakyilmaz cengizunder caglarsoyuncu merihdemiral zekicelik yusuf yazici orkunkokcu keremakturkoglu barisalperyilmaz ferdikadioglu irfancankahveci ozantufan okayyokuslu kaanayhan mertgunok ugurcancakir altaybayindir cenktosun dorukhantokoz enesunal halildervisoglu taylanantalyali ridvanyilmaz ricardoquaresma talisca vincentaboubakar mariogomez pepe ryanbabel adrianocorreia marcelo atibahutchinson fabri josesosa dembaba gokhangonul canererkin selcukinan'.split(/\s+/)),
}
const turkeyInternationalNames = new Set('nihatkahveci tuncaysanli rusturecber emrebelozoglu ardaturan hamitaltintop nurisahin hakancalhanoglu burakyilmaz selcukinan canererkin gokhangonul volkandemirel mehmettopal semihsenturk gokdenizkaradeniz mehmetaurelio colinkazimrichards tugaykerimoglu hakansukur bulentkorkmaz hasansas umitdavala ergunpenbe okanburuk sergenyalcin alpayozalan cenktosun oguzhanozyakup olcaysahan volkansen cengizunder caglarsoyuncu enesunal irfancankahveci yusufyazici merihdemiral kaanayhan okayyokuslu emremor yunusmalli mevluterdinc yildiraybasturk ilhanmansiz fatihakyel umitozat zekicelik orkunkokcu keremakturkoglu barisalperyilmaz ferdikadioglu ozantufan mertgunok ugurcancakir altaybayindir dorukhantokoz halildervisoglu taylanantalyali ridvanyilmaz'.split(/\s+/))
for (const player of rawPlayersData) {
  const key = normalizeName(player.name)
  const additions = Object.entries(managerCareerLinks).filter(([, names]) => names.has(key)).map(([manager]) => manager)
  if (turkeyInternationalNames.has(key)) additions.push('turkiye')
  if (additions.length) player.criteria = [...new Set([...player.criteria, ...additions])]
}
const auditedMissingPlayers = [
  ['mehmet_topal', 'Mehmet Topal', 'fatih_terim senol_gunes turkiye super_lig'],
  ['semih_senturk', 'Semih \u015eent\u00fcrk', 'fatih_terim turkiye super_lig'],
  ['gokdeniz_karadeniz', 'G\u00f6kdeniz Karadeniz', 'fatih_terim turkiye super_lig'],
  ['mehmet_aurelio', 'Mehmet Aurelio', 'fatih_terim turkiye super_lig'],
  ['colin_kazim_richards', 'Colin Kaz\u0131m-Richards', 'fatih_terim turkiye super_lig'],
  ['alpay_ozalan', 'Alpay \u00d6zalan', 'fatih_terim senol_gunes turkiye super_lig'],
  ['olcay_sahan', 'Olcay \u015eahan', 'fatih_terim turkiye super_lig'],
  ['volkan_sen', 'Volkan \u015een', 'fatih_terim turkiye super_lig'],
  ['enes_unal', 'Enes \u00dcnal', 'fatih_terim senol_gunes turkiye super_lig'],
  ['yusuf_yazici', 'Yusuf Yaz\u0131c\u0131', 'fatih_terim senol_gunes turkiye super_lig'],
  ['okay_yokuslu', 'Okay Yoku\u015flu', 'fatih_terim senol_gunes turkiye super_lig'],
  ['emre_mor', 'Emre Mor', 'fatih_terim turkiye super_lig'],
  ['yunus_malli', 'Yunus Mall\u0131', 'fatih_terim turkiye super_lig'],
  ['mevlut_erdinc', 'Mevl\u00fct Erdin\u00e7', 'fatih_terim turkiye super_lig'],
  ['francesco_toldo', 'Francesco Toldo', 'fatih_terim serie_a'],
  ['yildiray_basturk', 'Y\u0131ld\u0131ray Ba\u015ft\u00fcrk', 'senol_gunes turkiye super_lig'],
  ['ilhan_mansiz', '\u0130lhan Mans\u0131z', 'senol_gunes turkiye super_lig'],
  ['fatih_akyel', 'Fatih Akyel', 'senol_gunes turkiye super_lig'],
  ['umit_ozat', '\u00dcmit \u00d6zat', 'senol_gunes turkiye super_lig'],
  ['zeki_celik', 'Zeki \u00c7elik', 'senol_gunes turkiye super_lig'],
  ['ozan_tufan', 'Ozan Tufan', 'senol_gunes turkiye super_lig'],
  ['ugurcan_cakir', 'U\u011furcan \u00c7ak\u0131r', 'senol_gunes turkiye super_lig'],
  ['altay_bayindir', 'Altay Bay\u0131nd\u0131r', 'senol_gunes turkiye super_lig'],
  ['halil_dervisoglu', 'Halil Dervi\u015fo\u011flu', 'senol_gunes turkiye super_lig'],
  ['taylan_antalyali', 'Taylan Antalyal\u0131', 'senol_gunes turkiye super_lig'],
  ['fabri', 'Fabri', 'senol_gunes besiktas super_lig'],
  ['jose_sosa', 'Jos\u00e9 Sosa', 'senol_gunes besiktas super_lig'],
]
const existingAuditNames = new Set(rawPlayersData.map(({ name }) => normalizeName(name)))
for (const [id, name, tags] of auditedMissingPlayers) {
  if (!existingAuditNames.has(normalizeName(name))) {
    rawPlayersData.push(p(id, name, tags))
    existingAuditNames.add(normalizeName(name))
  }
}

const mergedPlayers = new Map()

for (const player of rawPlayersData) {
  const key = normalizeName(player.name)
  const existing = mergedPlayers.get(key)
  if (existing) {
    existing.criteria = [...new Set([...existing.criteria, ...player.criteria])]
  } else {
    mergedPlayers.set(key, { ...player })
  }
}

export const PLAYERS = [...mergedPlayers.values()]
export const playersData = PLAYERS

export function normalizeSearch(value = '') {
  return value
    .toLocaleLowerCase('tr-TR')
    .replace(/[ıİ]/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ćč]/g, 'c')
    .replace(/[š]/g, 's')
    .replace(/[đ]/g, 'd')
    .replace(/[^a-z0-9]/g, '')
}

export default PLAYERS
