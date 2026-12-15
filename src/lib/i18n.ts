import type { LanguageCode } from './types';

export interface TranslationPack {
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  exploreProducts: string;
  tradeEnquiry: string;
  enquireNow: string;
  nav: {
    home: string;
    company: string;
    businesses: string;
    operations: string;
    news: string;
    contact: string;
    about: string;
    corporate: string;
    careers: string;
    ourBusinesses: string;
    products: string;
    quality: string;
    farmers: string;
    infrastructure: string;
    globalPresence: string;
    sustainability: string;
  };
  footer: {
    newsletterTitle: string;
    newsletterSubtitle: string;
    subscribe: string;
    whatsappChat: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationPack> = {
  en: {
    tagline: 'Growing Today. Sustaining Tomorrow.',
    heroTitle: 'Cultivating Trusted Agricultural Value Chains',
    heroSubtitle:
      'SAMATI AGRO GROUP integrates grower partnerships, cold-chain infrastructure, food processing, and international trade under unified quality governance.',
    exploreProducts: 'Explore Products',
    tradeEnquiry: 'Trade Enquiry',
    enquireNow: 'Enquire Now',
    nav: {
      home: 'Home',
      company: 'Company',
      businesses: 'Businesses',
      operations: 'Operations',
      news: 'News & Media',
      contact: 'Contact',
      about: 'About Us',
      corporate: 'Corporate & Investors',
      careers: 'Careers',
      ourBusinesses: 'Our Businesses',
      products: 'Products',
      quality: 'Quality & Certifications',
      farmers: 'Farmers',
      infrastructure: 'Infrastructure',
      globalPresence: 'Global Presence',
      sustainability: 'Sustainability & CSR',
    },
    footer: {
      newsletterTitle: 'Trade & Harvest Updates',
      newsletterSubtitle: 'Receive seasonal crop advisories, corporate updates, and product releases.',
      subscribe: 'Subscribe',
      whatsappChat: 'WhatsApp Business Desk',
    },
  },
  hi: {
    tagline: 'आज का विकास। कल की स्थिरता।',
    heroTitle: 'विश्वसनीय कृषि मूल्य श्रृंखलाओं का निर्माण',
    heroSubtitle:
      'समती एग्रो ग्रुप किसान साझेदारी, कोल्ड-चेन बुनियादी ढांचे, खाद्य प्रसंस्करण और अंतरराष्ट्रीय व्यापार को एकीकृत करता है।',
    exploreProducts: 'उत्पाद देखें',
    tradeEnquiry: 'व्यापार पूछताछ',
    enquireNow: 'संपर्क करें',
    nav: {
      home: 'होम',
      company: 'कंपनी',
      businesses: 'व्यवसाय',
      operations: 'संचालन',
      news: 'समाचार व मीडिया',
      contact: 'संपर्क',
      about: 'हमारे बारे में',
      corporate: 'कॉर्पोरेट व निवेशक',
      careers: 'करियर',
      ourBusinesses: 'हमारे व्यवसाय',
      products: 'उत्पाद',
      quality: 'गुणवत्ता व प्रमाणन',
      farmers: 'किसान नेटवर्क',
      infrastructure: 'बुनियादी ढांचा',
      globalPresence: 'वैश्विक उपस्थिति',
      sustainability: 'स्थिरता व सीएसआर',
    },
    footer: {
      newsletterTitle: 'व्यापार व फसल अपडेट',
      newsletterSubtitle: 'मौसमी फसल सलाह और कॉर्पोरेट अपडेट प्राप्त करें।',
      subscribe: 'सदस्यता लें',
      whatsappChat: 'व्हाट्सएप व्यापार डेस्क',
    },
  },
  mr: {
    tagline: 'आजची प्रगती. उद्याची शाश्वतता.',
    heroTitle: 'विश्वासार्ह कृषी मूल्य साखळीची निर्मिती',
    heroSubtitle:
      'समती अ‍ॅग्रो ग्रुप शेतकरी भागीदारी, शीतसाखळी पायाभूत सुविधा, अन्न प्रक्रिया आणि आंतरराष्ट्रीय व्यापार यांना एकत्रित करतो.',
    exploreProducts: 'उत्पादने पहा',
    tradeEnquiry: 'व्यापार चौकशी',
    enquireNow: 'संपर्क साधा',
    nav: {
      home: 'मुख्यपृष्ठ',
      company: 'कंपनी',
      businesses: 'व्यवसाय',
      operations: 'कार्यप्रणाली',
      news: 'बातम्या व माध्यम',
      contact: 'संपर्क',
      about: 'आमच्याविषयी',
      corporate: 'कॉर्पोरेट व गुंतवणूकदार',
      careers: 'करिअर',
      ourBusinesses: 'आमचे व्यवसाय',
      products: 'उत्पादने',
      quality: 'गुणवत्ता व प्रमाणन',
      farmers: 'शेतकरी भागीदारी',
      infrastructure: 'पायाभूत सुविधा',
      globalPresence: 'जागतिक उपस्थिती',
      sustainability: 'शाश्वतता व सीएसआर',
    },
    footer: {
      newsletterTitle: 'व्यापार आणि हंगाम अपडेट्स',
      newsletterSubtitle: 'हंगामी पीक सल्ला आणि कॉर्पोरेट बातम्या मिळवा.',
      subscribe: 'नोंदणी करा',
      whatsappChat: 'व्हाट्सअ‍ॅप व्यापार डेस्क',
    },
  },
  es: {
    tagline: 'Cultivando Hoy. Sosteniendo el Mañana.',
    heroTitle: 'Cadenas de Valor Agrícola de Confianza Global',
    heroSubtitle:
      'SAMATI AGRO GROUP integra alianzas con agricultores, infraestructura de cadena de frío, procesamiento de alimentos y comercio internacional.',
    exploreProducts: 'Explorar Productos',
    tradeEnquiry: 'Consulta Comercial',
    enquireNow: 'Contactar',
    nav: {
      home: 'Inicio',
      company: 'Empresa',
      businesses: 'Negocios',
      operations: 'Operaciones',
      news: 'Noticias y Medios',
      contact: 'Contacto',
      about: 'Sobre Nosotros',
      corporate: 'Corporativo e Inversores',
      careers: 'Carreras',
      ourBusinesses: 'Nuestros Negocios',
      products: 'Productos',
      quality: 'Calidad y Certificaciones',
      farmers: 'Agricultores',
      infrastructure: 'Infraestructura',
      globalPresence: 'Presencia Global',
      sustainability: 'Sostenibilidad y RSE',
    },
    footer: {
      newsletterTitle: 'Actualizaciones Comerciales',
      newsletterSubtitle: 'Reciba boletines de cosecha, novedades corporativas y lanzamientos.',
      subscribe: 'Suscribirse',
      whatsappChat: 'Mesa Comercial WhatsApp',
    },
  },
};
