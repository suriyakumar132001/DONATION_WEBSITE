import { createContext, useContext, useState, useCallback } from 'react';

const D = {
  nav_home: ['Home', 'முகப்பு'], nav_about: ['About Temple', 'கோவில் பற்றி'], nav_donation: ['Donation', 'நன்கொடை'],
  nav_gallery: ['Gallery', 'படங்கள்'], nav_contact: ['Contact', 'தொடர்புக்கு'], nav_privacy: ['Privacy Policy', 'தனியுரிமைக் கொள்கை'],
  hero_heading: ['KUMBABHISHEKAM THIRUPPANI 2026–2027', 'கும்பாபிஷேக திருப்பணி 2026–2027'],
  hero_msg_ta: ['இறைபணியில் இணைவோம்! கும்பாபிஷேக திருப்பணிக்கு தங்களால் இயன்ற நன்கொடையை வழங்கி இறையருள் பெறுவோம்.', 'இறைபணியில் இணைவோம்! கும்பாபிஷேக திருப்பணிக்கு தங்களால் இயன்ற நன்கொடையை வழங்கி இறையருள் பெறுவோம்.'],
  hero_msg_en: ['Join hands in this divine service. Your generous contribution will help us complete the Kumbabishekam ceremony and temple renovation works.', 'Join hands in this divine service. Your generous contribution will help us complete the Kumbabishekam ceremony and temple renovation works.'],
  donate_now: ['DONATE NOW', 'இப்போது நன்கொடை'], view_photos: ['VIEW TEMPLE PHOTOS', 'கோவில் படங்கள்'], contact_committee: ['CONTACT COMMITTEE', 'குழுவை தொடர்பு கொள்ள'],
  about_title: ['About the Temple', 'கோவில் பற்றி'],
  about_invitation: ['Invitation', 'திருப்பணி அழைப்பிதழ்'], about_history: ['Temple History', 'கோவில் தல வரலாறு'], about_importance: ['Spiritual Importance of Sudalaimadan Swamy', 'சுடலைமாட சுவாமியின் ஆன்மிக சிறப்பு'],
  about_kumbabishekam: ['Purpose of Kumbabishekam', 'கும்பாபிஷேகத்தின் நோக்கம்'], about_renovation: ['Temple Renovation', 'கோவில் திருப்பணி'],
  about_community: ['Community Participation', 'சமூக பங்கேற்பின் முக்கியத்துவம்'],
  fund_title: ['CONTRIBUTE TO OUR TEMPLE KUMBABHISHEKAM', 'எங்கள் கோவில் கும்பாபிஷேகத்திற்கு பங்களியுங்கள்'], fund_title_ta: ['கும்பாபிஷேக திருப்பணி நன்கொடை', 'கும்பாபிஷேக திருப்பணி நன்கொடை'],
  suggested: ['SUGGESTED CONTRIBUTION', 'பரிந்துரைக்கப்படும் நன்கொடை'], per_person: ['PER PERSON', 'ஒரு நபருக்கு'],
  not_compulsory_en: ["The suggested contribution is ₹10,000 per person. However, devotees are welcome to donate any amount they wish. There is no compulsory minimum donation. Every contribution, big or small, is valuable for our temple's Kumbabishekam.", ''],
  not_compulsory_ta: ['ஒரு நபருக்கு பரிந்துரைக்கப்படும் நன்கொடை தொகை ₹10,000. இருப்பினும், பக்தர்கள் தங்களால் இயன்ற எந்த தொகையையும் விருப்பப்படி வழங்கலாம். ₹10,000 வழங்குவது கட்டாயமில்லை. சிறிய தொகையாக இருந்தாலும் உங்கள் ஒவ்வொரு நன்கொடையும் எங்களுக்கு மிகவும் மதிப்புமிக்கது.', ''],
  choose_amount: ['Choose your contribution', 'உங்கள் நன்கொடையைத் தேர்வு செய்யவும்'], custom: ['Custom Amount', 'விருப்பத் தொகை'], enter_amount: ['Enter amount in ₹', 'தொகையை ₹ இல் உள்ளிடவும்'],
  selected_amount: ['Selected amount', 'தேர்ந்தெடுத்த தொகை'], proceed: ['PROCEED TO DONATE', 'நன்கொடை செலுத்த தொடரவும்'], suggested_tag: ['Suggested', 'பரிந்துரை'],
  amount_invalid: ['Please enter an amount greater than zero.', 'பூஜ்யத்தை விட அதிகமான தொகையை உள்ளிடவும்.'],
  scan_pay: ['SCAN & PAY USING UPI', 'UPI மூலம் ஸ்கேன் செய்து செலுத்தவும்'], upi_id: ['UPI ID', 'UPI ஐடி'], account_name: ['Account Holder', 'கணக்கு பெயர்'],
  copy_upi: ['Copy UPI ID', 'UPI ஐடியை நகலெடு'], copied: ['Copied!', 'நகலெடுக்கப்பட்டது!'], pay_with_app: ['Pay with UPI app', 'UPI செயலி மூலம் செலுத்து'],
  qr_pending: ['The temple QR code will appear here once uploaded by the committee.', 'கோவில் குழு பதிவேற்றியவுடன் QR குறியீடு இங்கு தோன்றும்.'], upi_pending: ['Will be updated by the committee', 'குழுவினர் விரைவில் புதுப்பிப்பார்கள்'],
  how_to: ['How to donate', 'நன்கொடை செலுத்தும் முறை'],
  step1: ['Select your donation amount.', 'உங்கள் நன்கொடைத் தொகையைத் தேர்வு செய்யவும்.'], step2: ['Scan the QR code using your UPI application.', 'உங்கள் UPI செயலியில் QR குறியீட்டை ஸ்கேன் செய்யவும்.'],
  step3: ['Verify the payment recipient before paying.', 'பணம் செலுத்தும் முன் பெறுநரின் பெயரைச் சரிபார்க்கவும்.'], step4: ['Complete your payment.', 'பணம் செலுத்தவும்.'],
  step5: ['Submit your payment confirmation details.', 'உங்கள் பணம் செலுத்திய விவரங்களை சமர்ப்பிக்கவும்.'], other_upi: ['Other UPI Applications', 'பிற UPI செயலிகள்'],
  form_title: ['Submit Your Donation Details', 'உங்கள் நன்கொடை விவரங்களை சமர்ப்பிக்கவும்'],
  form_note: ['After paying by UPI, please submit the details below. The committee will verify your payment against bank records.', 'UPI மூலம் செலுத்திய பிறகு கீழே விவரங்களை சமர்ப்பிக்கவும். வங்கிப் பதிவுகளுடன் குழு சரிபார்க்கும்.'],
  f_name: ['Devotee Name', 'பக்தர் பெயர்'], f_mobile: ['Mobile Number', 'கைபேசி எண்'], f_email: ['Email Address', 'மின்னஞ்சல்'], f_city: ['Village / City', 'கிராமம் / நகரம்'],
  f_amount: ['Donation Amount (₹)', 'நன்கொடை தொகை (₹)'], f_txn: ['UPI Transaction ID', 'UPI பரிவர்த்தனை எண்'], f_date: ['Payment Date', 'செலுத்திய தேதி'],
  f_shot: ['Upload Payment Screenshot', 'பணம் செலுத்திய ஸ்கிரீன்ஷாட்'], f_msg: ['Message to Temple Committee', 'குழுவிற்கான செய்தி'], optional: ['Optional', 'விருப்பம்'],
  privacy_title: ['Public recognition preference', 'பொது அங்கீகார விருப்பம்'], show_name: ['Display my name publicly after verification', 'சரிபார்ப்புக்குப் பின் என் பெயரைப் பொதுவில் காட்டலாம்'],
  anonymous: ['Display as Anonymous', 'பெயர் வெளியிட வேண்டாம் (அநாமதேயர்)'], show_amt: ['Also show my donation amount publicly', 'என் நன்கொடைத் தொகையையும் காட்டலாம்'],
  submit: ['SUBMIT DONATION DETAILS', 'நன்கொடை விவரங்களை சமர்ப்பிக்கவும்'], submitting: ['Submitting…', 'சமர்ப்பிக்கிறது…'],
  thanks_ta: ['நன்கொடை வழங்கியமைக்கு மிக்க நன்றி!', 'நன்கொடை வழங்கியமைக்கு மிக்க நன்றி!'],
  thanks_en: ['Thank you for your valuable contribution. May Sudalaimadan Swamy bless you and your family.', 'Thank you for your valuable contribution. May Sudalaimadan Swamy bless you and your family.'],
  pending_note: ['Your submission is now PENDING VERIFICATION. It will be counted in the temple fund only after the committee confirms the payment in the bank/UPI records.', 'உங்கள் சமர்ப்பிப்பு "சரிபார்ப்பு நிலுவையில்" உள்ளது. வங்கி/UPI பதிவுகளில் குழு உறுதி செய்த பின்னரே கோவில் நிதியில் சேர்க்கப்படும்.'],
  submit_another: ['Submit another donation', 'மற்றொரு நன்கொடை சமர்ப்பிக்க'],
  prog_title: ['Donation Transparency', 'நன்கொடை வெளிப்படைத்தன்மை'], prog_note: ['Calculated from verified donations only. Pending and rejected entries are never counted.', 'சரிபார்க்கப்பட்ட நன்கொடைகள் மட்டுமே கணக்கிடப்படுகின்றன.'],
  target: ['Fund Collection Target', 'நிதி இலக்கு'], verified_total: ['Verified Donations', 'சரிபார்க்கப்பட்ட நன்கொடை'], contributors: ['Verified Contributors', 'நன்கொடையாளர்கள்'],
  remaining: ['Remaining Amount', 'மீதமுள்ள தொகை'], progress: ['Progress', 'முன்னேற்றம்'], target_not_set: ['Target will be announced by the committee', 'இலக்கு தொகை குழுவினரால் அறிவிக்கப்படும்'],
  gallery_title: ['Temple Photo Gallery', 'கோவில் புகைப்படங்கள்'], all: ['All', 'அனைத்தும்'],
  cat_temple: ['Temple Photos', 'கோவில் படங்கள்'], cat_swamy: ['Sudalaimadan Swamy', 'சுடலைமாட சுவாமி'], cat_renovation: ['Temple Renovation', 'கோவில் திருப்பணி'],
  cat_preparation: ['Kumbabishekam Preparation', 'கும்பாபிஷேக ஏற்பாடுகள்'], cat_events: ['Temple Events', 'கோவில் விழாக்கள்'],
  gallery_empty: ['Temple photographs will be added here by the committee.', 'கோவில் புகைப்படங்கள் குழுவினரால் விரைவில் சேர்க்கப்படும்.'],
  contrib_title: ['Our Devotee Contributors', 'எங்கள் பக்த நன்கொடையாளர்கள்'], contrib_note: ['Verified contributions. Names and amounts appear only with the donor’s consent.', 'சரிபார்க்கப்பட்ட நன்கொடைகள். நன்கொடையாளரின் ஒப்புதலுடன் மட்டுமே பெயர்/தொகை காட்டப்படும்.'],
  contrib_empty: ['Verified contributors will be listed here.', 'சரிபார்க்கப்பட்ட நன்கொடையாளர்கள் இங்கு பட்டியலிடப்படுவார்கள்.'], anonymous_devotee: ['Anonymous Devotee', 'அநாமதேய பக்தர்'],
  contact_title: ['Contact the Temple Committee', 'கோவில் குழுவை தொடர்பு கொள்ள'], c_address: ['Address', 'முகவரி'], c_village: ['Village', 'கிராமம்'], c_district: ['District', 'மாவட்டம்'],
  c_state: ['State', 'மாநிலம்'], c_person: ['Contact Person', 'தொடர்பு நபர்'], c_mobile: ['Mobile', 'கைபேசி'], c_whatsapp: ['WhatsApp', 'வாட்ஸ்அப்'],
  whatsapp_btn: ['WhatsApp Us', 'வாட்ஸ்அப்'], call_btn: ['Call Now', 'அழைக்க'], map_btn: ['Open in Google Maps', 'கூகுள் மேப்ஸ்'], contact_pending: ['Contact details will be updated by the committee.', 'தொடர்பு விவரங்கள் குழுவினரால் விரைவில் புதுப்பிக்கப்படும்.'],
  footer_tag: ['Your Contribution Is Our Strength. Together Let Us Complete This Divine Service.', 'உங்கள் பங்களிப்பே எங்கள் பலம். ஒன்றிணைந்து இந்த இறைபணியை நிறைவு செய்வோம்.'],
  footer_sub: ['Kumbabishekam Thiruppani Donation', 'கும்பாபிஷேக திருப்பணி நன்கொடை'], rights: ['All Rights Reserved.', 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.'],
  privacy_h: ['Privacy Policy', 'தனியுரிமைக் கொள்கை'],
};

import EXTRA from './i18n_extra.js';
Object.assign(D, EXTRA);
const Ctx = createContext(null);
export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'ta');
  const change = (l) => { setLang(l); localStorage.setItem('lang', l); document.documentElement.lang = l; };
  const t = useCallback((k) => (D[k] ? D[k][lang === 'ta' ? 1 : 0] : k), [lang]);
  return <Ctx.Provider value={{ lang, setLang: change, t }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
