import type { LocalizedText } from "../i18n/translations";

export interface DemoPreset {
  id: string;
  personaTag: LocalizedText;
  label: LocalizedText;
  inputLn: string;
  tttFwdEn: string;
  qaRoute: string;
  toolSummary?: string;
  displayAnswerEn: string;
  finalLn: string;
  sampleAudioUrl: string;
  measuredLatencies: {
    asrMs: number;
    respondMs: number;
    ttsOnnxCpuMs: number;
    ttsCudaMs: number;
  };
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "ecole-suivi",
    personaTag: { fr: "Suivi scolaire · Parent", en: "School Follow-up · Parent" },
    label: { fr: "Suivi scolaire & devoirs", en: "School lesson & homework" },
    inputLn:
      "Mwana na ngai ayekoli nini na kelasi ya lelo mpo na banzete (photosynthèse), mpe ndenge nini nakoki kosunga ye na mosala ya ndako?",
    tttFwdEn:
      "What did my child learn in class today about photosynthesis, and how can I help them with their homework?",
    qaRoute: "fast_qa",
    displayAnswerEn:
      "Photosynthesis is how green plants use sunlight, water, and air (carbon dioxide) to make their own food and release oxygen. To help with homework, ask your child to explain the three ingredients (sun, water, air) in their own words and connect it to crops or trees you know well.",
    finalLn:
      "Photosynthèse ezali ndenge banzete esalelaka moi, mai mpe mopɛpɛ mpo na kosala bilei na yango mpe kobimisa mopɛpɛ ya malamu. Mpo na kosunga mwana na mosala ya ndako, sɛngá ye alimbola biloko yango misato mpe kokanisa elongo na ye ndenge bilanga ekolaka.",
    sampleAudioUrl: "/samples/ecole-suivi.mp3",
    measuredLatencies: { asrMs: 920, respondMs: 1620, ttsOnnxCpuMs: 3520, ttsCudaMs: 265 },
  },
  {
    id: "sante-symptomes",
    personaTag: { fr: "Santé · Symptômes", en: "Health · Symptoms" },
    label: { fr: "Fièvre & maux de tête", en: "Fever & headache guidance" },
    inputLn:
      "Nazali na fièvre makasi mpe motó ezali koswa ngai banda lobi, nasala nini mpe ntango nini nasengeli kokende na lopitalo?",
    tttFwdEn:
      "I have had a high fever and headache since yesterday; what should I do and when should I go to the hospital?",
    qaRoute: "fast_qa",
    displayAnswerEn:
      "Drink plenty of clean water, rest in a cool place, and monitor your temperature. Because a high fever with headache can signal malaria or another infection, visit a health center promptly—and seek urgent care immediately if you have confusion, stiff neck, vomiting, or trouble breathing.",
    finalLn:
      "Melá mai mingi ya pɛto, pemá na esika ya malili mpe kɛngɛlá molunge ya nzoto. Lokola fièvre makasi na motó mpasi ekoki kozala malaria to bokɔnɔ mosusu, kende noki na lopitalo mpo na ekzamɛ, mingimingi soki ozali kosanza to kopema na mpasi.",
    sampleAudioUrl: "/samples/sante-symptomes.mp3",
    measuredLatencies: { asrMs: 890, respondMs: 1580, ttsOnnxCpuMs: 3240, ttsCudaMs: 270 },
  },
  {
    id: "vote-enrolement",
    personaTag: { fr: "Démarche citoyenne", en: "Civic Procedure" },
    label: { fr: "S'enrôler pour voter", en: "Voter registration" },
    inputLn: "Ndenge nini nakoki komikomisa mpo na boponi mpe mikanda nini basengaka?",
    tttFwdEn: "How can I register to vote and what documents are required?",
    qaRoute: "fast_qa",
    displayAnswerEn:
      "Go in person to an official electoral registration center during the enrollment period with proof of identity and citizenship (national ID, passport, birth certificate, or certified witness attestation depending on local rules) to receive your voter card.",
    finalLn:
      "Kende yo moko na esika ya Leta oyo bakomisaka bato mpo na boponi, mpe memá mokanda ya bomoto to ya mbotama mpo na kozwa karte na yo ya moponi.",
    sampleAudioUrl: "/samples/vote-enrolement.mp3",
    measuredLatencies: { asrMs: 810, respondMs: 1410, ttsOnnxCpuMs: 2130, ttsCudaMs: 245 },
  },
  {
    id: "depistage-prevention",
    personaTag: { fr: "Prévention santé", en: "Preventive Screening" },
    label: { fr: "Campagne de dépistage", en: "Health screening campaign" },
    inputLn: "Ndenge nini nakoki kokende kosala ekzamɛ ya dépistage na kampanye ya libateli ya nzoto?",
    tttFwdEn: "How can I attend a screening test during a preventive health campaign?",
    qaRoute: "fast_qa",
    displayAnswerEn:
      "Visit your nearest community health clinic or mobile screening tent announced by local health services. Screening is confidential, usually quick and free or low-cost, and lets you know your status early so you can protect yourself and your family.",
    finalLn:
      "Kende na lopitalo ya penepene to esika ya kampanye ya kolɔngɔnɔ ya nzoto; ekzamɛ ya dépistage esalemaka na bobombi mpe noki mpo oyeba ndenge nzoto na yo ezali mpe obatela libota na yo.",
    sampleAudioUrl: "/samples/depistage-prevention.mp3",
    measuredLatencies: { asrMs: 860, respondMs: 1490, ttsOnnxCpuMs: 2700, ttsCudaMs: 255 },
  },
  {
    id: "permis",
    personaTag: { fr: "Démarche administrative", en: "Administrative Info" },
    label: { fr: "Ndingisa ya mosala", en: "Work permit (Lingala)" },
    inputLn: "Ndingisa ya mosala ezali nini?",
    tttFwdEn: "What is a work permit?",
    qaRoute: "fast_qa",
    displayAnswerEn:
      "A work permit is an official government authorization allowing a foreign national to work legally in a host country.",
    finalLn:
      "Ndingisa ya mosala ezali mokanda ya Leta oyo epesaka nzela na moto oyo azali moto ya ekólo yango te asala mosala na mibeko.",
    sampleAudioUrl: "/samples/permis.mp3",
    measuredLatencies: { asrMs: 850, respondMs: 1380, ttsOnnxCpuMs: 1810, ttsCudaMs: 250 },
  },
  {
    id: "calc",
    personaTag: { fr: "Calcul du quotidien", en: "Everyday Math" },
    label: { fr: "Calcul 125 * 4 + 50", en: "Math 125 * 4 + 50" },
    inputLn: "125 * 4 + 50",
    tttFwdEn: "125 * 4 + 50",
    qaRoute: "fast_calc",
    toolSummary: "Calculatrice locale : 125 * 4 + 50 = 550",
    displayAnswerEn:
      "550. First, 125 multiplied by 4 equals 500. Adding 50 gives 550 (computed locally with our built-in calculator).",
    finalLn:
      "Ya liboso, 125 mbala 4 epesaka 500, mpe soki obakisi 50, eyano ezali 550.",
    sampleAudioUrl: "/samples/calc.mp3",
    measuredLatencies: { asrMs: 0, respondMs: 920, ttsOnnxCpuMs: 1500, ttsCudaMs: 140 },
  },
  {
    id: "secours",
    personaTag: { fr: "Urgence · Secours", en: "Emergency · First Aid" },
    label: { fr: "Premiers secours", en: "First aid (Lingala)" },
    inputLn: "Misala nini ya liboso ya lisungi esengeli kosalela moto oyo azwi likama tangu bazali kozela basungi?",
    tttFwdEn: "What are the first actions of assistance to provide to an injured person while waiting for rescue?",
    qaRoute: "fast_qa",
    displayAnswerEn:
      "Ensure the scene is safe, check whether the person is conscious and breathing, keep the airway clear, and apply firm pressure to any heavy bleeding while waiting for help.",
    finalLn:
      "Ya liboso, luká libateli ya esika, talá soki moto azali na mayele mpe azali kopema, mpe finá esika makila ezali kobima mingi ntango ozali kozela basungi.",
    sampleAudioUrl: "/samples/secours.mp3",
    measuredLatencies: { asrMs: 910, respondMs: 1750, ttsOnnxCpuMs: 1880, ttsCudaMs: 310 },
  },
];
