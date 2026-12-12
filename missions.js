import * as THREE from 'three';

export const MISSIONS = [
  { id: 1, title: 'Gateway City Tour', type: 'Story', reward: 500, points: [{ x: -12, z: -14 }, { x: 12, z: 14 }],
    storyDialog: [
      { speaker: 'Aarav', text: 'Welcome to Mumbai-NH48 Junction! Let us visit the Super Bazaar and Highway Dhaba first.' },
      { speaker: 'Kiran (Mentor)', text: 'Follow the golden beacon on your minimap. Use your Auto Garage anytime for vehicles!' }
    ] },
  { id: 2, title: 'Monsoon Chai Delivery', type: 'Delivery', reward: 750, points: [{ x: -12, z: -14 }, { x: -98, z: -12 }] },
  { id: 3, title: 'NH-48 Bridge Sprint', type: 'Racing', reward: 1000, points: [{ x: 0, z: 30 }, { x: 0, z: 85 }, { x: 0, z: 140 }] },
  { id: 4, title: 'Ancient Stepwell Cipher', type: 'Puzzle', reward: 900, points: [{ x: -105, z: 0 }],
    question: 'A stepwell has 108 steps. You descend 36, climb 12, then descend half the remaining steps. Which step are you on?',
    options: ['Step 54', 'Step 66', 'Step 72', 'Step 48'], correct: 1 },
  { id: 5, title: 'Lost Chola Bronze', type: 'Story', reward: 1200, points: [{ x: 85, z: -10 }, { x: 125, z: 15 }],
    storyDialog: [
      { speaker: 'Dr. Rao (Historian)', text: 'A priceless Chola Bronze idol was hidden in Emerald Forest before the monsoon!' },
      { speaker: 'Aarav', text: 'I am heading east into the forest to recover it safely.' }
    ] },
  { id: 6, title: 'Railway Express Parcel', type: 'Delivery', reward: 950, points: [{ x: 60, z: -82 }, { x: 0, z: -18 }] },
  { id: 7, title: 'Forest Ranger Rescue', type: 'Rescue', reward: 1100, points: [{ x: 110, z: -60 }, { x: 145, z: -80 }] },
  { id: 8, title: 'Himalayan Pass Survey', type: 'Exploration', reward: 1300, points: [{ x: -60, z: 150 }, { x: 60, z: 150 }] },
  { id: 9, title: 'Raga Dawn Riddle', type: 'Puzzle', reward: 1000, points: [{ x: 95, z: 35 }],
    question: 'Which classical Indian raga is famously performed at dawn / early morning?',
    options: ['Raga Bhairav', 'Raga Darbari', 'Raga Yaman', 'Raga Malkauns'], correct: 0 },
  { id: 10, title: 'Grand Indian Odyssey', type: 'Exploration', reward: 3000, points: [{ x: 0, z: -18 }, { x: -98, z: -18 }, { x: 60, z: -82 }, { x: 0, z: 85 }, { x: 0, z: 155 }] },

  // Expanded Missions 11–30
  { id: 11, title: 'Airport Cargo Arrival', type: 'Story', reward: 1400, points: [{ x: -125, z: -118 }, { x: -155, z: -155 }],
    storyDialog: [
      { speaker: 'Captain Meera', text: 'A VIP research crate just landed at the International Airport runway.' },
      { speaker: 'Aarav', text: 'On my way to the terminal and runway now!' }
    ] },
  { id: 12, title: 'Hospital Emergency Supply', type: 'Rescue', reward: 1200, points: [{ x: -145, z: -115 }, { x: -55, z: 17.5 }] },
  { id: 13, title: 'Grand Mall Opening Run', type: 'Delivery', reward: 900, points: [{ x: -12, z: -14 }, { x: -55, z: -12 }] },
  { id: 14, title: 'School Book Drop', type: 'Delivery', reward: 850, points: [{ x: -55, z: -12 }, { x: -55, z: -66 }] },
  { id: 15, title: 'Petrol Pump Check', type: 'Exploration', reward: 800, points: [{ x: 18, z: 38 }, { x: -18, z: -107 }] },
  { id: 16, title: 'Police Escort Briefing', type: 'Story', reward: 1500, points: [{ x: 55, z: 17.5 }, { x: 11.5, z: -14 }],
    storyDialog: [
      { speaker: 'Inspector Arjun', text: 'Smugglers are racing modified sports cars along NH-48. We need your help.' },
      { speaker: 'Aarav', text: 'Let me tune my ride at the Highway Auto Garage first!' }
    ] },
  { id: 17, title: 'Agni GT Time Trial', type: 'Racing', reward: 1800, points: [{ x: 0, z: -110 }, { x: 0, z: -20 }, { x: 0, z: 85 }] },
  { id: 18, title: 'Village Tractor Harvest', type: 'Delivery', reward: 1100, points: [{ x: -105, z: -12 }, { x: -135, z: 10 }, { x: -95, z: -14 }] },
  { id: 19, title: 'Dhaba Feast Rush', type: 'Delivery', reward: 950, points: [{ x: 12, z: 14 }, { x: 55, z: 17.5 }, { x: -55, z: 17.5 }] },
  { id: 20, title: 'Himalayan Astronomy Puzzle', type: 'Puzzle', reward: 1350, points: [{ x: 0, z: 155 }],
    question: 'Which ancient Indian mathematician-astronomer authored the Aryabhatiya in 499 CE?',
    options: ['Bhaskara II', 'Aryabhata', 'Brahmagupta', 'Varahamihira'], correct: 1 },
  { id: 21, title: 'Auto-Rickshaw City Dash', type: 'Racing', reward: 1250, points: [{ x: -12, z: -14 }, { x: -55, z: -12 }, { x: 12, z: 14 }] },
  { id: 22, title: 'The Monsoon Syndicate', type: 'Story', reward: 2000, points: [{ x: 55, z: 17.5 }, { x: -145, z: -135 }, { x: 0, z: 85 }],
    storyDialog: [
      { speaker: 'Inspector Arjun', text: 'We tracked the syndicate convoy from the Airport toward Sacred River Bridge!' },
      { speaker: 'Aarav', text: 'I will intercept their trail and secure the Monsoon Relic!' }
    ] },
  { id: 23, title: 'Riverbank Wildlife Watch', type: 'Exploration', reward: 1100, points: [{ x: -45, z: 68 }, { x: 45, z: 68 }] },
  { id: 24, title: 'Metro Bus Route 48', type: 'Delivery', reward: 1400, points: [{ x: 60, z: -72 }, { x: 0, z: -18 }, { x: -55, z: -12 }] },
  { id: 25, title: 'Cargo Truck Freight', type: 'Delivery', reward: 1600, points: [{ x: -145, z: -135 }, { x: 11.5, z: -14 }, { x: 60, z: -72 }] },
  { id: 26, title: 'Sacred River Rescue', type: 'Rescue', reward: 1500, points: [{ x: 25, z: 66 }, { x: -55, z: 17.5 }] },
  { id: 27, title: 'Vedic Geometry Riddle', type: 'Puzzle', reward: 1450, points: [{ x: -55, z: -66 }],
    question: 'Which ancient Indian texts contain early geometric rules for altar construction?',
    options: ['Sulba Sutras', 'Charaka Samhita', 'Arthashastra', 'Natya Shastra'], correct: 0 },
  { id: 28, title: 'Airport Runway Sprint', type: 'Racing', reward: 2200, points: [{ x: -95, z: -155 }, { x: -205, z: -155 }] },
  { id: 29, title: 'Forest Relic Hunt', type: 'TreasureHunt', reward: 1900, points: [{ x: 95, z: -30 }, { x: 140, z: 5 }, { x: 165, z: -45 }] },
  { id: 30, title: 'Crown of the Himalayas', type: 'Story', reward: 5000, points: [{ x: 0, z: -18 }, { x: 0, z: 85 }, { x: 0, z: 158 }],
    storyDialog: [
      { speaker: 'Kiran (Mentor)', text: 'You have united the City, Village, Airport, and Forest. One final climb remains.' },
      { speaker: 'Aarav', text: 'To the Himalayan Peaks — for the final chapter of Indian Adventure!' }
    ] },
  { id: 31, title: 'हवाई सफर (Helicopter Patrol)', type: 'Story', reward: 2200, points: [{ x: 32, z: -14 }, { x: 0, z: 85 }, { x: -115, z: -135 }],
    storyDialog: [
      { speaker: 'आरव (Aarav)', text: 'सिटी हेलीपैड पर पवन हंस हेलीकॉप्टर तैयार है! आज हम आसमान से शहर और नदी की निगरानी करेंगे।' },
      { speaker: 'किरण (Mentor)', text: 'UP बटन से उड़ान भरें, और पवित्र नदी के ऊपर से होते हुए एयरपोर्ट पर लैंड करें।' }
    ] },
  { id: 32, title: 'सुपरफास्ट ट्रेन एस्कॉर्ट', type: 'Story', reward: 1800, points: [{ x: 60, z: -82 }, { x: 0, z: -82 }, { x: -60, z: -82 }],
    storyDialog: [
      { speaker: 'स्टेशन मास्टर', text: 'एक्सप्रेस ट्रेन रेलवे स्टेशन पहुँच रही है! सुरक्षा जांच के लिए ट्रैक के साथ चलें।' },
      { speaker: 'आरव (Aarav)', text: 'मैं अभी रेलवे प्लेटफॉर्म से ट्रैक के साथ एस्कॉर्ट शुरू कर रहा हूँ!' }
    ] },
  { id: 33, title: 'पवित्र नदी बोट गश्त', type: 'Exploration', reward: 1900, points: [{ x: 18, z: 74 }, { x: 65, z: 85 }, { x: -45, z: 85 }],
    storyDialog: [
      { speaker: 'नाविक (Boatman)', text: 'नदी के घाट पर गंगा स्पीडबोट खड़ी है। पानी में गश्त के लिए बोट चलाएं!' },
      { speaker: 'आरव (Aarav)', text: 'बहुत बढ़िया! चलो पवित्र नदी की लहरों पर बोट लेकर निकलते हैं।' }
    ] },
  { id: 34, title: 'नदी में तैरकर बचाव', type: 'Rescue', reward: 2100, points: [{ x: 25, z: 72 }, { x: 32, z: 86 }, { x: 25, z: 98 }],
    storyDialog: [
      { speaker: 'राहगीर', text: 'बचाओ! नदी के बीच में एक यात्री फंस गया है, कृपया तैरकर मदद करें!' },
      { speaker: 'आरव (Aarav)', text: 'चिंता मत करो, मैं पानी में कूदकर तैरता हुआ अभी आता हूँ!' }
    ] },
  { id: 35, title: 'महा-संगम फाइनल मिशन', type: 'Story', reward: 5500, points: [{ x: 32, z: -14 }, { x: 18, z: 74 }, { x: 60, z: -82 }, { x: 0, z: 158 }],
    storyDialog: [
      { speaker: 'किरण (Mentor)', text: 'यह अंतिम महा-मिशन है! ज़मीन, पानी और आसमान तीनों को जीतकर हिमालय शिखर तक पहुँचें।' },
      { speaker: 'आरव (Aarav)', text: 'चलो दोस्तों! ओपन वर्ल्ड इंडियन एडवेंचर का सबसे बड़ा सफर शुरू करते हैं!' }
    ] },
  { id: 36, title: 'Cyber Hub Courier', type: 'Delivery', reward: 700, points: [{ x: 52, z: -115 }, { x: 52, z: -139 }] },
  { id: 37, title: 'Metro Station Loop', type: 'Exploration', reward: 800, points: [{ x: -26, z: -85 }, { x: -26, z: -15 }, { x: -26, z: 45 }] },
  { id: 38, title: 'Penthouse VIP Delivery', type: 'Delivery', reward: 950, points: [{ x: -12, z: -14 }, { x: -35, z: 33.5 }] },
  { id: 39, title: 'Mall Boutique Rush', type: 'Delivery', reward: 850, points: [{ x: -55, z: -15.5 }, { x: -35, z: 33.5 }] },
  { id: 40, title: 'Coastal Highway Sprint', type: 'Racing', reward: 1200, points: [{ x: -120, z: -182 }, { x: 0, z: -182 }, { x: 120, z: -182 }] },
  { id: 41, title: 'Golden Beach Walk', type: 'Exploration', reward: 750, points: [{ x: -60, z: -202 }, { x: 20, z: -202 }] },
  { id: 42, title: 'Sea Port Container Check', type: 'Exploration', reward: 900, points: [{ x: 65, z: -205 }, { x: 82, z: -216 }] },
  { id: 43, title: 'Arabian Sea Swim', type: 'Exploration', reward: 1000, points: [{ x: -20, z: -225 }, { x: 20, z: -225 }] },
  { id: 44, title: 'Snow Camp Supply', type: 'Delivery', reward: 1300, points: [{ x: 18, z: 38 }, { x: 0, z: 142 }] },
  { id: 45, title: 'Skyscraper Plaza Tour', type: 'Exploration', reward: 850, points: [{ x: 52, z: -115 }, { x: 52, z: -139 }, { x: 52, z: -163 }] },
  { id: 46, title: 'Port-to-Airport Freight', type: 'Delivery', reward: 1500, points: [{ x: 65, z: -205 }, { x: -145, z: -115 }] },
  { id: 47, title: 'Beach Lifeguard Rescue', type: 'Rescue', reward: 1350, points: [{ x: -30, z: -228 }, { x: -55, z: 17.5 }] },
  { id: 48, title: 'Cyber Hub Night Sprint', type: 'Racing', reward: 1400, points: [{ x: 0, z: -115 }, { x: 52, z: -115 }, { x: 52, z: -163 }] },
  { id: 49, title: 'Coastal Cipher Riddle', type: 'Puzzle', reward: 1100, points: [{ x: 65, z: -205 }], question: 'Which sea borders India on the west coast near Mumbai?', options: ['Bay of Bengal', 'Arabian Sea', 'Red Sea', 'Caspian Sea'], correct: 1 },
  { id: 50, title: 'Himalayan Blizzard Trek', type: 'Exploration', reward: 1450, points: [{ x: -50, z: 142 }, { x: 0, z: 142 }, { x: 50, z: 142 }] },
  { id: 51, title: 'Central Metro Commute', type: 'Delivery', reward: 800, points: [{ x: -26, z: -15 }, { x: 12, z: 14 }] },
  { id: 52, title: 'Hospital-to-Penthouse Aid', type: 'Rescue', reward: 1100, points: [{ x: -55, z: 17.5 }, { x: -35, z: 33.5 }] },
  { id: 53, title: 'Auto-Rickshaw Mall Run', type: 'Racing', reward: 1050, points: [{ x: -55, z: -15.5 }, { x: -26, z: -15 }, { x: 11.5, z: -14 }] },
  { id: 54, title: 'Pearl Diver Hunt', type: 'TreasureHunt', reward: 1250, points: [{ x: -45, z: -204 }, { x: -10, z: -222 }, { x: 25, z: -204 }] },
  { id: 55, title: 'Port Crane Inspection', type: 'Exploration', reward: 950, points: [{ x: 60, z: -210 }, { x: 65, z: -182 }] },
  { id: 56, title: 'Village-to-Beach Express', type: 'Delivery', reward: 1200, points: [{ x: -105, z: -12 }, { x: -20, z: -202 }] },
  { id: 57, title: 'Railway-to-Cyber Hub', type: 'Delivery', reward: 900, points: [{ x: 60, z: -82 }, { x: 52, z: -139 }] },
  { id: 58, title: 'Petrol Pump Coastal Run', type: 'Exploration', reward: 850, points: [{ x: -18, z: -107 }, { x: 0, z: -182 }] },
  { id: 59, title: 'Mountain Snow Riddle', type: 'Puzzle', reward: 1200, points: [{ x: 0, z: 142 }], question: 'Which mountain range forms the northern frontier of India?', options: ['Western Ghats', 'Aravalli Range', 'Himalayas', 'Satpura Range'], correct: 2 },
  { id: 60, title: 'Sea Port Boat Launch', type: 'Exploration', reward: 1300, points: [{ x: 65, z: -225 }, { x: -65, z: -225 }] },
  { id: 61, title: 'Mall Food Court Dash', type: 'Delivery', reward: 900, points: [{ x: 12, z: 14 }, { x: -55, z: -15.5 }] },
  { id: 62, title: 'Police Coastal Patrol', type: 'Exploration', reward: 1150, points: [{ x: 55, z: 17.5 }, { x: 0, z: -182 }, { x: 65, z: -205 }] },
  { id: 63, title: 'Airport-to-Penthouse VIP', type: 'Delivery', reward: 1450, points: [{ x: -145, z: -115 }, { x: -35, z: 33.5 }] },
  { id: 64, title: 'North Metro Express', type: 'Racing', reward: 1100, points: [{ x: -26, z: 45 }, { x: 0, z: 85 }, { x: 0, z: 142 }] },
  { id: 65, title: 'Forest Timber Survey', type: 'Exploration', reward: 1050, points: [{ x: 95, z: -45 }, { x: 140, z: -20 }] },
  { id: 66, title: 'Coastal Highway Time Trial', type: 'Racing', reward: 1600, points: [{ x: -150, z: -182 }, { x: 150, z: -182 }] },
  { id: 67, title: 'River-to-Sea Helicopter', type: 'Exploration', reward: 1750, points: [{ x: 32, z: -14 }, { x: 0, z: 85 }, { x: 0, z: -220 }] },
  { id: 68, title: 'School Science Trip', type: 'Delivery', reward: 950, points: [{ x: -55, z: -66 }, { x: -55, z: -15.5 }] },
  { id: 69, title: 'South Metro Cipher', type: 'Puzzle', reward: 1150, points: [{ x: -26, z: -85 }], question: 'Which Indian city launched the countrys first Metro Rail in 1984?', options: ['Delhi', 'Mumbai', 'Kolkata', 'Bengaluru'], correct: 2 },
  { id: 70, title: 'Cyber Hub Rooftop Drop', type: 'Exploration', reward: 1650, points: [{ x: 32, z: -14 }, { x: 52, z: -139 }] },
  { id: 71, title: 'Dhaba Midnight Parcel', type: 'Delivery', reward: 900, points: [{ x: 12, z: 14 }, { x: 52, z: -115 }] },
  { id: 72, title: 'Village Tractor Trail', type: 'Racing', reward: 1100, points: [{ x: -105, z: -12 }, { x: -145, z: -115 }] },
  { id: 73, title: 'Sacred River Crossing', type: 'Exploration', reward: 950, points: [{ x: -30, z: 68 }, { x: -30, z: 102 }] },
  { id: 74, title: 'Snow Crystal Hunt', type: 'TreasureHunt', reward: 1550, points: [{ x: -40, z: 145 }, { x: 40, z: 145 }, { x: 0, z: 158 }] },
  { id: 75, title: 'Grand Mall Security', type: 'Rescue', reward: 1200, points: [{ x: -55, z: -15.5 }, { x: 55, z: 17.5 }] },
  { id: 76, title: 'Harbor Tugboat Run', type: 'Exploration', reward: 1300, points: [{ x: 65, z: -225 }, { x: 110, z: -240 }] },
  { id: 77, title: 'NH-48 Full Corridor', type: 'Racing', reward: 2000, points: [{ x: 0, z: -182 }, { x: 0, z: -18 }, { x: 0, z: 85 }, { x: 0, z: 142 }] },
  { id: 78, title: 'Penthouse Party Catering', type: 'Delivery', reward: 1250, points: [{ x: -55, z: -15.5 }, { x: 12, z: 14 }, { x: -35, z: 33.5 }] },
  { id: 79, title: 'Beach Sunrise Survey', type: 'Exploration', reward: 1000, points: [{ x: -90, z: -202 }, { x: 0, z: -202 }, { x: 65, z: -205 }] },
  { id: 80, title: 'Airport Runway Rescue', type: 'Rescue', reward: 1600, points: [{ x: -155, z: -155 }, { x: -55, z: 17.5 }] },
  { id: 81, title: 'Forest Ranger Deep Trek', type: 'Exploration', reward: 1400, points: [{ x: 110, z: -80 }, { x: 160, z: -10 }, { x: 110, z: 30 }] },
  { id: 82, title: 'Metro-to-Sea Marathon', type: 'Racing', reward: 1700, points: [{ x: -26, z: 45 }, { x: -26, z: -85 }, { x: 0, z: -202 }] },
  { id: 83, title: 'Indian Port Riddle', type: 'Puzzle', reward: 1350, points: [{ x: 65, z: -205 }], question: 'Which major Indian port is located on the Konkan coast in Maharashtra?', options: ['Paradip', 'Kochi', 'Nhava Sheva (JNPT)', 'Tuticorin'], correct: 2 },
  { id: 84, title: 'Skyline Heli Tour', type: 'Exploration', reward: 2200, points: [{ x: 32, z: -14 }, { x: 52, z: -139 }, { x: -35, z: 32 }, { x: -115, z: -135 }] },
  { id: 85, title: 'Mega Bharat Legend', type: 'Exploration', reward: 6000, points: [{ x: 0, z: -202 }, { x: 65, z: -205 }, { x: 55, z: -120 }, { x: -35, z: 33.5 }, { x: 0, z: 158 }] }
];

export const ACHIEVEMENTS = [
  { id: 'first_mission', title: 'First Steps', desc: 'Complete your first mission', reward: 300 },
  { id: 'explorer_5', title: 'Bharat Explorer', desc: 'Discover 5 world locations', reward: 400 },
  { id: 'explorer_all', title: 'Master Cartographer', desc: 'Discover 12+ world locations', reward: 1000 },
  { id: 'missions_10', title: 'Rising Hero', desc: 'Complete 10 missions', reward: 1000 },
  { id: 'missions_30', title: 'Indian Legend', desc: 'Complete all 30 missions', reward: 3000 },
  { id: 'rich_5000', title: 'Bazaar Tycoon', desc: 'Hold ₹5,000+ Rupees', reward: 500 },
  { id: 'speed_140', title: 'NH-48 Speedster', desc: 'Drive faster than 140 km/h', reward: 500 },
  { id: 'collector_3', title: 'Treasure Hunter', desc: 'Collect 3 world artifacts/pickups', reward: 450 }
];

export class MissionSystem {
  constructor(scene, audio, onToast, onPuzzle, onMissionComplete, onStoryDialog = null) {
    this.scene = scene;
    this.audio = audio;
    this.onToast = onToast;
    this.onPuzzle = onPuzzle;
    this.onMissionComplete = onMissionComplete;
    this.onStoryDialog = onStoryDialog;

    this.activeMission = null;
    this.checkpointIdx = 0;
    this.completedIds = [];

    const geo = new THREE.CylinderGeometry(1.4, 1.4, 7, 16, 1, true);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb300, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    this.beacon = new THREE.Mesh(geo, mat);
    this.beacon.visible = false;
    this.scene.add(this.beacon);
  }

  startMission(id, completedList = []) {
    this.completedIds = Array.isArray(completedList) ? completedList : [];
    const m = MISSIONS.find(x => x.id === id);
    if (!m) {
      this.activeMission = null;
      this.checkpointIdx = 0;
      this.beacon.visible = false;
      return;
    }
    this.activeMission = m;
    this.checkpointIdx = 0;
    this.updateBeacon();
    if (m.storyDialog && this.onStoryDialog) {
      this.onStoryDialog(m.storyDialog, () => this.onToast(`Story Mission: ${m.title}`));
    } else {
      this.onToast(`Mission Started: ${m.title}`);
    }
  }

  updateBeacon() {
    const pt = this.getTargetPoint();
    if (!pt) {
      this.beacon.visible = false;
      return;
    }
    this.beacon.position.set(pt.x, 3.5, pt.z);
    this.beacon.visible = true;
  }

  getTargetPoint() {
    if (!this.activeMission || !Array.isArray(this.activeMission.points)) return null;
    if (this.checkpointIdx < 0 || this.checkpointIdx >= this.activeMission.points.length) return null;
    return this.activeMission.points[this.checkpointIdx];
  }

  getProgress() {
    if (!this.activeMission || !Array.isArray(this.activeMission.points) || this.activeMission.points.length === 0) {
      const done = this.completedIds.length;
      return { step: done, total: MISSIONS.length, ratio: done / MISSIONS.length };
    }
    const total = this.activeMission.points.length;
    const step = Math.min(this.checkpointIdx, total);
    return { step, total, ratio: step / total };
  }

  update(dt, player) {
    if (!this.activeMission) return;
    this.beacon.rotation.y += dt * 2.0;

    const pt = this.getTargetPoint();
    if (!pt) return;

    const dist = Math.hypot(player.mesh.position.x - pt.x, player.mesh.position.z - pt.z);
    if (dist < 4.0) {
      if (this.activeMission.type === 'Puzzle' && this.checkpointIdx === this.activeMission.points.length - 1) {
        const m = this.activeMission;
        this.activeMission = null;
        this.onPuzzle(m, solved => {
          if (solved) {
            this.completeMission(m, player);
          } else {
            this.activeMission = m;
            this.onToast('Try the riddle again!');
          }
        });
        return;
      }

      this.checkpointIdx++;
      if (this.checkpointIdx >= this.activeMission.points.length) {
        this.completeMission(this.activeMission, player);
      } else {
        this.audio.playInteract();
        this.updateBeacon();
      }
    }
  }

  completeMission(m, player) {
    player.currency += m.reward;
    if (!this.completedIds.includes(m.id)) this.completedIds.push(m.id);
    this.audio.playMissionComplete();
    if (this.onMissionComplete) {
      this.onMissionComplete(m, this.completedIds.length, MISSIONS.length);
    } else {
      this.onToast(`Mission Complete: ${m.title}! +₹${m.reward}`);
    }
    this.startMission(m.id + 1, this.completedIds);
  }
}
