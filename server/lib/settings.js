const { query } = require('./db');

const SECTIONS = ['invitation', 'history', 'importance', 'kumbabishekam', 'renovation', 'community'];
const blank = () => ({ en: '', ta: '' });

const DEFAULTS = {
  templeNameTa: 'அருள்மிகு சுடலைமாட சுவாமி திருக்கோவில்',
  templeNameEn: 'Sudalaimadan Swamy Temple',
  suggestedAmount: 10000,
  targetAmount: 0,
  upiId: '',
  upiName: '',
  qrImage: '',
  heroImage: '',
  about: {
    // From the committee's handwritten letter.
    invitation: {
      en: 'Om Virat Vishwa Brahmane Namaha\n\nArul Tharum Sri Vishwakarma Sudalai Madaswamy Temple\nAshtabandhana Maha Kumbabishekam Thiruppani\nKeezha Veeraraghavapuram, Kurichi, Melapalayam, Tirunelveli\n\nDear devotees,\n\nAt Keezha Veeraraghavapuram, Kurichi, on the banks of the Thamirabarani river, Vishwakarma Sudalai Madaswamy and the attendant deities Brahmasakthi, Pechi Amman and Mundan Swamy bestow their grace from this temple.\n\nIt has been decided to carry out the renovation of this temple after 150 years. We request you to contribute whatever you can, in materials or in funds, towards the renovation and Kumbabishekam.\n\nWe lovingly invite you to receive the blessings of God.',
      ta: 'ஓம் விராட் விஸ்வ பிரம்மனே நமஹ\n\nஅருள் தரும் ஸ்ரீ விஸ்வகர்ம சுடலை மாடசுவாமி கோவில்\nஅஷ்டபந்தன மஹா கும்பாபிஷேக திருப்பணி\nகீழவீரராகவபுரம், குறிச்சி, மேலப்பாளையம், திருநெல்வேலி\n\nஅன்புடையீர்,\n\nதாமிரபரணி ஆற்றின் கரையோரம் இருக்கும் கீழவீரராகவபுரம் குறிச்சியில் விஸ்வகர்ம சுடலை மாடசுவாமி மற்றும் பிரம்மசக்தி, பேச்சி அம்மன், முண்டன் சாமி ஆகிய பரிவார தேவதைகள் கோவிலிருந்து அருள்பாலித்து வருகிறார்கள்.\n\nஇக்கோவிலின் திருப்பணி 150 ஆண்டுகளுக்குப் பிறகு நடத்துவது என்று தீர்மானிக்கப்பட்டு, திருப்பணி கும்பாபிஷேகத்திற்கு தங்களால் இயன்ற பொருள் உதவியோ நிதி உதவியோ வழங்கும்படி கேட்டுக்கொள்கிறோம்.\n\nஆண்டவன் அருள் பெற அன்போடு அழைக்கின்றோம்.',
    },
    history: {
      en: 'According to sacred tradition, when Arumugam Achari was transporting a kodimaram (temple flagstaff) from Then Pothigai to the Tiruchendur temple, the deities Sudalaimada Swamy, Pechi Amman, Brahmasakthi and Mundan Swamy of the Sorimuthu Ayyanar temple at Karaiyar came with the flagstaff and settled here at Keezha Veeraraghavapuram, Kurichi, on the banks of the Thamirabarani river. They are believed to bless devotees here ever since, granting the boons they pray for.',
      ta: 'தென் பொதிகையிலிருந்து திருச்செந்தூர் கோவிலுக்கு ஆறுமுகம் ஆச்சாரி அவர்களால் கொடிமரம் ஏற்றி வரும்பொழுது, காரையாரில் உள்ள சொரிமுத்து அய்யனார் கோவிலில் உள்ள சுடலைமாட சுவாமி, பேச்சி அம்மன், பிரம்மசக்தி, முண்டன் சாமி ஆகிய தெய்வங்கள் கொடிமரத்திலிருந்து, தாமிரபரணி ஆற்றின் கரையில் அமைந்துள்ள கீழவீரராகவபுரம் குறிச்சியில் தங்கி, வேண்டிய வரங்களை வேண்டியவர்களுக்குத் தந்து அருள்பாலித்து வருகிறார்கள் என்பது ஐதீகம்.',
    },
    importance: {
      en: 'Sudalaimadan Swamy is worshipped as a protective guardian deity who watches over families and villages, answering the prayers of devotees with compassion.',
      ta: 'சுடலைமாட சுவாமி குடும்பங்களையும் கிராமங்களையும் காக்கும் காவல் தெய்வமாக வணங்கப்படுகிறார்; பக்தர்களின் வேண்டுதல்களுக்கு அருள்புரிகிறார்.',
    },
    kumbabishekam: {
      en: 'Kumbabishekam is the sacred consecration ceremony in which the temple and its deity are ritually renewed with holy waters and Vedic chants, re-establishing divine presence for the community.',
      ta: 'கும்பாபிஷேகம் என்பது புனித நீராலும் மந்திரங்களாலும் கோவிலையும் தெய்வத்தையும் புதுப்பித்து, இறைசக்தியை மீண்டும் நிலைநிறுத்தும் புனித விழாவாகும்.',
    },
    renovation: { en: 'Details of the renovation works will be updated by the temple committee.', ta: 'திருப்பணி விவரங்களை கோவில் குழுவினர் விரைவில் தெரிவிப்பார்கள்.' },
    community: {
      en: 'A temple is built by its devotees. Every contribution, of any size, and every helping hand brings us closer to completing this divine service together.',
      ta: 'கோவில் என்பது பக்தர்களால் உருவாகிறது. சிறிய அல்லது பெரிய ஒவ்வொரு பங்களிப்பும் இந்த இறைபணியை நிறைவு செய்ய உதவுகிறது.',
    },
  },
  contact: { address: 'மேலப்பாளையம் (Melapalayam)', village: 'கீழவீரராகவபுரம், குறிச்சி (Keezha Veeraraghavapuram, Kurichi)', district: 'திருநெல்வேலி (Tirunelveli)', state: '', person: '', mobile: '', whatsapp: '', mapsUrl: '' },
};

async function getSettings() {
  const { rows } = await query('SELECT `key`, value FROM settings');
  const out = JSON.parse(JSON.stringify(DEFAULTS));
  for (const r of rows) {
    try {
      const v = JSON.parse(r.value);
      if (r.key === 'about') out.about = { ...out.about, ...v };
      else if (r.key === 'contact') out.contact = { ...out.contact, ...v };
      else out[r.key] = v;
    } catch { /* ignore corrupt row */ }
  }
  return out;
}

async function setSetting(key, value) {
  const v = JSON.stringify(value);
  const { rows } = await query('SELECT `key` FROM settings WHERE `key` = ?', [key]);
  if (rows.length) await query('UPDATE settings SET value = ? WHERE `key` = ?', [v, key]);
  else await query('INSERT INTO settings (`key`, value) VALUES (?, ?)', [key, v]);
}

module.exports = { DEFAULTS, SECTIONS, blank, getSettings, setSetting };
