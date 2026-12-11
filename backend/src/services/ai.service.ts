import axios from 'axios';
import { CONFIG } from '../config';
import { logger } from '../utils/logger';

// Nashik–Trimbakeshwar Kumbh Mela Verified Knowledge Base
export const VERIFIED_KNOWLEDGE = {
  eventName: 'Nashik-Trimbakeshwar Kumbh Mela',
  location: 'Nashik and Trimbakeshwar, Maharashtra, India',
  sacredRivers: ['Godavari (Ganga of the South)'],
  primaryGhats: [
    'Ram Kund (Godavari River Ghat, Panchavati, Nashik) - Primary bathing ghat for Vaishnava Akharas & pilgrims',
    'Kushavarta Kund (Trimbakeshwar) - Primary sacred pond for Shaiva Akharas & pilgrims at the foot of Brahmagiri hills',
    'Lakshman Kund, Sita Kund, Kapila Sangam Ghats (Nashik)',
  ],
  keyDatesNotice: 'Please check official police and district collectorate circulars for exact upcoming Shahi Snan dates and auspicious royal procession timings.',
  importantFacilities: [
    'Sadhu Gram (Tapovan, Nashik) - Main encampment area for Akharas, holy saints, and community kitchens (Langar/Annakshetra)',
    'Trimbakeshwar Pilgrim Center - Near Jyotirlinga Temple premises with medical and police aid',
    'Emergency First Aid & Health Posts: Stationed at every 500m along Godavari Ghats and Trimbakeshwar pilgrimage routes',
    'Lost & Found Control Centers: Operational at Ram Kund Central Post, Tapovan Encampment, and Trimbakeshwar Bus Depot',
  ],
  safetyGuidelines: [
    'Keep your KumbhSetu Digital Visitor ID and Family Super ID card saved on your mobile or keep a printed QR badge.',
    'Children and senior citizens should wear their KumbhSetu wristband / QR badge at all times.',
    'In case of heavy crowd surge, follow marked one-way pedestrian routes and do not attempt to move against the flow.',
    'Do not dive into deep river zones; bathe only within marked barricaded shallow ghat platforms.',
    'If separated from your family, proceed immediately to the nearest KumbhSetu Help Desk or Police Booth.',
  ],
  emergencyChannels: {
    officialEmergency: 'Dial 112 for Police, 108 for Medical Emergency, 101 for Fire Emergency',
    kumbhSetuSOS: 'Use the in-app Red SOS button on your KumbhSetu dashboard for instant on-ground responder dispatch.',
  },
};

export class AiService {
  /**
   * Generates a context-aware, verified response to visitor inquiries
   */
  public static async answerQuestion(query: string, language: 'en' | 'hi' | 'mr' = 'en'): Promise<{
    answer: string;
    source: 'gemini_api' | 'verified_knowledge_engine';
    isFallback: boolean;
  }> {
    const trimmed = query.trim();

    // Check if Gemini API is configured
    if (CONFIG.AI_API_KEY) {
      try {
        const prompt = `You are "KumbhSetu Smart Assistant", the helpful digital companion for the Nashik-Trimbakeshwar Kumbh Mela.
User language preference: ${language === 'hi' ? 'Hindi' : language === 'mr' ? 'Marathi' : 'English'}.
User inquiry: "${trimmed}"

Instructions:
1. Provide accurate, empathetic, and concise assistance based strictly on verified Kumbh Mela facts.
2. Verified facts:
   - Primary sacred spots: Ram Kund (Panchavati, Nashik) and Kushavarta Kund (Trimbakeshwar).
   - Sadhu Gram is at Tapovan, Nashik.
   - For emergencies: In-app SOS button or National Helpline 112 / 108.
   - Registration provides a Family Super ID (e.g. KS-FAM-XXXXXX) and individual Visitor IDs.
3. NEVER invent unverified phone numbers, dates, or governmental decrees.
4. If asked to report an emergency, urge them to use the in-app SOS feature immediately.
5. Answer concisely in ${language === 'hi' ? 'Hindi' : language === 'mr' ? 'Marathi' : 'English'}.`;

        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${CONFIG.AI_API_KEY}`,
          {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 500,
            },
          },
          { timeout: 8000 }
        );

        const answerText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (answerText) {
          return {
            answer: answerText.trim(),
            source: 'gemini_api',
            isFallback: false,
          };
        }
      } catch (err: any) {
        logger.warn('Gemini API call failed or timed out. Falling back to Verified Knowledge Engine.', err.message);
      }
    }

    // Rule-based and Verified Knowledge Engine Fallback
    const lower = trimmed.toLowerCase();

    if (lower.includes('sos') || lower.includes('emergency') || lower.includes('help') || lower.includes('danger') || lower.includes('मदद') || lower.includes('आपत्कालीन')) {
      if (language === 'hi') {
        return {
          answer: '🚨 आपातकाल के लिए: कृपया अपने कुंभसेतु डैशबोर्ड पर लाल "SOS" बटन दबाएं। नजदीकी सुरक्षा अधिकारी और कंट्रोल रूम को तुरंत आपकी स्थिति भेजी जाएगी। आप राष्ट्रीय हेल्पलाइन 112 (पुलिस) या 108 (एम्बुलेंस) पर भी कॉल कर सकते हैं।',
          source: 'verified_knowledge_engine',
          isFallback: true,
        };
      } else if (language === 'mr') {
        return {
          answer: '🚨 तातडीच्या मदतीसाठी: कृपया तुमच्या कुंभसेतू डॅशबोर्डवरील लाल "SOS" बटण दाबा. नजीकच्या सुरक्षा पथकाला तात्काळ सूचना मिळेल. राष्ट्रीय मदत क्रमांक 112 (पोलीस) किंवा 108 (रुग्णवाहिका) वर संपर्क साधा.',
          source: 'verified_knowledge_engine',
          isFallback: true,
        };
      }
      return {
        answer: '🚨 For Immediate Emergency: Tap the RED SOS button on your KumbhSetu dashboard to notify nearby security posts and response officers instantly. You can also dial 112 (Police) or 108 (Ambulance).',
        source: 'verified_knowledge_engine',
        isFallback: true,
      };
    }

    if (lower.includes('missing') || lower.includes('lost person') || lower.includes('child') || lower.includes('गुमशुदा') || lower.includes('हरवलेली')) {
      if (language === 'hi') {
        return {
          answer: 'कुंभसेतु में लापता व्यक्ति की रिपोर्ट दर्ज करने के लिए अपने डैशबोर्ड पर "Report Missing Person" चुनें। फोटो, कपड़े और अंतिम स्थान भरें। कुंभसेतु का स्मार्ट मिलान सिस्टम और ग्राउंड टीम तुरंत खोज शुरू करेंगे।',
          source: 'verified_knowledge_engine',
          isFallback: true,
        };
      }
      return {
        answer: 'To report a missing person, go to your dashboard and select "Report Missing Person". Enter their photo, clothing details, and last seen spot. Authorized staff and our matching system will immediately cross-reference found reports.',
        source: 'verified_knowledge_engine',
        isFallback: true,
      };
    }

    if (lower.includes('ram kund') || lower.includes('kushavarta') || lower.includes('ghat') || lower.includes('snan') || lower.includes('स्नान')) {
      return {
        answer: 'The primary sacred bathing spots for Nashik-Trimbakeshwar Kumbh Mela are: 1) Ram Kund on Godavari River (Panchavati, Nashik) and 2) Kushavarta Kund (Trimbakeshwar Temple area). Sadhu Gram is situated at Tapovan, Nashik.',
        source: 'verified_knowledge_engine',
        isFallback: true,
      };
    }

    if (lower.includes('super id') || lower.includes('visitor id') || lower.includes('family') || lower.includes('परिवार')) {
      return {
        answer: 'KumbhSetu assigns a unique Family Super ID (e.g. KS-FAM-000128) to your registered household. Each member receives a personal Visitor ID (e.g. KS-VIS-000128-01) with a secure QR code for fast identification, assistance, and safety check-in.',
        source: 'verified_knowledge_engine',
        isFallback: true,
      };
    }

    // Default friendly response
    return {
      answer: `Welcome to KumbhSetu Assistant. I can assist you with Family Super ID registration, emergency SOS guidance, missing person reports, lost & found claims, and Nashik-Trimbakeshwar pilgrim facilities (Ram Kund, Kushavarta, Tapovan Sadhu Gram). Please type your specific question or choose a dashboard action.`,
      source: 'verified_knowledge_engine',
      isFallback: true,
    };
  }

  /**
   * Intelligently calculates match confidence between a Missing Person and a Found Person
   */
  public static calculateMissingPersonMatch(
    missing: {
      personName: string;
      age: number;
      gender: string;
      clothingDescription: string;
      physicalDescription: string;
      lastSeenLocation: string;
    },
    found: {
      approximateAge: number;
      gender: string;
      clothingDescription: string;
      physicalDescription: string;
      currentLocation: string;
    }
  ): { score: number; matchReasons: string[] } {
    let score = 0;
    const matchReasons: string[] = [];

    // Gender check
    if (missing.gender.toUpperCase() === found.gender.toUpperCase()) {
      score += 25;
      matchReasons.push('Gender matches');
    } else {
      // Different gender significantly reduces match likelihood
      return { score: 0, matchReasons: ['Gender mismatch'] };
    }

    // Age proximity (within +/- 3 years gives 25 points, +/- 7 years gives 15 points)
    const ageDiff = Math.abs(missing.age - found.approximateAge);
    if (ageDiff <= 3) {
      score += 25;
      matchReasons.push(`Age is very close (${missing.age} vs approx ${found.approximateAge})`);
    } else if (ageDiff <= 7) {
      score += 15;
      matchReasons.push(`Age is reasonably close (diff of ${ageDiff} years)`);
    }

    // Clothing description text token overlap
    const extractWords = (str: string) =>
      str
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 2);

    const missingWords = new Set([...extractWords(missing.clothingDescription), ...extractWords(missing.physicalDescription)]);
    const foundWords = extractWords(found.clothingDescription).concat(extractWords(found.physicalDescription));

    let commonWords = 0;
    foundWords.forEach((word) => {
      if (missingWords.has(word)) commonWords++;
    });

    if (commonWords >= 3) {
      score += 30;
      matchReasons.push(`High description overlap (${commonWords} matching visual features)`);
    } else if (commonWords >= 1) {
      score += 15;
      matchReasons.push(`Partial description overlap (${commonWords} keyword match)`);
    }

    // Location proximity similarity
    const mLoc = missing.lastSeenLocation.toLowerCase();
    const fLoc = found.currentLocation.toLowerCase();
    if (mLoc.includes('ram kund') && fLoc.includes('ram kund')) {
      score += 20;
      matchReasons.push('Found in same Ram Kund sector');
    } else if (mLoc.includes('tapovan') && fLoc.includes('tapovan')) {
      score += 20;
      matchReasons.push('Found in same Tapovan / Sadhu Gram sector');
    } else if (mLoc.includes('trimbak') && fLoc.includes('trimbak')) {
      score += 20;
      matchReasons.push('Found in Trimbakeshwar sector');
    }

    const finalScore = Math.min(100, score);
    return { score: finalScore, matchReasons };
  }

  /**
   * Suggests category and priority for citizen complaints using text heuristics
   */
  public static classifyComplaint(title: string, description: string): {
    suggestedCategory: string;
    suggestedPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    targetDepartment: string;
  } {
    const text = `${title} ${description}`.toLowerCase();

    if (text.includes('heart') || text.includes('unconscious') || text.includes('ambulance') || text.includes('collapsed') || text.includes('injury') || text.includes('bleeding')) {
      return {
        suggestedCategory: 'MEDICAL',
        suggestedPriority: 'CRITICAL',
        targetDepartment: 'MEDICAL',
      };
    }

    if (text.includes('stampede') || text.includes('crush') || text.includes('barricade broken') || text.includes('suffocation') || text.includes('crowd surge')) {
      return {
        suggestedCategory: 'CROWD_MANAGEMENT',
        suggestedPriority: 'CRITICAL',
        targetDepartment: 'EMERGENCY',
      };
    }

    if (text.includes('theft') || text.includes('stolen') || text.includes('pickpocket') || text.includes('robbery') || text.includes('snatched')) {
      return {
        suggestedCategory: 'THEFT',
        suggestedPriority: 'HIGH',
        targetDepartment: 'SECURITY',
      };
    }

    if (text.includes('suspicious') || text.includes('unattended bag') || text.includes('weapon') || text.includes('threat')) {
      return {
        suggestedCategory: 'SUSPICIOUS_ACTIVITY',
        suggestedPriority: 'HIGH',
        targetDepartment: 'SECURITY',
      };
    }

    if (text.includes('harassment') || text.includes('eve teasing') || text.includes('misbehavior')) {
      return {
        suggestedCategory: 'HARASSMENT',
        suggestedPriority: 'HIGH',
        targetDepartment: 'SECURITY',
      };
    }

    if (text.includes('toilet') || text.includes('garbage') || text.includes('dirty') || text.includes('smell') || text.includes('water clogged')) {
      return {
        suggestedCategory: 'SANITATION',
        suggestedPriority: 'MEDIUM',
        targetDepartment: 'COMPLAINT',
      };
    }

    if (text.includes('bus') || text.includes('parking') || text.includes('traffic') || text.includes('rickshaw') || text.includes('fare')) {
      return {
        suggestedCategory: 'TRANSPORT',
        suggestedPriority: 'MEDIUM',
        targetDepartment: 'EVENT_INFO',
      };
    }

    return {
      suggestedCategory: 'OTHER',
      suggestedPriority: 'LOW',
      targetDepartment: 'COMPLAINT',
    };
  }
}
