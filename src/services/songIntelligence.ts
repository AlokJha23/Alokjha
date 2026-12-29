import type {
  SongLanguage,
  SongMood,
  Track,
  VocalType,
} from '../types/music';

interface ArtistIntelligenceProfile {
  language: SongLanguage;
  genre: string;
  subgenre: string;
  defaultMood: SongMood;
  vocalType: VocalType;
  musicalStyle: string;
  regionCountry: string;
}

/**
 * Verified artist metadata lookup table.
 * Only used when the artist is well-known and unambiguous;
 * never invents attributes for unknown artists.
 */
const VERIFIED_ARTISTS: Record<string, ArtistIntelligenceProfile> = {
  // Hindi / Bollywood / Indian Indie
  'arijit singh': { language: 'hindi', genre: 'Bollywood', subgenre: 'Romantic Ballad', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'melodic orchestral pop', regionCountry: 'IN' },
  'pritam': { language: 'hindi', genre: 'Bollywood', subgenre: 'Filmi Pop', defaultMood: 'romantic', vocalType: 'group', musicalStyle: 'modern bollywood soundtrack', regionCountry: 'IN' },
  'shreya ghoshal': { language: 'hindi', genre: 'Bollywood', subgenre: 'Classical Melody', defaultMood: 'romantic', vocalType: 'female', musicalStyle: 'expressive playback vocal', regionCountry: 'IN' },
  'jubin nautiyal': { language: 'hindi', genre: 'Bollywood', subgenre: 'Romantic Pop', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'soft romantic ballad', regionCountry: 'IN' },
  'vishal mishra': { language: 'hindi', genre: 'Bollywood', subgenre: 'Soulful Ballad', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'acoustic piano ballad', regionCountry: 'IN' },
  'sachet-parampara': { language: 'hindi', genre: 'Bollywood', subgenre: 'Contemporary Filmi', defaultMood: 'romantic', vocalType: 'duet', musicalStyle: 'emotional filmi anthem', regionCountry: 'IN' },
  'sachet tandon': { language: 'hindi', genre: 'Bollywood', subgenre: 'Contemporary Filmi', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'emotional filmi vocal', regionCountry: 'IN' },
  'darshan raval': { language: 'hindi', genre: 'Hindi Pop', subgenre: 'Indi-Pop Ballad', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'modern acoustic pop', regionCountry: 'IN' },
  'arman malik': { language: 'hindi', genre: 'Hindi Pop', subgenre: 'Romantic Pop', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'smooth contemporary vocal', regionCountry: 'IN' },
  'armaan malik': { language: 'hindi', genre: 'Hindi Pop', subgenre: 'Romantic Pop', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'smooth contemporary vocal', regionCountry: 'IN' },
  'sonu nigam': { language: 'hindi', genre: 'Bollywood', subgenre: 'Classic Melody', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'classic bollywood ballad', regionCountry: 'IN' },
  'kk': { language: 'hindi', genre: 'Bollywood', subgenre: 'Pop Rock Ballad', defaultMood: 'nostalgic', vocalType: 'male', musicalStyle: 'soft rock hindi ballad', regionCountry: 'IN' },
  'mohit chauhan': { language: 'hindi', genre: 'Bollywood', subgenre: 'Indie Folk Filmi', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'earthy acoustic vocal', regionCountry: 'IN' },
  'amit trivedi': { language: 'hindi', genre: 'Bollywood', subgenre: 'Indie Fusion', defaultMood: 'chill', vocalType: 'group', musicalStyle: 'eclectic indie orchestration', regionCountry: 'IN' },
  'mithoon': { language: 'hindi', genre: 'Bollywood', subgenre: 'Symphonic Ballad', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'orchestral romantic score', regionCountry: 'IN' },
  'sachin-jigar': { language: 'hindi', genre: 'Bollywood', subgenre: 'Filmi Pop', defaultMood: 'happy', vocalType: 'group', musicalStyle: 'contemporary bollywood fusion', regionCountry: 'IN' },
  'shankar-ehsaan-loy': { language: 'hindi', genre: 'Bollywood', subgenre: 'Classic Soundtrack', defaultMood: 'happy', vocalType: 'group', musicalStyle: 'layered cinematic pop', regionCountry: 'IN' },
  'neha kakkar': { language: 'hindi', genre: 'Bollywood', subgenre: 'Party Dance', defaultMood: 'party', vocalType: 'female', musicalStyle: 'upbeat commercial dance', regionCountry: 'IN' },
  'badshah': { language: 'hindi', genre: 'Desi Hip-Hop', subgenre: 'Commercial Rap', defaultMood: 'party', vocalType: 'male', musicalStyle: 'club hip-hop beat', regionCountry: 'IN' },
  'yo yo honey singh': { language: 'hindi', genre: 'Desi Hip-Hop', subgenre: 'Party Rap', defaultMood: 'party', vocalType: 'male', musicalStyle: 'commercial dance hip-hop', regionCountry: 'IN' },
  'anuv jain': { language: 'hindi', genre: 'Indian Indie', subgenre: 'Acoustic Singer-Songwriter', defaultMood: 'chill', vocalType: 'male', musicalStyle: 'minimal guitar folk', regionCountry: 'IN' },
  'prateek kuhad': { language: 'hindi', genre: 'Indian Indie', subgenre: 'Indie Acoustic', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'warm bedroom acoustic', regionCountry: 'IN' },
  'mitraz': { language: 'hindi', genre: 'Hindi Pop', subgenre: 'Alt Pop', defaultMood: 'chill', vocalType: 'male', musicalStyle: 'synth-soft indie pop', regionCountry: 'IN' },
  'jasleen royal': { language: 'hindi', genre: 'Hindi Pop', subgenre: 'Indie Romantic', defaultMood: 'romantic', vocalType: 'female', musicalStyle: 'soft acoustic pop', regionCountry: 'IN' },
  'b praak': { language: 'hindi', genre: 'Bollywood', subgenre: 'Emotional Ballad', defaultMood: 'sad', vocalType: 'male', musicalStyle: 'power emotional vocal', regionCountry: 'IN' },
  'kumar sanu': { language: 'hindi', genre: 'Bollywood', subgenre: '90s Filmi', defaultMood: 'romantic', vocalType: 'male', musicalStyle: '90s melodic bollywood', regionCountry: 'IN' },
  'alka yagnik': { language: 'hindi', genre: 'Bollywood', subgenre: '90s Filmi', defaultMood: 'romantic', vocalType: 'female', musicalStyle: '90s melodic bollywood', regionCountry: 'IN' },
  'udit narayan': { language: 'hindi', genre: 'Bollywood', subgenre: '90s Filmi', defaultMood: 'romantic', vocalType: 'male', musicalStyle: '90s classic duet', regionCountry: 'IN' },
  'lata mangeshkar': { language: 'hindi', genre: 'Bollywood', subgenre: 'Evergreen Classic', defaultMood: 'nostalgic', vocalType: 'female', musicalStyle: 'classic orchestral filmi', regionCountry: 'IN' },
  'kishore kumar': { language: 'hindi', genre: 'Bollywood', subgenre: 'Evergreen Classic', defaultMood: 'nostalgic', vocalType: 'male', musicalStyle: 'retro bollywood melody', regionCountry: 'IN' },
  'a.r. rahman': { language: 'hindi', genre: 'Bollywood', subgenre: 'Cinematic Fusion', defaultMood: 'romantic', vocalType: 'group', musicalStyle: 'symphonic world fusion', regionCountry: 'IN' },
  'a r rahman': { language: 'hindi', genre: 'Bollywood', subgenre: 'Cinematic Fusion', defaultMood: 'romantic', vocalType: 'group', musicalStyle: 'symphonic world fusion', regionCountry: 'IN' },
  'palak muchhal': { language: 'hindi', genre: 'Bollywood', subgenre: 'Romantic Melody', defaultMood: 'romantic', vocalType: 'female', musicalStyle: 'gentle romantic playback', regionCountry: 'IN' },
  'asees kaur': { language: 'hindi', genre: 'Bollywood', subgenre: 'Filmi Romantic', defaultMood: 'romantic', vocalType: 'female', musicalStyle: 'contemporary playback vocal', regionCountry: 'IN' },
  'shilpa rao': { language: 'hindi', genre: 'Bollywood', subgenre: 'Soulful Pop', defaultMood: 'romantic', vocalType: 'female', musicalStyle: 'velvet modern vocal', regionCountry: 'IN' },
  'sunidhi chauhan': { language: 'hindi', genre: 'Bollywood', subgenre: 'Power Pop', defaultMood: 'energetic', vocalType: 'female', musicalStyle: 'high-energy filmi vocal', regionCountry: 'IN' },
  'tulsi kumar': { language: 'hindi', genre: 'Bollywood', subgenre: 'Romantic Pop', defaultMood: 'romantic', vocalType: 'female', musicalStyle: 'soft filmi pop', regionCountry: 'IN' },
  'steven ben': { language: 'hindi', genre: 'Bollywood', subgenre: 'Romantic', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'soft melody', regionCountry: 'IN' },
  'stebin ben': { language: 'hindi', genre: 'Hindi Pop', subgenre: 'Romantic Pop', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'modern romantic ballad', regionCountry: 'IN' },
  'king': { language: 'hindi', genre: 'Hindi Pop', subgenre: 'Melodic Rap', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'melodic urban pop', regionCountry: 'IN' },
  'anirudh': { language: 'tamil', genre: 'Tamil', subgenre: 'Kollywood Pop', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'high-energy synth filmi', regionCountry: 'IN' },
  'divine': { language: 'hindi', genre: 'Desi Hip-Hop', subgenre: 'Gully Rap', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'street hip-hop', regionCountry: 'IN' },
  'kr$na': { language: 'hindi', genre: 'Desi Hip-Hop', subgenre: 'Lyrical Rap', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'technical boom-bap rap', regionCountry: 'IN' },
  'raftaar': { language: 'hindi', genre: 'Desi Hip-Hop', subgenre: 'Urban Rap', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'fast rhythmic hip-hop', regionCountry: 'IN' },
  'arijit': { language: 'hindi', genre: 'Bollywood', subgenre: 'Romantic Ballad', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'melodic orchestral pop', regionCountry: 'IN' },
  'anuradha paudwal': { language: 'hindi', genre: 'Devotional', subgenre: 'Bhajan', defaultMood: 'devotional', vocalType: 'female', musicalStyle: 'classical devotional', regionCountry: 'IN' },
  'hariharan': { language: 'hindi', genre: 'Devotional', subgenre: 'Ghazal & Bhajan', defaultMood: 'devotional', vocalType: 'male', musicalStyle: 'classical vocal', regionCountry: 'IN' },

  // Punjabi
  'diljit dosanjh': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Pop', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'modern bhangra pop', regionCountry: 'IN' },
  'ap dhillon': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Trap', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'synth-heavy punjabi trap', regionCountry: 'IN' },
  'sidhu moose wala': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Hip-Hop', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'hard-hitting folk trap', regionCountry: 'IN' },
  'karan aujla': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Hip-Hop', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'modern punjabi urban', regionCountry: 'IN' },
  'shubh': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Trap', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'minimalist bass trap', regionCountry: 'IN' },
  'guru randhawa': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Dance', defaultMood: 'party', vocalType: 'male', musicalStyle: 'commercial dance pop', regionCountry: 'IN' },
  'hardy sandhu': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Pop', defaultMood: 'party', vocalType: 'male', musicalStyle: 'upbeat punjabi pop', regionCountry: 'IN' },
  'harrdy sandhu': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Pop', defaultMood: 'party', vocalType: 'male', musicalStyle: 'upbeat punjabi pop', regionCountry: 'IN' },
  'jass manak': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Romantic', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'melodic punjabi pop', regionCountry: 'IN' },
  'ammy virk': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Folk Pop', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'folk-pop vocal', regionCountry: 'IN' },
  'parmish verma': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Hip-Hop', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'urban bhangra beat', regionCountry: 'IN' },
  'bohemia': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Rap', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'west-coast desi rap', regionCountry: 'IN' },
  'gurinder gill': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Trap', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'melodic trap groove', regionCountry: 'IN' },
  'talwiinder': { language: 'punjabi', genre: 'Punjabi', subgenre: 'Punjabi Synth Pop', defaultMood: 'chill', vocalType: 'male', musicalStyle: 'atmospheric punjabi pop', regionCountry: 'IN' },

  // Bhojpuri
  'pawan singh': { language: 'bhojpuri', genre: 'Bhojpuri', subgenre: 'Bhojpuri Pop', defaultMood: 'party', vocalType: 'male', musicalStyle: 'regional folk dance', regionCountry: 'IN' },
  'khesari lal yadav': { language: 'bhojpuri', genre: 'Bhojpuri', subgenre: 'Bhojpuri Folk', defaultMood: 'party', vocalType: 'male', musicalStyle: 'upbeat bhojpuri folk', regionCountry: 'IN' },
  'dinesh lal yadav': { language: 'bhojpuri', genre: 'Bhojpuri', subgenre: 'Bhojpuri Folk', defaultMood: 'happy', vocalType: 'male', musicalStyle: 'traditional bhojpuri pop', regionCountry: 'IN' },
  'manoj tiwari': { language: 'bhojpuri', genre: 'Bhojpuri', subgenre: 'Bhojpuri Folk', defaultMood: 'happy', vocalType: 'male', musicalStyle: 'classic regional folk', regionCountry: 'IN' },
  'shilpi raj': { language: 'bhojpuri', genre: 'Bhojpuri', subgenre: 'Bhojpuri Dance', defaultMood: 'party', vocalType: 'female', musicalStyle: 'energetic regional dance', regionCountry: 'IN' },

  // Tamil / Telugu
  'anirudh ravichander': { language: 'tamil', genre: 'Tamil', subgenre: 'Kollywood Mass', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'synth rock soundtrack', regionCountry: 'IN' },
  'yuvan shankar raja': { language: 'tamil', genre: 'Tamil', subgenre: 'Kollywood Melody', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'electronic tamil melody', regionCountry: 'IN' },
  'sid sriram': { language: 'telugu', genre: 'Telugu', subgenre: 'Tollywood Melody', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'soulful carnatic pop', regionCountry: 'IN' },
  'devi sri prasad': { language: 'telugu', genre: 'Telugu', subgenre: 'Tollywood Dance', defaultMood: 'energetic', vocalType: 'group', musicalStyle: 'high-energy mass soundtrack', regionCountry: 'IN' },
  'thaman s': { language: 'telugu', genre: 'Telugu', subgenre: 'Tollywood Soundtrack', defaultMood: 'energetic', vocalType: 'group', musicalStyle: 'percussive cinema score', regionCountry: 'IN' },

  // Urdu / Sufi
  'atif aslam': { language: 'urdu', genre: 'Urdu Pop', subgenre: 'Sufi Rock Ballad', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'acoustic pop rock', regionCountry: 'PK' },
  'ali sethi': { language: 'urdu', genre: 'Sufi', subgenre: 'Modern Ghazal', defaultMood: 'chill', vocalType: 'male', musicalStyle: 'coke studio fusion', regionCountry: 'PK' },
  'kaifi khalil': { language: 'urdu', genre: 'Urdu Pop', subgenre: 'Indie Ballad', defaultMood: 'sad', vocalType: 'male', musicalStyle: 'minimal acoustic ballad', regionCountry: 'PK' },
  'nusrat fateh ali khan': { language: 'urdu', genre: 'Sufi', subgenre: 'Qawwali', defaultMood: 'devotional', vocalType: 'male', musicalStyle: 'classic qawwali', regionCountry: 'PK' },
  'rahat fateh ali khan': { language: 'urdu', genre: 'Sufi', subgenre: 'Qawwali Ballad', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'soulful sufi melody', regionCountry: 'PK' },
  'talha anjum': { language: 'urdu', genre: 'Desi Hip-Hop', subgenre: 'Urdu Rap', defaultMood: 'chill', vocalType: 'male', musicalStyle: 'poetic boom-bap rap', regionCountry: 'PK' },

  // English / Global Pop, R&B, Hip-Hop, Rock
  'taylor swift': { language: 'english', genre: 'Pop', subgenre: 'Synth Pop', defaultMood: 'happy', vocalType: 'female', musicalStyle: 'narrative stadium pop', regionCountry: 'US' },
  'the weeknd': { language: 'english', genre: 'Pop', subgenre: 'Synth R&B', defaultMood: 'chill', vocalType: 'male', musicalStyle: 'nocturnal retro synth-pop', regionCountry: 'US' },
  'dua lipa': { language: 'english', genre: 'Pop', subgenre: 'Disco Pop', defaultMood: 'party', vocalType: 'female', musicalStyle: 'nu-disco dance pop', regionCountry: 'GB' },
  'billie eilish': { language: 'english', genre: 'Pop', subgenre: 'Alt Pop', defaultMood: 'chill', vocalType: 'female', musicalStyle: 'minimal whispered alt-pop', regionCountry: 'US' },
  'ed sheeran': { language: 'english', genre: 'Pop', subgenre: 'Acoustic Pop', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'acoustic singer-songwriter', regionCountry: 'GB' },
  'coldplay': { language: 'english', genre: 'Rock', subgenre: 'Alternative Pop Rock', defaultMood: 'nostalgic', vocalType: 'group', musicalStyle: 'atmospheric arena rock', regionCountry: 'GB' },
  'kendrick lamar': { language: 'english', genre: 'Hip-Hop', subgenre: 'Conscious Rap', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'jazz-infused hip-hop', regionCountry: 'US' },
  'drake': { language: 'english', genre: 'Hip-Hop', subgenre: 'Melodic Rap', defaultMood: 'chill', vocalType: 'male', musicalStyle: 'ambient trap rap', regionCountry: 'US' },
  'sza': { language: 'english', genre: 'R&B', subgenre: 'Alternative R&B', defaultMood: 'chill', vocalType: 'female', musicalStyle: 'warm neo-soul r&b', regionCountry: 'US' },
  'sabrina carpenter': { language: 'english', genre: 'Pop', subgenre: 'Bubblegum Pop', defaultMood: 'happy', vocalType: 'female', musicalStyle: 'bright upbeat pop', regionCountry: 'US' },
  'bruno mars': { language: 'english', genre: 'Pop', subgenre: 'Funk Pop', defaultMood: 'happy', vocalType: 'male', musicalStyle: 'retro soul funk', regionCountry: 'US' },
  'harry styles': { language: 'english', genre: 'Pop', subgenre: 'Soft Rock Pop', defaultMood: 'happy', vocalType: 'male', musicalStyle: '70s-inspired pop rock', regionCountry: 'GB' },
  'olivia rodrigo': { language: 'english', genre: 'Pop', subgenre: 'Pop Punk', defaultMood: 'sad', vocalType: 'female', musicalStyle: 'guitar-driven alt pop', regionCountry: 'US' },
  'shawn mendes': { language: 'english', genre: 'Pop', subgenre: 'Acoustic Pop', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'radio acoustic pop', regionCountry: 'US' },
  'charlie puth': { language: 'english', genre: 'Pop', subgenre: 'R&B Pop', defaultMood: 'happy', vocalType: 'male', musicalStyle: 'tight bass-driven pop', regionCountry: 'US' },
  'john legend': { language: 'english', genre: 'R&B', subgenre: 'Soul Ballad', defaultMood: 'romantic', vocalType: 'male', musicalStyle: 'piano soul ballad', regionCountry: 'US' },
  'adele': { language: 'english', genre: 'Pop', subgenre: 'Soul Ballad', defaultMood: 'sad', vocalType: 'female', musicalStyle: 'orchestral vocal ballad', regionCountry: 'GB' },
  'justin bieber': { language: 'english', genre: 'Pop', subgenre: 'Contemporary Pop', defaultMood: 'happy', vocalType: 'male', musicalStyle: 'smooth dance pop', regionCountry: 'US' },
  'ariana grande': { language: 'english', genre: 'Pop', subgenre: 'R&B Pop', defaultMood: 'happy', vocalType: 'female', musicalStyle: 'glossy vocal pop', regionCountry: 'US' },
  'doja cat': { language: 'english', genre: 'Pop', subgenre: 'Pop Rap', defaultMood: 'party', vocalType: 'female', musicalStyle: 'playful funk-rap pop', regionCountry: 'US' },
  'tame impala': { language: 'english', genre: 'Indie', subgenre: 'Psychedelic Pop', defaultMood: 'chill', vocalType: 'male', musicalStyle: 'reverb-soaked psych synth', regionCountry: 'US' },
  'arctic monkeys': { language: 'english', genre: 'Rock', subgenre: 'Indie Rock', defaultMood: 'energetic', vocalType: 'group', musicalStyle: 'guitar-driven garage indie', regionCountry: 'GB' },
  'daft punk': { language: 'english', genre: 'Electronic', subgenre: 'French House', defaultMood: 'party', vocalType: 'group', musicalStyle: 'vocoder disco house', regionCountry: 'GB' },
  'lofi girl': { language: 'unknown', genre: 'Lo-Fi', subgenre: 'Instrumental Beats', defaultMood: 'focus', vocalType: 'instrumental', musicalStyle: 'warm vinyl chillhop', regionCountry: 'US' },
  'nujabes': { language: 'japanese', genre: 'Lo-Fi', subgenre: 'Jazzhop', defaultMood: 'focus', vocalType: 'instrumental', musicalStyle: 'jazz-sample instrumental hip-hop', regionCountry: 'JP' },
  'yoasobi': { language: 'japanese', genre: 'J-Pop', subgenre: 'Electropop', defaultMood: 'energetic', vocalType: 'duet', musicalStyle: 'fast piano synth j-pop', regionCountry: 'JP' },
  'newjeans': { language: 'korean', genre: 'K-Pop', subgenre: 'Y2K R&B Pop', defaultMood: 'happy', vocalType: 'group', musicalStyle: 'breezy garage k-pop', regionCountry: 'KR' },
  'iu': { language: 'korean', genre: 'K-Pop', subgenre: 'Korean Ballad', defaultMood: 'romantic', vocalType: 'female', musicalStyle: 'acoustic k-ballad', regionCountry: 'KR' },
  'tarkan': { language: 'turkish', genre: 'Türkçe Pop', subgenre: 'Turkish Dance Pop', defaultMood: 'party', vocalType: 'male', musicalStyle: 'anatolian dance pop', regionCountry: 'TR' },
  'apache 207': { language: 'german', genre: 'Deutschrap', subgenre: 'Melodic Trap', defaultMood: 'energetic', vocalType: 'male', musicalStyle: 'euro-dance trap', regionCountry: 'DE' },
};

const GENRE_LANGUAGE_MAP: { pattern: RegExp; language: SongLanguage; confidence: number }[] = [
  { pattern: /\b(bhojpuri)\b/i, language: 'bhojpuri', confidence: 0.94 },
  { pattern: /\b(punjabi|bhangra)\b/i, language: 'punjabi', confidence: 0.92 },
  { pattern: /\b(tamil|kollywood)\b/i, language: 'tamil', confidence: 0.92 },
  { pattern: /\b(telugu|tollywood)\b/i, language: 'telugu', confidence: 0.92 },
  { pattern: /\b(bollywood|filmi|hindi|ghazal|bhajan|indi-pop|indian pop|indian indie|desi hip-hop|desi)\b/i, language: 'hindi', confidence: 0.88 },
  { pattern: /\b(urdu|qawwali|coke studio|pakistani)\b/i, language: 'urdu', confidence: 0.86 },
  { pattern: /\b(j-pop|j-rock|city pop|japanese)\b/i, language: 'japanese', confidence: 0.9 },
  { pattern: /\b(k-pop|k-r&b|k-indie|korean)\b/i, language: 'korean', confidence: 0.9 },
  { pattern: /\b(türkçe|turkish|anadolu|arabesk)\b/i, language: 'turkish', confidence: 0.9 },
  { pattern: /\b(deutschpop|deutschrap|german|schlager)\b/i, language: 'german', confidence: 0.9 },
  { pattern: /\b(reggaeton|latin|bachata|salsa|spanish)\b/i, language: 'spanish', confidence: 0.86 },
  { pattern: /\b(country|americana|indie folk|contemporary r&b|classic rock|britpop|uk garage|grime)\b/i, language: 'english', confidence: 0.72 },
];

/**
 * Strongly indicative language word markers (ONLY used as secondary evidence
 * when artist and genre tags don't already determine language).
 * Deliberately excludes generic shared title words like "love", "memories", "barsaat".
 */
const PUNJABI_MARKERS = /\b(jatt|jatti|sardar|pind|gabru|patiala|mitran|yaaran|kudi|munda|bhangra|waheguru|gal\s+ban|phulkari|gaddi|chann|sohneya|ve\s+sohneya|tauba)\b/i;
const BHOJPURI_MARKERS = /\b(bhojpuri|lollypop\s+lagelu|bihari|chhath|kawariya|pawan|khesari|raja\s+ji|saiyaan|devar|bhauji|piyawa)\b/i;
const HINDI_MARKERS = /\b(tum\s+hi|dil\s+ko|dil\s+de|pyaar|ishq|mohabbat|tere\s+bina|tere\s+liye|aashiqui|zindagi|saathiya|khamoshi|yaadein|humdard|channa|kesariya|agar\s+tum|tujhe|tera\s+mera|raanjhanaa|sanam|dhadkan|khuda|mann\s+mera|jaan\s+eman|pal\s+pal|baatein|sapna)\b/i;
const URDU_MARKERS = /\b(pasoori|ghazal|qawwali|mehfil|khwahish|afsana|qalandar|dam\s+mast|tere\s+bin)\b/i;

export function normalizeArtistKey(artist: string): string {
  return artist
    .toLowerCase()
    .split(/,|&|\bfeat\.?\b|\bft\.?\b|\bx\b|\band\b/i)[0]
    .replace(/[^\w\s.$-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeTitleForDedup(title: string): string {
  return title
    .toLowerCase()
    .replace(/\s*[\(\[](?:feat\.?|ft\.?|from\s+["']?|remix|reprise|unplugged|acoustic|slowed|reverb|lo-?fi|extended|radio\s+edit|live|instrumental|remaster(?:ed)?|version|deluxe|bonus|sped\s+up|official)[^\)\]]*[\)\]]/gi, '')
    .replace(/\s*-\s*(?:remix|reprise|unplugged|acoustic|slowed|reverb|lo-?fi|extended|radio\s+edit|live|remaster(?:ed)?|single|from\s+.*).*$/gi, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Canonical key for deduplicating different versions of the SAME song.
 * Includes language + primary artist + normalized title so two different
 * songs with identical titles (different artist OR different language)
 * are NEVER collapsed together.
 */
export function getCanonicalTrackKey(track: Pick<Track, 'title' | 'artist' | 'language'>): string {
  const lang = track.language && track.language !== 'unknown' ? track.language : 'u';
  const artist = normalizeArtistKey(track.artist);
  const title = normalizeTitleForDedup(track.title);
  return `${lang}::${artist}::${title}`;
}

export function areSameSongOrVersion(a: Track, b: Track): boolean {
  if (a.id === b.id) return true;
  const langA = a.language || 'unknown';
  const langB = b.language || 'unknown';
  // Identical titles in different languages are DIFFERENT songs
  if (langA !== 'unknown' && langB !== 'unknown' && langA !== langB) {
    return false;
  }
  const titleA = normalizeTitleForDedup(a.title);
  const titleB = normalizeTitleForDedup(b.title);
  if (!titleA || titleA !== titleB) return false;
  const artistA = normalizeArtistKey(a.artist);
  const artistB = normalizeArtistKey(b.artist);
  return artistA === artistB;
}

export function detectTitleOnlyCollision(seed: Track, candidate: Track): boolean {
  const titleA = normalizeTitleForDedup(seed.title);
  const titleB = normalizeTitleForDedup(candidate.title);
  if (!titleA || !titleB) return false;
  if (titleA !== titleB) return false;
  // Same title, different artist OR different language -> title collision trap!
  const artistA = normalizeArtistKey(seed.artist);
  const artistB = normalizeArtistKey(candidate.artist);
  const langA = seed.language || 'unknown';
  const langB = candidate.language || 'unknown';
  if (artistA !== artistB) return true;
  if (langA !== 'unknown' && langB !== 'unknown' && langA !== langB) return true;
  return false;
}

export function detectScriptLanguage(text: string): { language: SongLanguage; confidence: number } | null {
  if (/[\u0A00-\u0A7F]/.test(text)) return { language: 'punjabi', confidence: 0.98 };
  if (/[\u0B80-\u0BFF]/.test(text)) return { language: 'tamil', confidence: 0.98 };
  if (/[\u0C00-\u0C7F]/.test(text)) return { language: 'telugu', confidence: 0.98 };
  if (/[\u0900-\u097F]/.test(text)) {
    if (BHOJPURI_MARKERS.test(text)) return { language: 'bhojpuri', confidence: 0.94 };
    return { language: 'hindi', confidence: 0.96 };
  }
  if (/[\u0600-\u06FF]/.test(text)) return { language: 'urdu', confidence: 0.92 };
  if (/[\u3040-\u30FF]/.test(text)) return { language: 'japanese', confidence: 0.98 };
  if (/[\uAC00-\uD7AF]/.test(text)) return { language: 'korean', confidence: 0.98 };
  return null;
}

export function inferLanguage(track: Partial<Track>): { language: SongLanguage; confidence: number; source: 'verified' | 'catalog' | 'inferred' | 'unknown' } {
  // 1. Trust explicit verified language metadata
  if (track.language && track.language !== 'unknown' && (track.metadataSource === 'verified' || (track.languageConfidence ?? 0) >= 0.9)) {
    return { language: track.language, confidence: track.languageConfidence ?? 0.95, source: 'verified' };
  }

  const combinedText = `${track.title || ''} ${track.album || ''} ${track.artist || ''}`;

  // 2. Non-Latin script detection is near-certain
  const scriptHit = detectScriptLanguage(combinedText);
  if (scriptHit) {
    return { ...scriptHit, source: 'catalog' };
  }

  // 3. Verified artist profile lookup
  const artistsToCheck = (track.artist || '')
    .toLowerCase()
    .split(/,|&|\bfeat\.?\b|\bft\.?\b|\band\b/i)
    .map((s) => s.replace(/[^\w\s.$-]/g, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  for (const rawName of artistsToCheck) {
    const profile = VERIFIED_ARTISTS[rawName];
    if (profile) {
      return { language: profile.language, confidence: 0.93, source: 'verified' };
    }
  }

  // 4. Explicit catalog genre/tag classification
  const genreText = `${track.genre || ''} ${track.subgenre || ''}`;
  for (const entry of GENRE_LANGUAGE_MAP) {
    if (entry.pattern.test(genreText)) {
      return { language: entry.language, confidence: entry.confidence, source: 'catalog' };
    }
  }

  // 5. Existing explicit non-unknown language field
  if (track.language && track.language !== 'unknown') {
    return { language: track.language, confidence: track.languageConfidence ?? 0.78, source: track.metadataSource || 'inferred' };
  }

  // 6. Strong linguistic context cues in title/album (secondary only)
  if (BHOJPURI_MARKERS.test(combinedText)) return { language: 'bhojpuri', confidence: 0.85, source: 'inferred' };
  if (PUNJABI_MARKERS.test(combinedText)) return { language: 'punjabi', confidence: 0.82, source: 'inferred' };
  if (URDU_MARKERS.test(combinedText)) return { language: 'urdu', confidence: 0.8, source: 'inferred' };
  if (HINDI_MARKERS.test(combinedText)) return { language: 'hindi', confidence: 0.8, source: 'inferred' };

  // 7. Catalog country hint (moderate confidence only — India has many English/Punjabi/Hindi songs)
  const country = (track.country || '').toUpperCase();
  if (country === 'US' || country === 'GB' || country === 'AU' || country === 'CA') {
    return { language: 'english', confidence: 0.65, source: 'inferred' };
  }
  if (country === 'JP') return { language: 'japanese', confidence: 0.7, source: 'inferred' };
  if (country === 'KR') return { language: 'korean', confidence: 0.7, source: 'inferred' };
  if (country === 'TR') return { language: 'turkish', confidence: 0.7, source: 'inferred' };
  if (country === 'DE') return { language: 'german', confidence: 0.68, source: 'inferred' };
  if (country === 'PK') return { language: 'urdu', confidence: 0.62, source: 'inferred' };

  // Never invent a fake language when truly ambiguous
  return { language: 'unknown', confidence: 0.1, source: 'unknown' };
}

export function inferMood(track: Partial<Track>, artistProfile?: ArtistIntelligenceProfile): SongMood {
  if (track.mood && track.mood !== 'unknown') return track.mood;

  const text = `${track.genre || ''} ${track.subgenre || ''} ${track.album || ''} ${track.musicalStyle || ''}`.toLowerCase();
  if (/\b(bhajan|aarti|devotional|mantra|shiva|hanuman|qawwali|gospel|worship|spiritual)\b/.test(text)) {
    return 'devotional';
  }
  if (/\b(romantic|love|ballad|valentines)\b/.test(text)) return 'romantic';
  if (/\b(sad|heartbreak|melanchol|emotional|breakup|lonely)\b/.test(text)) return 'sad';
  if (/\b(party|club|dance|bhangra|edm|disco|house|trap|festival)\b/.test(text)) return 'party';
  if (/\b(workout|gym|fitness|drill|metal|punk|hard rock|mass)\b/.test(text)) return 'energetic';
  if (/\b(lofi|lo-fi|focus|study|instrumental|classical|piano|meditation|sleep|ambient)\b/.test(text)) {
    return 'focus';
  }
  if (/\b(chill|acoustic|unplugged|downtempo|soft|ghazal|soul|jazz|indie)\b/.test(text)) {
    return 'chill';
  }
  if (/\b(90s|80s|70s|retro|classic|evergreen|throwback|nostalgic)\b/.test(text)) {
    return 'nostalgic';
  }

  if (artistProfile) return artistProfile.defaultMood;

  // Use BPM + energy only as gentle fallback when reliable values are present
  if (typeof track.energy === 'number' && typeof track.bpm === 'number' && track.bpm > 0) {
    if (track.energy >= 78 && track.bpm >= 118) return 'energetic';
    if (track.energy <= 40 && track.bpm <= 95) return 'chill';
  }

  return 'unknown';
}

export function classifyTrack(track: Track): Track {
  const artistKey = normalizeArtistKey(track.artist);
  const artistProfile = VERIFIED_ARTISTS[artistKey];

  const langInfo = inferLanguage(track);
  const mood = inferMood(track, artistProfile);

  const genre =
    track.genre && track.genre !== 'Music' && track.genre !== 'Imported'
      ? track.genre
      : artistProfile?.genre || track.genre || 'Unknown';

  const subgenre = track.subgenre || artistProfile?.subgenre;
  const vocalType: VocalType =
    track.vocalType && track.vocalType !== 'unknown'
      ? track.vocalType
      : /instrumental|beats|karaoke/i.test(`${track.title} ${genre}`)
      ? 'instrumental'
      : artistProfile?.vocalType || 'unknown';
  const musicalStyle = track.musicalStyle || artistProfile?.musicalStyle;
  const country = track.country || artistProfile?.regionCountry;

  const metadataSource =
    track.metadataSource === 'verified'
      ? 'verified'
      : artistProfile
      ? 'verified'
      : langInfo.source;

  // Preserve verified numeric audio features; never overwrite real values with invented ones
  return {
    ...track,
    genre,
    subgenre,
    language: langInfo.language,
    languageConfidence: Number(langInfo.confidence.toFixed(2)),
    mood,
    vocalType,
    musicalStyle,
    country,
    metadataSource,
  };
}

/**
 * Compute compatibility between two song languages on [0..1].
 * Strict separation ensures Hindi never randomly jumps to English,
 * while closely related South Asian genres (Hindi <-> Urdu) receive a modest affinity
 * when needed and ONLY when not strictly filtered out.
 */
export function languageCompatibilityScore(
  langA: SongLanguage,
  langB: SongLanguage
): number {
  if (langA === 'unknown' || langB === 'unknown') return 0.4;
  if (langA === langB) return 1.0;

  // Mutually intelligible / culturally adjacent pairs (still clearly lower than exact match)
  const pair = [langA, langB].sort().join(':');
  const ADJACENT: Record<string, number> = {
    'hindi:urdu': 0.72,
    'hindi:punjabi': 0.45,
    'punjabi:urdu': 0.42,
    'bhojpuri:hindi': 0.48,
    'tamil:telugu': 0.35,
  };
  return ADJACENT[pair] ?? 0.0;
}

export function getGenreFamily(genre?: string): string {
  const g = (genre || '').toLowerCase();
  if (/bollywood|filmi|hindi pop|hindi/.test(g)) return 'hindi_pop';
  if (/punjabi|bhangra/.test(g)) return 'punjabi';
  if (/bhojpuri/.test(g)) return 'bhojpuri';
  if (/tamil|kollywood/.test(g)) return 'tamil';
  if (/telugu|tollywood/.test(g)) return 'telugu';
  if (/urdu|sufi|ghazal|qawwali/.test(g)) return 'urdu_sufi';
  if (/devotional|bhajan/.test(g)) return 'devotional';
  if (/indian indie/.test(g)) return 'indian_indie';
  if (/desi hip|gully|lyrical rap/.test(g)) return 'desi_hiphop';
  if (/hip[- ]?hop|rap|trap/.test(g)) return 'hiphop';
  if (/r&b|soul|neo-soul/.test(g)) return 'rnb';
  if (/pop|synth pop|disco|dance/.test(g)) return 'pop';
  if (/rock|metal|punk|alt/.test(g)) return 'rock';
  if (/electronic|edm|house|techno|synthwave/.test(g)) return 'electronic';
  if (/indie|acoustic|folk/.test(g)) return 'indie';
  if (/lo-?fi|ambient|chill|classical|instrumental|jazz/.test(g)) return 'calm_instrumental';
  if (/k-pop|k-r&b/.test(g)) return 'korean';
  if (/j-pop|city pop|j-rock/.test(g)) return 'japanese';
  if (/türkçe|turkish/.test(g)) return 'turkish';
  if (/deutsch/.test(g)) return 'german';
  return 'other';
}

export function genreCompatibilityScore(a: Track, b: Track): number {
  const ga = (a.genre || '').toLowerCase().trim();
  const gb = (b.genre || '').toLowerCase().trim();
  if (!ga || !gb || ga === 'unknown' || gb === 'unknown') return 0.35;
  if (ga === gb) {
    const subA = (a.subgenre || '').toLowerCase().trim();
    const subB = (b.subgenre || '').toLowerCase().trim();
    if (subA && subB && subA === subB) return 1.0;
    return 0.88;
  }

  const fa = getGenreFamily(ga);
  const fb = getGenreFamily(gb);
  if (fa === fb) return 0.78;

  const pair = [fa, fb].sort().join(':');
  const RELATED: Record<string, number> = {
    'hindi_pop:urdu_sufi': 0.72,
    'hindi_pop:indian_indie': 0.68,
    'hindi_pop:punjabi': 0.42,
    'desi_hiphop:punjabi': 0.64,
    'desi_hiphop:hiphop': 0.48,
    'indian_indie:indie': 0.52,
    'pop:rnb': 0.66,
    'pop:electronic': 0.58,
    'pop:indie': 0.56,
    'pop:rock': 0.46,
    'indie:rock': 0.68,
    'calm_instrumental:indie': 0.54,
    'calm_instrumental:rnb': 0.46,
    'electronic:hiphop': 0.42,
    'hiphop:rnb': 0.62,
  };
  return RELATED[pair] ?? 0.08;
}

export function moodCompatibilityScore(a: SongMood, b: SongMood): number {
  if (a === 'unknown' || b === 'unknown') return 0.4;
  if (a === b) return 1.0;
  const pair = [a, b].sort().join(':');
  const RELATED: Record<string, number> = {
    'chill:romantic': 0.68,
    'romantic:sad': 0.66,
    'chill:focus': 0.74,
    'chill:nostalgic': 0.64,
    'nostalgic:romantic': 0.72,
    'energetic:party': 0.86,
    'happy:party': 0.78,
    'energetic:happy': 0.72,
    'devotional:focus': 0.48,
    'chill:sad': 0.58,
    'happy:romantic': 0.52,
  };
  return RELATED[pair] ?? 0.1;
}

/**
 * Returns a search query scoped strictly to a track's detected language & mood,
 * so live catalog fetching for Song Radio / Autoplay pulls relevant candidates.
 */
export function buildLanguageScopedSearchQuery(track: Track): string {
  const classified = classifyTrack(track);
  const lang = classified.language && classified.language !== 'unknown' ? classified.language : '';
  const mood = classified.mood && classified.mood !== 'unknown' ? classified.mood : '';
  const sub = classified.subgenre || classified.genre || '';

  if (lang === 'hindi') {
    if (mood === 'romantic') return 'Hindi Bollywood romantic songs';
    if (mood === 'sad') return 'Hindi sad emotional Bollywood songs';
    if (mood === 'party') return 'Bollywood Hindi party dance hits';
    if (mood === 'devotional') return 'Hindi devotional bhajan songs';
    if (mood === 'chill') return 'Hindi acoustic indie chill songs';
    return `Hindi ${sub || 'Bollywood'} songs`;
  }
  if (lang === 'punjabi') {
    return mood === 'romantic'
      ? 'Punjabi romantic hit songs'
      : 'Punjabi energetic hit songs';
  }
  if (lang === 'bhojpuri') return 'Bhojpuri hit songs';
  if (lang === 'tamil') return 'Tamil superhit songs';
  if (lang === 'telugu') return 'Telugu trending songs';
  if (lang === 'urdu') return 'Urdu Coke Studio Sufi songs';
  if (lang === 'english') {
    return `English ${classified.genre || 'pop'} ${mood}`.trim();
  }
  return `${classified.artist} ${classified.genre || ''}`.trim();
}
