import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { useEffect } from 'react';

const P = {
  ta: ['நாங்கள் சேகரிக்கும் தகவல்: பெயர், கைபேசி எண், (விருப்பமாக) மின்னஞ்சல், ஊர், நன்கொடைத் தொகை, UPI பரிவர்த்தனை எண், செலுத்திய தேதி, ஸ்கிரீன்ஷாட் மற்றும் செய்தி.',
    'இத்தகவல்கள் நன்கொடையைச் சரிபார்க்கவும் கணக்கு வைக்கவும் மட்டுமே பயன்படுத்தப்படும். கோவில் குழுவின் அங்கீகரிக்கப்பட்ட நிர்வாகிகள் மட்டுமே இவற்றைப் பார்க்க முடியும்.',
    'கைபேசி எண், மின்னஞ்சல், பரிவர்த்தனை எண், ஸ்கிரீன்ஷாட் ஆகியவை பொதுவில் ஒருபோதும் வெளியிடப்படாது.',
    'நீங்கள் ஒப்புதல் அளித்தால் மட்டுமே உங்கள் பெயர்/ஊர்/தொகை "பங்களிப்பாளர்கள்" பகுதியில் காட்டப்படும்; இல்லையெனில் "அநாமதேயர்" எனக் காட்டப்படும்.',
    'நன்கொடை சமர்ப்பிப்பு மட்டுமே பணம் பெறப்பட்டதாக அர்த்தமல்ல; வங்கி/UPI பதிவுகளில் உறுதி செய்த பின்னரே "சரிபார்க்கப்பட்டது" என குறிக்கப்படும்.',
    'உங்கள் தகவலை நீக்க அல்லது திருத்த கோவில் குழுவை தொடர்பு கொள்ளலாம்.'],
  en: ['Information we collect: name, mobile number, (optional) email, village/city, donation amount, UPI transaction ID, payment date, screenshot and message.',
    'This information is used only to verify and account for donations and is visible only to authorised temple administrators.',
    'Mobile numbers, email addresses, transaction IDs and screenshots are never published.',
    'Your name / village / amount appear in the contributors section only with your consent; otherwise you are shown as Anonymous.',
    'Submitting this form does not mean payment was received. A donation is marked VERIFIED only after the committee confirms it in bank/UPI records.',
    'Contact the temple committee to correct or delete your information.'],
};

export default function Privacy() {
  const { t, lang } = useLang();
  useEffect(() => window.scrollTo(0, 0), []);
  return (
    <div className="min-h-screen bg-cream">
      <div className="pattern-band" />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="font-serif text-3xl font-bold text-maroon">{t('privacy_h')}</h1>
        <ul className="mt-6 list-disc space-y-3 pl-6 leading-relaxed">{P[lang].map((x) => <li key={x}>{x}</li>)}</ul>
        <Link to="/" className="btn btn-maroon mt-8">← {t('nav_home')}</Link>
      </div>
    </div>
  );
}
