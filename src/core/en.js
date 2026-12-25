// Ingilizce metinler. Hikayeler sakin basina dort bolum, stories.js ile ayni sirada.
import { STORIES, RULES, ENDING } from './stories.js';
const UI = {
  'Müzeyyen Teyze': 'Auntie Müzeyyen', 'Sabri Bey': 'Mr. Sabri', 'Kurye Cino': 'Cino the Courier', 'Kont Nizamettin': 'Count Nizamettin', 'Fahrünnisa Hanım': 'Madame Fahrünnisa',
  'Rıfat Dede': 'Grandpa Rıfat', 'Şaziment Nine': 'Granny Şaziment', 'Tubacı Hilmi': 'Hilmi the Tuba', 'Uyurgezer Pakize': 'Sleepwalking Pakize', 'Halterci Bahtiyar': 'Bahtiyar the Lifter',
  'Hayalet Nermin': 'Nermin the Ghost', 'Başsız Burhan': 'Headless Burhan', 'Burhan\'ın Başı': 'Burhan\'s Head', 'Balonlu Ozan': 'Balloon Ozan', 'Kaktüslü Defne': 'Cactus Defne', 'Yağmur Bey': 'Mr. Raincloud', 'Hayalî': 'The Shadow Master',
  'Mahalle Katları': 'Neighbours', 'Emekliler Katı': 'The Pensioners', 'Uykusuzlar': 'The Sleepless', 'Hayaletler Katı': 'The Ghosts', 'Hava Katları': 'The Weather Floors', '50. Kat': 'Floor 50', '50. Kat: ?': 'Floor 50: ?',
  'Motor': 'Motor', 'Kabin hızlanır': 'A faster car', 'Halat': 'Cable', 'Daha çok yük taşır': 'Carries more weight', 'Körüklü Kapı': 'Folding Gate', 'Kapı çabuk açılır': 'Opens in a snap', 'Geniş Kabin': 'Wider Car', 'Bir kişilik yer daha': 'Room for one more', 'Radyo': 'Radio', 'Sabır yavaş tükenir': 'Patience lasts longer',
  'Perde': 'Curtain', 'Sade Keten': 'Plain Linen', 'Lale Bahçesi': 'Tulip Garden', 'Boğaz': 'Bosphorus', 'Yıldızlı Gece': 'Starry Night', 'Selvili Yol': 'Cypress Road',
  'Döşeme': 'Floor', 'Ahşap': 'Timber', 'Dama Taşı': 'Checkers', 'Kilim': 'Kilim Rug', 'Pirinç': 'Brass',
  'Lamba': 'Lamp', 'Çıplak Ampul': 'Bare Bulb', 'Kâğıt Fener': 'Paper Lantern', 'Avize': 'Chandelier', 'Yarım Ay': 'Half Moon',
  'Uğur': 'Lucky Charm', 'Boş Kanca': 'Empty Hook', 'Nazar Boncuğu': 'Evil Eye Bead', 'Kanarya': 'Canary', 'Guguklu Saat': 'Cuckoo Clock',
  'Başla': 'Play', 'Bitmeyen': 'Endless', 'Atölye': 'Workshop', 'Sakinler': 'Residents', 'bahşiş topla': 'earn some tips', 'rekor': 'best', 'önce alttaki kat': 'finish the floor below',
  'Geliştir': 'Upgrade', 'Süsle': 'Decorate', 'Ayarlar': 'Settings', 'Ses': 'Sound', 'Müzik': 'Music', 'Titreşim': 'Haptics', 'Ekran sarsıntısı': 'Screen shake', 'Dil': 'Language', 'Türkçe': 'English',
  'Baştan başla': 'Erase progress', 'Emin misin?': 'Are you sure?', 'Tamam': 'Done', 'Gizlilik ve künye': 'Privacy and credits', 'Gizlilik': 'Privacy', 'Künye': 'Credits',
  'Bu oyun internete bağlanmaz ve hiçbir bilgi toplamaz. İlerlemen yalnızca bu telefonda durur; oyunu silersen o da silinir.': 'This game never goes online and collects no data at all. Your progress lives only on this phone; delete the game and it goes too.',
  'Yazı tipleri: Rakkas ve Alegreya Sans, SIL Open Font License 1.1 ile. Bütün çizim, ses ve müzik bu oyun için üretildi.': 'Typefaces: Rakkas and Alegreya Sans, under the SIL Open Font License 1.1. All artwork, sound and music were made for this game.',
  'Mola': 'Tea Break', 'Devam': 'Continue', 'Baştan': 'Restart', 'Binaya dön': 'Back to building', 'Bitmeyen Vardiya': 'Endless Shift', 'Herkes 50\'ye!': 'Everyone to 50!', 'Anladım': 'Got it', 'Paydos!': 'Time\'s up!',
  'Yeni rekor!': 'New best!', 'Vardiya bitti': 'Shift over', 'taşınan': 'carried', 'en iyi kombo': 'best combo', 'kaos': 'chaos', 'Yeni hikâye': 'New story', 'Tekrar': 'Retry', 'Bina': 'Building', 'Kapıyı aç': 'Open it',
  'Tam kabin!': 'Full house!', 'Kaos!': 'Chaos!', 'Perde senin,': 'The curtain', 'asansörcü.': 'is yours.', 'Bitmeyen vardiya açıldı': 'Endless Shift unlocked', 'Z': 'G',
};
const R = {
  muzeyyen: 'Always fresh fish in her net bag. Won\'t stand next to cats.',
  sabri: 'Wears his cat, Pasha. One whiff of fish and all hell breaks loose.',
  cino: 'Always running late. Pays well if you\'re quick.',
  nizam: 'Must not see the mirror: put someone between them. Ghosts don\'t count.',
  piyano: 'Travels with her piano. When she\'s in, nobody else fits.',
  rifat: 'Presses the button for every floor he passes. Old habit.',
  saziment: 'Whoever stands beside her never runs out of patience. It grows back.',
  hilmi: 'Two people wide, a whole street loud. Wears his neighbours out.',
  pakize: 'Drifts into the empty spot beside her when the gate shuts. Do not wake.',
  bahtiyar: 'One man, the weight of three. Mind the cable.',
  nermin: 'Weighs nothing, but frightens any living neighbour.',
  burhan: 'Gets off and forgets his head. The head has a floor of its own to go to.',
  ozan: 'His balloons make the car lighter. Keep him away from the cactus.',
  defne: 'Carries a cactus. Bad with balloons, fond of rain.',
  yagmur: 'His cloud never leaves him. Soaks everyone beside him, except Defne.',
};
const S = {
  muzeyyen: [
    'Fish, every morning at six, from the pier. Forty years, same stall, same fishmonger. He never once looked me in the face, and he never once cheated the scales.',
    'These fish aren\'t for me, dear. There\'s someone on the upper floors. I hang the bag on the door. Next morning it\'s empty, washed and folded.',
    'When Hilmi was in the army he wrote to me every week. He couldn\'t write letters, so he wrote notes. Music notes. I couldn\'t read those either. I kept them three years, then had someone play them. Every one was the same song.',
    'Shall I tell you something? The fish weigh nothing. All these years of carrying and my arm has never tired. As if the bag and the fish were both cut from one thin piece of hide.',
  ],
  sabri: [
    'Pasha isn\'t my cat. I\'m Pasha\'s man. One winter day he sat down on my head and never got off. Saved me the price of a hat.',
    'I was the ink man at a printing house. When I retired my hands came clean and my heart went dull. Then Pasha dipped a paw in the ink and stamped the newspaper. He\'s been a columnist ever since.',
    'I\'m not angry with Müzeyyen. Pasha is in love with those fish. When you can\'t get near what you love, you puff up like that. I should know.',
    'At night Pasha watches something move across the ceiling. I looked. A thin little rod comes down from up there. Turn on the light and it\'s gone. Pasha is still looking.',
  ],
  cino: [
    'Boss, quick! Soup\'s getting cold! Cold soup gets sent back, sent-back soup comes out of my pay, and my pay is already soup!',
    'Eight years I\'ve had a parcel I can\'t deliver. Address: floor 50. No bell, no name. Every evening I hand it back at the depot, every morning it\'s in my bag.',
    'I shook the parcel. It rattles like the smell of candles. Can a smell rattle, boss? This one does.',
    'I get scared when I stop. I\'ve worked that out now. When I stop it\'s as if somebody has let go of me. My arms just drop. So keep driving, boss. Keep driving.',
  ],
  nizam: [
    'I live in the basement for the rent, not the dark. Fixed rent, three hundred years. The landlord keeps changing. I don\'t.',
    'They think I avoid mirrors because I can\'t see myself. Not so. I can. What I see is somebody standing behind me.',
    'I have owed Nermin a dance for four hundred years. We were both alive at the time. The orchestra stopped. The debt did not.',
    'I finally looked. What stands behind me is a hand, resting on my back. A rough, old, tender hand. It is the one that swirls my cape. I took no offence. It swirls it beautifully.',
  ],
  piyano: [
    'Someone once suggested I ride without the piano. I suggested he ride without his arm.',
    'At the conservatory they told me: "Lovely hands, but where is the heart?" I put it inside the piano. That is why it is heavy, and why I can\'t leave it.',
    'I have a melody with no ending. Every night I get stuck on the same bar. Someone upstairs taps out the rest on a frame drum, but when I open the door there\'s nobody.',
    'Last night I answered the drum, and we played for hours. At the end I heard a voice from far, far above: "Good. Now once more, from the top." So somebody has been listening.',
  ],
  rifat: [
    'Forty-two years I ran this lift, my boy. I\'m the one who patched that stool of yours. My finger never learned to retire.',
    'I stop at every floor because once I didn\'t. Someone was waving at the gate. I\'ll pick them up on the way back, I said. On the way back there was no one.',
    'It was Şaziment who waved. Thirty years later she moved in on the fifth floor. "The lift was late," she said, and not another word. She knits a scarf every winter.',
    'One night the car went up to 50 all by itself. The gate opened on pure white light. I didn\'t get off. I was afraid. If you\'re afraid, blame me. If you do step out, give them my regards.',
  ],
  saziment: [
    'I won\'t say sit down, one doesn\'t sit in a lift. But stand by me. When you stand with someone, time stops hurrying.',
    'Don\'t ask whose scarf it is. Ask how many floors long. I started on the fifth, and I\'m past the twentieth.',
    'I\'m not pulling the yarn up, the yarn is pulling me. The ball never gets smaller. It\'s as if somebody has hold of the other end.',
    'The scarf has reached fifty. Last night someone tugged the end, twice. In my village that means "bless your hands". I told Rıfat. He cried, the old rascal.',
  ],
  hilmi: [
    'The town band closed down and I was left with the tuba. The tuba was left with me. We looked at each other and got in the lift.',
    'The caretaker complained, the manager complained, three neighbours got up a petition. I wrote a tune on the back of it. Not a bad piece, as it turned out.',
    'Does Müzeyyen remember the song? I haven\'t the courage to ask. So I play the first bar when we pass her floor. And she shakes her net bag, twice.',
    'I looked down the tuba once. There was a light at the bottom, yellow and trembling. I blew, it nearly went out, and the whole building went dark. I don\'t blow that hard any more.',
  ],
  pakize: [
    'Zzz... two kilos of flour... zzz... no, not that window... zzz...',
    'Awake, I\'m an accountant. Asleep, I couldn\'t tell you where I go, but in the morning there\'s something like stardust under my slippers. It turned out to be candle soot.',
    'In my dream I\'m always lying flat. We\'re stacked on top of each other, all of us, the neighbours too. It\'s dark and warm and smells of leather. Then a lid opens.',
    'Zzz... I\'m the first one out of the chest... zzz... always me first... so the play... starts with me...',
  ],
  bahtiyar: [
    'I broke the world record and the federation wouldn\'t have it. No opponent, they said. "I beat myself," I said. "Doesn\'t count," they said.',
    'My mother was tiny. I used to sleep in her arms. Then I grew big and she grew light. I lift heavy things so my hands won\'t forget her.',
    'The barbell gets lighter when Ozan stands next to me. The boy says it\'s the balloons. It isn\'t the balloons. Don\'t tell anyone.',
    'One morning I tried to lift myself. It worked. My feet left the ground. So somebody else is lifting me, somebody stronger than I am. What a relief, honestly.',
  ],
  nermin: [
    'I don\'t mean to scare anyone. I say hello and they scream "ghost!" I\'d scream too. I haven\'t a pretty voice.',
    'On my wedding day the lift stuck between two floors. I was in it. You could say I never got off.',
    'Every night Nizamettin walks up to my door, stops, and walks on. Four hundred years is a long time to be shy, don\'t you think?',
    'We danced. Our feet didn\'t touch the ground. I looked, and his weren\'t touching either. "Are you a ghost too?" I asked. "No," he said, "I think we are all being held."',
  ],
  burhan: [
    'I left my head somewhere. To remember where, I\'d need my head. That\'s my situation.',
    'My head wants a flat of its own. Says I\'m no good to it. And who will pay the rent, I asked. It went quiet.',
    'There\'s no scar on my neck. There\'s a stitch. One hole, one bit of string. As though I was made that way from the start, to come on and off.',
    'My head and I have made up. It sees, I walk. Whoever tied the string that keeps us together, bless them: they did it in a hurry, but they did it well.',
  ],
  ozan: [
    'The red one is called Cemil. The yellow one is also called Cemil. The purple one is Professor Cemil.',
    'Mum said you can\'t take balloons to school. So I take them to the lift. Rules are rules.',
    'Three balloons, ten floors. Six balloons, twenty. I did the sums, and it isn\'t enough for fifty. But if somebody opened a window up there it would pull. I wrote them a letter to ask.',
    'They wrote back! Tied to the balloon string. It says "There is no window here, but there is a curtain. You can open it when you come." It looks like my grandpa\'s writing.',
  ],
  defne: [
    'Her name is Saniye. The cactus, I mean. She loves a hug. The problem is us.',
    'I\'m a botanist. Saniye grows on conversation, not water. Though lately I don\'t think I\'m the only one she\'s talking to.',
    'Saniye flowered when Mr. Raincloud walked past. Her first flower ever. He was so embarrassed his cloud turned pink. I swear it did.',
    'Saniye\'s shadow is different on the wall. No spines, just tiny holes along the edge, and the light comes through them. All our shadows are like that. You see it once you look.',
  ],
  yagmur: [
    'I\'m sorry. In advance. You are going to get wet.',
    'I used to do the weather forecast. One day I said "sunny tomorrow" and everybody left their umbrellas at home. That cloud has been cross with me ever since. Or very attached. I can\'t tell.',
    'Defne thanked my cloud. Nobody ever had. That evening I saw the stars for the first time. It had moved aside.',
    'I\'ve seen what is behind the cloud. It isn\'t sky. It\'s a sheet, stretched tight, with a single light behind it. What I took for rain was dust drifting past the light. And still we get wet. Odd.',
  ],
};
const E = [
  'Don\'t shut the gate, child, there\'s a draught. If the candle goes out we\'ll all be left in the dark.',
  'So you brought every one of them. Müzeyyen, Rıfat, that stubborn piano... Nobody ever managed to bring them all together.',
  'They call me the Shadow Master. I play the shadows. This building is my chest, and this light is my candle.',
  'I cut them all. I dyed the hide, I punched the holes. But I never gave them their tempers. Those they grew by themselves.',
  'My hands shake now. The cat runs off to the fish, the old man trips on every floor. And then I watched you, holding the rods in that lift... your hand was steady.',
  'You must have seen the thin rod at their backs while you carried them. It was there, under your finger. From the very beginning.',
  'I told you so, my boy. Step out, I said. And look, you did.',
  'The candle has one more night in it. Then a new one must be lit. The curtain is up, the audience is waiting. What do you say?',
  'The curtain is yours.',
];
export const EN = { ...UI };
for (const k in RULES) { EN[RULES[k]] = R[k]; STORIES[k].forEach((s, i) => { EN[s] = S[k][i]; }); }
ENDING.forEach((e, i) => { EN[e.t] = E[i]; });
