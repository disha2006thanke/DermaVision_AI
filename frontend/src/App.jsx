import React, { useEffect, useMemo, useRef, useState } from 'react';


import AIChatbot from "./AIChatbot";
import DoctorDashboard from "./DoctorDashboard";
import "./chatbot.css";




const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:5000/api'
).replace(/\/$/, '');

const STORAGE_PATIENTS = 'dermavision_patients_v3';
const STORAGE_LANGUAGE = 'dermavision_language_v3';

const I = ({ n, s = 19 }) => {
  const p = {
    width: s,
    height: s,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  };

  const d = {
    dash: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),

    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),

    hist: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <path d="M3 4v5h5" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    report: (
      <>
        <path d="M6 2h9l3 3v17H6z" />
        <path d="M9 13h6M9 17h6M9 9h3" />
      </>
    ),

    chart: (
      <>
        <path d="M4 19V5M4 19h17" />
        <path d="m7 15 4-4 3 2 5-7" />
      </>
    ),

    set: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19 15l1 1-2 2-1-1a7 7 0 0 1-2 1v2h-3v-2a7 7 0 0 1-2-1l-1 1-2-2 1-1a7 7 0 0 1-1-2H5v-3h2a7 7 0 0 1 1-2L7 7l2-2 1 1a7 7 0 0 1 2-1V3h3v2a7 7 0 0 1 2 1l1-1 2 2-1 1a7 7 0 0 1 1 2h2v3h-2a7 7 0 0 1-1 2z" />
      </>
    ),

    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-5" />
      </>
    ),

    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),

    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),

    upload: (
      <>
        <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
      </>
    ),

    camera: (
      <>
        <path d="M4 7h4l2-2h4l2 2h4v12H4z" />
        <circle cx="12" cy="13" r="3" />
      </>
    ),

    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),

    shield: (
      <>
        <path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
        <path d="m8.5 12 2.3 2.3 4.8-5" />
      </>
    ),

    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,

    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </>
    ),

    back: <path d="m15 18-6-6 6-6" />
  };

  return <svg {...p}>{d[n] || d.info}</svg>;
};

const initial = {
  name: '',
  age: '',
  gender: '',
  location: '',
  duration: '',
  size: '',
  color: '',
  shape: '',
  symptoms: '',
  family: '',
  sun: '',
  previous: ''
};

const translations = {
  en: {
    dashboard: 'Dashboard',
    newPrediction: 'New Prediction',
    history: 'Patient History',
    reports: 'Reports',
    analytics: 'Analytics',
    settings: 'Settings',
    doctorDashboard: 'Doctor Dashboard',
    abcdeAssessment: 'ABCDE Assessment',
    logout: 'Logout',
    search: 'Search patients, reports...',
    researcher: 'Researcher',
    aiService: 'AI Service',
    ready: 'Ready for analysis',
    language: 'Language',
    english: 'English',
    hindi: 'हिंदी',
    marathi: 'मराठी',

    overview: 'OVERVIEW',
    goodAfternoon: 'Good afternoon, Vaishnavi',
    monitor: 'Monitor AI-assisted skin lesion analysis from one workspace.',
    newAnalysis: 'New analysis',
    totalAnalyses: 'Total analyses',
    highRisk: 'High-risk results',
    benign: 'Benign / low-risk',
    validation: 'Validation accuracy',
    recent: 'Recent analyses',
    viewAll: 'View all',
    riskDistribution: 'Risk distribution',
    aiPipeline: 'AI pipeline',
    quickActions: 'Quick actions',
    uploadImage: 'Upload image',
    patientHistory: 'Patient history',
    generateReport: 'Generate report',
    modelAnalytics: 'Model analytics',

    welcome: 'Welcome back',
    signIn: 'Sign in to your DermaVision workspace',
    email: 'Email',
    password: 'Password',
    remember: 'Remember me',
    forgot: 'Forgot password?',
    login: 'Login',
    demo: 'Demo mode: any valid email/password opens the dashboard.',

    analysisResult: 'ANALYSIS RESULT',
    aiResult: 'AI-assisted result',
    review: 'Review prediction, image evidence and explanation.',
    report: 'Report',
    uploaded: 'Uploaded lesion image',
    patient: 'Patient',
    aiPrediction: 'AI Prediction',
    confidence: 'Confidence',
    risk: 'Risk',
    disclaimer:
      'This is a research decision-support result. Final diagnosis must be made by a qualified dermatologist.',
    preprocessing: 'Preprocessing',
    segmentation: 'Segmentation',
    gradcam: 'Grad-CAM',
    enhanced: 'Enhanced image',
    lesionMask: 'Lesion mask',
    connect: 'Connect to AI module',
    realHeatmap: 'Grad-CAM explanation is not available for this prediction.',

    records: 'PATIENT RECORDS',
    analysisHistory: 'Analysis history',
    searchHistory: 'Search by patient, Patient ID or prediction',
    allRisk: 'All risk levels',
    prediction: 'Prediction',
    date: 'Date',
    noRecords: 'No patient records yet',

    newAnalysisTitle: 'Skin lesion analysis',
    newAnalysisText:
      'Enter patient metadata and upload the lesion image used for AI analysis.',
    aiReady: '● AI service ready',
    existing: 'Existing Patient',
    newPatient: 'New Patient',
    existingHelp:
      'Enter the Patient ID to fetch the saved patient profile.',
    newHelp:
      'A unique Patient ID will be generated when the first prediction is saved.',
    patientId: 'Patient ID',
    fetchPatient: 'Fetch Patient',
    fetched: 'Patient profile fetched successfully.',
    notFound:
      'Patient ID not found. Please check the ID or create a new patient.',
    newPatientId: 'New Patient ID',
    patientProfile: 'Patient & clinical metadata',
    metadataNote:
      'Metadata is stored with the patient record. The current image model predicts from the lesion image.',
    lesionImage: 'Lesion image',
    change: 'Change',
    remove: 'Remove',
    uploadSkin: 'Upload skin lesion image',
    drag: 'Drag & drop or click to browse',
    jpg: 'JPG, JPEG, PNG • Maximum 5 MB',
    patientLinked: 'Patient-linked',
    readyAnalyze: 'Ready to analyze?',
    complete: 'Complete required fields and upload an image.',
    allInputs: 'All required inputs are available.',
    analyzing: 'Analyzing...',
    analyzeAI: 'Analyze with AI',
    back: 'Back',

    patientName: 'Patient Name *',
    age: 'Age *',
    gender: 'Gender *',
    bodyLocation: 'Body Location *',
    duration: 'Lesion Duration',
    size: 'Lesion Size',
    colour: 'Lesion Colour',
    shape: 'Lesion Shape',
    symptoms: 'Symptoms',
    family: 'Family History',
    sun: 'Sun Exposure',
    previous: 'Previous Skin Cancer',
    select: 'Select',
    female: 'Female',
    male: 'Male',
    other: 'Other',
    face: 'Face',
    scalp: 'Scalp',
    neck: 'Neck',
    chest: 'Chest',
    backBody: 'Back',
    arm: 'Arm',
    leg: 'Leg',
    hand: 'Hand',
    foot: 'Foot',
    itching: 'Itching, bleeding, pain...',

    low: 'Low',
    medium: 'Medium',
    high: 'High',
    suspicious: 'Suspicious class',
    nonSuspicious: 'Non-suspicious class',
    model: 'Model',
    device: 'Device',
    probabilities: 'Class probabilities',

    reportCenter: 'REPORT CENTER',
    clinicalReport: 'Clinical-style report',
    print: 'Print / Save PDF',
    pending: 'Pending',
    clinicalDisclaimer: 'Clinical disclaimer',
    reportText:
      'This system is intended for research and decision support. It does not replace clinical examination, dermoscopy, biopsy, or diagnosis by a qualified dermatologist.',

    modelMonitoring: 'MODEL MONITORING',
    analyticsText:
      'Use evaluation metrics from the trained model instead of demo placeholders.',
    accuracy: 'Accuracy',
    precision: 'Precision',
    recall: 'Recall',
    f1: 'F1 Score',
    currentBackend: 'Current backend',
    apiBase: 'API base URL',
    predictionEndpoint: 'Prediction endpoint',
    live: 'Live AI API',
    privacy: 'Privacy',
    privacyText:
      'Use authorized patient data only. Store sensitive information securely in a production deployment.',

    languageHint: 'Choose a language comfortable for you.',
    invalidImage: 'Please select an image file.',
    max5mb: 'Maximum file size is 5 MB.',
    unknown: 'Unknown',
    liveSessionRecords: 'Live session records',
    noRecordsYet: 'No records yet',
    currentTestAccuracy: 'Current model test accuracy',
    weightedPrecision: 'Weighted precision',
    weightedRecall: 'Weighted recall',
    weightedF1: 'Weighted F1',
    lesionAnalysis: 'Lesion analysis',
    explainability: 'Explainability',
    clinicalReportStep: 'Clinical report',
    pipeline1: 'Resize • normalize • artifact handling',
    pipeline2: 'Classification + segmentation',
    pipeline3: 'Grad-CAM / attention',
    pipeline4: 'Prediction + patient record',
    skinLesionReport: 'Skin Lesion Analysis Report',
    researchReport: 'Research decision-support report'
  },

  hi: {
    dashboard: 'डैशबोर्ड',
    newPrediction: 'नई भविष्यवाणी',
    history: 'मरीज़ इतिहास',
    reports: 'रिपोर्ट',
    analytics: 'विश्लेषण',
    settings: 'सेटिंग्स',
    doctorDashboard: 'डॉक्टर डैशबोर्ड',
    abcdeAssessment: 'ABCDE मूल्यांकन',
    logout: 'लॉगआउट',
    search: 'मरीज़ और रिपोर्ट खोजें...',
    researcher: 'रिसर्चर',
    aiService: 'AI सेवा',
    ready: 'विश्लेषण के लिए तैयार',
    language: 'भाषा',
    english: 'English',
    hindi: 'हिंदी',
    marathi: 'मराठी',

    overview: 'सारांश',
    goodAfternoon: 'नमस्ते, Vaishnavi',
    monitor: 'एक ही जगह से AI त्वचा घाव विश्लेषण देखें।',
    newAnalysis: 'नया विश्लेषण',
    totalAnalyses: 'कुल विश्लेषण',
    highRisk: 'उच्च जोखिम परिणाम',
    benign: 'सौम्य / कम जोखिम',
    validation: 'मान्यता सटीकता',
    recent: 'हाल के विश्लेषण',
    viewAll: 'सभी देखें',
    riskDistribution: 'जोखिम वितरण',
    aiPipeline: 'AI प्रक्रिया',
    quickActions: 'त्वरित कार्य',
    uploadImage: 'चित्र अपलोड करें',
    patientHistory: 'मरीज़ इतिहास',
    generateReport: 'रिपोर्ट बनाएं',
    modelAnalytics: 'मॉडल विश्लेषण',

    welcome: 'स्वागत है',
    signIn: 'अपने DermaVision कार्यक्षेत्र में साइन इन करें',
    email: 'ईमेल',
    password: 'पासवर्ड',
    remember: 'मुझे याद रखें',
    forgot: 'पासवर्ड भूल गए?',
    login: 'लॉगिन',
    demo: 'डेमो मोड: कोई भी मान्य ईमेल/पासवर्ड डैशबोर्ड खोलता है।',

    analysisResult: 'विश्लेषण परिणाम',
    aiResult: 'AI-सहायित परिणाम',
    review: 'भविष्यवाणी, चित्र और स्पष्टीकरण देखें।',
    report: 'रिपोर्ट',
    uploaded: 'अपलोड किया गया घाव चित्र',
    patient: 'मरीज़',
    aiPrediction: 'AI भविष्यवाणी',
    confidence: 'विश्वास स्तर',
    risk: 'जोखिम',
    disclaimer:
      'यह शोध निर्णय-सहायता परिणाम है। अंतिम निदान योग्य त्वचा विशेषज्ञ द्वारा किया जाना चाहिए।',
    preprocessing: 'प्रीप्रोसेसिंग',
    segmentation: 'सेगमेंटेशन',
    gradcam: 'Grad-CAM',
    enhanced: 'बेहतर किया गया चित्र',
    lesionMask: 'घाव मास्क',
    connect: 'AI मॉड्यूल से कनेक्ट करें',
    realHeatmap: 'इस prediction के लिए Grad-CAM explanation उपलब्ध नहीं है.',

    records: 'मरीज़ रिकॉर्ड',
    analysisHistory: 'विश्लेषण इतिहास',
    searchHistory: 'मरीज़, ID या भविष्यवाणी खोजें',
    allRisk: 'सभी जोखिम',
    prediction: 'भविष्यवाणी',
    date: 'तारीख',
    noRecords: 'अभी कोई मरीज़ रिकॉर्ड नहीं है',

    newAnalysisTitle: 'त्वचा घाव विश्लेषण',
    newAnalysisText:
      'मरीज़ की जानकारी भरें और AI विश्लेषण के लिए घाव चित्र अपलोड करें।',
    aiReady: '● AI सेवा तैयार',
    existing: 'पुराना मरीज़',
    newPatient: 'नया मरीज़',
    existingHelp:
      'सहेजी गई प्रोफ़ाइल पाने के लिए Patient ID दर्ज करें।',
    newHelp:
      'पहली भविष्यवाणी सेव होने पर नया Patient ID बनेगा।',
    patientId: 'Patient ID',
    fetchPatient: 'मरीज़ खोजें',
    fetched: 'मरीज़ प्रोफ़ाइल मिल गई।',
    notFound:
      'Patient ID नहीं मिला। ID जांचें या नया मरीज़ बनाएं।',
    newPatientId: 'नया Patient ID',
    patientProfile: 'मरीज़ और क्लिनिकल जानकारी',
    metadataNote:
      'जानकारी मरीज़ रिकॉर्ड के साथ सेव होगी। वर्तमान image model घाव चित्र से भविष्यवाणी करता है।',
    lesionImage: 'घाव चित्र',
    change: 'बदलें',
    remove: 'हटाएं',
    uploadSkin: 'त्वचा घाव चित्र अपलोड करें',
    drag: 'खींचें और छोड़ें या ब्राउज़ करने के लिए क्लिक करें',
    jpg: 'JPG, JPEG, PNG • अधिकतम 5 MB',
    patientLinked: 'मरीज़ से लिंक',
    readyAnalyze: 'विश्लेषण के लिए तैयार?',
    complete: 'आवश्यक जानकारी और चित्र पूरा करें।',
    allInputs: 'सभी आवश्यक जानकारी उपलब्ध है।',
    analyzing: 'विश्लेषण हो रहा है...',
    analyzeAI: 'AI से विश्लेषण',
    back: 'वापस',

    patientName: 'मरीज़ का नाम *',
    age: 'उम्र *',
    gender: 'लिंग *',
    bodyLocation: 'शरीर का स्थान *',
    duration: 'घाव की अवधि',
    size: 'घाव का आकार',
    colour: 'घाव का रंग',
    shape: 'घाव का आकार/आकृति',
    symptoms: 'लक्षण',
    family: 'पारिवारिक इतिहास',
    sun: 'धूप का संपर्क',
    previous: 'पिछला त्वचा कैंसर',
    select: 'चुनें',
    female: 'महिला',
    male: 'पुरुष',
    other: 'अन्य',
    face: 'चेहरा',
    scalp: 'सिर की त्वचा',
    neck: 'गर्दन',
    chest: 'छाती',
    backBody: 'पीठ',
    arm: 'बांह',
    leg: 'पैर',
    hand: 'हाथ',
    foot: 'पैर का पंजा',
    itching: 'खुजली, खून, दर्द...',

    low: 'कम',
    medium: 'मध्यम',
    high: 'उच्च',
    suspicious: 'संदिग्ध वर्ग',
    nonSuspicious: 'गैर-संदिग्ध वर्ग',
    model: 'मॉडल',
    device: 'डिवाइस',
    probabilities: 'वर्ग संभावनाएं',

    reportCenter: 'रिपोर्ट केंद्र',
    clinicalReport: 'क्लिनिकल-शैली रिपोर्ट',
    print: 'प्रिंट / PDF सेव करें',
    pending: 'लंबित',
    clinicalDisclaimer: 'क्लिनिकल अस्वीकरण',
    reportText:
      'यह सिस्टम शोध और निर्णय-सहायता के लिए है। यह चिकित्सकीय जांच, डर्मोस्कोपी, बायोप्सी या योग्य त्वचा विशेषज्ञ के निदान का विकल्प नहीं है।',

    modelMonitoring: 'मॉडल मॉनिटरिंग',
    analyticsText:
      'डेमो आंकड़ों की जगह प्रशिक्षित मॉडल के वास्तविक मूल्यांकन आंकड़े उपयोग करें।',
    accuracy: 'सटीकता',
    precision: 'प्रिसीजन',
    recall: 'रिकॉल',
    f1: 'F1 स्कोर',
    currentBackend: 'वर्तमान backend',
    apiBase: 'API base URL',
    predictionEndpoint: 'Prediction endpoint',
    live: 'Live AI API',
    privacy: 'गोपनीयता',
    privacyText:
      'केवल अधिकृत मरीज़ डेटा उपयोग करें। उत्पादन में संवेदनशील जानकारी सुरक्षित रखें।',

    languageHint: 'अपने लिए सुविधाजनक भाषा चुनें।',
    invalidImage: 'कृपया एक चित्र फ़ाइल चुनें।',
    max5mb: 'फ़ाइल का अधिकतम आकार 5 MB है।',
    unknown: 'पता नहीं',
    liveSessionRecords: 'लाइव सत्र रिकॉर्ड',
    noRecordsYet: 'अभी कोई रिकॉर्ड नहीं है',
    currentTestAccuracy: 'वर्तमान मॉडल परीक्षण सटीकता',
    weightedPrecision: 'Weighted precision',
    weightedRecall: 'Weighted recall',
    weightedF1: 'Weighted F1',
    lesionAnalysis: 'घाव विश्लेषण',
    explainability: 'व्याख्येयता',
    clinicalReportStep: 'क्लिनिकल रिपोर्ट',
    pipeline1: 'आकार बदलें • सामान्यीकरण • आर्टिफैक्ट हैंडलिंग',
    pipeline2: 'वर्गीकरण + सेगमेंटेशन',
    pipeline3: 'Grad-CAM / ध्यान',
    pipeline4: 'भविष्यवाणी + मरीज़ रिकॉर्ड',
    skinLesionReport: 'त्वचा घाव विश्लेषण रिपोर्ट',
    researchReport: 'शोध निर्णय-सहायता रिपोर्ट'
  },

  mr: {
    dashboard: 'डॅशबोर्ड',
    newPrediction: 'नवीन अंदाज',
    history: 'रुग्ण इतिहास',
    reports: 'रिपोर्ट',
    analytics: 'विश्लेषण',
    settings: 'सेटिंग्स',
    doctorDashboard: 'डॉक्टर डॅशबोर्ड',
    abcdeAssessment: 'ABCDE मूल्यांकन',
    logout: 'लॉगआउट',
    search: 'रुग्ण आणि रिपोर्ट शोधा...',
    researcher: 'संशोधक',
    aiService: 'AI सेवा',
    ready: 'विश्लेषणासाठी तयार',
    language: 'भाषा',
    english: 'English',
    hindi: 'हिंदी',
    marathi: 'मराठी',

    overview: 'आढावा',
    goodAfternoon: 'नमस्कार, Vaishnavi',
    monitor: 'एका ठिकाणाहून AI त्वचा-व्रण विश्लेषण पहा.',
    newAnalysis: 'नवीन विश्लेषण',
    totalAnalyses: 'एकूण विश्लेषणे',
    highRisk: 'उच्च-जोखीम निकाल',
    benign: 'सौम्य / कमी जोखीम',
    validation: 'Validation accuracy',
    recent: 'अलीकडील विश्लेषणे',
    viewAll: 'सर्व पहा',
    riskDistribution: 'जोखीम वितरण',
    aiPipeline: 'AI प्रक्रिया',
    quickActions: 'जलद कृती',
    uploadImage: 'चित्र अपलोड करा',
    patientHistory: 'रुग्ण इतिहास',
    generateReport: 'रिपोर्ट तयार करा',
    modelAnalytics: 'मॉडेल विश्लेषण',

    welcome: 'स्वागत आहे',
    signIn: 'तुमच्या DermaVision workspace मध्ये साइन इन करा',
    email: 'ईमेल',
    password: 'पासवर्ड',
    remember: 'मला लक्षात ठेवा',
    forgot: 'पासवर्ड विसरलात?',
    login: 'लॉगिन',
    demo: 'डेमो मोड: कोणताही valid ईमेल/पासवर्ड डॅशबोर्ड उघडतो.',

    analysisResult: 'विश्लेषण निकाल',
    aiResult: 'AI-सहाय्यित निकाल',
    review: 'भविष्यवाणी, चित्र आणि स्पष्टीकरण पहा.',
    report: 'रिपोर्ट',
    uploaded: 'अपलोड केलेले त्वचा-व्रण चित्र',
    patient: 'रुग्ण',
    aiPrediction: 'AI अंदाज',
    confidence: 'विश्वास पातळी',
    risk: 'जोखीम',
    disclaimer:
      'हा संशोधनासाठी निर्णय-सहाय्य निकाल आहे. अंतिम निदान पात्र त्वचारोगतज्ज्ञाने करावे.',
    preprocessing: 'प्रीप्रोसेसिंग',
    segmentation: 'सेगमेंटेशन',
    gradcam: 'Grad-CAM',
    enhanced: 'Enhanced image',
    lesionMask: 'Lesion mask',
    connect: 'AI मॉड्यूलशी जोडा',
    realHeatmap: 'या prediction साठी Grad-CAM explanation उपलब्ध नाही.',

    records: 'रुग्ण नोंदी',
    analysisHistory: 'विश्लेषण इतिहास',
    searchHistory: 'रुग्ण, Patient ID किंवा अंदाज शोधा',
    allRisk: 'सर्व जोखीम',
    prediction: 'अंदाज',
    date: 'तारीख',
    noRecords: 'अजून रुग्ण नोंदी नाहीत',

    newAnalysisTitle: 'त्वचेच्या व्रणाचे विश्लेषण',
    newAnalysisText:
      'रुग्णाची माहिती भरा आणि AI विश्लेषणासाठी त्वचेचे चित्र अपलोड करा.',
    aiReady: '● AI सेवा तयार',
    existing: 'जुना रुग्ण',
    newPatient: 'नवीन रुग्ण',
    existingHelp:
      'जतन केलेली रुग्ण प्रोफाइल मिळवण्यासाठी Patient ID टाका.',
    newHelp:
      'पहिला अंदाज सेव्ह झाल्यावर नवीन Patient ID तयार होईल.',
    patientId: 'Patient ID',
    fetchPatient: 'रुग्ण शोधा',
    fetched: 'रुग्णाची प्रोफाइल मिळाली.',
    notFound:
      'Patient ID सापडला नाही. ID तपासा किंवा नवीन रुग्ण तयार करा.',
    newPatientId: 'नवीन Patient ID',
    patientProfile: 'रुग्ण आणि क्लिनिकल माहिती',
    metadataNote:
      'माहिती रुग्णाच्या नोंदीसोबत सेव्ह होईल. सध्याचे image model त्वचेच्या चित्रावरून अंदाज करते.',
    lesionImage: 'त्वचेचे चित्र',
    change: 'बदला',
    remove: 'काढा',
    uploadSkin: 'त्वचेचे व्रण चित्र अपलोड करा',
    drag: 'Drag & drop करा किंवा browse करण्यासाठी क्लिक करा',
    jpg: 'JPG, JPEG, PNG • कमाल 5 MB',
    patientLinked: 'रुग्णाशी लिंक',
    readyAnalyze: 'विश्लेषणासाठी तयार?',
    complete: 'आवश्यक माहिती आणि चित्र पूर्ण करा.',
    allInputs: 'सर्व आवश्यक माहिती उपलब्ध आहे.',
    analyzing: 'विश्लेषण सुरू आहे...',
    analyzeAI: 'AI ने विश्लेषण करा',
    back: 'मागे',

    patientName: 'रुग्णाचे नाव *',
    age: 'वय *',
    gender: 'लिंग *',
    bodyLocation: 'शरीराचा भाग *',
    duration: 'व्रणाचा कालावधी',
    size: 'व्रणाचा आकार',
    colour: 'व्रणाचा रंग',
    shape: 'व्रणाची आकृती',
    symptoms: 'लक्षणे',
    family: 'कौटुंबिक इतिहास',
    sun: 'सूर्यप्रकाशाचा संपर्क',
    previous: 'पूर्वीचा त्वचा कर्करोग',
    select: 'निवडा',
    female: 'स्त्री',
    male: 'पुरुष',
    other: 'इतर',
    face: 'चेहरा',
    scalp: 'टाळू',
    neck: 'मान',
    chest: 'छाती',
    backBody: 'पाठ',
    arm: 'हाताचा वरचा भाग',
    leg: 'पाय',
    hand: 'हात',
    foot: 'पाऊल',
    itching: 'खाज, रक्त, वेदना...',

    low: 'कमी',
    medium: 'मध्यम',
    high: 'उच्च',
    suspicious: 'संशयास्पद वर्ग',
    nonSuspicious: 'गैर-संशयास्पद वर्ग',
    model: 'मॉडेल',
    device: 'डिव्हाइस',
    probabilities: 'वर्ग संभाव्यता',

    reportCenter: 'रिपोर्ट केंद्र',
    clinicalReport: 'क्लिनिकल-शैली रिपोर्ट',
    print: 'प्रिंट / PDF सेव्ह करा',
    pending: 'प्रलंबित',
    clinicalDisclaimer: 'क्लिनिकल सूचना',
    reportText:
      'ही प्रणाली संशोधन आणि निर्णय-सहाय्यासाठी आहे. ती वैद्यकीय तपासणी, डर्मोस्कोपी, बायोप्सी किंवा पात्र त्वचारोगतज्ज्ञाच्या निदानाचा पर्याय नाही.',

    modelMonitoring: 'मॉडेल मॉनिटरिंग',
    analyticsText:
      'डेमो आकडे बदलून प्रशिक्षित मॉडेलचे वास्तविक evaluation metrics वापरा.',
    accuracy: 'Accuracy',
    precision: 'Precision',
    recall: 'Recall',
    f1: 'F1 Score',
    currentBackend: 'सध्याचे backend',
    apiBase: 'API base URL',
    predictionEndpoint: 'Prediction endpoint',
    live: 'Live AI API',
    privacy: 'गोपनीयता',
    privacyText:
      'फक्त अधिकृत रुग्ण डेटा वापरा. उत्पादन प्रणालीमध्ये संवेदनशील माहिती सुरक्षित ठेवा.',

    languageHint: 'तुमच्यासाठी सोयीची भाषा निवडा.',
    invalidImage: 'कृपया चित्र फाइल निवडा.',
    max5mb: 'फाइलचा कमाल आकार 5 MB आहे.',
    unknown: 'माहित नाही',
    liveSessionRecords: 'लाइव्ह सत्र नोंदी',
    noRecordsYet: 'अजून नोंदी नाहीत',
    currentTestAccuracy: 'सध्याच्या मॉडेलची चाचणी अचूकता',
    weightedPrecision: 'Weighted precision',
    weightedRecall: 'Weighted recall',
    weightedF1: 'Weighted F1',
    lesionAnalysis: 'व्रण विश्लेषण',
    explainability: 'स्पष्टीकरणक्षमता',
    clinicalReportStep: 'क्लिनिकल रिपोर्ट',
    pipeline1: 'आकार बदला • सामान्यीकरण • आर्टिफॅक्ट हाताळणी',
    pipeline2: 'वर्गीकरण + सेगमेंटेशन',
    pipeline3: 'Grad-CAM / लक्ष केंद्रित करणे',
    pipeline4: 'अंदाज + रुग्ण नोंद',
    skinLesionReport: 'त्वचेच्या व्रणाचे विश्लेषण रिपोर्ट',
    researchReport: 'संशोधन निर्णय-सहाय्य रिपोर्ट'
  }
};

const conditionNames = {
  'Actinic Keratosis / Bowen Disease': {
    en: 'Actinic Keratosis / Bowen Disease',
    hi: 'एक्टिनिक केराटोसिस / बोवेन रोग',
    mr: 'अॅक्टिनिक केराटोसिस / बोवेन रोग'
  },

  'Basal Cell Carcinoma': {
    en: 'Basal Cell Carcinoma',
    hi: 'बेसल सेल कार्सिनोमा',
    mr: 'बेसल सेल कार्सिनोमा'
  },

  'Benign Keratosis': {
    en: 'Benign Keratosis',
    hi: 'सौम्य केराटोसिस',
    mr: 'सौम्य केराटोसिस'
  },

  Dermatofibroma: {
    en: 'Dermatofibroma',
    hi: 'डर्माटोफायब्रोमा',
    mr: 'डर्माटोफायब्रोमा'
  },

  'Melanocytic Nevus': {
    en: 'Melanocytic Nevus',
    hi: 'मेलानोसाइटिक नेवस',
    mr: 'मेलानोसाइटिक नेवस'
  },

  Melanoma: {
    en: 'Melanoma',
    hi: 'मेलानोमा',
    mr: 'मेलानोमा'
  },

  'Vascular Lesion': {
    en: 'Vascular Lesion',
    hi: 'वास्कुलर घाव',
    mr: 'व्हॅस्क्युलर व्रण'
  },
  'Normal Skin': {
    en: 'Normal Skin',
    hi: 'सामान्य त्वचा',
    mr: 'सामान्य त्वचा'
  },
  'Bacterial Cellulitis': {
    en: 'Bacterial Cellulitis',
    hi: 'बैक्टीरियल सेल्युलाइटिस',
    mr: 'जिवाणूंमुळे होणारा सेल्युलायटिस'
  },
  'Bacterial Impetigo': {
    en: 'Bacterial Impetigo',
    hi: 'बैक्टीरियल इम्पेटिगो',
    mr: 'जिवाणूंमुळे होणारा इम्पेटिगो'
  },
  'Athlete’s Foot': {
    en: 'Athlete’s Foot',
    hi: 'एथलीट फुट',
    mr: 'पायांवरील बुरशीजन्य संसर्ग'
  },
  'Nail Fungus': {
    en: 'Nail Fungus',
    hi: 'नाखूनों का फंगल संक्रमण',
    mr: 'नखांवरील बुरशीजन्य संसर्ग'
  },
  Ringworm: {
    en: 'Ringworm',
    hi: 'दाद',
    mr: 'गजकर्ण'
  },
  'Cutaneous Larva Migrans': {
    en: 'Cutaneous Larva Migrans',
    hi: 'त्वचा में लार्वा संक्रमण',
    mr: 'त्वचेतील अळीचा संसर्ग'
  },
  Chickenpox: {
    en: 'Chickenpox',
    hi: 'चेचक',
    mr: 'कांजण्या'
  },
  Shingles: {
    en: 'Shingles',
    hi: 'शिंगल्स',
    mr: 'नागीण'
  }
};

const optionNames = {
  '< 1 month': {
    en: '< 1 month',
    hi: '1 महीने से कम',
    mr: '1 महिन्यापेक्षा कमी'
  },

  '1–6 months': {
    en: '1–6 months',
    hi: '1–6 महीने',
    mr: '1–6 महिने'
  },

  '6–12 months': {
    en: '6–12 months',
    hi: '6–12 महीने',
    mr: '6–12 महिने'
  },

  '> 1 year': {
    en: '> 1 year',
    hi: '1 वर्ष से अधिक',
    mr: '1 वर्षापेक्षा जास्त'
  },

  '< 5 mm': {
    en: '< 5 mm',
    hi: '< 5 मिमी',
    mr: '< 5 मिमी'
  },

  '5–10 mm': {
    en: '5–10 mm',
    hi: '5–10 मिमी',
    mr: '5–10 मिमी'
  },

  '10–20 mm': {
    en: '10–20 mm',
    hi: '10–20 मिमी',
    mr: '10–20 मिमी'
  },

  '> 20 mm': {
    en: '> 20 mm',
    hi: '> 20 मिमी',
    mr: '> 20 मिमी'
  },

  Brown: {
    en: 'Brown',
    hi: 'भूरा',
    mr: 'तपकिरी'
  },

  Black: {
    en: 'Black',
    hi: 'काला',
    mr: 'काळा'
  },

  Red: {
    en: 'Red',
    hi: 'लाल',
    mr: 'लाल'
  },

  Mixed: {
    en: 'Mixed',
    hi: 'मिश्रित',
    mr: 'मिश्रित'
  },

  'Skin-coloured': {
    en: 'Skin-coloured',
    hi: 'त्वचा के रंग का',
    mr: 'त्वचेच्या रंगाचा'
  },

  Regular: {
    en: 'Regular',
    hi: 'नियमित',
    mr: 'नियमित'
  },

  Irregular: {
    en: 'Irregular',
    hi: 'अनियमित',
    mr: 'अनियमित'
  },

  Asymmetric: {
    en: 'Asymmetric',
    hi: 'असममित',
    mr: 'असममित'
  },

  No: {
    en: 'No',
    hi: 'नहीं',
    mr: 'नाही'
  },

  Yes: {
    en: 'Yes',
    hi: 'हाँ',
    mr: 'होय'
  },

  Unknown: {
    en: 'Unknown',
    hi: 'पता नहीं',
    mr: 'माहित नाही'
  },

  Low: {
    en: 'Low',
    hi: 'कम',
    mr: 'कमी'
  },

  Moderate: {
    en: 'Moderate',
    hi: 'मध्यम',
    mr: 'मध्यम'
  },

  High: {
    en: 'High',
    hi: 'उच्च',
    mr: 'उच्च'
  }
};

const optionLabel = (lang, value) =>
  optionNames[value]?.[lang] || value;

const localeFor = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN'
};

const tr = (lang, key) =>
  translations[lang]?.[key] ||
  translations.en[key] ||
  key;

const condition = (lang, name) =>
  conditionNames[name]?.[lang] || name;

const riskLabel = (lang, r) =>
  tr(lang, String(r || '').toLowerCase());

const localizedConditionName = (lang, value) => {
  const raw = String(value || 'Unknown');
  const key = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
  const codes = {
    normal: 'Normal Skin', normalskin: 'Normal Skin',
    akiec: 'Actinic Keratosis / Bowen Disease',
    bcc: 'Basal Cell Carcinoma', bkl: 'Benign Keratosis',
    df: 'Dermatofibroma', mel: 'Melanoma', nv: 'Melanocytic Nevus',
    vasc: 'Vascular Lesion', bacellulitis: 'Bacterial Cellulitis',
    baimpetigo: 'Bacterial Impetigo', fuathletesfoot: 'Athlete’s Foot',
    funailfungus: 'Nail Fungus', furingworm: 'Ringworm',
    pacutaneouslarvamigrans: 'Cutaneous Larva Migrans',
    vichickenpox: 'Chickenpox', vishingles: 'Shingles'
  };
  const canonical = codes[key] || raw;
  return condition(lang, canonical);
};

function readPatients() {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_PATIENTS) || '{}'
    );
  } catch {
    return {};
  }
}

function writePatients(v) {
  localStorage.setItem(
    STORAGE_PATIENTS,
    JSON.stringify(v)
  );
}

function newPatientId() {
  const patients = readPatients();

  let max = 0;

  Object.keys(patients).forEach(id => {
    const m = id.match(/DV-P-(\d+)/);

    if (m) {
      max = Math.max(max, Number(m[1]));
    }
  });

  return `DV-P-${String(max + 1).padStart(5, '0')}`;
}

function formatDate(
  d = new Date(),
  lang = 'en'
) {
  return d.toLocaleDateString(
    localeFor[lang] || 'en-IN',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }
  );
}

function LanguageSelect({
  lang,
  setLang
}) {
  return (
    <label className="language-select">
      <span>{tr(lang, 'language')}</span>

      <select
        value={lang}
        onChange={e =>
          setLang(e.target.value)
        }
      >
        <option value="en">
          {tr(lang, 'english')}
        </option>

        <option value="hi">
          {tr(lang, 'hindi')}
        </option>

        <option value="mr">
          {tr(lang, 'marathi')}
        </option>
      </select>
    </label>
  );
}

function Login({
  login,
  lang,
  setLang
}) {
  const [email, setEmail] =
    useState('');

  const [pass, setPass] =
    useState('');

  return (
    <div className="login">

      <div className="login-left">

        <div className="login-brand">

          <span className="logo">
            <I n="shield" />
          </span>

          <b>DermaVision AI</b>

          <LanguageSelect
            lang={lang}
            setLang={setLang}
          />

        </div>

        <div className="hero">

          <small>
            EXPLAINABLE MEDICAL AI
          </small>

          <h1>
            Smarter skin lesion analysis.
            <br />
            <em>
              Clearer AI explanations.
            </em>
          </h1>

          <p>
            Analyze a skin lesion image
            together with patient metadata
            and generate an AI-assisted
            classification, confidence score
            and explainability report.
          </p>

          <div className="chips">
            <span>✓ Image analysis</span>
            <span>✓ Metadata fusion</span>
            <span>✓ Grad-CAM</span>
          </div>

        </div>

      </div>

      <form
        className="login-card"
        onSubmit={e => {
          e.preventDefault();
          login();
        }}
      >

        <div className="login-icon">
          <I n="shield" s={30} />
        </div>

        <h2>
          {tr(lang, 'welcome')}
        </h2>

        <p>
          {tr(lang, 'signIn')}
        </p>

        <label>
          {tr(lang, 'email')}
        </label>

        <input
          type="email"
          value={email}
          onChange={e =>
            setEmail(e.target.value)
          }
          placeholder="you@example.com"
          required
        />

        <label>
          {tr(lang, 'password')}
        </label>

        <input
          type="password"
          value={pass}
          onChange={e =>
            setPass(e.target.value)
          }
          placeholder="Enter password"
          required
        />

        <div className="login-row">
          <span>
            ☐ {tr(lang, 'remember')}
          </span>

          <button
            type="button"
            className="link"
          >
            {tr(lang, 'forgot')}
          </button>
        </div>

        <button className="primary full">
          {tr(lang, 'login')}
        </button>

        <div className="demo">
          {tr(lang, 'demo')}
        </div>

      </form>

    </div>
  );
}

function Side({
  page,
  setPage,
  lang
}) {
  const items = [
    ['Dashboard', 'dash'],
    ['New Prediction', 'plus'],
    ['Patient History', 'hist'],
    ['Reports', 'report'],
    ['Analytics', 'chart'],
    ['Doctor Dashboard', 'shield'],
    ['ABCDE Assessment', 'shield'],
    ['Settings', 'set']
  ];

  const keys = {
    Dashboard: 'dashboard',
    'New Prediction': 'newPrediction',
    'Patient History': 'history',
    Reports: 'reports',
    Analytics: 'analytics',
    'Doctor Dashboard': 'doctorDashboard',
    'ABCDE Assessment': 'abcdeAssessment',
    Settings: 'settings'
  };

  return (
    <aside className="side">

      <div className="brand">

        <span className="logo">
          <I n="shield" />
        </span>

        <div>
          <b>DermaVision AI</b>
          <small>
            SKIN LESION ANALYSIS
          </small>
        </div>

      </div>

      <nav>

        {items.map(item => (
          <button
            className={
              page === item[0]
                ? 'active'
                : ''
            }
            onClick={() =>
              setPage(item[0])
            }
            key={item[0]}
          >

            <I n={item[1]} />

            {tr(
              lang,
              keys[item[0]]
            )}

          </button>
        ))}

      </nav>

      <div className="side-bottom">

        <div className="ready">

          <i />

          <div>
            <b>
              {tr(lang, 'aiService')}
            </b>

            <small>
              {tr(lang, 'ready')}
            </small>
          </div>

        </div>

        <button
          onClick={() =>
            setPage('Login')
          }
        >
          <I n="logout" />

          {tr(lang, 'logout')}
        </button>

      </div>

    </aside>
  );
}

function Top({
  title,
  lang,
  setLang
}) {
  const titleKey = {
    Dashboard: 'dashboard',
    'New Prediction':
      'newPrediction',
    'Patient History':
      'history',
    Reports: 'reports',
    Analytics: 'analytics',
    'Doctor Dashboard': 'doctorDashboard',
    'ABCDE Assessment': 'abcdeAssessment',
    Settings: 'settings',
    'Prediction Result':
      'analysisResult'
  }[title];

  return (
    <header className="top">

      <b>
        {tr(
          lang,
          titleKey || title
        )}
      </b>

      <div className="top-right">

        <div className="search">

          <I
            n="search"
            s={15}
          />

          <input
            placeholder={tr(
              lang,
              'search'
            )}
          />

        </div>

        <LanguageSelect
          lang={lang}
          setLang={setLang}
        />

        <I
          n="bell"
          s={18}
        />

        <div className="avatar">
          V
        </div>

        <div className="user">
          <b>Vaishnavi</b>
          <small>
            {tr(
              lang,
              'researcher'
            )}
          </small>
        </div>

      </div>

    </header>
  );
}

function Layout({
  page,
  setPage,
  children,
  lang,
  setLang
}) {
  const [dermaSageOpen, setDermaSageOpen] = useState(false);

  // Do not show the floating assistant on the login screen.
  const showAssistants = page !== 'Login';

  return (
    <>
      <div className="shell">
        <Side
          page={page}
          setPage={setPage}
          lang={lang}
        />
        <main>
          <Top
            title={page}
            lang={lang}
            setLang={setLang}
          />
          <div className="content">
            {children}
          </div>
        </main>
      </div>

      {showAssistants && (
        <>
          <div className="dermasage-launcher-wrap">
            <button
              type="button"
              className={`dermasage-launcher ${dermaSageOpen ? 'is-open' : ''}`}
              onClick={() => setDermaSageOpen(open => !open)}
              aria-label={dermaSageOpen ? 'Close DermaSage AI assistant' : 'Open DermaSage AI assistant'}
              aria-expanded={dermaSageOpen}
              title="DermaSage AI — Skin Health Assistant"
            >
              {dermaSageOpen ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3.5a8.5 8.5 0 0 0-7.2 13l-1 4 4.2-1.1A8.5 8.5 0 1 0 12 3.5Z" />
                  <path d="M8 10h.01M12 10h.01M16 10h.01M8.5 14c1.8 1.8 5.2 1.8 7 0" />
                </svg>
              )}
              {!dermaSageOpen && <span className="dermasage-pulse" />}
            </button>
            {!dermaSageOpen && (
              <span className="dermasage-tooltip">DermaSage AI</span>
            )}
          </div>

          {dermaSageOpen && (
            <section className="dermasage-panel" aria-label="DermaSage AI chatbot">
              <header className="dermasage-panel-header">
                <div className="dermasage-brand-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3.5a8.5 8.5 0 0 0-7.2 13l-1 4 4.2-1.1A8.5 8.5 0 1 0 12 3.5Z" />
                    <path d="M8 10h.01M12 10h.01M16 10h.01M8.5 14c1.8 1.8 5.2 1.8 7 0" />
                  </svg>
                </div>
                <div className="dermasage-panel-title">
                  <strong>DermaSage AI</strong>
                  <span>Skin Health Assistant</span>
                </div>
                <button
                  type="button"
                  className="dermasage-close"
                  onClick={() => setDermaSageOpen(false)}
                  aria-label="Close chatbot"
                >
                  ×
                </button>
              </header>
              <div className="dermasage-panel-body">
                <AIChatbot />
              </div>
            </section>
          )}
        </>
      )}

    </>
  );
}

function Metric({
  label,
  value,
  sub
}) {
  return (
    <div className="metric">

      <small>{label}</small>

      <strong>{value}</strong>

      <span>{sub}</span>

    </div>
  );
}

function Dashboard({
  go,
  history,
  lang
}) {
  const total = history.length;

  const high =
    history.filter(
      x => x.risk === 'High'
    ).length;

  const low =
    history.filter(
      x => x.risk === 'Low'
    ).length;

  return (
    <>
      <div className="heading">

        <div>

          <small>
            {tr(lang, 'overview')}
          </small>

          <h1>
            {tr(
              lang,
              'goodAfternoon'
            )}
          </h1>

          <p>
            {tr(
              lang,
              'monitor'
            )}
          </p>

        </div>

        <button
          className="primary"
          onClick={() =>
            go('New Prediction')
          }
        >
          <I n="plus" />

          {tr(
            lang,
            'newAnalysis'
          )}
        </button>

      </div>

      <div className="metrics">

        <Metric
          label={tr(
            lang,
            'totalAnalyses'
          )}
          value={total}
          sub={tr(
            lang,
            'liveSessionRecords'
          )}
        />

        <Metric
          label={tr(
            lang,
            'highRisk'
          )}
          value={high}
          sub={
            total
              ? `${(
                  (high / total) *
                  100
                ).toFixed(1)}% of records`
              : tr(
                  lang,
                  'noRecordsYet'
                )
          }
        />

        <Metric
          label={tr(
            lang,
            'benign'
          )}
          value={low}
          sub={
            total
              ? `${(
                  (low / total) *
                  100
                ).toFixed(1)}% of records`
              : tr(
                  lang,
                  'noRecordsYet'
                )
          }
        />

        <Metric
          label={tr(
            lang,
            'validation'
          )}
          value="61.54%"
          sub={tr(
            lang,
            'currentTestAccuracy'
          )}
        />

      </div>

      <div className="grid">

        <section className="card">

          <div className="card-head">

            <b>
              {tr(
                lang,
                'recent'
              )}
            </b>

            <button
              className="link"
              onClick={() =>
                go('Patient History')
              }
            >
              {tr(
                lang,
                'viewAll'
              )}
            </button>

          </div>

          <div className="table">

            {history.length ? (
              <table>

                <thead>

                  <tr>
                    <th>ID</th>
                    <th>
                      {tr(
                        lang,
                        'patient'
                      )}
                    </th>
                    <th>
                      {tr(
                        lang,
                        'prediction'
                      )}
                    </th>
                    <th>
                      {tr(
                        lang,
                        'confidence'
                      )}
                    </th>
                    <th>
                      {tr(
                        lang,
                        'risk'
                      )}
                    </th>
                    <th>
                      {tr(
                        lang,
                        'date'
                      )}
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {history
                    .slice(0, 5)
                    .map(r => (
                      <tr key={r.id}>

                        <td>
                          {r.id}
                        </td>

                        <td>
                          {r.patient}
                        </td>

                        <td>
                          {condition(
                            lang,
                            r.condition
                          )}
                        </td>

                        <td>
                          {Number(
                            r.confidence
                          ).toFixed(2)}
                          %
                        </td>

                        <td>
                          <span
                            className={
                              'risk ' +
                              String(
                                r.risk
                              ).toLowerCase()
                            }
                          >
                            {riskLabel(
                              lang,
                              r.risk
                            )}
                          </span>
                        </td>

                        <td>
                          {r.date}
                        </td>

                      </tr>
                    ))}

                </tbody>

              </table>
            ) : (
              <div className="empty-mini">
                {tr(
                  lang,
                  'noRecords'
                )}
              </div>
            )}

          </div>

        </section>

        <section className="card">

          <div className="card-head">

            <b>
              {tr(
                lang,
                'riskDistribution'
              )}
            </b>

          </div>

          <div className="riskbox">

            <div className="donut" />

            <div className="legend">

              <span>
                ● {tr(lang, 'high')}
                <b>
                  {
                    total
                      ? Math.round(
                          (high /
                            total) *
                            100
                        )
                      : 0
                  }%
                </b>
              </span>

              <span>
                ● {tr(lang, 'medium')}
                <b>
                  {
                    total
                      ? Math.round(
                          (history.filter(
                            x =>
                              x.risk ===
                              'Medium'
                          ).length /
                            total) *
                            100
                        )
                      : 0
                  }%
                </b>
              </span>

              <span>
                ● {tr(lang, 'low')}
                <b>
                  {
                    total
                      ? Math.round(
                          (low /
                            total) *
                            100
                        )
                      : 0
                  }%
                </b>
              </span>

            </div>

          </div>

        </section>

      </div>

      <div className="grid bottom">

        <section className="card">

          <div className="card-head">
            <b>
              {tr(
                lang,
                'aiPipeline'
              )}
            </b>
          </div>

          <div className="pipeline">

            {[
              [
                '01',
                tr(
                  lang,
                  'preprocessing'
                ),
                tr(
                  lang,
                  'pipeline1'
                )
              ],
              [
                '02',
                tr(
                  lang,
                  'lesionAnalysis'
                ),
                tr(
                  lang,
                  'pipeline2'
                )
              ],
              [
                '03',
                tr(
                  lang,
                  'explainability'
                ),
                tr(
                  lang,
                  'pipeline3'
                )
              ],
              [
                '04',
                tr(
                  lang,
                  'clinicalReportStep'
                ),
                tr(
                  lang,
                  'pipeline4'
                )
              ]
            ].map(x => (
              <div key={x[0]}>

                <strong>
                  {x[0]}
                </strong>

                <b>
                  {x[1]}
                </b>

                <small>
                  {x[2]}
                </small>

              </div>
            ))}

          </div>

        </section>

        <section className="card">

          <div className="card-head">
            <b>
              {tr(
                lang,
                'quickActions'
              )}
            </b>
          </div>

          <div className="quick">

            <button
              onClick={() =>
                go('New Prediction')
              }
            >
              <I n="upload" />
              {tr(
                lang,
                'uploadImage'
              )}
            </button>

            <button
              onClick={() =>
                go('Patient History')
              }
            >
              <I n="hist" />
              {tr(
                lang,
                'patientHistory'
              )}
            </button>

            <button
              onClick={() =>
                go('Reports')
              }
            >
              <I n="report" />
              {tr(
                lang,
                'generateReport'
              )}
            </button>

            <button
              onClick={() =>
                go('Analytics')
              }
            >
              <I n="chart" />
              {tr(
                lang,
                'modelAnalytics'
              )}
            </button>

          </div>

        </section>

      </div>
    </>
  );
}

function Metadata({
  data,
  setData,
  lang
}) {
  const up = k => e =>
    setData(p => ({
      ...p,
      [k]: e.target.value
    }));

  const fields = [
    [
      'name',
      'patientName',
      'text'
    ],
    [
      'age',
      'age',
      'number'
    ],
    [
      'gender',
      'gender',
      'select:Female|Male|Other'
    ],
    [
      'location',
      'bodyLocation',
      'select:Face|Scalp|Neck|Chest|Back|Arm|Leg|Hand|Foot'
    ],
    [
      'duration',
      'duration',
      'select:< 1 month|1–6 months|6–12 months|> 1 year'
    ],
    [
      'size',
      'size',
      'select:< 5 mm|5–10 mm|10–20 mm|> 20 mm'
    ],
    [
      'color',
      'colour',
      'select:Brown|Black|Red|Mixed|Skin-coloured'
    ],
    [
      'shape',
      'shape',
      'select:Regular|Irregular|Asymmetric'
    ],
    [
      'symptoms',
      'symptoms',
      'text'
    ],
    [
      'family',
      'family',
      'select:No|Yes|Unknown'
    ],
    [
      'sun',
      'sun',
      'select:Low|Moderate|High'
    ],
    [
      'previous',
      'previous',
      'select:No|Yes|Unknown'
    ]
  ];

  return (
    <div className="metadata">

      {fields.map(
        ([k, l, t]) => (
          <div
            className="field"
            key={k}
          >

            <label>
              {tr(lang, l)}
            </label>

            {t.startsWith(
              'select:'
            ) ? (
              <select
                name={k}
                data-voice-field={k}
                value={data[k]}
                onChange={up(k)}
              >

                <option value="">
                  {tr(
                    lang,
                    'select'
                  )}
                </option>

                {t
                  .slice(7)
                  .split('|')
                  .map(o => (
                    <option
                      key={o}
                      value={o}
                    >
                      {optionLabel(
                        lang,
                        o
                      )}
                    </option>
                  ))}

              </select>
            ) : (
              <input
                type={t}
                name={k}
                data-voice-field={k}
                value={data[k]}
                onChange={up(k)}
                placeholder={
                  k === 'symptoms'
                    ? tr(
                        lang,
                        'itching'
                      )
                    : ''
                }
              />
            )}

          </div>
        )
      )}

    </div>
  );
}

function Uploader({
  preview,
  setPreview,
  file,
  setFile,
  lang
}) {
  const ref = useRef();

  const pick = f => {

    if (!f) return;

    if (
      !f.type.startsWith(
        'image/'
      )
    ) {
      return alert(
        tr(
          lang,
          'invalidImage'
        )
      );
    }

    if (
      f.size >
      5 * 1024 * 1024
    ) {
      return alert(
        tr(
          lang,
          'max5mb'
        )
      );
    }

    setFile(f);

    setPreview(
      URL.createObjectURL(f)
    );
  };

  return !preview ? (
    <div
      className="drop"
      onClick={() =>
        ref.current.click()
      }
    >

      <div className="upload-icon">
        <I
          n="upload"
          s={30}
        />
      </div>

      <b>
        {tr(
          lang,
          'uploadSkin'
        )}
      </b>

      <span>
        {tr(
          lang,
          'drag'
        )}
      </span>

      <small>
        {tr(
          lang,
          'jpg'
        )}
      </small>

      <input
        ref={ref}
        hidden
        type="file"
        accept="image/*"
        onChange={e =>
          pick(
            e.target.files?.[0]
          )
        }
      />

    </div>
  ) : (
    <div className="preview">

      <img
        src={preview}
        alt="Uploaded skin lesion"
      />

      <div>

        <b>
          {file?.name}
        </b>

        <small>
          {(
            file.size /
            1024 /
            1024
          ).toFixed(2)}{' '}
          MB
        </small>

        <div>

          <button
            type="button"
            className="secondary"
            onClick={() =>
              ref.current.click()
            }
          >
            {tr(
              lang,
              'change'
            )}
          </button>

          <button
            type="button"
            className="danger"
            onClick={() => {
              setFile(null);
              setPreview(null);
            }}
          >
            {tr(
              lang,
              'remove'
            )}
          </button>

        </div>

      </div>

      <input
        ref={ref}
        hidden
        type="file"
        accept="image/*"
        onChange={e =>
          pick(
            e.target.files?.[0]
          )
        }
      />

    </div>
  );
}

function InteractionMode({ lang, selectMode }) {
  const copy = {
    en: {
      eyebrow: 'ACCESSIBILITY',
      title: 'Choose how to use DermaVision AI',
      description: 'Your existing analysis workflow stays the same. Choose the way you prefer to enter patient information.',
      manual: 'Manual mode',
      manualText: 'Use the existing dashboard, forms and controls.',
      voice: 'Voice-guided mode',
      voiceText: 'Answer patient questions by speaking, then upload the skin photo and run the existing AI analysis.',
      continue: 'Continue',
      language: 'Your selected language is used for voice questions and spoken results where supported.'
    },
    hi: {
      eyebrow: 'सुलभ अनुभव',
      title: 'DermaVision AI का उपयोग कैसे करेंगे?',
      description: 'आपका मौजूदा विश्लेषण और बाकी सुविधाएँ वैसी ही रहेंगी। जानकारी भरने का तरीका चुनें।',
      manual: 'मैनुअल मोड',
      manualText: 'मौजूदा डैशबोर्ड और फ़ॉर्म का उपयोग करें।',
      voice: 'वॉइस मोड',
      voiceText: 'बोलकर मरीज़ की जानकारी दें, फिर त्वचा की तस्वीर अपलोड करके मौजूदा AI विश्लेषण चलाएँ।',
      continue: 'आगे बढ़ें',
      language: 'चुनी गई भाषा में सवाल और परिणाम सुनाए जाएँगे, जहाँ ब्राउज़र समर्थन करता है।'
    },
    mr: {
      eyebrow: 'सुलभ वापर',
      title: 'DermaVision AI कसा वापरायचा?',
      description: 'तुझा सध्याचा analysis आणि बाकी features तसेच राहतील. माहिती भरण्याची पद्धत निवड.',
      manual: 'Manual Mode',
      manualText: 'सध्याचा dashboard आणि forms वापर.',
      voice: 'Voice-Based Mode',
      voiceText: 'बोलून रुग्णाची माहिती दे, नंतर त्वचेचा फोटो upload करून सध्याचे AI analysis सुरू कर.',
      continue: 'पुढे जा',
      language: 'निवडलेल्या भाषेत प्रश्न आणि निकाल आवाजात सांगितले जातील, browser support असल्यास.'
    }
  }[lang] || null;
  const text = copy || {
    eyebrow: 'ACCESSIBILITY',
    title: 'Choose how to use DermaVision AI',
    description: 'Choose how you prefer to enter patient information.',
    manual: 'Manual mode',
    manualText: 'Use the existing dashboard and forms.',
    voice: 'Voice-guided mode',
    voiceText: 'Answer patient questions by speaking, then upload a skin photo and run the existing AI analysis.',
    continue: 'Continue',
    language: 'Voice support depends on your browser and selected language.'
  };
  const [choice, setChoice] = useState('manual');

  return (
    <div style={{ minHeight: 'calc(100vh - 90px)', display: 'grid', placeItems: 'center', padding: 24, background: '#f4f7fb' }}>
      <section className="card" style={{ width: 'min(780px, 100%)', padding: 32, borderRadius: 22, boxShadow: '0 16px 50px rgba(20,45,80,.10)' }}>
        <small style={{ color: '#2563eb', fontWeight: 800, letterSpacing: 1.2 }}>{text.eyebrow}</small>
        <h1 style={{ margin: '10px 0', color: '#102746', fontSize: 'clamp(25px, 4vw, 34px)' }}>{text.title}</h1>
        <p style={{ color: '#62748a', lineHeight: 1.7, marginBottom: 24 }}>{text.description}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
          {[
            { id: 'manual', title: text.manual, description: text.manualText, icon: '⌨️' },
            { id: 'voice', title: text.voice, description: text.voiceText, icon: '🎙️' }
          ].map(item => (
            <button key={item.id} type="button" onClick={() => setChoice(item.id)}
              aria-pressed={choice === item.id}
              style={{ textAlign: 'left', padding: 20, minHeight: 170, borderRadius: 16, border: choice === item.id ? '2px solid #2563eb' : '1px solid #d7e1ee', background: choice === item.id ? '#eff6ff' : '#fff', cursor: 'pointer', color: '#142a46' }}>
              <span style={{ fontSize: 28 }}>{item.icon}</span>
              <b style={{ display: 'block', margin: '12px 0 7px', fontSize: 17 }}>{item.title}</b>
              <span style={{ display: 'block', color: '#60738a', fontSize: 13, lineHeight: 1.6 }}>{item.description}</span>
            </button>
          ))}
        </div>
        <p style={{ color: '#66788e', fontSize: 12, lineHeight: 1.5, marginTop: 18 }}>{text.language}</p>
        <button type="button" className="primary" onClick={() => selectMode(choice)} style={{ width: '100%', marginTop: 8, justifyContent: 'center' }}>{text.continue} →</button>
      </section>
    </div>
  );
}


const VOICE_FIELDS = ['name', 'age', 'gender', 'location', 'duration', 'size', 'color', 'shape', 'symptoms', 'family', 'sun', 'previous'];

const VOICE_QUESTIONS = {
  en: [
    ['What is the patient’s full name?', 'name'],
    ['What is the patient’s age in years?', 'age'],
    ['What is the patient’s gender: female, male, or other?', 'gender'],
    ['Where is the skin spot located: face, scalp, neck, chest, back, arm, leg, hand, or foot?', 'location'],
    ['How long has it been present: less than one month, one to six months, six to twelve months, or more than one year?', 'duration'],
    ['What is its approximate size: less than five millimetres, five to ten, ten to twenty, or more than twenty millimetres?', 'size'],
    ['What is its colour: brown, black, red, mixed, or skin-coloured?', 'color'],
    ['Is its shape regular, irregular, or asymmetric?', 'shape'],
    ['What symptoms are present, such as itching, pain, bleeding, or no symptoms? You can say none.', 'symptoms'],
    ['Is there a family history of skin cancer or a similar condition? Say yes, no, or unknown.', 'family'],
    ['How much sun exposure does the patient usually get: low, moderate, or high?', 'sun'],
    ['Has the patient had a similar skin problem before? Say yes, no, or unknown.', 'previous']
  ],
  hi: [
    ['मरीज़ का पूरा नाम बताइए।', 'name'],
    ['मरीज़ की उम्र कितने साल है?', 'age'],
    ['लिंग बताइए: महिला, पुरुष या अन्य।', 'gender'],
    ['त्वचा का निशान कहाँ है: चेहरा, सिर, गर्दन, छाती, पीठ, बाँह, पैर, हाथ या पाँव?', 'location'],
    ['यह कब से है: एक महीने से कम, एक से छह महीने, छह से बारह महीने, या एक साल से अधिक?', 'duration'],
    ['इसका आकार बताइए: पाँच मिलीमीटर से कम, पाँच से दस, दस से बीस, या बीस मिलीमीटर से अधिक।', 'size'],
    ['रंग बताइए: भूरा, काला, लाल, मिला-जुला या त्वचा जैसा।', 'color'],
    ['आकार नियमित, अनियमित या असममित है?', 'shape'],
    ['क्या खुजली, दर्द, खून आना या कोई और लक्षण हैं? नहीं हैं तो कहें कोई लक्षण नहीं।', 'symptoms'],
    ['क्या परिवार में त्वचा कैंसर या ऐसी बीमारी का इतिहास है? हाँ, नहीं या पता नहीं कहें।', 'family'],
    ['धूप में रहने का स्तर कम, मध्यम या अधिक है?', 'sun'],
    ['क्या पहले भी ऐसी त्वचा की समस्या हुई है? हाँ, नहीं या पता नहीं कहें।', 'previous']
  ],
  mr: [
    ['रुग्णाचे पूर्ण नाव सांगा.', 'name'],
    ['रुग्णाचे वय किती वर्षे आहे?', 'age'],
    ['लिंग सांगा: स्त्री, पुरुष किंवा इतर.', 'gender'],
    ['त्वचेवरील डाग कुठे आहे: चेहरा, डोके, मान, छाती, पाठ, हाताचा वरचा भाग, पाय, हात किंवा पाऊल?', 'location'],
    ['हा डाग किती काळापासून आहे: एक महिन्यापेक्षा कमी, एक ते सहा महिने, सहा ते बारा महिने की एक वर्षापेक्षा जास्त?', 'duration'],
    ['डागाचा अंदाजे आकार सांगा: पाच मिलीमीटरपेक्षा कमी, पाच ते दहा, दहा ते वीस की वीस मिलीमीटरपेक्षा जास्त?', 'size'],
    ['रंग सांगा: तपकिरी, काळा, लाल, मिश्र किंवा त्वचेच्या रंगाचा.', 'color'],
    ['आकार नियमित, अनियमित की असममित आहे?', 'shape'],
    ['खाज, वेदना, रक्त येणे किंवा इतर लक्षणे आहेत का? नसल्यास लक्षणे नाहीत असे सांगा.', 'symptoms'],
    ['कुटुंबात त्वचेचा कर्करोग किंवा अशी समस्या झाली आहे का? हो, नाही किंवा माहीत नाही सांगा.', 'family'],
    ['सूर्यप्रकाशाचा संपर्क कमी, मध्यम की जास्त असतो?', 'sun'],
    ['यापूर्वी अशी त्वचेची समस्या झाली आहे का? हो, नाही किंवा माहीत नाही सांगा.', 'previous']
  ]
};

function normalizeVoiceAnswer(key, raw, lang) {
  const s = String(raw || '').trim();
  const v = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!s) return '';
  if (key === 'name' || key === 'symptoms') {
    if (/^(skip|none|no symptoms|नाही|काही नाही|माहित नाही|पता नहीं)$/i.test(s) && key === 'symptoms') return 'No symptoms';
    return s;
  }
  if (key === 'age') {
    const match = s.match(/\d{1,3}/);
    const hindiDigits = s.replace(/[०-९]/g, d => String('०१२३४५६७८९'.indexOf(d)));
    const number = match || hindiDigits.match(/\d{1,3}/);
    return number ? number[0] : '';
  }
  const has = (...words) => words.some(word => v.includes(word));
  if (key === 'gender') {
    if (has('female', 'woman', 'girl', 'स्त्री', 'महिला', 'औरत', 'ladki', 'mulgi')) return 'Female';
    if (has('male', 'man', 'boy', 'पुरुष', 'आदमी', 'ladka', 'mulga')) return 'Male';
    if (has('other', 'अन्य', 'इतर')) return 'Other';
  }
  if (key === 'location') {
    const opts = [
      ['Face', ['face', 'चेहरा', 'चेहऱ्यावर', 'mukh']],
      ['Scalp', ['scalp', 'head', 'सिर', 'डोके', 'टाळू']],
      ['Neck', ['neck', 'गर्दन', 'मान']],
      ['Chest', ['chest', 'छाती', 'सीना']],
      ['Back', ['back', 'पीठ', 'पाठ']],
      ['Arm', ['arm', 'बाँह', 'हाताचा वरचा', 'दंड']],
      ['Leg', ['leg', 'पैर', 'पाय']],
      ['Hand', ['hand', 'हाथ', 'हात']],
      ['Foot', ['foot', 'पाँव', 'पाऊल', 'तळपाय']]
    ];
    return opts.find(([_, words]) => has(...words))?.[0] || '';
  }
  if (key === 'duration') {
    if (has('less than one', 'less than a month', 'under one month', 'एक महिन्यापेक्षा कमी', 'एक महीने से कम', 'one month se kam')) return '< 1 month';
    if (has('one to six', '1 to 6', 'एक ते सहा', 'एक से छह', '1–6', '1-6')) return '1–6 months';
    if (has('six to twelve', '6 to 12', 'सहा ते बारा', 'छह से बारह', '6–12', '6-12')) return '6–12 months';
    if (has('year', 'वर्ष', 'साल', 'बारह महीने', 'एक वर्ष', 'एक साल')) return '> 1 year';
  }
  if (key === 'size') {
    if (has('less than five', 'under five', 'पाच मिलीमीटरपेक्षा कमी', 'पाँच मिलीमीटर से कम', '< 5')) return '< 5 mm';
    if (has('five to ten', '5 to 10', 'पाच ते दहा', 'पाँच से दस', '5–10', '5-10')) return '5–10 mm';
    if (has('ten to twenty', '10 to 20', 'दहा ते वीस', 'दस से बीस', '10–20', '10-20')) return '10–20 mm';
    if (has('more than twenty', 'over twenty', 'वीस मिलीमीटरपेक्षा जास्त', 'बीस मिलीमीटर से अधिक', '> 20')) return '> 20 mm';
  }
  if (key === 'color') {
    if (has('brown', 'तपकिरी', 'भूरा', 'भूरा')) return 'Brown';
    if (has('black', 'काळा', 'काला')) return 'Black';
    if (has('red', 'लाल')) return 'Red';
    if (has('mixed', 'मिश्र', 'मिला-जुला', 'मिला जुला')) return 'Mixed';
    if (has('skin-coloured', 'skin colored', 'skin colour', 'त्वचेच्या रंगाचा', 'त्वचा जैसा')) return 'Skin-coloured';
  }
  if (key === 'shape') {
    if (has('irregular', 'अनियमित')) return 'Irregular';
    if (has('regular', 'नियमित', 'सामान्य')) return 'Regular';
    if (has('asymmetric', 'asymmetrical', 'असममित')) return 'Asymmetric';
  }
  if (key === 'family' || key === 'previous') {
    if (has('unknown', 'not sure', 'dont know', 'do not know', 'माहीत नाही', 'पता नहीं', 'अनिश्चित')) return 'Unknown';
    if (has('yes', 'होय', 'हाँ', 'हो', 'haan', 'hai')) return 'Yes';
    if (has('no', 'नाही', 'नहीं', 'nahi', 'नकार')) return 'No';
  }
  if (key === 'sun') {
    if (has('low', 'कमी', 'कम')) return 'Low';
    if (has('moderate', 'medium', 'मध्यम')) return 'Moderate';
    if (has('high', 'जास्त', 'अधिक', 'ज्यादा')) return 'High';
  }
  return '';
}

function VoiceGuided({ lang, onLanguageChange, onComplete, onManual }) {
  // Always ask for the voice-assistant language first, even if the app used another language earlier.
  const [voiceLang, setVoiceLang] = useState('en');
  const [languageChosen, setLanguageChosen] = useState(false);
  const [languageHeard, setLanguageHeard] = useState('');
  const [languageListening, setLanguageListening] = useState(false);
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState({});
  const [status, setStatus] = useState('idle');
  const [heard, setHeard] = useState('');
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);
  const answersRef = useRef({});
  const stepRef = useRef(-1);
  const completedRef = useRef(false);
  const voiceLangRef = useRef(voiceLang);
  const questions = VOICE_QUESTIONS[voiceLang] || VOICE_QUESTIONS.en;

  const localeFor = value => value === 'mr' ? 'mr-IN' : value === 'hi' ? 'hi-IN' : 'en-IN';
  const languageLabel = value => value === 'mr' ? 'मराठी' : value === 'hi' ? 'हिंदी' : 'English';
  const textFor = (en, hi, mr, value = voiceLangRef.current) => value === 'mr' ? mr : value === 'hi' ? hi : en;

  const speakInLanguage = (message, targetLang, after) => {
    if (!('speechSynthesis' in window)) {
      setError(textFor(
        'Speech playback is not supported in this browser. You can continue in manual mode.',
        'इस ब्राउज़र में आवाज़ चलाने की सुविधा उपलब्ध नहीं है। आप मैनुअल मोड इस्तेमाल कर सकते हैं।',
        'या browser मध्ये आवाज ऐकवण्याची सुविधा उपलब्ध नाही. तुम्ही Manual Mode वापरू शकता.',
        targetLang
      ));
      setStatus('error');
      if (typeof after === 'function') after();
      return;
    }

    // Cancel any previous utterance and wait briefly for browser TTS voices to load.
    const synth = window.speechSynthesis;
    synth.cancel();
    const targetLocale = localeFor(targetLang);
    const utterance = new SpeechSynthesisUtterance(String(message || ''));
    utterance.lang = targetLocale;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (typeof after === 'function') after();
    };
    utterance.onend = finishOnce;
    utterance.onerror = event => {
      // Some browsers report a voice error even when they still finish the utterance.
      if (event?.error !== 'canceled' && event?.error !== 'interrupted') finishOnce();
    };

    const speakNow = () => {
      const voices = synth.getVoices();
      // Prefer a voice for the selected language. Do not force an English voice
      // for Hindi/Marathi; let the browser choose from the utterance locale if
      // an exact regional voice is not installed.
      const matching = voices.find(v => v.lang?.toLowerCase() === targetLocale.toLowerCase())
        || voices.find(v => v.lang?.toLowerCase().startsWith(targetLocale.slice(0, 2)))
        || (targetLang === 'mr' ? voices.find(v => v.lang?.toLowerCase().startsWith('hi')) : null);
      if (matching) utterance.voice = matching;
      synth.speak(utterance);
    };
    if (synth.getVoices().length) {
      speakNow();
    } else {
      let didSpeak = false;
      const speakOnce = () => {
        if (didSpeak) return;
        didSpeak = true;
        synth.removeEventListener?.('voiceschanged', speakOnce);
        speakNow();
      };
      synth.addEventListener?.('voiceschanged', speakOnce, { once: true });
      window.setTimeout(speakOnce, 700);
    }
  };

  const finishIntake = (next, targetLang) => {
    completedRef.current = true;
    setStatus('complete');
    const completionText = targetLang === 'mr'
      ? 'धन्यवाद. रुग्णाची माहिती नोंदवली आहे. आता त्वचेचा फोटो अपलोड करा. माहिती तपासा आणि मग AI analysis सुरू करा.'
      : targetLang === 'hi'
        ? 'धन्यवाद। मरीज़ की जानकारी दर्ज हो गई है। अब त्वचा की तस्वीर अपलोड करें। जानकारी जाँचें और फिर AI विश्लेषण शुरू करें।'
        : 'Thank you. The patient details have been collected. Next, upload the skin photo, review the details, and start AI analysis.';
    speakInLanguage(completionText, targetLang, () => {
      const completeProfile = VOICE_FIELDS.reduce((acc, field) => ({ ...acc, [field]: next[field] || '' }), {});
      // Store the chosen intake language with the collected answers.
      onComplete({ ...next, ...completeProfile, reportLanguage: targetLang });
    });
  };

  const listenForAnswer = (index, targetLang) => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setError(textFor(
        'Speech recognition is not supported in this browser. Please use Chrome or Edge, or switch to Manual Mode.',
        'इस ब्राउज़र में आवाज़ पहचानने की सुविधा उपलब्ध नहीं है। Chrome या Edge इस्तेमाल करें या मैनुअल मोड चुनें।',
        'या browser मध्ये voice recognition उपलब्ध नाही. Chrome किंवा Edge वापरा किंवा Manual Mode निवडा.',
        targetLang
      ));
      setStatus('error');
      return;
    }
    const targetQuestions = VOICE_QUESTIONS[targetLang] || VOICE_QUESTIONS.en;
    const recognition = new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = localeFor(targetLang);
    recognition.continuous = false;
    recognition.interimResults = false;
    // Multiple alternatives help with Hindi/Marathi accents and mixed-language answers.
    recognition.maxAlternatives = 3;
    recognition.onstart = () => setStatus('listening');
    recognition.onresult = event => {
      const key = targetQuestions[index]?.[1];
      if (!key) return;
      const alternatives = Array.from(event.results?.[0] || [])
        .map(item => String(item.transcript || '').trim())
        .filter(Boolean);
      const transcript = alternatives.find(value => normalizeVoiceAnswer(key, value, targetLang))
        || alternatives[0] || '';
      setHeard(transcript);
      const normalized = normalizeVoiceAnswer(key, transcript, targetLang);
      const next = { ...answersRef.current, [key]: normalized || transcript };
      answersRef.current = next;
      setAnswers(next);
      if (index < targetQuestions.length - 1) {
        const nextIndex = index + 1;
        stepRef.current = nextIndex;
        setStep(nextIndex);
        setStatus('speaking');
        window.setTimeout(() => {
          speakInLanguage(targetQuestions[nextIndex][0], targetLang, () => listenForAnswer(nextIndex, targetLang));
        }, 250);
      } else {
        finishIntake(next, targetLang);
      }
    };
    recognition.onerror = event => {
      if (event.error === 'aborted') return;
      setError(event.error === 'not-allowed'
        ? textFor('Microphone permission was denied. Allow microphone access in browser settings and try again.', 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग में अनुमति दें और फिर कोशिश करें।', 'Microphone permission मिळाली नाही. Browser settings मध्ये परवानगी द्या आणि पुन्हा प्रयत्न करा.', targetLang)
        : event.error === 'no-speech'
          ? textFor('No speech was detected. Press Repeat question and answer again.', 'आवाज़ नहीं मिली। सवाल दोहराएँ और फिर जवाब दें।', 'आवाज ऐकू आली नाही. प्रश्न पुन्हा ऐका आणि उत्तर द्या.', targetLang)
          : textFor(`Speech recognition error: ${event.error}. Please retry or use Manual Mode.`, `आवाज़ पहचानने में त्रुटि: ${event.error}। फिर कोशिश करें या मैनुअल मोड चुनें।`, `Voice recognition त्रुटी: ${event.error}. पुन्हा प्रयत्न करा किंवा Manual Mode वापरा.`, targetLang));
      setStatus('error');
    };
    recognition.onend = () => {
      if (!completedRef.current && !['speaking', 'complete', 'error'].includes(status)) setStatus('ready');
    };
    try { recognition.start(); }
    catch (e) {
      setError(textFor('Could not start the microphone. Press Start again.', 'माइक्रोफ़ोन शुरू नहीं हो सका। फिर से Start दबाएँ।', 'Microphone सुरू झाले नाही. पुन्हा Start दाबा.', targetLang));
      setStatus('error');
    }
  };

  const beginIntake = async targetLang => {
    if (!targetLang || !['en', 'hi', 'mr'].includes(targetLang)) return;
    const targetQuestions = VOICE_QUESTIONS[targetLang] || VOICE_QUESTIONS.en;
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(textFor('Microphone access requires localhost/HTTPS and a supported browser. Try Chrome or Edge.', 'माइक्रोफ़ोन के लिए localhost/HTTPS और समर्थित ब्राउज़र चाहिए। Chrome या Edge इस्तेमाल करें।', 'Microphone साठी localhost/HTTPS आणि समर्थित browser आवश्यक आहे. Chrome किंवा Edge वापरा.', targetLang));
      setStatus('error');
      return;
    }
    try {
      setStatus('permission');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      completedRef.current = false;
      answersRef.current = {};
      setAnswers({});
      setHeard('');
      stepRef.current = 0;
      setStep(0);
      setStatus('speaking');
      speakInLanguage(targetQuestions[0][0], targetLang, () => listenForAnswer(0, targetLang));
    } catch (e) {
      setError(textFor('Microphone permission was not granted. Allow access in the browser prompt and press Start again.', 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र में अनुमति दें और फिर Start दबाएँ।', 'Microphone permission मिळाली नाही. Browser मध्ये परवानगी द्या आणि पुन्हा Start दाबा.', targetLang));
      setStatus('error');
    }
  };

  const chooseVoiceLanguage = (value, spokenText = '') => {
    const nextLang = ['en', 'hi', 'mr'].includes(value) ? value : 'en';
    voiceLangRef.current = nextLang;
    setVoiceLang(nextLang);
    setLanguageChosen(true);
    setLanguageListening(false);
    setLanguageHeard(spokenText || languageLabel(nextLang));
    setError('');
    try { recognitionRef.current?.abort?.(); } catch (_) {}
    setStep(-1);
    stepRef.current = -1;
    completedRef.current = false;
    answersRef.current = {};
    setAnswers({});
    setHeard('');
    onLanguageChange?.(nextLang);
    // Start the first patient question directly in the selected language.
    // This avoids getting stuck if the browser does not fire a TTS onend event.
    setStatus('permission');
    void beginIntake(nextLang);
  };

  const chooseLanguageByVoice = async () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setError('Speech recognition is not supported in this browser. Please choose a language using the buttons.');
      setStatus('error');
      return;
    }
    setError('');
    setLanguageHeard('');
    setLanguageListening(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('microphone-unavailable');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      window.speechSynthesis?.cancel?.();
      const recognition = new Recognition();
      recognitionRef.current = recognition;
      recognition.lang = 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;
      recognition.onstart = () => setStatus('listening');
      recognition.onresult = event => {
        // Check every recognition alternative; Chrome may return the spoken language name
        // in Devanagari even when the recognition locale is en-IN.
        const alternatives = Array.from(event.results?.[0] || []).map(item => String(item.transcript || '').trim()).filter(Boolean);
        const transcript = alternatives.join(' / ');
        const normalized = alternatives.map(value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')).join(' ');
        setLanguageHeard(transcript || '(no speech detected)');
        if (/marathi|marāṭhī|मराठी|मराठ|मराठी भाषा|marati|marathi language/i.test(transcript + ' ' + normalized)) {
          chooseVoiceLanguage('mr', transcript || 'Marathi');
        } else if (/hindi|hindee|hindi language|हिंदी|हिन्दी|हिंदी भाषा|हिंदीच/i.test(transcript + ' ' + normalized)) {
          chooseVoiceLanguage('hi', transcript || 'Hindi');
        } else if (/english|इंग्लिश|इंग्रजी|अंग्रेजी|अंग्रेज़ी|इंग्लिश भाषा|english language/i.test(transcript + ' ' + normalized)) {
          chooseVoiceLanguage('en', transcript || 'English');
        } else {
          setLanguageListening(false);
          setStatus('ready');
          setError(transcript
            ? 'I heard “' + transcript + '”. Please say English, Hindi, or Marathi once more, or select a language button.'
            : 'I could not hear the language name. Please try again or select a language button.');
          speakInLanguage('Sorry, I did not catch that. Please say English, Hindi, or Marathi.', 'en');
        }
      };
      recognition.onerror = event => {
        setLanguageListening(false);
        setStatus('error');
        setError(event.error === 'not-allowed'
          ? 'Microphone permission was denied. Allow microphone access, then try again.'
          : 'Could not recognize the language name. Please say English, Hindi, or Marathi, or select a language button.');
      };
      recognition.onend = () => setLanguageListening(false);
      recognition.start();
    } catch (e) {
      setLanguageListening(false);
      setStatus('error');
      setError('Please allow microphone access and try again, or choose a language using the buttons.');
    }
  };

  const askQuestion = index => {
    if (!languageChosen) return;
    const targetQuestions = VOICE_QUESTIONS[voiceLang] || VOICE_QUESTIONS.en;
    const targetIndex = Math.max(0, Math.min(index, targetQuestions.length - 1));
    stepRef.current = targetIndex;
    setStep(targetIndex);
    setError('');
    speakInLanguage(targetQuestions[targetIndex][0], voiceLang, () => listenForAnswer(targetIndex, voiceLang));
    setStatus('speaking');
  };

  const start = () => beginIntake(voiceLangRef.current);
  const stop = () => {
    recognitionRef.current?.abort?.();
    window.speechSynthesis?.cancel?.();
    completedRef.current = true;
    setStatus('idle');
  };

  useEffect(() => {
    const prompt = 'Before we begin, which language would you prefer? Please say English, Hindi, or Marathi. I will listen now.';
    let active = true;
    const speakPrompt = () => {
      if (!active) return;
      if (!('speechSynthesis' in window)) {
        // Still try to listen; the language buttons remain available as a fallback.
        chooseLanguageByVoice();
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(prompt);
      utterance.lang = 'en-IN';
      utterance.rate = 0.9;
      let listeningStarted = false;
      const startListening = () => {
        if (!active || listeningStarted) return;
        listeningStarted = true;
        // Starting recognition automatically lets the user say the language after the prompt.
        window.setTimeout(() => { if (active) chooseLanguageByVoice(); }, 250);
      };
      utterance.onend = startListening;
      utterance.onerror = startListening;
      const voices = synth.getVoices();
      const matching = voices.find(v => v.lang?.toLowerCase() === 'en-in') || voices.find(v => v.lang?.toLowerCase().startsWith('en'));
      if (matching) utterance.voice = matching;
      synth.speak(utterance);
      // If speech synthesis never fires onend in this browser, don't leave the language picker stuck.
      window.setTimeout(startListening, 4500);
    };
    if ('speechSynthesis' in window && window.speechSynthesis.getVoices().length === 0) {
      let started = false;
      const ready = () => {
        if (started || !active) return;
        started = true;
        window.speechSynthesis.removeEventListener?.('voiceschanged', ready);
        speakPrompt();
      };
      window.speechSynthesis.addEventListener?.('voiceschanged', ready, { once: true });
      window.setTimeout(ready, 700);
    } else {
      speakPrompt();
    }
    return () => {
      active = false;
      recognitionRef.current?.abort?.();
      window.speechSynthesis?.cancel?.();
    };
  }, []);

  const title = voiceLang === 'mr' ? 'आवाजाद्वारे रुग्णाची माहिती' : voiceLang === 'hi' ? 'वॉइस से मरीज़ की जानकारी' : 'Voice-guided patient intake';
  const subtitle = voiceLang === 'mr'
    ? 'प्रश्न ऐका आणि प्रत्येक उत्तर मराठीत बोला. माहिती फॉर्ममध्ये भरली जाईल.'
    : voiceLang === 'hi'
      ? 'सवाल सुनें और हर जवाब हिंदी में बोलें। जानकारी फ़ॉर्म में भर दी जाएगी।'
      : 'Listen to each question and answer in English. Your answers will be filled into the form.';
  const startLabel = voiceLang === 'mr' ? 'पुन्हा सुरू करा' : voiceLang === 'hi' ? 'फिर से शुरू करें' : 'Restart voice intake';
  const manualLabel = voiceLang === 'mr' ? 'Manual Mode वापरा' : voiceLang === 'hi' ? 'मैनुअल मोड इस्तेमाल करें' : 'Use Manual Mode';
  const statusLabel = status === 'listening'
    ? (voiceLang === 'mr' ? 'ऐकत आहे… आता बोला' : voiceLang === 'hi' ? 'सुन रहा है… अब बोलें' : 'Listening… speak now')
    : status === 'speaking'
      ? (voiceLang === 'mr' ? 'प्रश्न विचारत आहे…' : voiceLang === 'hi' ? 'सवाल पूछ रहा है…' : 'Speaking the question…')
      : status === 'permission'
        ? (voiceLang === 'mr' ? 'Microphone permission तपासत आहे…' : voiceLang === 'hi' ? 'माइक्रोफ़ोन अनुमति जाँच रहे हैं…' : 'Requesting microphone permission…')
        : status === 'complete'
          ? (voiceLang === 'mr' ? 'माहिती पूर्ण झाली' : voiceLang === 'hi' ? 'जानकारी पूरी हुई' : 'Intake complete')
          : (voiceLang === 'mr' ? 'सुरू करण्यासाठी तयार' : voiceLang === 'hi' ? 'शुरू करने के लिए तैयार' : 'Ready to start');

  return (
    <div style={{ position: 'fixed', right: 22, bottom: 88, zIndex: 9999, width: 'min(440px, calc(100vw - 28px))', maxHeight: 'min(78vh, 720px)', overflowY: 'auto', background: '#f4f7fb', padding: 10, borderRadius: 20, boxShadow: '0 20px 65px rgba(15,35,65,.28)' }}>
      <section className="card" style={{ width: '100%', padding: 20, borderRadius: 16, boxShadow: '0 6px 24px rgba(20,45,80,.10)' }}>
        {!languageChosen && <div style={{ marginBottom: 18, padding: 15, background: '#eff6ff', border: '1px solid #cfe0fb', borderRadius: 14 }}>
          <b style={{ display: 'block', color: '#102746', marginBottom: 8 }}>Before we begin, which language would you prefer?</b>
          <p style={{ margin: '0 0 12px', color: '#62748a', fontSize: 13, lineHeight: 1.5 }}>Say English, Hindi, or Marathi, or click one of the buttons. After you choose, the assistant will start asking patient questions in that language.</p>
          <button type="button" className="secondary" onClick={chooseLanguageByVoice} disabled={languageListening} style={{ width: '100%', marginBottom: 10 }}>
            🎙️ {languageListening ? 'Listening for language…' : 'Say your language'}
          </button>
          {languageHeard && <p style={{ margin: '0 0 10px', color: '#047857', fontSize: 13 }}><b>You said:</b> {languageHeard}</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            {[{ value: 'en', label: 'English' }, { value: 'hi', label: 'हिंदी' }, { value: 'mr', label: 'मराठी' }].map(item => (
              <button key={item.value} type="button" onClick={() => chooseVoiceLanguage(item.value)} aria-pressed={languageChosen && voiceLang === item.value}
                style={{ border: '1px solid #d7e1ee', borderRadius: 10, padding: '10px 6px', background: '#fff', color: '#142a46', cursor: 'pointer', fontWeight: 700 }}>
                {item.label}
              </button>
            ))}
          </div>
          {error && <div role="alert" style={{ marginTop: 12, borderRadius: 12, padding: 13, background: '#fff1f2', color: '#b91c1c', lineHeight: 1.5 }}>{error}</div>}
        </div>}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
          <div style={{ width: 54, height: 54, borderRadius: 16, background: '#e0edff', color: '#1d4ed8', display: 'grid', placeItems: 'center', fontSize: 27 }}>🎙️</div>
          <div>
            <h1 style={{ margin: 0, color: '#102746', fontSize: 24 }}>{title}</h1>
            <p style={{ margin: '6px 0 0', color: '#62748a', lineHeight: 1.5 }}>{subtitle}</p>
          </div>
        </div>
        {languageChosen && <div style={{ marginBottom: 12, padding: '9px 12px', borderRadius: 10, background: '#ecfdf5', color: '#065f46', fontSize: 13 }}>
          <b>{voiceLang === 'mr' ? 'निवडलेली भाषा:' : voiceLang === 'hi' ? 'चुनी गई भाषा:' : 'Selected language:'}</b> {languageLabel(voiceLang)}
          {languageHeard && <span> · {voiceLang === 'mr' ? 'तुम्ही बोलले:' : voiceLang === 'hi' ? 'आपने कहा:' : 'You said:'} “{languageHeard}”</span>}
        </div>}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap', margin: '18px 0' }}>
          <b style={{ color: '#203653' }}>{statusLabel}</b>
          <span style={{ color: '#66788e', fontSize: 13 }}>{step >= 0 ? `${Math.min(step + 1, questions.length)} / ${questions.length}` : `0 / ${questions.length}`}</span>
        </div>
        <div style={{ height: 7, background: '#e6edf5', borderRadius: 10, overflow: 'hidden', marginBottom: 20 }}>
          <div style={{ width: `${step < 0 ? 0 : ((step + 1) / questions.length) * 100}%`, height: '100%', background: '#2563eb', transition: 'width .2s' }} />
        </div>
        <div style={{ background: '#f8fafc', border: '1px solid #e1e8f0', borderRadius: 14, padding: 18, minHeight: 92 }}>
          <small style={{ color: '#6b7e93' }}>{voiceLang === 'mr' ? 'सध्याचा प्रश्न' : voiceLang === 'hi' ? 'वर्तमान सवाल' : 'CURRENT QUESTION'}</small>
          <p style={{ margin: '8px 0 0', color: '#152c49', fontSize: 17, lineHeight: 1.6 }}>{step >= 0 ? questions[Math.min(step, questions.length - 1)]?.[0] : subtitle}</p>
          {heard && <p style={{ margin: '10px 0 0', color: '#047857', fontSize: 13 }}><b>{voiceLang === 'mr' ? 'ऐकले:' : voiceLang === 'hi' ? 'सुना:' : 'Heard:'}</b> {heard}</p>}
        </div>
        {error && languageChosen && <div role="alert" style={{ marginTop: 16, borderRadius: 12, padding: 13, background: '#fff1f2', color: '#b91c1c', lineHeight: 1.5 }}>{error}</div>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
          {languageChosen && <button type="button" className="primary" onClick={start} disabled={status === 'listening' || status === 'speaking' || status === 'permission'}>🎙️ {startLabel}</button>}
          <button type="button" className="secondary" onClick={() => askQuestion(Math.max(0, step))} disabled={!languageChosen || status === 'listening'}>{voiceLang === 'mr' ? 'प्रश्न पुन्हा ऐका' : voiceLang === 'hi' ? 'सवाल दोहराएँ' : 'Repeat question'}</button>
          <button type="button" className="secondary" onClick={stop}>{voiceLang === 'mr' ? 'थांबवा' : voiceLang === 'hi' ? 'रोकें' : 'Stop'}</button>
          <button type="button" className="secondary" onClick={onManual}>{manualLabel}</button>
        </div>
        <p style={{ marginTop: 18, color: '#697b90', fontSize: 12, lineHeight: 1.6 }}>
          {voiceLang === 'mr'
            ? 'टीप: voice recognition ची अचूकता browser आणि microphone वर अवलंबून असते. फॉर्ममध्ये भरलेली माहिती तपासा. फोटो upload करणे आवश्यक आहे.'
            : voiceLang === 'hi'
              ? 'ध्यान दें: आवाज़ पहचानने की सटीकता ब्राउज़र और माइक्रोफ़ोन पर निर्भर करती है। फ़ॉर्म में भरी जानकारी जाँचें। तस्वीर अपलोड करना ज़रूरी है।'
              : 'Note: speech recognition accuracy depends on your browser and microphone. Review the filled form. A skin photo is required.'}
        </p>
      </section>
    </div>
  );
}
function buildSpokenResult(result, lang) {
  const language = ['en', 'hi', 'mr'].includes(lang) ? lang : 'en';
  const isMr = language === 'mr';
  const isHi = language === 'hi';
  const say = (en, hi, mr) => isMr ? mr : isHi ? hi : en;
  const lesion = result?.lesion || {};
  const infection = result?.infection || {};
  const normality = result?.normality || {};
  const patient = result?.patient || {};
  const q = result?.quantitativeAnalysis || {};
  const xai = result?.gradcam || {};
  const rawCondition = lesion.condition || result?.condition || result?.prediction || 'Unknown';
  const confidence = Number(lesion.confidence ?? result?.confidence ?? 0);
  const risk = lesion.risk || result?.risk || 'not available';
  const normalDetected = normality.is_normal === true || normality.prediction === 'normal' || normality.predicted_class === 'normal';
  const className = String(lesion.predicted_class || result?.predicted_class || '').toLowerCase();
  const cancerSelected = ['akiec', 'bcc', 'mel'].includes(className) || lesion.suspicious === true || result?.suspicious === true;
  const infectionAvailable = infection.available !== false && Boolean(infection.condition || infection.prediction || infection.predicted_class);
  const finalCondition = normalDetected ? 'Normal Skin' : cancerSelected ? rawCondition : infectionAvailable ? (infection.condition || infection.prediction || infection.predicted_class) : rawCondition;

  const knownConditionNames = {
    normal: 'Normal Skin', normalskin: 'Normal Skin', akiec: 'Actinic Keratosis / Bowen Disease',
    bcc: 'Basal Cell Carcinoma', bkl: 'Benign Keratosis', df: 'Dermatofibroma',
    mel: 'Melanoma', nv: 'Melanocytic Nevus', vasc: 'Vascular Lesion',
    bacellulitis: 'Bacterial Cellulitis', baimpetigo: 'Bacterial Impetigo',
    fuathletesfoot: 'Athlete’s Foot', funailfungus: 'Nail Fungus', furingworm: 'Ringworm',
    pacutaneouslarvamigrans: 'Cutaneous Larva Migrans', vichickenpox: 'Chickenpox', vishingles: 'Shingles'
  };
  const localizedKnown = {
    'Normal Skin': { en: 'Normal skin', hi: 'सामान्य त्वचा', mr: 'सामान्य त्वचा' },
    'Actinic Keratosis / Bowen Disease': { en: 'Actinic Keratosis / Bowen Disease', hi: 'एक्टिनिक केराटोसिस / बोवेन रोग', mr: 'अॅक्टिनिक केराटोसिस / बोवेन रोग' },
    'Basal Cell Carcinoma': { en: 'Basal Cell Carcinoma', hi: 'बेसल सेल कार्सिनोमा', mr: 'बेसल सेल कार्सिनोमा' },
    'Benign Keratosis': { en: 'Benign Keratosis', hi: 'सौम्य केराटोसिस', mr: 'सौम्य केराटोसिस' },
    Dermatofibroma: { en: 'Dermatofibroma', hi: 'डर्माटोफाइब्रोमा', mr: 'डर्माटोफायब्रोमा' },
    'Melanocytic Nevus': { en: 'Melanocytic nevus', hi: 'मेलानोसाइटिक नेवस', mr: 'मेलानोसाइटिक नेवस' },
    Melanoma: { en: 'Melanoma', hi: 'मेलानोमा', mr: 'मेलानोमा' },
    'Vascular Lesion': { en: 'Vascular lesion', hi: 'रक्तवाहिका संबंधी घाव', mr: 'रक्तवाहिन्यांशी संबंधित व्रण' },
    'Bacterial Cellulitis': { en: 'Bacterial cellulitis', hi: 'बैक्टीरियल सेल्युलाइटिस', mr: 'जिवाणूंमुळे होणारा सेल्युलायटिस' },
    'Bacterial Impetigo': { en: 'Bacterial impetigo', hi: 'बैक्टीरियल इम्पेटिगो', mr: 'जिवाणूंमुळे होणारा इम्पेटिगो' },
    'Athlete’s Foot': { en: 'Athlete’s foot', hi: 'एथलीट फुट', mr: 'पायांवरील बुरशीजन्य संसर्ग' },
    'Nail Fungus': { en: 'Nail fungus', hi: 'नाखूनों का फंगल संक्रमण', mr: 'नखांवरील बुरशीजन्य संसर्ग' },
    Ringworm: { en: 'Ringworm', hi: 'दाद', mr: 'गजकर्ण' },
    'Cutaneous Larva Migrans': { en: 'Cutaneous larva migrans', hi: 'त्वचा में लार्वा संक्रमण', mr: 'त्वचेतील अळीचा संसर्ग' },
    Chickenpox: { en: 'Chickenpox', hi: 'चेचक', mr: 'कांजण्या' },
    Shingles: { en: 'Shingles', hi: 'शिंगल्स', mr: 'नागीण' }
  };
  const localizeCondition = value => {
    const raw = String(value || 'अज्ञात');
    const key = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
    const canonical = knownConditionNames[key] || raw;
    if (localizedKnown[canonical]) return localizedKnown[canonical][language];
    const translated = condition(language, canonical);
    if (translated && translated !== canonical) return translated;
    return raw;
  };
  const localizedRisk = value => {
    const key = String(value || '').toLowerCase();
    const map = {
      low: say('Low', 'कम जोखिम', 'कमी जोखीम'),
      medium: say('Medium', 'मध्यम जोखिम', 'मध्यम जोखीम'),
      moderate: say('Moderate', 'मध्यम जोखिम', 'मध्यम जोखीम'),
      high: say('High', 'उच्च जोखिम', 'उच्च जोखीम'),
      'not available': say('Not available', 'उपलब्ध नहीं', 'उपलब्ध नाही')
    };
    return map[key] || riskLabel(language, value) || value;
  };
  const pct = value => isMr ? `${Number(value || 0).toFixed(1)} टक्के` : isHi ? `${Number(value || 0).toFixed(1)} प्रतिशत` : `${Number(value || 0).toFixed(1)} percent`;
  const unavailable = say('not available', 'उपलब्ध नहीं', 'उपलब्ध नाही');

  const translateValue = (value, field = '') => {
    if (value === null || value === undefined || value === '') return '';
    const raw = String(value);
    const lower = raw.toLowerCase().trim();
    const common = {
      female: say('Female', 'महिला', 'स्त्री'), male: say('Male', 'पुरुष', 'पुरुष'), other: say('Other', 'अन्य', 'इतर'),
      yes: say('Yes', 'हाँ', 'होय'), no: say('No', 'नहीं', 'नाही'), unknown: say('Unknown', 'पता नहीं', 'माहित नाही'),
      low: say('Low', 'कम', 'कमी'), moderate: say('Moderate', 'मध्यम', 'मध्यम'), medium: say('Medium', 'मध्यम', 'मध्यम'), high: say('High', 'उच्च', 'उच्च'),
      brown: say('Brown', 'भूरा', 'तपकिरी'), black: say('Black', 'काला', 'काळा'), red: say('Red', 'लाल', 'लाल'), mixed: say('Mixed', 'मिश्रित', 'मिश्रित'),
      regular: say('Regular', 'नियमित', 'नियमित'), irregular: say('Irregular', 'अनियमित', 'अनियमित'), asymmetric: say('Asymmetric', 'असममित', 'असममित'),
      'no symptoms': say('No symptoms', 'कोई लक्षण नहीं', 'लक्षणे नाहीत'),
      face: say('Face', 'चेहरा', 'चेहरा'), scalp: say('Scalp', 'सिर की त्वचा', 'डोक्याची त्वचा'), neck: say('Neck', 'गर्दन', 'मान'), chest: say('Chest', 'छाती', 'छाती'), back: say('Back', 'पीठ', 'पाठ'), arm: say('Arm', 'बाँह', 'दंड'), leg: say('Leg', 'पैर', 'पाय'), hand: say('Hand', 'हाथ', 'हात'), foot: say('Foot', 'पाँव', 'पाऊल'),
      '< 1 month': say('Less than one month', 'एक महीने से कम', 'एक महिन्यापेक्षा कमी'), '1–6 months': say('One to six months', 'एक से छह महीने', 'एक ते सहा महिने'), '6–12 months': say('Six to twelve months', 'छह से बारह महीने', 'सहा ते बारा महिने'), '> 1 year': say('More than one year', 'एक वर्ष से अधिक', 'एक वर्षापेक्षा जास्त'),
      '< 5 mm': say('Less than five millimetres', 'पाँच मिलीमीटर से कम', 'पाच मिलीमीटरपेक्षा कमी'), '5–10 mm': say('Five to ten millimetres', 'पाँच से दस मिलीमीटर', 'पाच ते दहा मिलीमीटर'), '10–20 mm': say('Ten to twenty millimetres', 'दस से बीस मिलीमीटर', 'दहा ते वीस मिलीमीटर'), '> 20 mm': say('More than twenty millimetres', 'बीस मिलीमीटर से अधिक', 'वीस मिलीमीटरपेक्षा जास्त'),
      'skin-coloured': say('Skin coloured', 'त्वचा के रंग का', 'त्वचेच्या रंगाचा')
    };
    if (common[lower]) return common[lower];
    return optionLabel(language, raw);
  };

  const labels = isMr
    ? ['रुग्णाचे नाव', 'वय', 'लिंग', 'शरीराचा भाग', 'व्रणाचा कालावधी', 'व्रणाचा आकार', 'रंग', 'आकृती', 'लक्षणे', 'कौटुंबिक इतिहास', 'सूर्यप्रकाशाचा संपर्क', 'पूर्वीचा त्वचेचा कर्करोग']
    : isHi
      ? ['मरीज़ का नाम', 'उम्र', 'लिंग', 'शरीर का स्थान', 'घाव की अवधि', 'घाव का आकार', 'रंग', 'आकृति', 'लक्षण', 'पारिवारिक इतिहास', 'धूप का संपर्क', 'पहले त्वचा कैंसर']
      : ['Patient name', 'Age', 'Gender', 'Body location', 'Lesion duration', 'Lesion size', 'Colour', 'Shape', 'Symptoms', 'Family history', 'Sun exposure', 'Previous skin cancer'];
  const values = [patient.name, patient.age, patient.gender, patient.location, patient.duration, patient.size, patient.color, patient.shape, patient.symptoms, patient.family, patient.sun, patient.previous];
  const patientDetails = values.map((value, index) => {
    if (!value) return '';
    const translated = index === 0 || index === 1 || index === 8 ? String(value) : translateValue(value);
    return `${labels[index]}: ${translated}.`;
  }).filter(Boolean);

  const probabilities = Object.entries(lesion.probabilities || result?.probabilities || {})
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 3)
    .map(([label, value]) => `${localizeCondition(label)}: ${pct(Number(value) <= 1 ? Number(value) * 100 : value)}`);

  const methodName = say('Grad-CAM', 'ग्रैड-कैम', 'ग्रॅड-कॅम');
  const xaiDetails = xai.available
    ? say(
      `Explainable AI section. The ${methodName} method highlights image regions that influenced the model. Target class: ${localizeCondition(xai.target_class || xai.target || finalCondition)}. ${Object.keys(xai.statistics || {}).length ? 'Available image-attention measurements are included in the report.' : ''} Highlighted regions explain model attention; they do not confirm disease.`,
      `स्पष्टीकरण देने वाली कृत्रिम बुद्धिमत्ता का विवरण। ${methodName} विधि चित्र के उन हिस्सों को दिखाती है जिनका मॉडल के परिणाम पर प्रभाव पड़ा। लक्षित वर्ग: ${localizeCondition(xai.target_class || xai.target || finalCondition)}। ${Object.keys(xai.statistics || {}).length ? 'चित्र पर ध्यान से जुड़े उपलब्ध माप रिपोर्ट में शामिल हैं।' : ''} हाइलाइट किए गए हिस्से मॉडल के ध्यान को समझाते हैं; वे बीमारी की पुष्टि नहीं करते।`,
      `स्पष्टीकरणक्षम कृत्रिम बुद्धिमत्तेचे विवरण. ${methodName} पद्धत मॉडेलच्या निकालावर प्रभाव टाकणारे चित्रातील भाग दाखवते. लक्ष्य वर्ग: ${localizeCondition(xai.target_class || xai.target || finalCondition)}. ${Object.keys(xai.statistics || {}).length ? 'चित्रातील लक्षाशी संबंधित उपलब्ध मोजमापे अहवालात समाविष्ट आहेत.' : ''} ठळक दाखवलेले भाग मॉडेलचे लक्ष समजण्यास मदत करतात; ते आजाराची पुष्टी करत नाहीत.`
    )
    : say(
      'The model explanation is not available for this analysis because no attention map was returned.',
      'इस विश्लेषण के लिए मॉडल का स्पष्टीकरण उपलब्ध नहीं है, क्योंकि चित्र पर ध्यान दिखाने वाला नक्शा नहीं मिला।',
      'या विश्लेषणासाठी मॉडेलचे स्पष्टीकरण उपलब्ध नाही, कारण चित्रातील लक्ष दाखवणारा नकाशा मिळाला नाही.'
    );

  let guidance;
  if (normalDetected) {
    guidance = say(
      'The screening did not identify a suspicious lesion or infection in this image. Continue routine skin care and watch for any new or changing area. If a change persists, bleeds, hurts, or does not heal, seek professional medical advice. A normal screening result does not rule out every condition.',
      'जाँच में इस चित्र में कोई संदिग्ध घाव या संक्रमण नहीं मिला। त्वचा की सामान्य देखभाल जारी रखें और किसी नए या बदलते हिस्से पर ध्यान दें। बदलाव बना रहे, खून आए, दर्द हो या घाव ठीक न हो, तो चिकित्सकीय सलाह लें। सामान्य जाँच का परिणाम हर बीमारी की संभावना समाप्त नहीं करता।',
      'तपासणीत या चित्रात संशयास्पद व्रण किंवा संसर्ग आढळला नाही. त्वचेची नियमित काळजी घ्या आणि नवीन किंवा बदलणाऱ्या भागावर लक्ष ठेवा. बदल कायम राहिला, रक्त आले, दुखू लागले किंवा भाग बरा झाला नाही तर वैद्यकीय सल्ला घ्या. सामान्य तपासणीमुळे प्रत्येक आजाराची शक्यता पूर्णपणे नाकारली जात नाही.'
    );
  } else if (cancerSelected) {
    guidance = say(
      'The screening selected a suspicious skin-lesion category. This is not a confirmed diagnosis. Arrange an examination with a qualified dermatologist. Do not scratch, cut, burn, or try to remove the lesion yourself, and do not delay professional assessment because of the confidence score.',
      'जाँच में त्वचा के संदिग्ध घाव की श्रेणी चुनी गई है। यह पक्का निदान नहीं है। योग्य त्वचा विशेषज्ञ से जाँच करवाएँ। घाव को खुद खरोंचें, काटें, जलाएँ या हटाने की कोशिश न करें। विश्वास प्रतिशत के कारण विशेषज्ञ की जाँच में देरी न करें।',
      'तपासणीत संशयास्पद त्वचा-व्रणाची श्रेणी निवडली गेली आहे. हे निश्चित निदान नाही. पात्र त्वचारोगतज्ज्ञांकडून तपासणी करून घ्या. व्रण स्वतः खाजवू, कापू, जाळू किंवा काढण्याचा प्रयत्न करू नका. विश्वास पातळी पाहून तज्ज्ञांची तपासणी पुढे ढकलू नका.'
    );
  } else if (infectionAvailable) {
    guidance = say(
      'The infection screening result is ' + localizeCondition(infection.condition || infection.prediction || infection.predicted_class) + '. Keep the area clean and dry, avoid scratching, and do not share towels or personal items that touch the skin. Confirm the result with a healthcare professional, especially if the area spreads, becomes painful, produces discharge, or you feel unwell. Do not start prescription treatment based only on this result.',
      'संक्रमण की जाँच का परिणाम ' + localizeCondition(infection.condition || infection.prediction || infection.predicted_class) + ' है। प्रभावित हिस्से को साफ और सूखा रखें, खुजलाने से बचें और त्वचा के संपर्क में आने वाले तौलिए या निजी सामान साझा न करें। खासकर यदि हिस्सा फैल रहा हो, दर्द बढ़े, स्राव हो या तबीयत खराब लगे, तो स्वास्थ्य विशेषज्ञ से परिणाम की पुष्टि कराएँ। केवल इस परिणाम के आधार पर डॉक्टर की दवा शुरू न करें।',
      'संसर्ग तपासणीचा निकाल ' + localizeCondition(infection.condition || infection.prediction || infection.predicted_class) + ' असा आहे. प्रभावित भाग स्वच्छ आणि कोरडा ठेवा, खाजवणे टाळा आणि त्वचेला लागणारे टॉवेल किंवा वैयक्तिक वस्तू इतरांसोबत वापरू नका. भाग पसरत असेल, वेदना वाढत असतील, स्त्राव होत असेल किंवा तब्येत बरी नसेल तर आरोग्यतज्ज्ञांकडून निकालाची पुष्टी करून घ्या. फक्त या निकालावरून डॉक्टरांच्या सल्ल्याशिवाय औषधोपचार सुरू करू नका.'
    );
  } else {
    guidance = say(
      'The model selected a skin-lesion category. Observe changes in size, shape, colour, texture, or symptoms. Consider a dermatologist examination if the area persists or changes. Seek medical care if it bleeds, becomes painful, spreads, or does not heal. This result supports screening and is not a diagnosis.',
      'मॉडल ने त्वचा के घाव की एक श्रेणी चुनी है। आकार, आकृति, रंग, बनावट या लक्षणों में बदलाव पर ध्यान दें। घाव बना रहे या बदलता हो, तो त्वचा विशेषज्ञ से जाँच करवाएँ। खून आए, दर्द हो, फैलने लगे या ठीक न हो, तो चिकित्सा सहायता लें। यह परिणाम केवल शुरुआती जाँच में सहायता करता है, निदान नहीं है।',
      'मॉडेलने त्वचेच्या व्रणाची एक श्रेणी निवडली आहे. आकार, आकृती, रंग, पोत किंवा लक्षणांमधील बदल पाहत राहा. व्रण कायम राहिला किंवा बदलला तर त्वचारोगतज्ज्ञांकडून तपासणी करून घ्या. रक्त येत असेल, दुखत असेल, पसरत असेल किंवा बरा होत नसेल तर वैद्यकीय मदत घ्या. हा निकाल प्राथमिक तपासणीसाठी मदत करतो; तो निदान नाही.'
    );
  }

  const opening = say(
    `The analysis is complete. The estimated result is ${localizeCondition(finalCondition)}. Model confidence is ${pct(confidence)}. The reported risk is ${localizedRisk(risk)}. This is a screening estimate, not a confirmed diagnosis.`,
    `विश्लेषण पूरा हो गया है। अनुमानित परिणाम ${localizeCondition(finalCondition)} है। मॉडल का विश्वास स्तर ${pct(confidence)} है। बताया गया जोखिम ${localizedRisk(risk)} है। यह शुरुआती जाँच का अनुमान है, पक्का निदान नहीं।`,
    `विश्लेषण पूर्ण झाले आहे. अंदाजित निकाल ${localizeCondition(finalCondition)} आहे. मॉडेलची विश्वास पातळी ${pct(confidence)} आहे. नोंदवलेली जोखीम ${localizedRisk(risk)} आहे. हा प्राथमिक तपासणीचा अंदाज आहे; निश्चित निदान नाही.`
  );
  const infectionText = infectionAvailable ? say(
    `The additional infection-model result is ${localizeCondition(infection.condition || infection.prediction || infection.predicted_class)}, with confidence ${pct(infection.confidence || 0)}.`,
    `अतिरिक्त संक्रमण-मॉडल का परिणाम ${localizeCondition(infection.condition || infection.prediction || infection.predicted_class)} है और विश्वास स्तर ${pct(infection.confidence || 0)} है।`,
    `अतिरिक्त संसर्ग-मॉडेलचा निकाल ${localizeCondition(infection.condition || infection.prediction || infection.predicted_class)} आहे आणि विश्वास पातळी ${pct(infection.confidence || 0)} आहे.`
  ) : '';
  const probabilityText = probabilities.length ? say(
    `The three leading model categories are: ${probabilities.join('; ')}.`,
    `मॉडल की तीन प्रमुख श्रेणियाँ हैं: ${probabilities.join('؛ ')}।`,
    `मॉडेलच्या तीन प्रमुख श्रेणी आहेत: ${probabilities.join('; ')}.`
  ) : '';

  const quantitative = q.available ? say(
    `Image measurements. Area: ${q.area ?? unavailable} square pixels. Perimeter: ${q.perimeter ?? unavailable} pixels. Length: ${q.length ?? unavailable} pixels. Width: ${q.width ?? unavailable} pixels. Length-to-width ratio: ${q.aspect_ratio ?? unavailable}. Roundness: ${q.circularity ?? unavailable}. Border irregularity: ${q.border_irregularity ?? unavailable}. Colour variation: ${q.colour_variation ?? unavailable}. These are measurements from the image and are not a medical diagnosis.`,
    `चित्र के माप। क्षेत्रफल: ${q.area ?? unavailable} वर्ग पिक्सेल। परिमाप: ${q.perimeter ?? unavailable} पिक्सेल। लंबाई: ${q.length ?? unavailable} पिक्सेल। चौड़ाई: ${q.width ?? unavailable} पिक्सेल। लंबाई और चौड़ाई का अनुपात: ${q.aspect_ratio ?? unavailable}। गोलाई: ${q.circularity ?? unavailable}। किनारे की अनियमितता: ${q.border_irregularity ?? unavailable}। रंगों में बदलाव: ${q.colour_variation ?? unavailable}। ये चित्र पर आधारित माप हैं, चिकित्सकीय निदान नहीं।`,
    `चित्रातील मोजमापे. क्षेत्रफळ: ${q.area ?? unavailable} चौरस पिक्सेल. परिमिती: ${q.perimeter ?? unavailable} पिक्सेल. लांबी: ${q.length ?? unavailable} पिक्सेल. रुंदी: ${q.width ?? unavailable} पिक्सेल. लांबी-रुंदी गुणोत्तर: ${q.aspect_ratio ?? unavailable}. गोलाई: ${q.circularity ?? unavailable}. कडेची अनियमितता: ${q.border_irregularity ?? unavailable}. रंगांमधील बदल: ${q.colour_variation ?? unavailable}. ही चित्रावर आधारित मोजमापे आहेत; वैद्यकीय निदान नाही.`
  ) : '';

  const historyText = say(
    `Patient information recorded for this analysis. ${patientDetails.join(' ') || 'No additional patient information was saved.'}`,
    `इस विश्लेषण के लिए दर्ज की गई मरीज़ की जानकारी। ${patientDetails.join(' ') || 'मरीज़ की अतिरिक्त जानकारी सहेजी नहीं गई है।'}`,
    `या विश्लेषणासाठी नोंदवलेली रुग्णाची माहिती. ${patientDetails.join(' ') || 'रुग्णाची अतिरिक्त माहिती जतन केलेली नाही.'}`
  );
  const disclaimer = say(
    'Please review the written report and consult a qualified dermatologist. Seek prompt care if the area is changing, growing, bleeding, painful, or not healing. The system cannot replace a medical professional.',
    'कृपया लिखित रिपोर्ट देखें और योग्य त्वचा विशेषज्ञ से सलाह लें। यदि प्रभावित हिस्सा बदल रहा हो, बढ़ रहा हो, खून आ रहा हो, दर्द हो या ठीक न हो रहा हो, तो जल्द चिकित्सा सहायता लें। यह प्रणाली चिकित्सक का विकल्प नहीं है।',
    'कृपया लिखित अहवाल पाहा आणि पात्र त्वचारोगतज्ज्ञांचा सल्ला घ्या. प्रभावित भाग बदलत असेल, वाढत असेल, रक्त येत असेल, दुखत असेल किंवा बरा होत नसेल तर लवकर वैद्यकीय मदत घ्या. ही प्रणाली वैद्यकीय तज्ज्ञांचा पर्याय नाही.'
  );
  const closing = say(
    'This concludes the spoken summary of the result, image explanation, measurements, patient information, and report guidance.',
    'परिणाम, चित्र के स्पष्टीकरण, माप, मरीज़ की जानकारी और रिपोर्ट में दी गई सलाह का वाचन पूरा हुआ।',
    'निकाल, चित्राचे स्पष्टीकरण, मोजमापे, रुग्णाची माहिती आणि अहवालातील सूचनांचे वाचन पूर्ण झाले आहे.'
  );
  return [opening, infectionText, probabilityText, xaiDetails, guidance, quantitative, historyText, disclaimer, closing].filter(Boolean).join(' ');
}

function buildSpokenHistory(historyItems, fallbackLang = 'en') {
  // Speak every saved history entry in the current report/session language.
  // This prevents the narration from switching to English/Hindi for older records.
  const sessionLanguage = ['en', 'hi', 'mr'].includes(fallbackLang) ? fallbackLang : 'en';
  const validLang = () => sessionLanguage;
  const say = (language, en, hi, mr) => language === 'mr' ? mr : language === 'hi' ? hi : en;
  if (!Array.isArray(historyItems) || historyItems.length === 0) {
    return [{ lang: fallbackLang, text: say(fallbackLang, 'There are no saved patient history records yet.', 'अभी मरीज़ के इतिहास की कोई नोंद सहेजी नहीं गई है।', 'अजून रुग्ण इतिहासाची कोणतीही नोंद जतन केलेली नाही.') }];
  }
  const conditionForHistory = (value, language) => {
    const raw = String(value || 'Unknown');
    const key = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
    const known = {
      normal: 'Normal Skin', normalskin: 'Normal Skin', akiec: 'Actinic Keratosis / Bowen Disease',
      bcc: 'Basal Cell Carcinoma', bkl: 'Benign Keratosis', df: 'Dermatofibroma', mel: 'Melanoma', nv: 'Melanocytic Nevus', vasc: 'Vascular Lesion',
      bacellulitis: 'Bacterial Cellulitis', baimpetigo: 'Bacterial Impetigo', fuathletesfoot: 'Athlete’s Foot', funailfungus: 'Nail Fungus',
      furingworm: 'Ringworm', pacutaneouslarvamigrans: 'Cutaneous Larva Migrans', vichickenpox: 'Chickenpox', vishingles: 'Shingles'
    };
    const canonical = known[key] || raw;
    const translated = condition(language, canonical);
    const infectionTranslations = {
      'Bacterial Cellulitis': { hi: 'बैक्टीरियल सेल्युलाइटिस', mr: 'जिवाणूंमुळे होणारा सेल्युलायटिस' },
      'Bacterial Impetigo': { hi: 'बैक्टीरियल इम्पेटिगो', mr: 'जिवाणूंमुळे होणारा इम्पेटिगो' },
      'Athlete’s Foot': { hi: 'एथलीट फुट', mr: 'पायांवरील बुरशीजन्य संसर्ग' },
      'Nail Fungus': { hi: 'नाखूनों का फंगल संक्रमण', mr: 'नखांवरील बुरशीजन्य संसर्ग' },
      Ringworm: { hi: 'दाद', mr: 'गजकर्ण' },
      'Cutaneous Larva Migrans': { hi: 'त्वचा में लार्वा संक्रमण', mr: 'त्वचेतील अळीचा संसर्ग' },
      Chickenpox: { hi: 'चेचक', mr: 'कांजण्या' },
      Shingles: { hi: 'शिंगल्स', mr: 'नागीण' },
      'Normal Skin': { hi: 'सामान्य त्वचा', mr: 'सामान्य त्वचा' }
    };
    if (language === 'en') return translated || canonical;
    if (infectionTranslations[canonical]?.[language]) return infectionTranslations[canonical][language];
    return translated || canonical;
  };
  const translate = (language, value, field = '') => {
    if (value === null || value === undefined || value === '') return '';
    const raw = String(value);
    const lower = raw.toLowerCase().trim();
    const common = {
      female: say(language, 'Female', 'महिला', 'स्त्री'), male: say(language, 'Male', 'पुरुष', 'पुरुष'), other: say(language, 'Other', 'अन्य', 'इतर'),
      yes: say(language, 'Yes', 'हाँ', 'होय'), no: say(language, 'No', 'नहीं', 'नाही'), unknown: say(language, 'Unknown', 'अज्ञात', 'अज्ञात'),
      face: say(language, 'Face', 'चेहरा', 'चेहरा'), scalp: say(language, 'Scalp', 'सिर की त्वचा', 'डोक्याची त्वचा'), neck: say(language, 'Neck', 'गर्दन', 'मान'), chest: say(language, 'Chest', 'छाती', 'छाती'), back: say(language, 'Back', 'पीठ', 'पाठ'), arm: say(language, 'Arm', 'बाँह', 'दंड'), leg: say(language, 'Leg', 'पैर', 'पाय'), hand: say(language, 'Hand', 'हाथ', 'हात'), foot: say(language, 'Foot', 'पाँव', 'पाऊल'),
      brown: say(language, 'Brown', 'भूरा', 'तपकिरी'), black: say(language, 'Black', 'काला', 'काळा'), red: say(language, 'Red', 'लाल', 'लाल'), mixed: say(language, 'Mixed', 'मिश्रित', 'मिश्रित'), regular: say(language, 'Regular', 'नियमित', 'नियमित'), irregular: say(language, 'Irregular', 'अनियमित', 'अनियमित'), asymmetric: say(language, 'Asymmetric', 'असममित', 'असममित'),
      'no symptoms': say(language, 'No symptoms', 'कोई लक्षण नहीं', 'लक्षणे नाहीत'),
      '< 1 month': say(language, 'Less than one month', 'एक महीने से कम', 'एक महिन्यापेक्षा कमी'), '1–6 months': say(language, 'One to six months', 'एक से छह महीने', 'एक ते सहा महिने'), '6–12 months': say(language, 'Six to twelve months', 'छह से बारह महीने', 'सहा ते बारा महिने'), '> 1 year': say(language, 'More than one year', 'एक वर्ष से अधिक', 'एक वर्षापेक्षा जास्त'),
      '< 5 mm': say(language, 'Less than five millimetres', 'पाँच मिलीमीटर से कम', 'पाच मिलीमीटरपेक्षा कमी'), '5–10 mm': say(language, 'Five to ten millimetres', 'पाँच से दस मिलीमीटर', 'पाच ते दहा मिलीमीटर'), '10–20 mm': say(language, 'Ten to twenty millimetres', 'दस से बीस मिलीमीटर', 'दहा ते वीस मिलीमीटर'), '> 20 mm': say(language, 'More than twenty millimetres', 'बीस मिलीमीटर से अधिक', 'वीस मिलीमीटरपेक्षा जास्त'),
      'skin-coloured': say(language, 'Skin coloured', 'त्वचा के रंग का', 'त्वचेच्या रंगाचा'), low: say(language, 'Low', 'कम', 'कमी'), medium: say(language, 'Medium', 'मध्यम', 'मध्यम'), moderate: say(language, 'Moderate', 'मध्यम', 'मध्यम'), high: say(language, 'High', 'उच्च', 'उच्च')
    };
    return common[lower] || optionLabel(language, raw);
  };
  return historyItems.map((item, index) => {
    const language = validLang(item.reportLanguage);
    const patientName = item.patient || say(language, 'Unknown patient', 'अज्ञात मरीज़', 'अज्ञात रुग्ण');
    const conditionName = conditionForHistory(item.condition || 'Unknown', language);
    const riskName = say(language, 'Low', 'कम जोखिम', 'कमी जोखीम');
    const risk = String(item.risk || 'Medium').toLowerCase();
    const localizedRisk = risk === 'high' ? say(language, 'High', 'उच्च जोखिम', 'उच्च जोखीम') : risk === 'low' ? riskName : say(language, 'Medium', 'मध्यम जोखिम', 'मध्यम जोखीम');
    const confidence = Number(item.confidence || 0).toFixed(1);
    const date = item.createdAt ? formatDate(new Date(item.createdAt), language) : (item.date || '');
    const profile = item.patientProfile || {};
    const labels = language === 'mr'
      ? [['वय', profile.age], ['लिंग', translate(language, profile.gender)], ['शरीराचा भाग', translate(language, profile.location)], ['व्रणाचा कालावधी', translate(language, profile.duration)], ['व्रणाचा आकार', translate(language, profile.size)], ['रंग', translate(language, profile.color)], ['आकृती', translate(language, profile.shape)], ['लक्षणे', profile.symptoms], ['कौटुंबिक इतिहास', translate(language, profile.family)], ['सूर्यप्रकाशाचा संपर्क', translate(language, profile.sun)], ['पूर्वीचा त्वचेचा कर्करोग', translate(language, profile.previous)]]
      : language === 'hi'
        ? [['उम्र', profile.age], ['लिंग', translate(language, profile.gender)], ['शरीर का स्थान', translate(language, profile.location)], ['घाव की अवधि', translate(language, profile.duration)], ['घाव का आकार', translate(language, profile.size)], ['रंग', translate(language, profile.color)], ['आकृति', translate(language, profile.shape)], ['लक्षण', profile.symptoms], ['पारिवारिक इतिहास', translate(language, profile.family)], ['धूप का संपर्क', translate(language, profile.sun)], ['पहले त्वचा कैंसर', translate(language, profile.previous)]]
        : [['Age', profile.age], ['Gender', translate(language, profile.gender)], ['Body location', translate(language, profile.location)], ['Lesion duration', translate(language, profile.duration)], ['Lesion size', translate(language, profile.size)], ['Colour', translate(language, profile.color)], ['Shape', translate(language, profile.shape)], ['Symptoms', profile.symptoms], ['Family history', translate(language, profile.family)], ['Sun exposure', translate(language, profile.sun)], ['Previous skin cancer', translate(language, profile.previous)]];
    const profileText = labels.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`).join('. ');
    const text = say(
      `Patient history record ${index + 1}. Patient name: ${patientName}. Patient number: ${item.patientId || item.id || 'not available'}. Result: ${conditionName}. Confidence: ${confidence} percent. Risk: ${localizedRisk}. Date: ${date || 'not available'}. ${profileText ? `Saved patient details. ${profileText}.` : ''}`,
      `मरीज़ के इतिहास की नोंद ${index + 1}। मरीज़ का नाम: ${patientName}। मरीज़ पहचान क्रमांक: ${item.patientId || item.id || 'उपलब्ध नहीं'}। परिणाम: ${conditionName}। विश्वास स्तर: ${confidence} प्रतिशत। जोखिम: ${localizedRisk}। तारीख: ${date || 'उपलब्ध नहीं'}। ${profileText ? `सहेजी गई मरीज़ की जानकारी। ${profileText}।` : ''}`,
      `रुग्ण इतिहासातील नोंद क्रमांक ${index + 1}. रुग्णाचे नाव: ${patientName}. रुग्ण क्रमांक: ${item.patientId || item.id || 'उपलब्ध नाही'}. निकाल: ${conditionName}. विश्वास पातळी: ${confidence} टक्के. जोखीम: ${localizedRisk}. तारीख: ${date || 'उपलब्ध नाही'}. ${profileText ? `जतन केलेली रुग्ण माहिती. ${profileText}.` : ''}`
    );
    return { lang: language, text };
  });
}

function splitSpeechChunks(text, maxLength = 220) {
  const sentences = String(text || '').split(/(?<=[.!?।])\s+/u).filter(Boolean);
  const chunks = [];
  let current = '';
  sentences.forEach(sentence => {
    const clean = sentence.trim();
    if (!clean) return;
    if ((current + ' ' + clean).trim().length > maxLength && current) {
      chunks.push(current.trim());
      current = clean;
    } else {
      current = `${current} ${clean}`.trim();
    }
  });
  if (current) chunks.push(current.trim());
  return chunks.length ? chunks : [String(text || '')].filter(Boolean);
}

function NewPrediction({
  setResult,
  addHistory,
  go,
  lang,
  setLang,
  voiceProfile,
  onVoiceProfileApplied
}) {
  const [mode, setMode] =
    useState('new');

  const [voiceIntakeOpen, setVoiceIntakeOpen] = useState(false);
  const [reportLanguage, setReportLanguage] = useState('');

  const [data, setData] =
    useState(initial);

  // Apply patient details collected by the dashboard Voice Assistant.
  useEffect(() => {
    if (!voiceProfile) return;
    const selectedLanguage = ['en', 'hi', 'mr'].includes(voiceProfile.reportLanguage)
      ? voiceProfile.reportLanguage
      : lang;
    setReportLanguage(selectedLanguage);
    setData(previous => ({ ...previous, ...voiceProfile }));
    setMode('new');
    setPatientId('');
    setVoiceIntakeOpen(false);
    setMessage(selectedLanguage === 'mr'
      ? 'आवाजाद्वारे माहिती भरली आहे. कृपया तपासा आणि त्वचेचा फोटो अपलोड करा.'
      : selectedLanguage === 'hi'
        ? 'आवाज़ से जानकारी भर दी गई है। कृपया जाँचें और त्वचा की तस्वीर अपलोड करें।'
        : 'Voice details filled. Please review them and upload the skin image.');
    onVoiceProfileApplied?.();
  }, [voiceProfile]);

  const [patientId, setPatientId] =
    useState('');

  const [lookupId, setLookupId] =
    useState('');

  const [file, setFile] =
    useState(null);

  const [preview, setPreview] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState('');

  const [error, setError] =
    useState('');

  const valid = useMemo(
    () =>
      data.name &&
      data.age &&
      data.gender &&
      data.location &&
      file,
    [data, file]
  );

  const fetchPatient = () => {

    setError('');
    setMessage('');

    const patients =
      readPatients();

    const p =
      patients[
        lookupId.trim()
      ];

    if (!p) {

      setError(
        tr(
          lang,
          'notFound'
        )
      );

      return;
    }

    setPatientId(p.id);

    setData({
      ...initial,
      ...p.profile
    });

    setMessage(
      tr(
        lang,
        'fetched'
      )
    );
  };

  const analyze = async () => {

    if (!valid) {
      return alert(
        tr(
          lang,
          'complete'
        )
      );
    }

    setLoading(true);
    setError('');

    try {

      // ============================
      // 1. MAIN AI PREDICTION
      // ============================

      const predictForm =
        new FormData();

      predictForm.append(
        'image',
        file
      );

      // Send the patient metadata together with the image.
      // The backend uses these fields when creating the clinical case.
      predictForm.append(
        'patient_name',
        String(data.name || '').trim()
      );
      predictForm.append(
        'patient_age',
        String(data.age || '').trim()
      );
      predictForm.append(
        'patient_gender',
        String(data.gender || '').trim()
      );

      const res =
        await fetch(
          `${API_BASE}/predict`,
          {
            method: 'POST',
            body: predictForm
          }
        );

      const body =
        await res.json()
          .catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          body.error ||
          `Backend error ${res.status}`
        );
      }

      // Keep the backend-generated clinical Case ID available to other screens.
      const clinicalCaseId =
        body?.case_id ||
        body?.clinical_case?.case_id ||
        body?.baseline?.case_id ||
        '';
      if (clinicalCaseId) {
        try {
          localStorage.setItem(
            'dermavision_last_case_id',
            String(clinicalCaseId)
          );
        } catch (storageError) {
          console.warn(
            'Could not cache the latest clinical Case ID:',
            storageError
          );
        }
      }

      // ============================
      // 2. REAL IMAGE PREPROCESSING
      // ============================

      const preprocessForm =
        new FormData();

      preprocessForm.append(
        'image',
        file
      );

      const preprocessRes =
        await fetch(
          `${API_BASE}/preprocess`,
          {
            method: 'POST',
            body: preprocessForm
          }
        );

      const preprocessBody =
        await preprocessRes
          .json()
          .catch(() => ({}));

      if (!preprocessRes.ok) {
        throw new Error(
          preprocessBody.error ||
          `Preprocessing error ${preprocessRes.status}`
        );
      }

      // ============================
      // 3. REAL LESION SEGMENTATION
      // ============================

      let segmentationBody = null;
      let quantitativeBody = null;

      try {
        const segmentForm =
          new FormData();

        segmentForm.append(
          'image',
          file
        );

        const segmentRes =
          await fetch(
            `${API_BASE}/segment`,
            {
              method: 'POST',
              body: segmentForm
            }
          );
        
        segmentationBody =
          await segmentRes
            .json()
            .catch(() => ({}));

        if (!segmentRes.ok) {
          throw new Error(
            segmentationBody.error ||
            `Segmentation error ${segmentRes.status}`
          );
        }
      } catch (segmentationError) {
        console.warn(
          'Segmentation service unavailable:',
          segmentationError
        );

        segmentationBody = {
          available: false,
          error:
            segmentationError?.message ||
            'Segmentation service unavailable.'
        };
      }
            // ============================
      // 3B. QUANTITATIVE LESION ANALYSIS
      // ============================

      try {
        const quantitativeForm = new FormData();

        quantitativeForm.append(
          'image',
          file
        );

        const quantitativeRes =
          await fetch(
            `${API_BASE}/quantitative-analysis`,
            {
              method: 'POST',
              body: quantitativeForm
            }
          );

        quantitativeBody =
          await quantitativeRes
            .json()
            .catch(() => ({}));

        if (!quantitativeRes.ok) {
          throw new Error(
            quantitativeBody?.error ||
            `Quantitative analysis error ${quantitativeRes.status}`
          );
        }
      } catch (quantitativeError) {
        console.warn(
          'Quantitative analysis unavailable:',
          quantitativeError
        );

        quantitativeBody = {
          available: false,
          error:
            quantitativeError?.message ||
            'Quantitative analysis unavailable.'
        };
      }
      // ============================
      // 4. PATIENT ID
      // ============================

      const id =
        mode === 'existing' &&
        patientId
          ? patientId
          : newPatientId();

      const patients =
        readPatients();

      const old =
        patients[id];

      const lockedReportLanguage =
        ['en', 'hi', 'mr'].includes(data?.reportLanguage)
          ? data.reportLanguage
          : (['en', 'hi', 'mr'].includes(reportLanguage)
              ? reportLanguage
              : (['en', 'hi', 'mr'].includes(lang) ? lang : 'en'));

      const profile = {
        ...data,
        reportLanguage: lockedReportLanguage
      };

      const record = {
        id,
        profile,
        predictions:
          old?.predictions || []
      };

      record.predictions.unshift({
        condition:
          body.condition ||
          body.prediction,

        confidence:
          Number(
            body.confidence || 0
          ),

        risk:
          body.risk ||
          'Medium',

        predictedClass:
          body.predicted_class,

        reportLanguage: lockedReportLanguage,

        createdAt:
          new Date().toISOString()
      });

      patients[id] =
        record;

      writePatients(
        patients
      );

      // ============================
      // 4. FINAL RESULT
      // ============================

      const result = {
        ...body,

        patient: { ...data, reportLanguage: lockedReportLanguage },
        patientId: id,
        preview,
        reportLanguage: lockedReportLanguage,

        // Real preprocessing response
        preprocessedImage:
          preprocessBody?.image ||
          body?.preprocessedImage ||
          null,

        preprocessingSteps:
          preprocessBody?.processing ||
          body?.preprocessingSteps ||
          [],

        // Real segmentation response
        segmentation:
          segmentationBody || {
            available: false
          },
        // Quantitative lesion analysis
        quantitativeAnalysis:
          quantitativeBody || {
            available: false
  },

        // Keep the combined backend model responses
        lesion:
          body?.lesion || {
            condition:
              body?.condition ||
              body?.prediction ||
              'Unknown',
            confidence:
              Number(body?.confidence || 0),
            risk:
              body?.risk ||
              'Medium',
            predicted_class:
              body?.predicted_class || '',
            probabilities:
              body?.probabilities || {}
          },

        infection:
          body?.infection || {
            available: false
          },

        // Real Grad-CAM returned by the backend
        gradcam:
          body?.gradcam || {
            available: false
          },

        gradcam_image:
          body?.gradcam_image || null,

        models:
          body?.models || {},

        device:
          body?.device || 'cpu'
      };

      setResult(result);

      addHistory({
        id,
        patient:
          data.name,

        patientId:
          id,

        condition:
          body.condition ||
          body.prediction,

        confidence:
          Number(
            body.confidence || 0
          ),

        risk:
          body.risk ||
          'Medium',

        reportLanguage: lockedReportLanguage,
        createdAt: new Date().toISOString(),

        date:
          formatDate(
            new Date(),
            lockedReportLanguage
          )
      });

      setPatientId(id);

      go(
        'Prediction Result'
      );

    } catch (e) {

      console.error(e);

      setError(
        e.message ||
        'Prediction failed.'
      );

    } finally {

      setLoading(false);

    }
  };

  return (
    <>
      <div className="heading">

        <div>

          <small>
            {tr(
              lang,
              'newAnalysis'
            ).toUpperCase()}
          </small>

          <h1>
            {tr(
              lang,
              'newAnalysisTitle'
            )}
          </h1>

          <p>
            {tr(
              lang,
              'newAnalysisText'
            )}
          </p>

        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              setVoiceIntakeOpen(true);
              setError('');
              setMessage('');
            }}
            aria-label="Start voice-guided patient intake"
            style={{ border: '1px solid #cbd5e1', borderRadius: 10, padding: '10px 14px', background: '#fff', color: '#1e293b', fontWeight: 600, cursor: 'pointer' }}
          >
            🎙️ {lang === 'mr' ? 'आवाजाने माहिती भरा' : lang === 'hi' ? 'आवाज़ से जानकारी भरें' : 'Fill Details by Voice'}
          </button>
          <span className="ready-chip">
            {tr(
              lang,
              'aiReady'
            )}
          </span>
        </div>

      </div>

      {voiceIntakeOpen && (
        <VoiceGuided
          lang={lang}
          onLanguageChange={setLang}
          onComplete={profile => {
            const selectedLanguage = ['en', 'hi', 'mr'].includes(profile?.reportLanguage)
              ? profile.reportLanguage
              : lang;
            setReportLanguage(selectedLanguage);
            setData(previous => ({ ...previous, ...profile }));
            setMode('new');
            setPatientId('');
            setVoiceIntakeOpen(false);
            setMessage(selectedLanguage === 'mr'
              ? 'आवाजाद्वारे माहिती भरली आहे. कृपया तपासा आणि त्वचेचा फोटो अपलोड करा.'
              : selectedLanguage === 'hi'
                ? 'आवाज़ से जानकारी भर दी गई है। कृपया जाँचें और त्वचा की तस्वीर अपलोड करें।'
                : 'Voice details filled. Please review them and upload the skin image.');
          }}
          onManual={() => {
            setVoiceIntakeOpen(false);
            window.speechSynthesis?.cancel?.();
          }}
        />
      )}

      <section className="card patient-mode">

        <div className="mode-buttons">

          <button
            className={
              mode === 'new'
                ? 'active'
                : ''
            }
            onClick={() => {

              setMode('new');
              setPatientId('');
              setData(initial);
              setMessage('');
              setError('');

            }}
          >
            {tr(
              lang,
              'newPatient'
            )}
          </button>

          <button
            className={
              mode === 'existing'
                ? 'active'
                : ''
            }
            onClick={() => {

              setMode(
                'existing'
              );

              setPatientId('');
              setMessage('');
              setError('');

            }}
          >
            {tr(
              lang,
              'existing'
            )}
          </button>

        </div>

        {mode === 'existing' ? (

          <div className="lookup">

            <div>

              <label>
                {tr(
                  lang,
                  'patientId'
                )}
              </label>

              <input
                value={lookupId}
                onChange={e =>
                  setLookupId(
                    e.target.value.toUpperCase()
                  )
                }
                placeholder="DV-P-00001"
              />

            </div>

            <button
              className="secondary"
              onClick={
                fetchPatient
              }
            >
              {tr(
                lang,
                'fetchPatient'
              )}
            </button>

            {message && (
              <span className="success-msg">
                ✓ {message}
              </span>
            )}

            {error && (
              <span className="error-msg">
                {error}
              </span>
            )}

          </div>

        ) : (

          <div className="new-id-note">

            <I
              n="info"
              s={17}
            />

            <span>
              {tr(
                lang,
                'newHelp'
              )}
            </span>

          </div>

        )}

        {patientId && (
          <div className="patient-id-chip">

            <b>
              {tr(
                lang,
                'patientId'
              )}
              :
            </b>

            {patientId}

          </div>
        )}

      </section>

      <div className="form-grid">

        <section className="card">

          <div className="card-head">

            <b>
              {tr(
                lang,
                'patientProfile'
              )}
            </b>

          </div>

          <p className="note">
            {tr(
              lang,
              'metadataNote'
            )}
          </p>

          <Metadata
            data={data}
            setData={setData}
            lang={lang}
          />

        </section>

        <section className="card">

          <div className="card-head">

            <b>
              {tr(
                lang,
                'lesionImage'
              )}
            </b>

          </div>

          <Uploader
            preview={preview}
            setPreview={setPreview}
            file={file}
            setFile={setFile}
            lang={lang}
          />

          <div className="checks">

            <span>
              ✓ JPG / PNG
            </span>

            <span>
              ✓ Max 5 MB
            </span>

            <span>
              ✓ {tr(
                lang,
                'patientLinked'
              )}
            </span>

          </div>

        </section>

      </div>

      {error &&
        mode === 'new' && (
          <div className="api-error">
            {error}
          </div>
        )}

      <section className="card analyze">

        <div>

          <b>
            {tr(
              lang,
              'readyAnalyze'
            )}
          </b>

          <small>
            {valid
              ? tr(
                  lang,
                  'allInputs'
                )
              : tr(
                  lang,
                  'complete'
                )}
          </small>

        </div>

        <button
          disabled={
            !valid ||
            loading
          }
          className="primary"
          onClick={
            analyze
          }
        >

          {loading ? (
            tr(
              lang,
              'analyzing'
            )
          ) : (
            <>
              <I n="shield" />

              {tr(
                lang,
                'analyzeAI'
              )}

              <I
                n="arrow"
                s={16}
              />
            </>
          )}

        </button>

      </section>
    </>
  );
}

function Result({ result, go, lang }) {
  const resultText = (en, hi, mr) => lang === 'mr' ? mr : lang === 'hi' ? hi : en;
  const localizedGuidance = value => {
    const phrases = {
      'Normal skin pathway': ['Normal skin pathway', 'सामान्य त्वचा का विकल्प', 'सामान्य त्वचेचा पर्याय'],
      'The AI screening did not identify a suspicious lesion or infection in this image.': ['The AI screening did not identify a suspicious lesion or infection in this image.', 'AI जाँच में इस चित्र में संदिग्ध घाव या संक्रमण नहीं मिला।', 'AI तपासणीत या चित्रात संशयास्पद व्रण किंवा संसर्ग आढळला नाही.'],
      'Continue normal skin care and routine observation.': ['Continue normal skin care and routine observation.', 'त्वचा की सामान्य देखभाल और नियमित निरीक्षण जारी रखें।', 'त्वचेची नियमित काळजी आणि निरीक्षण सुरू ठेवा.'],
      'Keep an eye on any new, changing, bleeding, or persistent skin area.': ['Keep an eye on any new, changing, bleeding, or persistent skin area.', 'त्वचा पर किसी नए, बदलते, खून आने वाले या लगातार बने रहने वाले हिस्से पर ध्यान दें।', 'त्वचेवरील नवीन, बदलणारा, रक्त येणारा किंवा कायम राहणारा भाग लक्षात ठेवा.'],
      'If a visible change persists or worries you, arrange a professional skin examination.': ['If a visible change persists or worries you, arrange a professional skin examination.', 'यदि दिखाई देने वाला बदलाव बना रहे या चिंता हो, तो त्वचा विशेषज्ञ से जाँच करवाएँ।', 'दिसणारा बदल कायम राहिला किंवा काळजी वाटली तर त्वचारोगतज्ज्ञांकडून तपासणी करून घ्या.'],
      'Do not use the AI result as a reason to ignore a new or changing skin concern.': ['Do not use the AI result as a reason to ignore a new or changing skin concern.', 'नए या बदलते त्वचा संबंधी लक्षण को नज़रअंदाज़ करने के लिए AI परिणाम पर निर्भर न रहें।', 'त्वचेवरील नवीन किंवा बदलणारी समस्या दुर्लक्षित करण्यासाठी AI निकालाचा आधार घेऊ नका.'],
      'Seek professional medical advice if the area changes, becomes painful, bleeds, or does not heal.': ['Seek professional medical advice if the area changes, becomes painful, bleeds, or does not heal.', 'यदि उस हिस्से में बदलाव हो, दर्द हो, खून आए या वह ठीक न हो, तो चिकित्सकीय सलाह लें।', 'त्या भागात बदल झाला, दुखू लागले, रक्त आले किंवा तो बरा झाला नाही तर वैद्यकीय सल्ला घ्या.'],
      'Suspicious lesion pathway': ['Suspicious lesion pathway', 'संदिग्ध घाव का विकल्प', 'संशयास्पद व्रणाचा पर्याय'],
      'The final AI result selected a suspicious lesion class. This is a screening result, not a confirmed diagnosis.': ['The final AI result selected a suspicious lesion class. This is a screening result, not a confirmed diagnosis.', 'अंतिम AI परिणाम में संदिग्ध घाव की श्रेणी चुनी गई है। यह स्क्रीनिंग परिणाम है, निश्चित निदान नहीं।', 'अंतिम AI निकालात संशयास्पद व्रणाचा वर्ग निवडला आहे. हा तपासणीचा निकाल आहे, निश्चित निदान नाही.'],
      'Arrange an appointment with a dermatologist or qualified skin specialist for clinical evaluation.': ['Arrange an appointment with a dermatologist or qualified skin specialist for clinical evaluation.', 'क्लिनिकल जाँच के लिए त्वचा विशेषज्ञ से समय लें।', 'वैद्यकीय तपासणीसाठी त्वचारोगतज्ज्ञांची भेट ठरवा.'],
      'Take the original image and this AI report with you if you seek professional care.': ['Take the original image and this AI report with you if you seek professional care.', 'विशेषज्ञ से मिलते समय मूल चित्र और यह AI रिपोर्ट साथ ले जाएँ।', 'तज्ज्ञांकडे जाताना मूळ चित्र आणि हा AI अहवाल सोबत घ्या.'],
      'Continue observing the area for changes in size, shape, colour, bleeding, or healing.': ['Continue observing the area for changes in size, shape, colour, bleeding, or healing.', 'आकार, आकृति, रंग, रक्तस्राव या भरने की स्थिति में बदलाव देखते रहें।', 'आकार, आकृती, रंग, रक्त येणे किंवा बरे होण्यातील बदल पाहत राहा.'],
      'Do not scratch, cut, burn, or attempt to remove the lesion yourself.': ['Do not scratch, cut, burn, or attempt to remove the lesion yourself.', 'घाव को स्वयं खुजलाएँ, काटें, जलाएँ या हटाने की कोशिश न करें।', 'व्रण स्वतः खाजवू, कापू, जाळू किंवा काढण्याचा प्रयत्न करू नका.'],
      'Do not delay professional evaluation because of the AI confidence score.': ['Do not delay professional evaluation because of the AI confidence score.', 'AI के विश्वास स्तर के कारण विशेषज्ञ की जाँच में देरी न करें।', 'AI विश्वास पातळीमुळे तज्ज्ञांची तपासणी पुढे ढकलू नका.'],
      'Professional evaluation is recommended, particularly if the area is changing, bleeding, painful, or not healing.': ['Professional evaluation is recommended, particularly if the area is changing, bleeding, painful, or not healing.', 'विशेषकर बदलाव, रक्तस्राव, दर्द या ठीक न होने की स्थिति में विशेषज्ञ से जाँच की सलाह दी जाती है।', 'बदल, रक्त येणे, वेदना किंवा भाग बरा न होणे अशी लक्षणे असल्यास तज्ज्ञांकडून तपासणी करून घ्या.'],
      'Skin infection pathway': ['Skin infection pathway', 'त्वचा संक्रमण का विकल्प', 'त्वचेच्या संसर्गाचा पर्याय'],
      'Keep the affected area clean and dry.': ['Keep the affected area clean and dry.', 'प्रभावित हिस्से को साफ और सूखा रखें।', 'प्रभावित भाग स्वच्छ आणि कोरडा ठेवा.'],
      'Wash hands after touching the area and avoid unnecessary scratching.': ['Wash hands after touching the area and avoid unnecessary scratching.', 'उस हिस्से को छूने के बाद हाथ धोएँ और खुजलाने से बचें।', 'त्या भागाला स्पर्श केल्यानंतर हात धुवा आणि खाजवणे टाळा.'],
      'Avoid sharing towels, clothing, razors, or other personal items that touch the affected skin.': ['Avoid sharing towels, clothing, razors, or other personal items that touch the affected skin.', 'प्रभावित त्वचा के संपर्क में आने वाले तौलिए, कपड़े, रेज़र या निजी वस्तुएँ साझा न करें।', 'प्रभावित त्वचेला लागणारे टॉवेल, कपडे, रेझर किंवा वैयक्तिक वस्तू इतरांसोबत वापरू नका.'],
      'Avoid scratching or picking the affected area.': ['Avoid scratching or picking the affected area.', 'प्रभावित हिस्से को खुजलाने या कुरेदने से बचें।', 'प्रभावित भाग खाजवणे किंवा कुरतडणे टाळा.'],
      'Do not start prescription treatment based only on this AI result.': ['Do not start prescription treatment based only on this AI result.', 'केवल इस AI परिणाम के आधार पर डॉक्टर की दवा शुरू न करें।', 'फक्त या AI निकालावरून डॉक्टरांच्या सल्ल्याशिवाय औषधोपचार सुरू करू नका.'],
      'Skin lesion follow-up': ['Skin lesion follow-up', 'त्वचा के घाव की आगे की जाँच', 'त्वचेच्या व्रणाचा पुढील पाठपुरावा'],
      'The AI selected a skin lesion class. The result is intended to support screening and should be interpreted with clinical information.': ['The AI selected a skin lesion class. The result is intended to support screening and should be interpreted with clinical information.', 'AI ने त्वचा के घाव की श्रेणी चुनी है। यह स्क्रीनिंग में सहायता के लिए है और इसकी व्याख्या चिकित्सकीय जानकारी के साथ करनी चाहिए।', 'AI ने त्वचेच्या व्रणाचा वर्ग निवडला आहे. हा निकाल प्राथमिक तपासणीसाठी आहे आणि त्याचा अर्थ वैद्यकीय माहितीसह लावावा.'],
      'Observe the area for changes in size, shape, colour, texture, or symptoms.': ['Observe the area for changes in size, shape, colour, texture, or symptoms.', 'आकार, आकृति, रंग, बनावट या लक्षणों में बदलाव पर ध्यान दें।', 'आकार, आकृती, रंग, पोत किंवा लक्षणांमधील बदल पाहा.'],
      'Keep a clear record or photo if you need to compare changes over time.': ['Keep a clear record or photo if you need to compare changes over time.', 'समय के साथ बदलाव की तुलना करने के लिए रिकॉर्ड या फोटो रखें।', 'कालांतराने बदलांची तुलना करण्यासाठी नोंद किंवा फोटो ठेवा.'],
      'Consider a dermatologist review if the area persists or changes.': ['Consider a dermatologist review if the area persists or changes.', 'यदि घाव बना रहे या बदले, तो त्वचा विशेषज्ञ से जाँच पर विचार करें।', 'व्रण कायम राहिला किंवा बदलला तर त्वचारोगतज्ज्ञांकडून तपासणी करून घ्या.'],
      'Arrange professional evaluation if the area changes, bleeds, becomes painful, or does not heal.': ['Arrange professional evaluation if the area changes, bleeds, becomes painful, or does not heal.', 'यदि उस हिस्से में बदलाव हो, खून आए, दर्द हो या वह ठीक न हो, तो विशेषज्ञ से जाँच करवाएँ।', 'त्या भागात बदल झाला, रक्त आले, दुखू लागले किंवा तो बरा झाला नाही तर तज्ज्ञांकडून तपासणी करून घ्या.']
    };
    const entry = phrases[value];
    return entry ? entry[lang === 'mr' ? 2 : lang === 'hi' ? 1 : 0] : value;
  };
  if (!result) {
    return (
      <section className="card empty">
        <I n="info" s={40} />
        <h2>{tr(lang, 'pending')}</h2>
        <p>{tr(lang, 'complete')}</p>
        <button className="primary" onClick={() => go('New Prediction')}>
          {tr(lang, 'newAnalysis')}
        </button>
      </section>
    );
  }

  const lesion = result?.lesion || {};
  const infection = result?.infection || {};
  const normality = result?.normality || {};
  const segmentation = result?.segmentation || {};

  const lesionCondition =
    lesion.condition || result.condition || result.prediction || 'Unknown';
  const lesionConfidence = Number(lesion.confidence ?? result.confidence ?? 0);
  const lesionRisk = lesion.risk || result.risk || 'Medium';
  const lesionClass = String(
    lesion.predicted_class || result.predicted_class || ''
  ).toLowerCase();
  const lesionProbabilities = lesion.probabilities || result.probabilities || {};

  const infectionAvailable =
    infection.available !== false &&
    Boolean(infection.condition || infection.prediction || infection.predicted_class);
  const infectionCondition =
    infection.condition || infection.prediction || infection.predicted_class || 'Unavailable';
  const infectionConfidence = Number(infection.confidence || 0);
  const infectionCategory = infection.category || 'Skin infection';
  const infectionClass = infection.predicted_class || '';
  const infectionProbabilities = infection.probabilities || {};

  const gradcamImage = result?.gradcam?.image || result?.gradcam_image || null;

  const normalProbability = Number(
    normality.normal_probability ?? normality.confidence ?? 0
  );
  const normalDetected =
    normality.is_normal === true ||
    normality.prediction === 'normal' ||
    normality.predicted_class === 'normal';

  const cancerClasses = ['akiec', 'bcc', 'mel'];
  const cancerSelected =
    cancerClasses.includes(lesionClass) ||
    lesion.suspicious === true ||
    result.suspicious === true;

  /* The final score display is mutually exclusive: only the selected
     pathway receives a non-zero final score. */
  const cancerScore = normalDetected ? 0 : cancerSelected ? lesionConfidence : 0;
  const infectionScore =
    normalDetected || cancerSelected || !infectionAvailable ? 0 : infectionConfidence;
  const normalScore = normalDetected ? normalProbability : 0;

  const finalCondition = normalDetected
    ? 'Normal Skin'
    : cancerSelected
      ? lesionCondition
      : infectionAvailable
        ? infectionCondition
        : lesionCondition;

  const finalType = normalDetected
    ? 'normal'
    : cancerSelected
      ? 'cancer'
      : infectionAvailable
        ? 'infection'
        : 'lesion';

  const pct = value =>
    `${Math.min(100, Math.max(0, Number(value) || 0)).toFixed(2)}%`;

  const displayClass = value => {
    const map = {
      akiec: 'Actinic Keratosis / Bowen Disease',
      bcc: 'Basal Cell Carcinoma',
      bkl: 'Benign Keratosis',
      df: 'Dermatofibroma',
      mel: 'Melanoma',
      nv: 'Melanocytic Nevus',
      vasc: 'Vascular Lesion'
    };
    return localizedConditionName(lang, map[String(value).toLowerCase()] || value);
  };

  const sortedLesion = Object.entries(lesionProbabilities)
    .sort((a, b) => Number(b[1]) - Number(a[1]));
  const sortedInfection = Object.entries(infectionProbabilities)
    .sort((a, b) => Number(b[1]) - Number(a[1]));

  const xai = result?.gradcam || {};
  const xaiAvailable = Boolean(xai.available && gradcamImage);
  const xaiStatistics = xai.statistics || {};
  const xaiMethod = xai.method || 'Grad-CAM';
  const xaiTarget = xai.target_class || xai.target || lesionClass || finalCondition;
  const xaiCondition = xai.condition || finalCondition;

  const formatMetric = value => {
    const n = Number(value);
    if (!Number.isFinite(n)) return '—';
    return `${(n <= 1 ? n * 100 : n).toFixed(1)}%`;
  };

  const guidanceProfile = normalDetected
    ? {
        type: 'normal',
        title: 'Normal skin pathway',
        summary: 'The AI screening did not identify a suspicious lesion or infection in this image.',
        precautions: [
          'Continue normal skin care and routine observation.',
          'Keep an eye on any new, changing, bleeding, or persistent skin area.',
          'If a visible change persists or worries you, arrange a professional skin examination.'
        ],
        avoid: [
          'Do not use the AI result as a reason to ignore a new or changing skin concern.'
        ],
        seek: 'Seek professional medical advice if the area changes, becomes painful, bleeds, or does not heal.'
      }
    : cancerSelected
      ? {
          type: 'cancer',
          title: 'Suspicious lesion pathway',
          summary: 'The final AI result selected a suspicious lesion class. This is a screening result, not a confirmed diagnosis.',
          precautions: [
            'Arrange an appointment with a dermatologist or qualified skin specialist for clinical evaluation.',
            'Take the original image and this AI report with you if you seek professional care.',
            'Continue observing the area for changes in size, shape, colour, bleeding, or healing.'
          ],
          avoid: [
            'Do not scratch, cut, burn, or attempt to remove the lesion yourself.',
            'Do not delay professional evaluation because of the AI confidence score.'
          ],
          seek: 'Professional evaluation is recommended, particularly if the area is changing, bleeding, painful, or not healing.'
        }
      : infectionAvailable
        ? {
            type: 'infection',
            title: 'Skin infection pathway',
            summary: `The infection model selected ${infectionCondition}. The result should be confirmed by a healthcare professional when symptoms are present.`,
            precautions: [
              'Keep the affected area clean and dry.',
              'Wash hands after touching the area and avoid unnecessary scratching.',
              'Avoid sharing towels, clothing, razors, or other personal items that touch the affected skin.'
            ],
            avoid: [
              'Avoid scratching or picking the affected area.',
              'Do not start prescription treatment based only on this AI result.'
            ],
            seek: 'Seek medical care if the area is spreading, becoming more painful, producing discharge, or if you feel unwell.'
          }
        : {
            type: 'lesion',
            title: 'Skin lesion follow-up',
            summary: 'The AI selected a skin lesion class. The result is intended to support screening and should be interpreted with clinical information.',
            precautions: [
              'Observe the area for changes in size, shape, colour, texture, or symptoms.',
              'Keep a clear record or photo if you need to compare changes over time.',
              'Consider a dermatologist review if the area persists or changes.'
            ],
            avoid: [
              'Do not scratch, pick, or attempt to remove the lesion yourself.'
            ],
            seek: 'Arrange professional evaluation if the area changes, bleeds, becomes painful, or does not heal.'
          };

  const recommendedSpecialist = guidanceProfile.type === 'infection'
    ? 'Dermatologist / Skin Specialist'
    : guidanceProfile.type === 'normal'
      ? 'Dermatologist (if a skin change persists)'
      : 'Dermatologist / Skin Specialist';

  const specialistReason = guidanceProfile.type === 'normal'
    ? 'A dermatologist can assess any persistent or changing skin concern even when the screening result is normal.'
    : guidanceProfile.type === 'infection'
      ? 'A dermatologist can examine the skin and determine whether the suspected infection needs further clinical assessment.'
      : 'A dermatologist is the appropriate specialist to clinically assess a suspicious or persistent skin lesion.';

  const openNearbyHealthcare = () => {
    const query = guidanceProfile.type === 'normal'
      ? 'dermatologist near me'
      : guidanceProfile.type === 'infection'
        ? 'skin infection clinic dermatologist near me'
        : 'dermatologist skin specialist near me';

    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    window.open(mapsUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="result-page">
      {/* PAGE HEADER */}
      <div className="heading result-page-heading">
        <div>
          <small>{tr(lang, 'analysisResult')}</small>
          <h1>{resultText('AI-assisted result', 'AI-सहायित परिणाम', 'AI-सहाय्यित निकाल')}</h1>
          <p>{resultText('Final mutually-exclusive screening result with supporting AI evidence.', 'AI साक्ष्य के साथ अंतिम स्क्रीनिंग परिणाम।', 'AI पुराव्यासह अंतिम तपासणीचा निकाल.')}</p>
        </div>
        <button className="secondary" onClick={() => go('Reports')}>
          <I n="report" />
          {tr(lang, 'report')}
        </button>
      </div>

      {/* HERO */}
      <div className="result-grid result-hero">
        <section className="card uploaded-card">
          <div className="card-head">
            <b>{tr(lang, 'uploaded')}</b>
          </div>

          <div className="result-image-frame">
            {result.preview ? (
              <img className="result-image" src={result.preview} alt="Uploaded skin lesion" />
            ) : (
              <div className="placeholder">{resultText("No preview available.", "पूर्वावलोकन उपलब्ध नहीं है।", "पूर्वदृश्य उपलब्ध नाही.")}</div>
            )}
          </div>

          <div className="patient-caption">
            <span>{resultText('Patient:', 'मरीज़:', 'रुग्ण:')} {result.patient?.name || '—'}</span>
            <span>{resultText('Patient ID:', 'मरीज़ पहचान क्रमांक:', 'रुग्ण क्रमांक:')} {result.patientId || '—'}</span>
            <span>{result.patient?.location || '—'}</span>
          </div>
        </section>

        <section className={`prediction final-decision-card ${finalType}`}>
          <div className="decision-topline">
            <div>
              <small>{resultText('FINAL AI DECISION', 'अंतिम AI निर्णय', 'अंतिम AI निर्णय')}</small>
              <span className={`decision-badge ${finalType}`}>
                {normalDetected ? 'NORMAL' : cancerSelected ? 'CANCER' : infectionAvailable ? 'INFECTION' : 'LESION'}
              </span>
            </div>
          </div>

          <h2>{localizedConditionName(lang, normalDetected ? 'Normal Skin' : finalCondition)}</h2>

          <div className="decision-confidence">
            <span>{resultText('Final Confidence', 'अंतिम विश्वास स्तर', 'अंतिम विश्वास पातळी')}</span>
            <b>{pct(normalDetected ? normalScore : cancerSelected ? cancerScore : infectionScore)}</b>
          </div>
          <div className="bar decision-bar">
            <i
              style={{
                width: `${Math.min(100, Math.max(0, normalDetected ? normalScore : cancerSelected ? cancerScore : infectionScore))}%`
              }}
            />
          </div>

          {cancerSelected ? (
            <div className="decision-message cancer-message">
              <strong><span className="message-icon">⚠</span> {resultText("Cancer / suspicious lesion selected", "कैंसर / संदिग्ध घाव की श्रेणी चुनी गई", "कर्करोग / संशयास्पद व्रणाची श्रेणी निवडली")}</strong>
              <p>
                {resultText(`${displayClass(lesionClass) || lesionCondition} is the selected lesion class. Infection and normal-skin scores are set to 0% in the final decision.`, `${displayClass(lesionClass) || lesionCondition} त्वचा की चुनी गई श्रेणी है। अंतिम निर्णय में संक्रमण और सामान्य त्वचा के अंक 0% रखे गए हैं।`, `${displayClass(lesionClass) || lesionCondition} हा निवडलेला त्वचा-व्रण वर्ग आहे. अंतिम निकालात संसर्ग आणि सामान्य त्वचेचे गुण 0% ठेवले आहेत.`)}
              </p>
              <small>{resultText('Class', 'श्रेणी', 'वर्ग')}: {lesionClass || '—'}</small>
            </div>
          ) : normalDetected ? (
            <div className="decision-message normal-message">
              <strong><span className="message-icon">✓</span> {resultText("Normal skin pathway selected", "सामान्य त्वचा का विकल्प चुना गया", "सामान्य त्वचेचा पर्याय निवडला")}</strong>
              <p>{resultText("The normality gate classified the uploaded image as normal, so lesion and infection models were not used for the final decision.", "सामान्यत्व जाँच ने अपलोड की गई तस्वीर को सामान्य माना, इसलिए अंतिम निर्णय में घाव और संक्रमण मॉडल का उपयोग नहीं हुआ।", "सामान्यत्व तपासणीने अपलोड केलेले चित्र सामान्य ठरवले, त्यामुळे अंतिम निर्णयासाठी व्रण आणि संसर्ग मॉडेल वापरले गेले नाहीत.")}</p>
            </div>
          ) : infectionAvailable ? (
            <div className="decision-message infection-message">
              <strong><span className="message-icon">●</span> {resultText("Infection pathway selected", "संक्रमण का विकल्प चुना गया", "संसर्गाचा पर्याय निवडला")}</strong>
              <p>{resultText(`${localizedConditionName(lang, infectionCondition)} is the selected infection model output.`, `${localizedConditionName(lang, infectionCondition)} संक्रमण मॉडल का चुना गया परिणाम है।`, `${localizedConditionName(lang, infectionCondition)} हा संसर्ग मॉडेलचा निवडलेला निकाल आहे.`)}</p>
            </div>
          ) : (
            <div className="decision-message neutral-message">
              <strong>{resultText('Lesion model result', 'घाव मॉडल का परिणाम', 'व्रण मॉडेलचा निकाल')}</strong>
              <p>{resultText("Review the supporting model probabilities and Grad-CAM before drawing any conclusion.", "कोई निष्कर्ष निकालने से पहले मॉडल की संभावनाएँ और Grad-CAM देखें।", "निष्कर्ष काढण्यापूर्वी मॉडेलच्या संभाव्यता आणि Grad-CAM तपासा.")}</p>
            </div>
          )}

          <div className="decision-meta-grid">
            <div><span>{resultText("Normal", "सामान्य", "सामान्य")}</span><b>{pct(normalScore)}</b></div>
            <div><span>{resultText("Abnormal", "असामान्य", "असामान्य")}</span><b>{pct(normalDetected ? 0 : 100 - normalScore)}</b></div>
            <div><span>{resultText("Device", "डिवाइस", "डिव्हाइस")}</span><b>{result.device || lesion.device || 'cpu'}</b></div>
          </div>
        </section>
      </div>

      {/* FINAL CLASSIFICATION SCORES */}
      <section className="card final-score-card">
        <div className="card-head">
          <div>
            <b>{resultText('Final Classification Scores', 'अंतिम वर्गीकरण अंक', 'अंतिम वर्गीकरण गुण')}</b>
            <small className="section-subtitle">{resultText("One mutually-exclusive final result", "केवल एक अंतिम परिणाम", "एकच अंतिम निकाल")}</small>
          </div>
          <span className="summary-chip">{resultText('ONE FINAL RESULT', 'एक अंतिम परिणाम', 'एक अंतिम निकाल')}</span>
        </div>

        <div className="final-score-grid">
          <div className="final-score-item cancer-score">
            <span>{resultText("Cancer", "कैंसर", "कर्करोग")}</span>
            <strong>{pct(cancerScore)}</strong>
          </div>
          <div className="final-score-item infection-score">
            <span>{resultText("Infection", "संक्रमण", "संसर्ग")}</span>
            <strong>{pct(infectionScore)}</strong>
          </div>
          <div className="final-score-item normal-score">
            <span>{resultText("Normal Skin", "सामान्य त्वचा", "सामान्य त्वचा")}</span>
            <strong>{pct(normalScore)}</strong>
          </div>
        </div>
      </section>

      {/* SELECTED LESION */}
      <section className="card selected-analysis-card">
        <div className="card-head section-card-head">
          <div>
            <b>{cancerSelected ? resultText('Cancer / Suspicious Lesion Analysis', 'कैंसर / संदिग्ध घाव का विश्लेषण', 'कर्करोग / संशयास्पद व्रणाचे विश्लेषण') : resultText('Skin Lesion Analysis', 'त्वचा के घाव का विश्लेषण', 'त्वचेच्या व्रणाचे विश्लेषण')}</b>
            <small className="section-subtitle">
              {cancerSelected ? resultText('Selected cancer class only', 'केवल चुनी गई कैंसर श्रेणी', 'फक्त निवडलेला कर्करोग वर्ग') : resultText('Selected lesion class', 'चुनी गई घाव श्रेणी', 'निवडलेला व्रण वर्ग')}
            </small>
          </div>
          <span className="ai-status">AI मॉडेल</span>
        </div>

        <div className="selected-lesion-grid">
          <div className="selected-diagnosis">
            <span className="eyebrow">{resultText(`SELECTED ${cancerSelected ? 'CANCER' : 'LESION'}`, `चुनी गई ${cancerSelected ? 'कैंसर' : 'घाव'} श्रेणी`, `निवडलेली ${cancerSelected ? 'कर्करोग' : 'व्रण'} श्रेणी`)}</span>
            <h2>{localizedConditionName(lang, lesionCondition)}</h2>
            <small>Class: {lesionClass || '—'}</small>
          </div>

          <div className="selected-confidence">
            <div className="confidence-row">
              <span>{resultText("Confidence", "विश्वास स्तर", "विश्वास पातळी")}</span>
              <b>{pct(lesionConfidence)}</b>
            </div>
            <div className="bar"><i style={{ width: `${Math.min(100, Math.max(0, lesionConfidence))}%` }} /></div>
          </div>
        </div>
      </section>

      {/* INFECTION */}
      <section className="card infection-result-card">
        <div className="card-head section-card-head">
          <div>
            <b>{resultText('Skin Infection Analysis', 'त्वचा संक्रमण विश्लेषण', 'त्वचेच्या संसर्गाचे विश्लेषण')}</b>
            <small className="section-subtitle">{resultText("8-class infection classification", "8 श्रेणियों का संक्रमण वर्गीकरण", "8 वर्गांचे संसर्ग वर्गीकरण")}</small>
          </div>
          <span className="ai-status">AI मॉडेल</span>
        </div>

        {infectionAvailable ? (
          <div className="infection-result-grid">
            <div className="infection-main">
              <span className="eyebrow">{resultText("PREDICTED INFECTION", "अनुमानित संक्रमण", "अंदाजित संसर्ग")}</span>
              <h2>{localizedConditionName(lang, infectionCondition)}</h2>
              <span className="infection-category">{infectionCategory}</span>
              {infectionClass && <small>Class: {infectionClass}</small>}
            </div>
            <div className="infection-confidence">
              <div className="confidence-row">
                <span>{resultText('Confidence', 'विश्वास स्तर', 'विश्वास पातळी')}</span>
                <b>{pct(infectionConfidence)}</b>
              </div>
              <div className="bar"><i style={{ width: `${Math.min(100, Math.max(0, infectionConfidence))}%` }} /></div>
            </div>
          </div>
        ) : (
          <div className="placeholder compact-placeholder">
            <strong>{resultText("Infection model result unavailable", "संक्रमण मॉडल का परिणाम उपलब्ध नहीं है", "संसर्ग मॉडेलचा निकाल उपलब्ध नाही")}</strong>
            <small>{resultText("The lesion model result is still available.", "घाव मॉडल का परिणाम अभी भी उपलब्ध है।", "व्रण मॉडेलचा निकाल अद्याप उपलब्ध आहे.")}</small>
          </div>
        )}

        <div className="infection-warning">
          <strong>{resultText("Research decision-support only", "केवल शोध और निर्णय-सहायता के लिए", "फक्त संशोधन आणि निर्णय-सहाय्यासाठी")}</strong>
          <span>{resultText("Infection predictions are model outputs and must not be treated as a confirmed medical diagnosis.", "संक्रमण के परिणाम मॉडल द्वारा दिए गए अनुमान हैं, इन्हें निश्चित चिकित्सकीय निदान न मानें।", "संसर्गाचे अंदाज हे मॉडेलचे निष्कर्ष आहेत; त्यांना निश्चित वैद्यकीय निदान समजू नका.")}</span>
        </div>
      </section>

      {/* SUPPORTING EVIDENCE */}
      <div className="evidence evidence-grid">
        <section className="card evidence-card">
          <div className="card-head evidence-head">
            <div>
              <b>{tr(lang, 'preprocessing')}</b>
              <small>{resultText("Image enhancement pipeline", "चित्र सुधार प्रक्रिया", "चित्र सुधारणा प्रक्रिया")}</small>
            </div>
          </div>
          {result.preprocessedImage ? (
            <>
              <div className="evidence-visual" style={{ minHeight: 240, padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: 12 }}>
                <img
                  className="evidence-image"
                  src={result.preprocessedImage}
                  alt="Preprocessed skin lesion"
                  style={{ width: '100%', maxWidth: 360, height: 240, objectFit: 'contain', display: 'block', borderRadius: 10 }}
                />
              </div>
              <div className="evidence-caption">
                <b>{tr(lang, 'enhanced')}</b>
                <span>{result.preprocessingSteps?.length ? result.preprocessingSteps.join(' • ') : 'Preprocessed image returned by backend.'}</span>
              </div>
            </>
          ) : (
            <div className="placeholder evidence-placeholder">
              <strong>{tr(lang, 'enhanced')}</strong>
              <small>{tr(lang, 'connect')}</small>
            </div>
          )}
        </section>

        <section className="card evidence-card segmentation-card">
          <div className="card-head evidence-head">
            <div>
              <b>{tr(lang, 'segmentation')}</b>
              <small>{segmentation.method || resultText('Lesion region extraction', 'घाव क्षेत्र की पहचान', 'व्रणाचा भाग ओळखणे')}</small>
            </div>
            <span className="ai-status">दृश्य</span>
          </div>

          {segmentation.overlay ? (
            <>
              <div className="evidence-visual" style={{ minHeight: 240, padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: 12 }}>
                <img
                  className="evidence-image"
                  src={segmentation.overlay}
                  alt="Segmented skin lesion"
                  style={{ width: '100%', maxWidth: 360, height: 240, objectFit: 'contain', display: 'block', borderRadius: 10 }}
                />
              </div>
              <div className="segmentation-details">
                <div className="segmentation-title-row">
                  <b>{tr(lang, 'lesionMask')}</b>
                  {typeof segmentation.area_percentage === 'number' && (
                    <span>{segmentation.area_percentage.toFixed(2)}% {resultText('area', 'क्षेत्रफल', 'क्षेत्रफळ')}</span>
                  )}
                </div>
                <p>{segmentation.message || resultText('Detected lesion boundary is highlighted on the image.', 'चित्र में घाव की सीमा को हाइलाइट किया गया है।', 'चित्रात व्रणाची सीमा ठळक दाखवली आहे.')}</p>
                {segmentation.lesion && (
                  <img className="segmentation-lesion-image" src={segmentation.lesion} alt="Extracted lesion region" />
                )}
              </div>
            </>
          ) : (
            <div className="placeholder evidence-placeholder">
              <strong>{tr(lang, 'lesionMask')}</strong>
              <small>{segmentation.error || tr(lang, 'connect')}</small>
            </div>
          )}
        </section>
      </div>

     {/* EXPLAINABLE AI */}
<section
  className="card xai-card"
  style={{
    marginTop: 18,
    padding: 0,
    overflow: 'hidden'
  }}
>
  {/* XAI HEADER */}
  <div
    style={{
      padding: '18px 22px',
      borderBottom: '1px solid rgba(15, 23, 42, 0.08)'
    }}
  >
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        flexWrap: 'wrap'
      }}
    >
      <b style={{ fontSize: 18 }}>
        {resultText('Explainable AI', 'समझाने योग्य AI', 'स्पष्टीकरणक्षम AI')}
      </b>

      <span className="ai-status">
        XAI
      </span>
    </div>

    <p
      style={{
        margin: '5px 0 0',
        color: '#64748b',
        fontSize: 13,
        lineHeight: 1.5
      }}
    >
      {resultText('Understand which visual regions influenced the AI prediction and how strongly the model focused on them.', 'जानें कि चित्र के किन हिस्सों ने AI परिणाम को प्रभावित किया और मॉडल ने उन पर कितना ध्यान दिया।', 'AI निकालावर चित्रातील कोणत्या भागांचा प्रभाव पडला आणि मॉडेलने त्यांच्यावर किती लक्ष केंद्रित केले हे समजून घ्या.')}
    </p>
  </div>

  <div style={{ padding: '18px 22px 22px' }}>

    {/* PREDICTION SUMMARY */}
    <div
      style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(190px, 1fr))',
        gap: 12,
        marginBottom: 20
      }}
    >
      <div
        style={{
          padding: '13px 15px',
          border: '1px solid rgba(15, 23, 42, 0.08)',
          borderRadius: 12,
          background: '#f8fafc'
        }}
      >
        <span
          style={{
            display: 'block',
            color: '#64748b',
            fontSize: 11.5,
            marginBottom: 5
          }}
        >
          AI prediction
        </span>

        <strong
          style={{
            display: 'block',
            fontSize: 15,
            lineHeight: 1.35,
            overflowWrap: 'anywhere'
          }}
        >
          {localizedConditionName(lang, xaiCondition)}
        </strong>
      </div>

      <div
        style={{
          padding: '13px 15px',
          border: '1px solid rgba(15, 23, 42, 0.08)',
          borderRadius: 12,
          background: '#f8fafc'
        }}
      >
        <span
          style={{
            display: 'block',
            color: '#64748b',
            fontSize: 11.5,
            marginBottom: 5
          }}
        >
          Confidence
        </span>

        <strong
          style={{
            display: 'block',
            fontSize: 15,
            lineHeight: 1.35
          }}
        >
          {pct(
            normalDetected
              ? normalScore
              : cancerSelected
                ? cancerScore
                : infectionScore
          )}
        </strong>
      </div>

      <div
        style={{
          padding: '13px 15px',
          border: '1px solid rgba(15, 23, 42, 0.08)',
          borderRadius: 12,
          background: '#f8fafc'
        }}
      >
        <span
          style={{
            display: 'block',
            color: '#64748b',
            fontSize: 11.5,
            marginBottom: 5
          }}
        >
          Explanation method
        </span>

        <strong
          style={{
            display: 'block',
            fontSize: 15,
            lineHeight: 1.35,
            overflowWrap: 'anywhere'
          }}
        >
          {xaiMethod}
        </strong>
      </div>
    </div>

    {xaiAvailable ? (
      <>
        {/* VISUAL EXPLANATION */}
        <div style={{ marginBottom: 12 }}>
          <b style={{ fontSize: 15 }}>
            {resultText('Visual explanation', 'दृश्य स्पष्टीकरण', 'दृश्य स्पष्टीकरण')}
          </b>

          <p
            style={{
              margin: '5px 0 0',
              color: '#64748b',
              fontSize: 12.5,
              lineHeight: 1.55
            }}
          >
            {resultText('The original image is compared with the Grad-CAM attention map to show which areas influenced the model.', 'मॉडल पर प्रभाव डालने वाले हिस्सों को दिखाने के लिए मूल चित्र की तुलना Grad-CAM मानचित्र से की जाती है।', 'मॉडेलवर प्रभाव टाकणारे भाग दाखवण्यासाठी मूळ चित्राची Grad-CAM नकाशाशी तुलना केली जाते.')}
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16
          }}
        >

          {/* ORIGINAL IMAGE */}
          <div
            style={{
              border: '1px solid rgba(15, 23, 42, 0.08)',
              borderRadius: 14,
              overflow: 'hidden',
              background: '#fff'
            }}
          >
            <div
              style={{
                padding: '11px 14px',
                borderBottom:
                  '1px solid rgba(15, 23, 42, 0.07)'
              }}
            >
              <strong style={{ fontSize: 13.5 }}>
                {resultText('Original image', 'मूल चित्र', 'मूळ चित्र')}
              </strong>

              <small
                style={{
                  display: 'block',
                  marginTop: 3,
                  color: '#64748b',
                  fontSize: 11.5
                }}
              >
                {resultText('Input image used by the AI model', 'AI मॉडल द्वारा उपयोग किया गया इनपुट चित्र', 'AI मॉडेलने वापरलेले इनपुट चित्र')}
              </small>
            </div>

            <div
              style={{
                padding: 12,
                background: '#f8fafc'
              }}
            >
              {result.preview ? (
                <img
                  src={result.preview}
                  alt="Original skin lesion used for explanation"
                  style={{
                    width: '100%',
                    height: 280,
                    objectFit: 'contain',
                    display: 'block',
                    borderRadius: 10,
                    background: '#fff'
                  }}
                />
              ) : (
                <div className="placeholder evidence-placeholder">
                  {resultText('Original image unavailable.', 'मूल चित्र उपलब्ध नहीं है।', 'मूळ चित्र उपलब्ध नाही.')}
                </div>
              )}
            </div>
          </div>

          {/* GRAD-CAM */}
          <div
            style={{
              border: '1px solid rgba(15, 23, 42, 0.08)',
              borderRadius: 14,
              overflow: 'hidden',
              background: '#fff'
            }}
          >
            <div
              style={{
                padding: '11px 14px',
                borderBottom:
                  '1px solid rgba(15, 23, 42, 0.07)'
              }}
            >
              <strong style={{ fontSize: 13.5 }}>
                {resultText('Grad-CAM attention map', 'Grad-CAM ध्यान मानचित्र', 'Grad-CAM लक्ष नकाशा')}
              </strong>

              <small
                style={{
                  display: 'block',
                  marginTop: 3,
                  color: '#64748b',
                  fontSize: 11.5
                }}
              >
                {resultText('Areas that contributed more to the prediction', 'वे हिस्से जिन्होंने परिणाम में अधिक योगदान दिया', 'निकालावर अधिक प्रभाव टाकणारे भाग')}
              </small>
            </div>

            <div
              style={{
                padding: 12,
                background: '#f8fafc'
              }}
            >
              <img
                src={gradcamImage}
                alt={`Grad-CAM attention map for ${condition(
                  lang,
                  xaiCondition
                )}`}
                style={{
                  width: '100%',
                  height: 280,
                  objectFit: 'contain',
                  display: 'block',
                  borderRadius: 10,
                  background: '#fff'
                }}
              />
            </div>
          </div>
        </div>

        {/* INTERPRETATION + DETAILS */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'minmax(0, 1.35fr) minmax(230px, 0.65fr)',
            gap: 16,
            marginTop: 16
          }}
        >

          {/* WHAT DOES THIS MEAN */}
          <div
            style={{
              padding: 16,
              border: '1px solid rgba(15, 23, 42, 0.08)',
              borderRadius: 14,
              background: '#fff'
            }}
          >
            <b style={{ fontSize: 14 }}>
              {resultText('What does this mean?', 'इसका क्या अर्थ है?', 'याचा अर्थ काय?')}
            </b>

            <p
              style={{
                margin: '8px 0 0',
                color: '#475569',
                fontSize: 12.5,
                lineHeight: 1.65
              }}
            >
              {resultText("Grad-CAM highlights the image regions that had greater influence on the model's selected prediction. Brighter regions indicate stronger model attention, while less highlighted regions contributed less.", 'Grad-CAM चित्र के उन हिस्सों को दिखाता है जिनका चुने गए परिणाम पर अधिक प्रभाव था। अधिक चमकीले हिस्सों पर मॉडल ने अधिक ध्यान दिया, जबकि कम हाइलाइट किए गए हिस्सों का योगदान कम था।', 'Grad-CAM निवडलेल्या निकालावर अधिक प्रभाव टाकणारे चित्रातील भाग दाखवतो. अधिक उजळ भागांकडे मॉडेलने जास्त लक्ष दिले, तर कमी ठळक भागांचा प्रभाव कमी होता.')}
            </p>

            <p
              style={{
                margin: '8px 0 0',
                color: '#64748b',
                fontSize: 12,
                lineHeight: 1.6
              }}
            >
              {resultText('The highlighted region shows where the model focused; it does not mean that the highlighted area is automatically abnormal or represents a confirmed medical finding.', 'हाइलाइट किया गया भाग बताता है कि मॉडल ने कहाँ ध्यान दिया; इसका अर्थ यह नहीं कि वह हिस्सा निश्चित रूप से असामान्य है या बीमारी की पुष्टि करता है।', 'ठळक केलेला भाग मॉडेलने कुठे लक्ष केंद्रित केले ते दाखवतो; याचा अर्थ तो भाग नक्कीच असामान्य आहे किंवा आजाराची पुष्टी झाली आहे असा नाही.')}
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 14,
                marginTop: 12,
                fontSize: 12,
                color: '#475569'
              }}
            >
              <span>
                <b style={{ color: '#dc2626' }}>●</b>{' '}
                {resultText('Higher attention', 'अधिक ध्यान', 'अधिक लक्ष')}
              </span>

              <span>
                <b style={{ color: '#d97706' }}>●</b>{' '}
                {resultText('Moderate attention', 'मध्यम ध्यान', 'मध्यम लक्ष')}
              </span>

              <span>
                <b style={{ color: '#2563eb' }}>●</b>{' '}
                {resultText('Lower attention', 'कम ध्यान', 'कमी लक्ष')}
              </span>
            </div>
          </div>

          {/* XAI DETAILS */}
          <div
            style={{
              padding: 16,
              border: '1px solid rgba(15, 23, 42, 0.08)',
              borderRadius: 14,
              background: '#fff'
            }}
          >
            <b style={{ fontSize: 14 }}>
              {resultText('XAI analysis details', 'XAI विश्लेषण विवरण', 'XAI विश्लेषण तपशील')}
            </b>

            <div
              style={{
                display: 'grid',
                gap: 10,
                marginTop: 11,
                fontSize: 12.5
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  borderBottom: '1px solid #eef2f7',
                  paddingBottom: 8
                }}
              >
                <span style={{ color: '#64748b' }}>
                  {resultText('Target class', 'लक्षित श्रेणी', 'लक्ष्य वर्ग')}
                </span>

                <strong style={{ textAlign: 'right' }}>
                  {localizedConditionName(lang, xaiTarget)}
                </strong>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  borderBottom: '1px solid #eef2f7',
                  paddingBottom: 8
                }}
              >
                <span style={{ color: '#64748b' }}>
                  {resultText('Mean attention', 'औसत ध्यान', 'सरासरी लक्ष')}
                </span>

                <strong>
                  {formatMetric(
                    xaiStatistics.mean_activation
                  )}
                </strong>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12
                }}
              >
                <span style={{ color: '#64748b' }}>
                  {resultText('High-attention area', 'अधिक ध्यान वाला क्षेत्र', 'अधिक लक्षाचा भाग')}
                </span>

                <strong>
                  {formatMetric(
                    xaiStatistics.high_attention_ratio
                  )}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* IMPORTANT NOTE */}
        <div
          style={{
            marginTop: 14,
            padding: '11px 14px',
            borderRadius: 10,
            background: 'rgba(245, 158, 11, 0.08)',
            border:
              '1px solid rgba(245, 158, 11, 0.18)',
            fontSize: 12,
            color: '#92400e',
            lineHeight: 1.55
          }}
        >
          <strong>{resultText('Important:', 'महत्वपूर्ण:', 'महत्त्वाचे:')}</strong>{' '}
          {resultText('Grad-CAM explains model attention. It does not confirm a disease and should not be used as a standalone medical diagnosis.', 'Grad-CAM मॉडल का ध्यान समझाता है। यह किसी बीमारी की पुष्टि नहीं करता और इसे अकेले चिकित्सकीय निदान के रूप में उपयोग नहीं करना चाहिए।', 'Grad-CAM मॉडेलचे लक्ष समजावतो. तो आजाराची पुष्टी करत नाही आणि स्वतंत्र वैद्यकीय निदान म्हणून वापरू नये.')}
        </div>
      </>
    ) : (
      <div
        className="placeholder evidence-placeholder"
        style={{ minHeight: 150 }}
      >
        <strong>
          {resultText('Explainability is not available for this result', 'इस परिणाम के लिए स्पष्टीकरण उपलब्ध नहीं है', 'या निकालासाठी स्पष्टीकरण उपलब्ध नाही')}
        </strong>

        <small>
          {xai.message ||
            'The prediction is available, but a Grad-CAM explanation was not returned by the backend.'}
        </small>
      </div>
    )}
  </div>
</section>
      {/* GUIDELINES & PRECAUTIONS */}
      <section className="card guidance-card" style={{ marginTop: 18, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 22px', borderBottom: '1px solid rgba(15, 23, 42, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <b style={{ fontSize: 20 }}>{resultText('Guidelines & Precautions', 'दिशानिर्देश और सावधानियाँ', 'मार्गदर्शक सूचना आणि काळजी')}</b>
            <span className="ai-status">पुढील पावले</span>
          </div>
          <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: 13.5, lineHeight: 1.55 }}>
            {resultText('Practical next steps based on the final AI screening pathway above.', 'ऊपर दिए गए अंतिम AI स्क्रीनिंग परिणाम के आधार पर अगले कदम।', 'वरील अंतिम AI तपासणीच्या निकालानुसार पुढील कृती.')}
          </p>
        </div>

        <div style={{ padding: '18px 22px 22px' }}>
          <div style={{ padding: 15, borderRadius: 12, background: '#f8fafc', border: '1px solid rgba(15, 23, 42, 0.07)', marginBottom: 16 }}>
            <b style={{ fontSize: 15 }}>{localizedGuidance(guidanceProfile.title)}</b>
            <p style={{ margin: '7px 0 0', color: '#475569', fontSize: 13, lineHeight: 1.6 }}>{localizedGuidance(guidanceProfile.summary)}</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            <div style={{ padding: 15, border: '1px solid rgba(15, 23, 42, 0.08)', borderRadius: 12 }}>
              <b style={{ fontSize: 14 }}>{resultText('What to do', 'क्या करें', 'काय करावे')}</b>
              <ul style={{ margin: '9px 0 0', paddingLeft: 18, color: '#475569', fontSize: 13, lineHeight: 1.7 }}>
                {guidanceProfile.precautions.map(item => <li key={item}>{localizedGuidance(item)}</li>)}
              </ul>
            </div>

            <div style={{ padding: 15, border: '1px solid rgba(15, 23, 42, 0.08)', borderRadius: 12 }}>
              <b style={{ fontSize: 14 }}>{resultText('What to avoid', 'क्या न करें', 'काय टाळावे')}</b>
              <ul style={{ margin: '9px 0 0', paddingLeft: 18, color: '#475569', fontSize: 13, lineHeight: 1.7 }}>
                {guidanceProfile.avoid.map(item => <li key={item}>{localizedGuidance(item)}</li>)}
              </ul>
            </div>
          </div>

          <div style={{ marginTop: 16, padding: '13px 15px', borderRadius: 12, background: 'rgba(15, 23, 42, 0.035)', fontSize: 13, lineHeight: 1.6, color: '#475569' }}>
            <b style={{ color: '#0f172a' }}>{resultText('When to seek professional help:', 'विशेषज्ञ की मदद कब लें:', 'तज्ज्ञांची मदत कधी घ्यावी:')}</b> {guidanceProfile.seek}
          </div>
        </div>
      </section>

      {/* RECOMMENDED SPECIALIST */}
      <section className="card specialist-card" style={{ marginTop: 18, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 22px', borderBottom: '1px solid rgba(15, 23, 42, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <b style={{ fontSize: 20 }}>{resultText('Recommended Specialist', 'अनुशंसित विशेषज्ञ', 'शिफारस केलेले तज्ज्ञ')}</b>
            <span className="ai-status">तज्ज्ञ मार्ग</span>
          </div>
          <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: 13.5, lineHeight: 1.55 }}>{resultText('Suggested healthcare professional based on the screening pathway.', 'स्क्रीनिंग परिणाम के आधार पर सुझाए गए स्वास्थ्य विशेषज्ञ।', 'तपासणीच्या निकालानुसार सुचवलेले आरोग्यतज्ज्ञ.')}
          </p>
        </div>

        <div style={{ padding: '18px 22px 22px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          <div style={{ padding: 17, borderRadius: 12, background: '#f8fafc', border: '1px solid rgba(15, 23, 42, 0.07)' }}>
            <span style={{ display: 'block', color: '#64748b', fontSize: 12, marginBottom: 6 }}>{resultText('Recommended professional', 'अनुशंसित विशेषज्ञ', 'शिफारस केलेले तज्ज्ञ')}</span>
            <strong style={{ fontSize: 17, lineHeight: 1.35 }}>{resultText(recommendedSpecialist, recommendedSpecialist === 'Dermatologist (if a skin change persists)' ? 'त्वचा में बदलाव बने रहने पर त्वचा विशेषज्ञ' : 'त्वचा विशेषज्ञ', recommendedSpecialist === 'Dermatologist (if a skin change persists)' ? 'त्वचेतील बदल कायम राहिल्यास त्वचारोगतज्ज्ञ' : 'त्वचारोगतज्ज्ञ')}</strong>
          </div>
          <div style={{ padding: 17, borderRadius: 12, border: '1px solid rgba(15, 23, 42, 0.08)' }}>
            <span style={{ display: 'block', color: '#64748b', fontSize: 12, marginBottom: 6 }}>{resultText('Why this specialist?', 'यह विशेषज्ञ क्यों?', 'हे तज्ज्ञ का?')}</span>
            <p style={{ margin: 0, color: '#475569', fontSize: 13, lineHeight: 1.65 }}>{resultText(specialistReason, specialistReason === 'A dermatologist can assess any persistent or changing skin concern even when the screening result is normal.' ? 'स्क्रीनिंग सामान्य होने पर भी त्वचा विशेषज्ञ लगातार बने रहने वाली या बदलती समस्या की जाँच कर सकते हैं।' : specialistReason === 'A dermatologist can examine the skin and determine whether the suspected infection needs further clinical assessment.' ? 'त्वचा विशेषज्ञ जाँच करके तय कर सकते हैं कि संदिग्ध संक्रमण के लिए आगे चिकित्सकीय जाँच आवश्यक है या नहीं।' : 'त्वचा विशेषज्ञ संदिग्ध या लगातार बने रहने वाले घाव की चिकित्सकीय जाँच कर सकते हैं।', specialistReason === 'A dermatologist can assess any persistent or changing skin concern even when the screening result is normal.' ? 'तपासणी सामान्य असली तरी त्वचारोगतज्ज्ञ कायम राहणाऱ्या किंवा बदलणाऱ्या त्वचेच्या समस्येची तपासणी करू शकतात.' : specialistReason === 'A dermatologist can examine the skin and determine whether the suspected infection needs further clinical assessment.' ? 'त्वचारोगतज्ज्ञ त्वचेची तपासणी करून संशयित संसर्गासाठी पुढील वैद्यकीय तपासणी आवश्यक आहे का ते ठरवू शकतात.' : 'त्वचारोगतज्ज्ञ संशयास्पद किंवा कायम राहणाऱ्या व्रणाची वैद्यकीय तपासणी करू शकतात.')}</p>
          </div>
        </div>
      </section>

      {/* NEARBY HEALTHCARE */}
      <section className="card healthcare-card" style={{ marginTop: 18, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 22px', borderBottom: '1px solid rgba(15, 23, 42, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <b style={{ fontSize: 20 }}>{resultText('Nearby Healthcare', 'आस-पास की स्वास्थ्य सेवाएँ', 'जवळील आरोग्यसेवा')}</b>
            <span className="ai-status">स्थान</span>
          </div>
          <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: 13.5, lineHeight: 1.55 }}>
            {resultText('Find current dermatology and skin-care facilities around your location.', 'अपने आस-पास त्वचा रोग विशेषज्ञ और त्वचा देखभाल केंद्र खोजें।', 'तुमच्या परिसरातील त्वचारोगतज्ज्ञ आणि त्वचा-देखभाल केंद्रे शोधा.')}
          </p>
        </div>

        <div style={{ padding: '18px 22px 22px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, alignItems: 'center' }}>
            <div>
              <b style={{ fontSize: 14 }}>{resultText('Find a suitable facility near you', 'अपने पास उपयुक्त केंद्र खोजें', 'जवळ योग्य आरोग्यकेंद्र शोधा')}</b>
              <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: 12.5, lineHeight: 1.6 }}>
                {resultText('Use the map search to view nearby clinics, hospitals, ratings, opening hours, contact details, and directions. Results come from the map service rather than a fixed list stored in the application.', 'नज़दीकी क्लिनिक, अस्पताल, रेटिंग, समय, संपर्क और दिशा देखने के लिए मानचित्र खोज का उपयोग करें। परिणाम मानचित्र सेवा से आते हैं।', 'जवळील दवाखाने, रुग्णालये, रेटिंग, वेळा, संपर्क आणि मार्ग पाहण्यासाठी नकाशा शोध वापरा. निकाल नकाशा सेवेतून मिळतात.')}
              </p>
            </div>
            <button
              className="primary"
              type="button"
              onClick={openNearbyHealthcare}
              style={{ whiteSpace: 'nowrap' }}
            >
              {resultText('Find Nearby Care', 'पास की स्वास्थ्य सेवा खोजें', 'जवळील आरोग्यसेवा शोधा')}
            </button>
          </div>
        </div>
      </section>

      {/* LESION PROBABILITIES */}
      <section className="card probability-card">
        <div className="card-head probability-head">
          <div>
            <b>{resultText('Cancer Class Scores', 'कैंसर श्रेणी के अंक', 'कर्करोग वर्गाचे गुण')}</b>
            <small className="section-subtitle">{resultText('Top lesion classes returned by the lesion model', 'घाव मॉडल द्वारा लौटाई गई प्रमुख श्रेणियाँ', 'व्रण मॉडेलने दिलेले प्रमुख वर्ग')}</small>
          </div>
        </div>

        {sortedLesion.length ? sortedLesion.map(([name, val]) => {
          const value = Number(val) || 0;
          return (
            <div className="prob-row" key={name}>
              <span>{displayClass(name)}</span>
              <b>{pct(value)}</b>
              <i><em style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></i>
            </div>
          );
        }) : (
          <div className="placeholder compact-placeholder">{resultText('No lesion probability data returned.', 'घाव की संभाव्यता का डेटा उपलब्ध नहीं है।', 'व्रणाच्या संभाव्यतेचा डेटा उपलब्ध नाही.')}</div>
        )}
      </section>

      {/* INFECTION PROBABILITIES */}
      {sortedInfection.length > 0 && (
        <section className="card probability-card">
          <div className="card-head probability-head">
            <div>
              <b>{resultText('Infection Scores', 'संक्रमण के अंक', 'संसर्गाचे गुण')}</b>
              <small className="section-subtitle">{resultText('All eight infection classes', 'संक्रमण की सभी आठ श्रेणियाँ', 'संसर्गाचे सर्व आठ वर्ग')}</small>
            </div>
          </div>

          {sortedInfection.map(([name, val]) => {
            const value = Number(val) || 0;
            return (
              <div className="prob-row" key={name}>
                <span>{localizedConditionName(lang, name.replaceAll('-', ' '))}</span>
                <b>{pct(value)}</b>
                <i><em style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></i>
              </div>
            );
          })}
        </section>
      )}

            {/* LESION IMAGE QUANTITATIVE ANALYSIS */}
      {result?.quantitativeAnalysis?.available && (
        <section className="card quantitative-analysis-card">

          <h3>{resultText('Lesion Image Quantitative Analysis', 'घाव चित्र का मात्रात्मक विश्लेषण', 'त्वचेच्या व्रणाचे संख्यात्मक विश्लेषण')}</h3>

          <p className="quantitative-subtitle">
            {resultText('Image-based measurements of the detected lesion', 'पहचाने गए घाव के चित्र-आधारित माप', 'ओळखलेल्या व्रणाची चित्रावर आधारित मोजमापे')}
          </p>

          <div className="quantitative-grid">

            <div>
              <strong>{resultText("Lesion Area", "घाव का क्षेत्रफल", "व्रणाचे क्षेत्रफळ")}</strong>
              <span>
                {result.quantitativeAnalysis.area} px²
              </span>
            </div>

            <div>
              <strong>{resultText("Perimeter", "परिमाप", "परिमिती")}</strong>
              <span>
                {result.quantitativeAnalysis.perimeter} px
              </span>
            </div>

            <div>
              <strong>{resultText("Length", "लंबाई", "लांबी")}</strong>
              <span>
                {result.quantitativeAnalysis.length} px
              </span>
            </div>

            <div>
              <strong>{resultText("Width", "चौड़ाई", "रुंदी")}</strong>
              <span>
                {result.quantitativeAnalysis.width} px
              </span>
            </div>

            <div>
              <strong>{resultText("Aspect Ratio", "लंबाई-चौड़ाई अनुपात", "लांबी-रुंदी गुणोत्तर")}</strong>
              <span>
                {result.quantitativeAnalysis.aspect_ratio}
              </span>
            </div>

            <div>
              <strong>{resultText("Circularity", "गोलाई", "गोलाई")}</strong>
              <span>
                {result.quantitativeAnalysis.circularity}
              </span>
            </div>

            <div>
              <strong>{resultText("Border Irregularity", "किनारे की अनियमितता", "कडेची अनियमितता")}</strong>
              <span>
                {result.quantitativeAnalysis.border_irregularity}
              </span>
            </div>

            <div>
              <strong>{resultText("Colour Variation", "रंगों में बदलाव", "रंगांमधील बदल")}</strong>
              <span>
                {result.quantitativeAnalysis.colour_variation}
              </span>
            </div>

          </div>

          <p className="quantitative-note">
            These are image-based quantitative measurements of the
            detected lesion. They are not diagnostic criteria by themselves.
          </p>

        </section>
      )}

      {/* DISCLAIMER */}
      <section className="disclaimer result-disclaimer">
        <b>{tr(lang, 'clinicalDisclaimer')}</b>
        <p>{tr(lang, 'reportText')}</p>
      </section>
    </div>
  );
}

function History({
  history,
  go,
  lang
}) {
  const [q, setQ] =
    useState('');

  const [risk, setRisk] =
    useState('All');

  const filtered =
    history.filter(
      r =>
        (
          !q ||
          `${r.id} ${r.patient} ${r.condition}`
            .toLowerCase()
            .includes(
              q.toLowerCase()
            )
        ) &&
        (
          risk === 'All' ||
          r.risk === risk
        )
    );

  return (
    <>
      <div className="heading">

        <div>

          <small>
            {tr(
              lang,
              'records'
            )}
          </small>

          <h1>
            {tr(
              lang,
              'analysisHistory'
            )}
          </h1>

          <p>
            {tr(
              lang,
              'review'
            )}
          </p>

        </div>

        <button
          className="primary"
          onClick={() =>
            go(
              'New Prediction'
            )
          }
        >
          <I n="plus" />

          {tr(
            lang,
            'newAnalysis'
          )}

        </button>

      </div>

      <section className="card">

        <div className="toolbar">

          <div className="search wide">

            <I
              n="search"
              s={15}
            />

            <input
              value={q}
              onChange={e =>
                setQ(
                  e.target.value
                )
              }
              placeholder={tr(
                lang,
                'searchHistory'
              )}
            />

          </div>

          <select
            value={risk}
            onChange={e =>
              setRisk(
                e.target.value
              )
            }
          >

            <option value="All">
              {tr(
                lang,
                'allRisk'
              )}
            </option>

            <option value="High">
              {tr(
                lang,
                'high'
              )}
            </option>

            <option value="Medium">
              {tr(
                lang,
                'medium'
              )}
            </option>

            <option value="Low">
              {tr(
                lang,
                'low'
              )}
            </option>

          </select>

        </div>

        <div className="table">

          {filtered.length ? (

            <table>

              <thead>

                <tr>

                  <th>
                    {tr(
                      lang,
                      'patientId'
                    )}
                  </th>

                  <th>
                    {tr(
                      lang,
                      'patient'
                    )}
                  </th>

                  <th>
                    {tr(
                      lang,
                      'prediction'
                    )}
                  </th>

                  <th>
                    {tr(
                      lang,
                      'confidence'
                    )}
                  </th>

                  <th>
                    {tr(
                      lang,
                      'risk'
                    )}
                  </th>

                  <th>
                    {tr(
                      lang,
                      'date'
                    )}
                  </th>

                </tr>

              </thead>

              <tbody>

                {filtered.map(
                  r => (
                    <tr key={r.id}>

                      <td>
                        <b>
                          {r.patientId ||
                            r.id}
                        </b>
                      </td>

                      <td>
                        {r.patient}
                      </td>

                      <td>
                        {condition(
                          lang,
                          r.condition
                        )}
                      </td>

                      <td>
                        {Number(
                          r.confidence
                        ).toFixed(2)}
                        %
                      </td>

                      <td>

                        <span
                          className={
                            'risk ' +
                            String(
                              r.risk
                            ).toLowerCase()
                          }
                        >
                          {riskLabel(
                            lang,
                            r.risk
                          )}
                        </span>

                      </td>

                      <td>
                        {r.date}
                      </td>

                    </tr>
                  )
                )}

              </tbody>

            </table>

          ) : (

            <div className="empty-mini">
              {tr(
                lang,
                'noRecords'
              )}
            </div>

          )}

        </div>

      </section>
    </>
  );
}

function Analytics({
  lang
}) {
  return (
    <>
      <div className="heading">

        <div>

          <small>
            {tr(
              lang,
              'modelMonitoring'
            )}
          </small>

          <h1>
            {tr(
              lang,
              'analytics'
            )}
          </h1>

          <p>
            {tr(
              lang,
              'analyticsText'
            )}
          </p>

        </div>

      </div>

      <div className="metrics">

        <Metric
          label={tr(
            lang,
            'accuracy'
          )}
          value="61.54%"
          sub="Current test accuracy"
        />

        <Metric
          label={tr(
            lang,
            'precision'
          )}
          value="78.71%"
          sub={tr(
            lang,
            'weightedPrecision'
          )}
        />

        <Metric
          label={tr(
            lang,
            'recall'
          )}
          value="61.54%"
          sub={tr(
            lang,
            'weightedRecall'
          )}
        />

        <Metric
          label={tr(
            lang,
            'f1'
          )}
          value="65.38%"
          sub={tr(
            lang,
            'weightedF1'
          )}
        />

      </div>

      <div className="grid">

        <section className="card">

          <div className="card-head">

            <b>
              {tr(
                lang,
                'currentBackend'
              )}
            </b>

          </div>

          <div className="settings">

            <div>

              <span>
                {tr(
                  lang,
                  'apiBase'
                )}
              </span>

              <code>
                {API_BASE}
              </code>

            </div>

            <div>

              <span>
                {tr(
                  lang,
                  'predictionEndpoint'
                )}
              </span>

              <code>
                POST /predict
              </code>

            </div>

            <div>

              <span>
                {tr(
                  lang,
                  'model'
                )}
              </span>

              <em>
                EfficientNet-B0
              </em>

            </div>

            <div>

              <span>
                {tr(
                  lang,
                  'device'
                )}
              </span>

              <em>
                CPU
              </em>

            </div>

          </div>

        </section>

        <section className="card">

          <div className="card-head">

            <b>
              {tr(
                lang,
                'privacy'
              )}
            </b>

          </div>

          <p className="privacy-text">
            {tr(
              lang,
              'privacyText'
            )}
          </p>

        </section>

      </div>
    </>
  );
}

function Reports({
  result,
  lang
}) {
  return (
    <>
      <div className="heading print-hide">

        <div>

          <small>
            {tr(
              lang,
              'reportCenter'
            )}
          </small>

          <h1>
            {tr(
              lang,
              'clinicalReport'
            )}
          </h1>

          <p>
            {tr(
              lang,
              'review'
            )}
          </p>

        </div>

        <button
          className="primary"
          onClick={() =>
            window.print()
          }
        >

          <I n="report" />

          {tr(
            lang,
            'print'
          )}

        </button>

      </div>

      <div className="report">

        <div className="report-head">

          <div>

            <span className="logo">

              <I n="shield" />

            </span>

            <div>

              <b>
                DermaVision AI
              </b>

              <small>
                {tr(
                  lang,
                  'skinLesionReport'
                )}
              </small>

            </div>

          </div>

          <small>
            {tr(
              lang,
              'researchReport'
            )}
          </small>

        </div>

        <h2>
          {tr(
            lang,
            'aiResult'
          )}
        </h2>

        <div className="report-info">

          <div>

            <b>
              {tr(
                lang,
                'patient'
              )}
            </b>

            <span>
              {result?.patient?.name ||
                '—'}
            </span>

          </div>

          <div>

            <b>
              {tr(
                lang,
                'patientId'
              )}
            </b>

            <span>
              {result?.patientId ||
                '—'}
            </span>

          </div>

          <div>

            <b>
              {tr(
                lang,
                'age'
              )}{' '}
              /{' '}
              {tr(
                lang,
                'gender'
              )}
            </b>

            <span>
              {result?.patient?.age ||
                '—'}{' '}
              /{' '}
              {result?.patient?.gender ? optionLabel(lang, result.patient.gender) : '—'}
            </span>

          </div>

          <div>

            <b>
              {tr(
                lang,
                'bodyLocation'
              )}
            </b>

            <span>
              {result?.patient?.location ? optionLabel(lang, result.patient.location) : '—'}
            </span>

          </div>

        </div>

        <div className="report-images">

          <div>

            <small>
              {tr(
                lang,
                'uploaded'
              )}
            </small>

            {result?.preview ? (
              <img
                src={
                  result.preview
                }
                alt="Uploaded"
              />
            ) : (
              <div className="report-empty">
                {tr(
                  lang,
                  'pending'
                )}
              </div>
            )}

          </div>

          <div>

            <small>
              {tr(
                lang,
                'preprocessing'
              )}
            </small>

            {result?.preprocessedImage ? (
              <img
                src={
                  result.preprocessedImage
                }
                alt="Preprocessed"
              />
            ) : (
              <div className="report-empty">
                {tr(
                  lang,
                  'pending'
                )}
              </div>
            )}

          </div>

        </div>

        <div className="report-result">

          <div>

            <small>
              {tr(
                lang,
                'prediction'
              )}
            </small>

            <b>
              {result
                ? localizedConditionName(lang, result.condition)
                : tr(
                    lang,
                    'pending'
                  )}
            </b>

          </div>

          <div>

            <small>
              {tr(
                lang,
                'confidence'
              )}
            </small>

            <b>
              {result
                ? Number(
                    result.confidence
                  ).toFixed(2) +
                  '%'
                : '—'}
            </b>

          </div>

          <div>

            <small>
              {tr(
                lang,
                'risk'
              )}
            </small>

            <b>
              {result
                ? riskLabel(
                    lang,
                    result.risk
                  )
                : '—'}
            </b>

          </div>

        </div>

        <div className="disclaimer">

          <b>
            {tr(
              lang,
              'clinicalDisclaimer'
            )}
          </b>

          <p>
            {tr(
              lang,
              'reportText'
            )}
          </p>

        </div>

      </div>
    </>
  );
}

function Settings({
  lang
}) {
  return (
    <>
      <div className="heading">

        <div>

          <small>
            {tr(
              lang,
              'settings'
            ).toUpperCase()}
          </small>

          <h1>
            {tr(
              lang,
              'settings'
            )}
          </h1>

          <p>
            {tr(
              lang,
              'languageHint'
            )}
          </p>

        </div>

      </div>

      <div className="grid">

        <section className="card settings">

          <b>
            {tr(
              lang,
              'currentBackend'
            )}
          </b>

          <div>

            <span>
              {tr(
                lang,
                'apiBase'
              )}
            </span>

            <code>
              {API_BASE}
            </code>

          </div>

          <div>

            <span>
              {tr(
                lang,
                'predictionEndpoint'
              )}
            </span>

            <code>
              POST /predict
            </code>

          </div>

          <div>

            <span>
              {tr(
                lang,
                'model'
              )}
            </span>

            <em>
              DermaVision EfficientNet-B0
            </em>

          </div>

          <div>

            <span>
              {tr(
                lang,
                'live'
              )}
            </span>

            <em>
              ✓
            </em>

          </div>

        </section>

        <section className="card settings">

          <b>
            {tr(
              lang,
              'privacy'
            )}
          </b>

          <p>
            {tr(
              lang,
              'privacyText'
            )}
          </p>

        </section>

      </div>
    </>
  );
}

function loadHistory() {
  const patients =
    readPatients();

  return Object.values(
    patients
  )
    .flatMap(
      p =>
        (
          p.predictions ||
          []
        ).map(
          (x, i) => ({
            id:
              `${p.id}-${String(
                i + 1
              ).padStart(2, '0')}`,

            patient:
              p.profile?.name ||
              '—',

            patientId:
              p.id,

            condition:
              x.condition,

            reportLanguage: x.reportLanguage || p.profile?.reportLanguage || 'en',
            patientProfile: p.profile || {},
            createdAt: x.createdAt || null,

            confidence:
              Number(
                x.confidence ||
                  0
              ),

            risk:
              x.risk ||
              'Medium',

            date:
              formatDate(
                new Date(
                  x.createdAt ||
                    Date.now()
                ),
                'en'
              )
          })
        )
    )
    .sort(
      (a, b) =>
        b.date.localeCompare(
          a.date
        )
    );
}

function ABCDEAssessment({ result, go }) {
  const predictionCaseId =
    result?.case_id || result?.caseId || result?.baseline?.case_id ||
    result?.baseline?.caseId || result?.clinical_case?.case_id || '';
  const [caseId, setCaseId] = useState(() => {
    const fromPrediction = predictionCaseId;
    if (fromPrediction) return String(fromPrediction);
    try { return localStorage.getItem('dermavision_last_case_id') || ''; } catch { return ''; }
  });
  const [assessment, setAssessment] = useState({ A: '', B: '', C: '', D: '', E: '' });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [summary, setSummary] = useState('');
  const [reportCase, setReportCase] = useState(null);

  const activeCaseId = String(predictionCaseId || caseId || '').trim();
  const fields = [
    ['A', 'Asymmetry', 'Describe symmetry of the lesion'],
    ['B', 'Border', 'Describe border regularity'],
    ['C', 'Color', 'Describe color variation'],
    ['D', 'Diameter', 'Record measured diameter (mm), if available'],
    ['E', 'Evolution', 'Record changes over time from patient history']
  ];

  React.useEffect(() => {
    if (predictionCaseId) {
      setCaseId(String(predictionCaseId));
      try { localStorage.setItem('dermavision_last_case_id', String(predictionCaseId)); } catch {}
    }
  }, [predictionCaseId]);

  const requestJson = async (url, options = {}) => {
    const response = await fetch(url, options);
    const raw = await response.text();
    let payload = {};
    try { payload = raw ? JSON.parse(raw) : {}; } catch { payload = { message: raw }; }
    if (!response.ok) throw new Error(payload.message || payload.error || `Request failed (${response.status})`);
    return payload;
  };

  const assessmentPayload = {
    abcde: Object.fromEntries(fields.map(([key, label]) => [key, `${label}: ${assessment[key].trim() || 'Not provided'}`]))
  };

  const saveAssessment = async (silent = false) => {
    if (!activeCaseId) throw new Error('Case ID New Prediction response madhye nahi. Adhi New Prediction run kara; backend ne case_id return karane avashyak aahe.');
    const payload = await requestJson(`${API_BASE}/cases/${encodeURIComponent(activeCaseId)}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(assessmentPayload)
    });
    try { localStorage.setItem('dermavision_last_case_id', activeCaseId); } catch {}
    if (!silent) {
      setMessage('ABCDE assessment saved successfully.');
      setMessageType('success');
    }
    return payload;
  };

  const buildLocalCaseReport = (caseData = {}) => {
    const patient = caseData.patient || result?.patient || result?.patient_data || {};
    const prediction = result?.prediction || result?.predicted_class || result?.condition || result?.class_name || 'Not available';
    const confidence = result?.confidence ?? result?.prediction?.confidence;
    const risk = result?.risk_level || result?.risk || 'Not assessed';
    return [
      'DERMAVISION AI — ABCDE CASE SUMMARY REPORT',
      `Case ID: ${activeCaseId}`,
      `Generated: ${new Date().toLocaleString()}`,
      `Patient: ${patient.name || result?.patient_name || 'Not available'}`,
      `Age: ${patient.age ?? result?.age ?? 'Not available'}`,
      `Gender: ${patient.gender || result?.gender || 'Not available'}`,
      '',
      'AI PREDICTION DETAILS',
      `Prediction: ${typeof prediction === 'object' ? (prediction.label || prediction.class || JSON.stringify(prediction)) : prediction}`,
      `Confidence: ${confidence == null ? 'Not available' : (typeof confidence === 'number' ? `${confidence}%` : confidence)}`,
      `Risk level: ${risk}`,
      '',
      'ABCDE CLINICAL OBSERVATIONS',
      ...fields.map(([key, label]) => `${key} — ${label}: ${assessment[key].trim() || 'Not provided'}`),
      '',
      'CLINICAL SUMMARY',
      'This report records the ABCDE observations entered for this case. The observations do not establish a diagnosis. Review the lesion, patient history, and any AI prediction with a qualified dermatologist.',
      '',
      'IMPORTANT: Research and decision-support only. This report is not a diagnosis.'
    ].join('\n');
  };

  const generateSummary = async () => {
    setBusy(true); setMessage(''); setSummary(''); setReportCase(null);
    try {
      if (!activeCaseId) throw new Error('Case ID New Prediction madhun milala nahi. Adhi New Prediction complete kara.');
      // First persist ABCDE observations. A failed save must not be reported as successful.
      const savedPayload = await saveAssessment(true);
      let payload = {};
      let summaryEndpointError = '';
      try {
        payload = await requestJson(`${API_BASE}/cases/${encodeURIComponent(activeCaseId)}/summary`, { method: 'POST' });
      } catch (error) {
        summaryEndpointError = error.message || 'Summary API unavailable';
      }
      const caseData = payload.case || payload.data?.case || savedPayload.case || savedPayload.data?.case || {};
      const generated = payload.ai_case_summary || payload.ai_summary || payload.summary_text || payload.summary || caseData.ai_case_summary || caseData.summary || payload.report;
      let text = '';
      if (typeof generated === 'string') text = generated.trim();
      else if (generated && typeof generated === 'object') text = JSON.stringify(generated, null, 2);

      // Always render a usable report after ABCDE has been saved, even if the backend
      // summary route returns no summary field or is not implemented. Clearly disclose the fallback.
      const usedLocalReport = !text || /summary generated, but the api did not return/i.test(text);
      if (usedLocalReport) text = buildLocalCaseReport(caseData);
      setSummary(text);
      setReportCase({ ...caseData, case_id: caseData.case_id || activeCaseId, abcde: caseData.abcde || assessmentPayload.abcde, ai_case_summary: text });
      setMessage(usedLocalReport
        ? `ABCDE saved. Report generated from the saved observations. Backend AI summary was unavailable${summaryEndpointError ? ` (${summaryEndpointError})` : ' or returned no summary text'}.`
        : 'ABCDE saved and AI case summary generated successfully.');
      setMessageType(usedLocalReport ? 'info' : 'success');
      window.setTimeout(() => document.getElementById('abcde-generated-report')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (error) {
      setMessage(`Report generate zala nahi: ${error.message}`);
      setMessageType('error');
    } finally { setBusy(false); }
  };

  const downloadReport = () => {
    const content = [
      'DermaVision AI — ABCDE Clinical Case Summary',
      `Case ID: ${activeCaseId || 'Not available'}`,
      `Generated: ${new Date().toLocaleString()}`,
      '', 'ABCDE ASSESSMENT',
      ...fields.map(([key, label]) => `${key} — ${label}: ${assessment[key].trim() || 'Not provided'}`),
      '', 'AI CASE SUMMARY', summary,
      '', 'Clinical note: Research/decision-support only. This is not a diagnosis; review by a qualified dermatologist is required.'
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `DermaVision_Case_Summary_${activeCaseId || 'report'}.txt`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  const filledCount = fields.filter(([key]) => assessment[key].trim()).length;
  const progress = Math.round((filledCount / fields.length) * 100);
  const guidance = {
    A: ['Symmetric', 'Mild asymmetry', 'Marked asymmetry'],
    B: ['Regular border', 'Slightly irregular', 'Irregular border'],
    C: ['Single colour', 'Two colours', 'Multiple shades'],
    D: ['< 6 mm', '6 mm or more', 'Not measured'],
    E: ['No known change', 'Change in size', 'Change in colour / shape']
  };
  const appendGuidance = (key, value) => setAssessment(old => ({ ...old, [key]: old[key] ? `${old[key]}; ${value}` : value }));
  const assessmentColors = { A: '#2563eb', B: '#7c3aed', C: '#0891b2', D: '#d97706', E: '#db2777' };

  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: '8px 4px 36px', color: '#0f172a' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap', marginBottom: 22 }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#2563eb', fontWeight: 800, fontSize: 12, letterSpacing: '.09em', marginBottom: 8 }}><span style={{ width: 8, height: 8, borderRadius: 99, background: '#2563eb' }} /> CLINICAL WORKSPACE</div>
          <h1 style={{ margin: '0 0 8px', fontSize: 30, letterSpacing: '-.035em', fontWeight: 850 }}>ABCDE Lesion Assessment</h1>
          <p style={{ margin: 0, maxWidth: 700, color: '#64748b', lineHeight: 1.65 }}>Record structured clinical observations, save them to the selected case, and generate a readable case-summary report.</p>
        </div>
        <button type="button" onClick={() => go('New Prediction')} style={{ border: '1px solid #dbeafe', borderRadius: 12, padding: '11px 15px', color: '#1d4ed8', background: '#eff6ff', fontWeight: 750, cursor: 'pointer' }}>＋ New Prediction</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 12, marginBottom: 20 }}>
        {[
          ['01', 'A · Asymmetry', 'Compare both halves'], ['02', 'B · Border', 'Review edge regularity'], ['03', 'C · Colour', 'Note colour variation'], ['04', 'D · Diameter', 'Record measurement'], ['05', 'E · Evolution', 'Document changes']
        ].map(([num, title, desc]) => <div key={num} style={{ display: 'flex', gap: 11, alignItems: 'center', padding: 14, background: '#fff', border: '1px solid #e7edf5', borderRadius: 14, boxShadow: '0 3px 12px rgba(15,23,42,.025)' }}><div style={{ display: 'grid', placeItems: 'center', flexShrink: 0, width: 36, height: 36, borderRadius: 11, background: filledCount >= Number(num) ? '#dcfce7' : '#eff6ff', color: filledCount >= Number(num) ? '#15803d' : '#2563eb', fontWeight: 850, fontSize: 12 }}>{filledCount >= Number(num) ? '✓' : num}</div><div><b style={{ display: 'block', fontSize: 12 }}>{title}</b><small style={{ color: '#64748b', fontSize: 11 }}>{desc}</small></div></div>)}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.65fr) minmax(270px, .85fr)', gap: 18, alignItems: 'start' }}>
        <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 20, padding: 'clamp(18px, 3vw, 28px)', boxShadow: '0 8px 28px rgba(15,23,42,.045)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}><div><h2 style={{ margin: '0 0 5px', fontSize: 19 }}>Clinical observations</h2><p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>Complete the fields based on clinical review.</p></div><span style={{ borderRadius: 99, padding: '7px 11px', background: '#f1f5f9', color: '#475569', fontWeight: 750, fontSize: 12 }}>{filledCount}/5 completed</span></div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#475569', marginBottom: 7 }}>LINKED CLINICAL CASE</label>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 12, marginBottom: 22, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12 }}><div style={{ width: 38, height: 38, display: 'grid', placeItems: 'center', background: '#dbeafe', color: '#1d4ed8', borderRadius: 10, fontSize: 18 }}>▣</div><div style={{ minWidth: 0, flex: 1 }}><b style={{ display: 'block', fontSize: 13, overflowWrap: 'anywhere' }}>{activeCaseId || 'No case linked yet'}</b><small style={{ color: '#64748b' }}>{predictionCaseId ? 'Automatically linked to the current prediction' : 'Case ID nasel tar khalil field madhye manually enter kara.'}</small>{!predictionCaseId && <input aria-label="Clinical Case ID" value={caseId} onChange={e => setCaseId(e.target.value)} placeholder="Enter CASE-..." style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 9, padding: '10px 11px', border: '1px solid #cbd5e1', borderRadius: 9, fontSize: 13 }} />}</div><span style={{ fontSize: 11, fontWeight: 800, color: predictionCaseId ? '#15803d' : '#b45309', background: predictionCaseId ? '#dcfce7' : '#fef3c7', padding: '6px 8px', borderRadius: 99 }}>{predictionCaseId ? 'LINKED' : 'CHECK ID'}</span></div>

          <div style={{ display: 'grid', gap: 16 }}>
            {fields.map(([key, label, hint], index) => (
              <div key={key} style={{ border: '1px solid #e7edf5', borderRadius: 15, padding: 16, background: '#fff', transition: 'border-color .2s' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 11 }}><div style={{ width: 42, height: 42, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 12, background: `${assessmentColors[key]}14`, color: assessmentColors[key], fontWeight: 900, fontSize: 18 }}>{key}</div><div style={{ flex: 1 }}><h3 style={{ margin: '1px 0 4px', fontSize: 15 }}>{label}</h3><p style={{ margin: 0, color: '#64748b', fontSize: 12, lineHeight: 1.5 }}>{['Check whether the two halves look different.', 'Observe whether the edges are smooth or uneven.', 'Record one or more visible colours.', 'Enter a measured diameter in millimetres if known.', 'Record changes reported by the patient over time.'][index]}</p></div><span style={{ fontSize: 11, color: assessment[key].trim() ? '#15803d' : '#94a3b8', fontWeight: 750 }}>{assessment[key].trim() ? '✓ Added' : 'Optional'}</span></div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 10 }}>{guidance[key].map(item => <button key={item} type="button" onClick={() => appendGuidance(key, item)} style={{ border: '1px solid #dbe4ef', background: '#f8fafc', color: '#475569', padding: '7px 10px', borderRadius: 99, cursor: 'pointer', fontSize: 11, fontWeight: 700 }}>{item} +</button>)}</div>
                <textarea aria-label={`${key} ${label}`} value={assessment[key]} onChange={e => setAssessment(old => ({ ...old, [key]: e.target.value }))} placeholder={hint} rows={2} style={{ display: 'block', width: '100%', boxSizing: 'border-box', resize: 'vertical', minHeight: 68, border: '1px solid #cbd5e1', borderRadius: 10, padding: '11px 12px', outlineColor: assessmentColors[key], fontFamily: 'inherit', fontSize: 13, lineHeight: 1.55, background: '#fff' }} />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
            <button className="primary" type="button" onClick={async () => { setBusy(true); setMessage(''); try { await saveAssessment(); setMessageType('success'); } catch (e) { setMessage(`Could not save assessment: ${e.message}`); setMessageType('error'); } finally { setBusy(false); } }} disabled={busy} style={{ borderRadius: 11, padding: '12px 17px', fontWeight: 800, opacity: busy ? .55 : 1, cursor: busy ? 'not-allowed' : 'pointer' }}>{busy ? 'Saving…' : '✓ Save Assessment'}</button>
            <button className="primary" type="button" onClick={generateSummary} disabled={busy} style={{ borderRadius: 11, padding: '12px 17px', fontWeight: 800, background: '#0f172a', opacity: busy ? .55 : 1, cursor: busy ? 'not-allowed' : 'pointer' }}>{busy ? 'Generating report…' : '▤ Generate Case Summary'}</button>
            <button type="button" onClick={() => go('Doctor Dashboard')} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: 11, padding: '12px 15px', color: '#334155', fontWeight: 750, cursor: 'pointer' }}>Doctor Dashboard →</button>
          </div>
          {message && <div role="status" aria-live="polite" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginTop: 16, padding: 13, borderRadius: 12, border: `1px solid ${messageType === 'error' ? '#fecaca' : '#bbf7d0'}`, background: messageType === 'error' ? '#fef2f2' : '#f0fdf4', color: messageType === 'error' ? '#b91c1c' : '#166534', fontSize: 13, lineHeight: 1.55 }}><b>{messageType === 'error' ? '!' : '✓'}</b><span>{message}</span></div>}
        </section>

        <aside style={{ display: 'grid', gap: 16 }}>
          <section style={{ padding: 20, borderRadius: 18, background: 'linear-gradient(145deg, #102343, #1d4ed8)', color: '#fff', boxShadow: '0 12px 28px rgba(37,99,235,.15)' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}><span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.08em', color: '#bfdbfe' }}>ASSESSMENT PROGRESS</span><span style={{ fontSize: 20 }}>◉</span></div><div style={{ fontSize: 38, fontWeight: 900, letterSpacing: '-.04em', marginTop: 13 }}>{progress}%</div><div style={{ height: 7, background: 'rgba(255,255,255,.2)', borderRadius: 99, margin: '10px 0 12px', overflow: 'hidden' }}><div style={{ height: '100%', width: `${progress}%`, borderRadius: 99, background: '#93c5fd', transition: 'width .25s' }} /></div><p style={{ color: '#dbeafe', margin: 0, fontSize: 12, lineHeight: 1.6 }}>{filledCount === 5 ? 'All five observation fields contain information.' : `${5 - filledCount} observation field${5 - filledCount === 1 ? '' : 's'} left to fill. You can save partial notes too.`}</p></section>
          <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 18, padding: 20 }}><h3 style={{ margin: '0 0 13px', fontSize: 16 }}>ABCDE quick guide</h3>{[['A','Asymmetry','Compare lesion halves'],['B','Border','Look for irregular edges'],['C','Colour','Note shades and variation'],['D','Diameter','Record measured size in mm'],['E','Evolution','Ask about changes over time']].map(([key,title,desc]) => <div key={key} style={{ display: 'flex', gap: 10, padding: '10px 0', borderBottom: key === 'E' ? 0 : '1px solid #f1f5f9' }}><span style={{ width: 27, height: 27, display: 'grid', placeItems: 'center', borderRadius: 8, background: `${assessmentColors[key]}14`, color: assessmentColors[key], fontWeight: 900, fontSize: 12 }}>{key}</span><div><b style={{ display: 'block', fontSize: 12 }}>{title}</b><small style={{ color: '#64748b', fontSize: 11 }}>{desc}</small></div></div>)}</section>
          <section style={{ padding: 17, background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 15, color: '#92400e' }}><b style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>Clinical safety note</b><p style={{ margin: 0, fontSize: 11, lineHeight: 1.65 }}>ABCDE is a structured observation aid, not a diagnosis. Do not infer measurements or clinical findings from the quick options. A qualified clinician should review concerning lesions.</p></section>
        </aside>
      </div>

      {summary && (
        <section id="abcde-generated-report" style={{ marginTop: 22, padding: 'clamp(18px, 3vw, 28px)', border: '1px solid #bfdbfe', borderRadius: 20, background: '#fff', boxShadow: '0 8px 28px rgba(15,23,42,.045)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}><div><span style={{ display: 'inline-block', borderRadius: 99, padding: '5px 9px', background: '#dcfce7', color: '#166534', fontSize: 10, fontWeight: 900, letterSpacing: '.08em' }}>REPORT GENERATED</span><h2 style={{ margin: '10px 0 4px', fontSize: 23 }}>ABCDE Case Summary Report</h2><p style={{ margin: 0, color: '#64748b', fontSize: 12 }}>Clinical Case ID: {activeCaseId}</p></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button type="button" onClick={downloadReport} style={{ border: 0, borderRadius: 10, background: '#2563eb', color: '#fff', padding: '10px 13px', fontWeight: 800, cursor: 'pointer' }}>↓ Download Report</button><button type="button" onClick={() => window.print()} style={{ border: '1px solid #cbd5e1', borderRadius: 10, background: '#fff', padding: '10px 13px', fontWeight: 800, cursor: 'pointer' }}>Print / Save PDF</button></div></div>
          <hr style={{ border: 0, borderTop: '1px solid #e2e8f0', margin: '20px 0' }} />
          <h3 style={{ fontSize: 15 }}>ABCDE Observations</h3><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>{fields.map(([key,label]) => <div key={key} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 13 }}><b style={{ fontSize: 12, color: assessmentColors[key] }}>{key} · {label}</b><p style={{ margin: '7px 0 0', fontSize: 12, color: '#475569', lineHeight: 1.6 }}>{assessment[key].trim() || 'Not provided'}</p></div>)}</div>
          <h3 style={{ marginTop: 24, fontSize: 15 }}>Summary</h3><div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: '#334155', background: '#fff', padding: '4px 0' }}>{summary}</div>
          <p style={{ marginTop: 20, padding: 13, background: '#f8fafc', borderRadius: 10, color: '#475569', fontSize: 11, lineHeight: 1.6 }}>Research and decision-support only. This report is not a diagnosis and requires review by a qualified dermatologist.</p>
        </section>
      )}
      <style>{`@media(max-width:760px){.abcde-layout{grid-template-columns:1fr!important}} @media print{body *{visibility:hidden}#abcde-generated-report,#abcde-generated-report *{visibility:visible}#abcde-generated-report{position:absolute;left:0;top:0;width:100%;border:0!important;box-shadow:none!important}}`}</style>
    </div>
  );
}

export default function App() {

  const [page, setPage] =
    useState('Login');

  const [voiceProfile, setVoiceProfile] = useState(null);
  const [interactionMode, setInteractionMode] = useState('manual');
  const [assistantOpen, setAssistantOpen] = useState(false);

  const [lang, setLangState] =
    useState(
      () =>
        localStorage.getItem(
          STORAGE_LANGUAGE
        ) || 'en'
    );

  const [history, setHistory] =
    useState(
      loadHistory
    );

  const [result, setResult] =
    useState(null);

  const setLang = value => {

    setLangState(value);

    localStorage.setItem(
      STORAGE_LANGUAGE,
      value
    );

  };

  const go = p =>
    setPage(p);

  const spokenResultRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    const synth = window.speechSynthesis;

    // Automatic result/history/report narration belongs ONLY to Voice-Based Mode.
    // In Manual Mode, cancel any queued speech and never read page content aloud.
    if (interactionMode !== 'voice') {
      synth.cancel();
      spokenResultRef.current = null;
      return undefined;
    }

    const narrationPages = ['Prediction Result', 'Patient History', 'Reports'];
    if (!narrationPages.includes(page)) {
      spokenResultRef.current = null;
      return undefined;
    }

    const resultLang = ['en', 'hi', 'mr'].includes(result?.reportLanguage)
      ? result.reportLanguage
      : (['en', 'hi', 'mr'].includes(result?.patient?.reportLanguage)
          ? result.patient.reportLanguage
          : (['en', 'hi', 'mr'].includes(lang) ? lang : 'en'));

    let segments = [];
    if (page === 'Patient History') {
      segments = buildSpokenHistory(history, resultLang);
    } else if (result) {
      // Both the result page and Reports page read the same report content in
      // the language selected when the patient information was collected.
      segments = [{ lang: resultLang, text: buildSpokenResult(result, resultLang) }];
    } else {
      segments = [{
        lang: resultLang,
        text: resultLang === 'mr'
          ? 'अजून अहवाल उपलब्ध नाही. आधी रुग्णाची माहिती भरा आणि AI विश्लेषण पूर्ण करा.'
          : resultLang === 'hi'
            ? 'अभी रिपोर्ट उपलब्ध नहीं है। पहले मरीज़ की जानकारी भरें और AI विश्लेषण पूरा करें।'
            : 'No report is available yet. Enter patient details and complete the AI analysis first.'
      }];
    }

    const speechKey = `${page}|${result?.patientId || ''}|${resultLang}|${history.length}|${history[0]?.id || ''}|${result?.condition || result?.prediction || ''}|${result?.confidence || ''}`;
    if (spokenResultRef.current === speechKey) return undefined;
    spokenResultRef.current = speechKey;

    synth.cancel();
    let cancelled = false;
    let fallbackTimer;
    let voiceChangeHandler;
    const queue = segments.flatMap(segment => splitSpeechChunks(segment.text).map(text => ({ lang: segment.lang, text })));

    const localeForSpeech = language => language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    const speakQueue = () => {
      if (cancelled) return;
      let index = 0;
      const speakNext = () => {
        if (cancelled || index >= queue.length) return;
        const item = queue[index++];
        const locale = localeForSpeech(item.lang);
        const voices = synth.getVoices();
        const voice = voices.find(v => (v.lang || '').toLowerCase() === locale.toLowerCase())
          || voices.find(v => (v.lang || '').toLowerCase().startsWith(`${item.lang}-`))
          || voices.find(v => (v.lang || '').toLowerCase() === item.lang.toLowerCase())
          // If this PC has no Marathi TTS voice, a Hindi voice is a closer fallback
          // for Marathi-script text than an English voice. Keep the text in Marathi.
          || (item.lang === 'mr' ? voices.find(v => (v.lang || '').toLowerCase().startsWith('hi-')) : null);
        const utterance = new SpeechSynthesisUtterance(item.text);
        utterance.lang = locale;
        utterance.rate = 0.88;
        utterance.pitch = 1;
        if (voice) utterance.voice = voice;
        utterance.onend = speakNext;
        utterance.onerror = event => {
          if (event?.error !== 'canceled' && event?.error !== 'interrupted') {
            console.warn('Localized narration chunk failed:', event?.error || 'speech error');
          }
          speakNext();
        };
        synth.speak(utterance);
      };
      speakNext();
    };

    if (synth.getVoices().length) {
      speakQueue();
    } else {
      voiceChangeHandler = () => {
        if (synth.getVoices().length) {
          synth.removeEventListener?.('voiceschanged', voiceChangeHandler);
          if (fallbackTimer) clearTimeout(fallbackTimer);
          speakQueue();
        }
      };
      synth.addEventListener?.('voiceschanged', voiceChangeHandler);
      fallbackTimer = setTimeout(() => {
        synth.removeEventListener?.('voiceschanged', voiceChangeHandler);
        speakQueue();
      }, 1200);
    }

    return () => {
      cancelled = true;
      synth.cancel();
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (voiceChangeHandler) synth.removeEventListener?.('voiceschanged', voiceChangeHandler);
    };
  }, [page, result, history, lang, interactionMode]);

  const add = r =>
    setHistory(
      h => [r, ...h]
    );

  if (page === 'Login') {

    return (
      <Login
        login={() =>
          go('Interaction Mode')
        }
        lang={lang}
        setLang={setLang}
      />
    );
  }

  if (page === 'Interaction Mode') {
    return (
      <InteractionMode
        lang={lang}
        selectMode={mode => {
          setInteractionMode(mode);
          setVoiceProfile(null);
          setAssistantOpen(mode === 'voice');
          go('Dashboard');
        }}
      />
    );
  }

  let content;

  if (page === 'Dashboard') {

    content = (
      <Dashboard
        go={go}
        history={history}
        lang={lang}
      />
    );

  } else if (
    page === 'New Prediction'
  ) {

    content = (
      <NewPrediction
        setResult={setResult}
        addHistory={add}
        go={go}
        lang={lang}
        setLang={setLang}
        voiceProfile={voiceProfile}
        onVoiceProfileApplied={() => setVoiceProfile(null)}
      />
    );

  } else if (
    page === 'Prediction Result'
  ) {

    content = (
      <Result
        result={result}
        go={go}
        lang={['en', 'hi', 'mr'].includes(result?.reportLanguage) ? result.reportLanguage : lang}
      />
    );

  } else if (
    page === 'Patient History'
  ) {

    content = (
      <History
        history={history}
        go={go}
        lang={['en', 'hi', 'mr'].includes(result?.reportLanguage)
          ? result.reportLanguage
          : (['en', 'hi', 'mr'].includes(result?.patient?.reportLanguage)
              ? result.patient.reportLanguage
              : lang)}
      />
    );

  } else if (
    page === 'AI Chatbot'
  ) {

    content = <AIChatbot />;

  } else if (
    page === 'Analytics'
  ) {

    content = (
      <Analytics
        lang={lang}
      />
    );

  } else if (
    page === 'Reports'
  ) {

    content = (
      <Reports
        result={result}
        lang={['en', 'hi', 'mr'].includes(result?.reportLanguage) ? result.reportLanguage : lang}
      />
    );

  } else if (page === 'Doctor Dashboard') {
    content = <DoctorDashboard go={go} setResult={setResult} />;

  } else if (page === 'ABCDE Assessment') {
    content = <ABCDEAssessment result={result} go={go} />;

  } else {

    content = (
      <Settings
        lang={lang}
      />
    );
  }

  return (
    <Layout
      page={page}
      setPage={go}
      lang={lang}
      setLang={setLang}
    >
      {content}
      {page === 'Dashboard' && (
        <>
          {assistantOpen && (
            <VoiceGuided
              lang={lang}
              onLanguageChange={setLang}
              onComplete={profile => {
                setVoiceProfile(profile);
                setAssistantOpen(false);
                go('New Prediction');
              }}
              onManual={() => {
                setInteractionMode('manual');
                setAssistantOpen(false);
                window.speechSynthesis?.cancel?.();
              }}
            />
          )}
          <button
            type="button"
            onClick={() => {
              setInteractionMode('voice');
              setAssistantOpen(open => !open);
            }}
            aria-label={assistantOpen ? 'Close voice assistant' : 'Open voice assistant'}
            aria-expanded={assistantOpen}
            title={assistantOpen ? 'Close Voice Assistant' : 'Voice Assistant'}
            style={{
              position: 'fixed', right: 22, bottom: 20, zIndex: 10000,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              border: 'none', borderRadius: 999, padding: '14px 20px',
              background: assistantOpen ? '#334155' : 'linear-gradient(135deg, #2563eb, #0f766e)',
              color: '#fff', fontWeight: 700, fontSize: 14,
              boxShadow: '0 10px 30px rgba(15, 35, 65, .25)', cursor: 'pointer'
            }}
          >
            <span aria-hidden="true" style={{ fontSize: 19 }}>{assistantOpen ? '✕' : '🎙️'}</span>
            {assistantOpen
              ? (lang === 'mr' ? 'Assistant बंद करा' : lang === 'hi' ? 'Assistant बंद करें' : 'Close Assistant')
              : (lang === 'mr' ? 'Voice Assistant सुरू करा' : lang === 'hi' ? 'Voice Assistant शुरू करें' : 'Start Voice Assistant')}
          </button>
        </>
      )}
    </Layout>
  );
}
