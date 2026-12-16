export const RIGHTS_CARDS = [
  {
    id: 'card-arrest',
    topic: 'Arrest & Police Detention',
    badge: 'Constitutional & BNSS Rights',
    translations: {
      en: {
        title: 'Your Rights During an Arrest',
        summary: 'Police must follow strict legal safeguards even before taking you to the station.',
        points: [
          'Right to know exact grounds of arrest and whether the offence is bailable (BNSS Sec 47).',
          'For offences up to 7 years punishment, police must normally issue a written notice first instead of immediate arrest (BNSS Sec 35(3)).',
          'Right to inform a family member or friend immediately and meet a lawyer during interrogation (Article 22 & BNSS Sec 38).',
          'Must be produced before a Magistrate within 24 hours (excluding travel time).',
          'Women generally cannot be arrested between sunset and sunrise without prior Magistrate permission and presence of a woman officer.',
        ],
      },
      hi: {
        title: 'गिरफ़्तारी के दौरान आपके अधिकार',
        summary: 'पुलिस को थाने ले जाने से पहले और बाद में भी सख्त कानूनी नियमों का पालन करना अनिवार्य है।',
        points: [
          'गिरफ़्तारी का स्पष्ट कारण जानने और जमानती (Bailable) अपराध होने पर तुरंत ज़मानत का अधिकार (BNSS धारा 47)।',
          '7 साल तक की सज़ा वाले मामलों में पुलिस को सीधे गिरफ़्तार करने से पहले लिखित नोटिस देना अनिवार्य है (BNSS धारा 35(3))।',
          'परिवार या मित्र को तुरंत सूचना देने और पूछताछ के दौरान वकील से मिलने का अधिकार (अनुच्छेद 22)।',
          'गिरफ़्तारी के 24 घंटे के भीतर मजिस्ट्रेट के सामने पेश किया जाना अनिवार्य है।',
          'सूर्यास्त के बाद और सूर्योदय से पहले महिलाओं को मजिस्ट्रेट की अनुमति व महिला पुलिस की मौजूदगी के बिना सामान्यतः गिरफ़्तार नहीं किया जा सकता।',
        ],
      },
      ta: {
        title: 'கைது செய்யப்படும்போது உங்கள் உரிமைகள்',
        summary: 'காவல்துறை உங்களை நிலையத்திற்கு அழைத்துச் செல்லும் முன் கட்டாய சட்ட விதிகளை பின்பற்ற வேண்டும்.',
        points: [
          'கைது செய்யப்பட்டதற்கான காரணத்தையும், பிணை (Bail) பெறக்கூடிய வழக்கா என்பதையும் அறியும் உரிமை (BNSS பிரிவு 47).',
          '7 ஆண்டுகள் வரை தண்டனை உள்ள வழக்குகளில் நேரடி கைதுக்கு முன் எழுத்துப்பூர்வ நோட்டீஸ் வழங்க வேண்டும்.',
          'குடும்பத்தினர் அல்லது நண்பருக்கு உடனே தகவல் தெரிவிக்கவும், வழக்கறிஞரை சந்திக்கவும் உரிமை (அரசியலமைப்பு பிரிவு 22).',
          '24 மணி நேரத்திற்குள் நீதிபதி (Magistrate) முன் ஆஜர்படுத்தப்பட வேண்டும்.',
          'சூரிய அஸ்தமனத்திற்குப் பின் பெண்களை நீதிபதி அனுமதியும் பெண் காவலரும் இன்றி கைது செய்யக்கூடாது.',
        ],
      },
    },
    quiz: {
      question: 'Within how many hours must an arrested person be produced before a Magistrate?',
      options: ['12 hours', '24 hours', '48 hours', '72 hours'],
      correctIndex: 1,
      explanation: 'Under Article 22(2) of the Constitution and BNSS Section 58, every arrested person must be produced before a Magistrate within 24 hours (excluding journey time).',
    },
  },
  {
    id: 'card-traffic',
    topic: 'Traffic Stops & E-Challans',
    badge: 'Motor Vehicles Act',
    translations: {
      en: {
        title: 'Your Rights at a Traffic Stop',
        summary: 'Know what documents are valid and what traffic officers cannot do.',
        points: [
          'DigiLocker and mParivahan digital copies of DL, RC, Insurance, and PUC are 100% legally valid across India (CMV Rule 139).',
          'A police officer cannot snatch your vehicle keys out of the ignition or deflate your tyres.',
          'Vehicles cannot be towed while a driver or passenger is seated inside.',
          'Always ask for an official printed/digital e-challan receipt rather than paying informal "settlements".',
        ],
      },
      hi: {
        title: 'ट्रैफ़िक चेकिंग के दौरान आपके अधिकार',
        summary: 'जानिए कौन से डिजिटल दस्तावेज़ मान्य हैं और पुलिस क्या नहीं कर सकती।',
        points: [
          'DigiLocker और mParivahan में मौजूद DL, RC, बीमा और PUC पूरे भारत में कानूनी रूप से मान्य हैं (CMV नियम 139)।',
          'कोई भी ट्रैफ़िक पुलिसकर्मी आपकी गाड़ी की चाबी नहीं छीन सकता और न ही टायर की हवा निकाल सकता है।',
          'यदि गाड़ी के अंदर कोई व्यक्ति बैठा है, तो उसे टो (Tow) नहीं किया जा सकता।',
          'हमेशा आधिकारिक e-Challan रसीद लें; बिना रसीद नकद न दें।',
        ],
      },
      ta: {
        title: 'போக்குவரத்து சோதனையின்போது உங்கள் உரிமைகள்',
        summary: 'எந்த ஆவணங்கள் செல்லுபடியாகும், காவலர்கள் என்ன செய்யக்கூடாது என்பதை அறிந்துகொள்ளுங்கள்.',
        points: [
          'DigiLocker மற்றும் mParivahan-ல் உள்ள DL, RC, Insurance, PUC இந்தியா முழுவதும் சட்டப்படி செல்லுபடியாகும் (CMV விதி 139).',
          'போக்குவரத்து காவலர் உங்கள் வாகன சாவியைப் பிடுங்கவோ டயர் காற்றை அகற்றவோ முடியாது.',
          'வாகனத்தில் ஆள் அமர்ந்திருக்கும்போது வாகனத்தை இழுத்துச் (Tow) செல்லக்கூடாது.',
          'எப்போதும் அதிகாரப்பூர்வ e-Challan ரசீது கேளுங்கள்.',
        ],
      },
    },
    quiz: {
      question: 'Are Driving Licence and RC stored in DigiLocker legally valid during a traffic stop?',
      options: [
        'No, only laminated physical cards are valid',
        'Yes, valid across India under Central Motor Vehicles Rule 139',
        'Only valid in Delhi and Mumbai',
        'Only valid if notarized',
      ],
      correctIndex: 1,
      explanation: 'Under Central Motor Vehicles Rule 139 and MoRTH advisories, electronic records in DigiLocker or mParivahan are legally equivalent to original physical documents.',
    },
  },
  {
    id: 'card-workplace',
    topic: 'Workplace & Internship Rights',
    badge: 'Labor & POSH Protections',
    translations: {
      en: {
        title: 'Workplace, Salary & Intern Rights',
        summary: 'Employers cannot withhold earned wages, original certificates, or ignore harassment complaints.',
        points: [
          'Employers cannot hold your original degree certificates or passport as "security" to prevent resignation.',
          'Earned wages for days worked cannot be forfeited arbitrarily even if there is a dispute over notice period.',
          'Every organization with 10+ employees must have an Internal Complaints Committee (ICC) under the POSH Act—including coverage for interns and contract staff.',
          'Unpaid wage claims can be raised via the Ministry of Labour’s SAMADHAN portal.',
        ],
      },
      hi: {
        title: 'कार्यस्थल, वेतन और इंटर्न अधिकार',
        summary: 'नियोक्ता आपकी कमाई हुई सैलरी, मूल प्रमाणपत्र नहीं रोक सकते और उत्पीड़न शिकायतों को अनदेखा नहीं कर सकते।',
        points: [
          'कोई भी कंपनी इस्तीफ़ा रोकने के लिए आपकी असली डिग्री या पासपोर्ट जमा नहीं रख सकती।',
          'काम किए गए दिनों की कमाई हुई सैलरी मनमाने ढंग से रोकी नहीं जा सकती।',
          '10 या अधिक कर्मचारियों वाले हर संस्थान में POSH कानून के तहत ICC होना अनिवार्य है—यह इंटर्न पर भी लागू होता है।',
          'बकाया वेतन की शिकायत श्रम मंत्रालय के SAMADHAN पोर्टल पर दर्ज की जा सकती है।',
        ],
      },
      ta: {
        title: 'பணியிடம், சம்பளம் & பயிற்சியாளர் உரிமைகள்',
        summary: 'நிறுவனங்கள் உங்கள் சம்பளத்தையோ அசல் சான்றிதழ்களையோ சட்டவிரோதமாக நிறுத்தி வைக்க முடியாது.',
        points: [
          'பணியாளர்கள் விலகுவதை தடுக்க அசல் கல்வி சான்றிதழ்கள் அல்லது பாஸ்போர்ட்டை நிறுவனம் பிடித்து வைக்கக்கூடாது.',
          'வேலை செய்த நாட்களுக்கான சம்பளத்தை காரணமின்றி நிறுத்த முடியாது.',
          '10+ ஊழியர்கள் உள்ள ஒவ்வொரு நிறுவனத்திலும் POSH சட்டப்படி ICC குழு இருக்க வேண்டும் (Interns உட்பட).',
          'சம்பள பாக்கி புகார்களை SAMADHAN இணையதளத்தில் பதிவு செய்யலாம்.',
        ],
      },
    },
    quiz: {
      question: 'Does the POSH Act (Prevention of Sexual Harassment at Workplace) protect unpaid interns and visitors?',
      options: [
        'No, only permanent full-time employees',
        'Yes, it protects all women at a workplace including interns, trainees, and visitors',
        'Only government employees',
        'Only if employed for more than 1 year',
      ],
      correctIndex: 1,
      explanation: 'Section 2(a) of the POSH Act, 2013 defines "aggrieved woman" broadly to include regular, temporary, ad-hoc workers, interns, trainees, and even visitors.',
    },
  },
  {
    id: 'card-cyber',
    topic: 'Cyber Fraud & Digital Safety',
    badge: 'RBI & IT Act Rules',
    translations: {
      en: {
        title: 'Cyber Fraud & UPI Scam Protections',
        summary: 'Speed matters most—report within 1–3 hours to freeze stolen money.',
        points: [
          'Dial 1930 immediately or file at cybercrime.gov.in to place a bank lien on fraudster accounts.',
          'Under RBI Zero-Liability rules, you have zero liability for unauthorized electronic banking fraud if reported within 3 working days.',
          'Never share screen-sharing apps (AnyDesk/TeamViewer) or UPI PIN to "receive" money—PIN is ONLY required to send money.',
        ],
      },
      hi: {
        title: 'साइबर धोखाधड़ी और UPI सुरक्षा नियम',
        summary: 'समय सबसे महत्वपूर्ण है—चोरी हुए पैसे फ्रीज़ कराने के लिए 1–3 घंटे के भीतर रिपोर्ट करें।',
        points: [
          'तुरंत 1930 डायल करें या cybercrime.gov.in पर शिकायत दर्ज करें ताकि ठग का खाता फ्रीज़ हो सके।',
          'RBI के Zero-Liability नियम के अनुसार, अनधिकृत बैंकिंग धोखाधड़ी की सूचना 3 कार्यदिवसों में देने पर आपकी देनदारी शून्य होती है।',
          'पैसे "प्राप्त" करने के लिए कभी UPI PIN या स्क्रीन-शेयरिंग ऐप की आवश्यकता नहीं होती।',
        ],
      },
      ta: {
        title: 'சைபர் மோசடி & UPI பாதுகாப்பு விதிகள்',
        summary: 'வேகம் மிக முக்கியம் — பணத்தை முடக்க 1–3 மணி நேரத்திற்குள் புகார் அளிக்கவும்.',
        points: [
          'உடனடியாக 1930-க்கு அழைக்கவும் அல்லது cybercrime.gov.in-ல் புகார் பதிவு செய்யவும்.',
          'RBI Zero-Liability விதிப்படி, அங்கீகரிக்கப்படாத வங்கி மோசடியை 3 வேலை நாட்களுக்குள் தெரிவித்தால் உங்களுக்கு நிதி இழப்பு பொறுப்பு இல்லை.',
          'பணம் "பெற" ஒருபோதும் UPI PIN அல்லது Screen-sharing செயலிகள் தேவையில்லை.',
        ],
      },
    },
    quiz: {
      question: 'What is India’s 24x7 National Cyber Crime Helpline number to freeze fraudulent UPI/bank transfers?',
      options: ['1091', '1915', '1930', '181'],
      correctIndex: 2,
      explanation: '1930 is the National Cyber Crime Helpline operated by I4C (Ministry of Home Affairs) for immediate financial fraud reporting. (1915 is National Consumer Helpline.)',
    },
  },
];
