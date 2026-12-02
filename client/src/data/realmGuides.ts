export interface RealmVideo {
  title: string
  channel: string
  topic: string
  url: string
}

export interface QuestTutorial {
  gameName: string
  goal: string
  steps: string[]
}

export interface RealmGuide {
  realmId: number
  imageUrl: string
  imageCaption: string
  eraSummary: string
  culturalContext: string
  videos: RealmVideo[]
  tutorials: Record<number, QuestTutorial> // keyed by quest order_index (1 or 2)
}

export const REALM_GUIDES: Record<number, RealmGuide> = {
  1: {
    realmId: 1,
    imageUrl: '/realms/realm-1.jpg',
    imageCaption: 'Golconda Fort Citadel, Telangana',
    eraSummary: '12th–17th Century CE · Kakatiya Dynasty & Qutb Shahi Golconda',
    culturalContext:
      'Centered at Warangal (Orugallu), the Kakatiya rulers—including Ganapatideva and Queen Rudrama Devi—pioneered monumental Kala Thoranam gateways, triple-ring forts, and chain-linked irrigation tanks. Golconda Fort began as a Kakatiya mud stronghold on a granite hill before evolving into a stone citadel famed for its clap-echo acoustic dome at Bala Hissar and natural vegetable-dyed Kalamkari textiles.',
    videos: [
      {
        title: 'Forts Of India | Golconda Fort (Ep. #03)',
        channel: 'Doordarshan National',
        topic: 'Traces Golconda from its Kakatiya western-defense origins through the Qutb Shahi era.',
        url: 'https://www.youtube.com/results?search_query=Forts+of+India+Golconda+Fort+Doordarshan',
      },
      {
        title: 'Golconda Fort: Unraveling Secrets of Impregnable Defense!',
        channel: 'Discovery Channel India',
        topic: 'Explores the clap-echo acoustic engineering, hidden passages, and citadel defenses.',
        url: 'https://www.youtube.com/results?search_query=Golconda+Fort+Unraveling+Secrets+of+Impregnable+Defense',
      },
      {
        title: 'Warangal Fort & Kakatiya Dynasty Architecture',
        channel: 'Indian Heritage Documentaries',
        topic: 'Covers Ekashila Hillock, Kakatiya Kala Thoranam, and Queen Rudrama Devi.',
        url: 'https://www.youtube.com/results?search_query=Warangal+Fort+Kakatiya+Dynasty+documentary',
      },
    ],
    tutorials: {
      1: {
        gameName: 'Expedition to Ramappa Temple (3 Levels)',
        goal: 'Conquer 3 historical levels—Warangal Gates, Ramappa’s Floating-Brick Blueprint, and the Dancing Madanikas Sanctum—unlocking Kakatiya history at every level.',
        steps: [
          'Level 1 & Level 3: Click glowing adjacent tiles (or use Arrow/WASD keys) to gather all 3 historical relics, avoid hazards, and enter the Guardian Gate.',
          'Level 2: Reconstruct Ramappa’s 4-stage earthquake-proof temple building method in authentic order.',
          'Answer each Level Guardian’s heritage challenge to unlock a rich History & Culture Knowledge Scroll and advance!',
        ],
      },
      2: {
        gameName: 'Secrets of Golconda & Kalamkari (3 Levels)',
        goal: 'Ascend Golconda Fort across 3 adventure levels—Fateh Darwaza, Srikalahasti’s 23-step Kalamkari alchemy, and Bala Hissar Summit.',
        steps: [
          'Level 1 & Level 3: Explore the fort ramparts and upper citadel to collect 3 relics and unlock each Guardian Gate.',
          'Level 2: Sequence the 4 natural botanical Kalamkari dyeing steps from myrobalan primer to river washing.',
          'Pass every Guardian encounter to collect all 3 Deccan Knowledge Scrolls and earn XP.',
        ],
      },
    },
  },
  2: {
    realmId: 2,
    imageUrl: '/realms/realm-2.jpg',
    imageCaption: 'Brihadeeswarar Temple, Thanjavur',
    eraSummary: '9th–13th Century CE · Imperial Cholas of Thanjavur',
    culturalContext:
      'Under Rajaraja Chola I and Rajendra Chola I, the Chola Empire raised the UNESCO Brihadeeswarar Temple at Thanjavur and projected a blue-water navy across the Bay of Bengal to Southeast Asia (Srivijaya). In nearby Swamimalai, hereditary Sthapati sculptors still cast sacred Panchaloha (five-metal) bronzes using the ancient Madhuchishtavidhana lost-wax method.',
    videos: [
      {
        title: 'Chola Bronze Casting — Swamimalai Lost-Wax Technique',
        channel: 'D-Source / Ekalpa',
        topic: 'Step-by-step look at traditional Sthapati artisans crafting Panchaloha bronze idols.',
        url: 'https://www.youtube.com/results?search_query=Chola+Bronze+Casting+Swamimalai+Dsource',
      },
      {
        title: 'Chola Temples of Thanjavur and Kumbakonam',
        channel: 'Sahapedia',
        topic: 'Architectural and cultural tour of the Brihadeeswarar Big Temple and Chola heartland.',
        url: 'https://www.youtube.com/results?search_query=Chola+Temples+of+Thanjavur+and+Kumbakonam+Sahapedia',
      },
      {
        title: 'How the Chola Empire Became a Maritime Power',
        channel: 'History Documentaries',
        topic: 'Examines Chola naval expeditions, spice trade guilds, and Indian Ocean routes.',
        url: 'https://www.youtube.com/results?search_query=How+the+Chola+Empire+Became+a+Maritime+Power',
      },
    ],
    tutorials: {
      1: {
        gameName: 'Quest of the Chola Bronze Masters (3 Levels)',
        goal: 'Journey from Cauvery clay banks to Swamimalai’s lost-wax casting ritual and Brihadeeswarar Big Temple across 3 playable levels.',
        steps: [
          'Level 1: Explore the Cauvery banks (click adjacent tiles or Arrow/WASD keys) to gather clay, beeswax, and palm-leaf measures.',
          'Level 2: Order the 4 sacred stages of Madhuchishtavidhana (lost-wax bronze casting).',
          'Level 3: Cross Brihadeeswarar’s grand courtyard, unlock all 3 Chola Knowledge Scrolls, and claim your XP!',
        ],
      },
      2: {
        gameName: 'Voyage of Rajendra Chola’s Fleet (3 Levels)',
        goal: 'Sail from Nagapattinam Spice Harbour across the Bay of Bengal to Srivijaya in 3 maritime adventure levels.',
        steps: [
          'Level 1 & Level 3: Steer your Chola vessel around whirlpools, load 3 historic maritime relics, and dock at the Guardian Port.',
          'Level 2: Plot the 4 historical stages of Rajendra Chola’s 1025 CE overseas expedition.',
          'Clear every Guardian trial to unlock all 3 Chola Maritime Knowledge Scrolls!',
        ],
      },
    },
  },
  3: {
    realmId: 3,
    imageUrl: '/realms/realm-3.jpg',
    imageCaption: 'Harappan Water Reservoir, Dholavira',
    eraSummary: 'c. 2650–1900 BCE & Medieval Gujarat · Dholavira & Patan',
    culturalContext:
      'On arid Khadir Bet island in the Rann of Kutch, the Harappan metropolis of Dholavira thrived using ingenious stone-cut check dams, stormwater channels, and monumental reservoirs. Centuries later in Patan, Gujarat, Salvi master weavers perfected double-ikat Patola silk, where both warp and weft threads are resist-dyed before weaving so patterns appear identically on both sides.',
    videos: [
      {
        title: "The Mystery of Dholavira: India's 5000-Year-Old Water Engineering",
        channel: 'History & Archaeology',
        topic: 'Explains how Harappans harvested monsoon runoff in desert reservoirs at Dholavira.',
        url: 'https://www.youtube.com/results?search_query=Dholavira+water+management+system+UNESCO',
      },
      {
        title: 'Patan Patola Heritage Double-Ikat Weaving',
        channel: 'Craft & Textile Archives',
        topic: 'Shows how warp and weft threads are tie-dyed and aligned on the Patola loom.',
        url: 'https://www.youtube.com/results?search_query=Patan+Patola+heritage+weaving+technique',
      },
    ],
    tutorials: {
      1: {
        gameName: 'Dholavira Water-City Expedition (3 Levels)',
        goal: 'Explore 4,500-year-old Khadir Bet, reconstruct Harappan rainwater harvesting, and reach Dholavira’s 10-Sign North Gate.',
        steps: [
          'Level 1 & Level 3: Traverse the Harappan desert city, avoid sandstorms, gather 3 Bronze Age artifacts, and unlock each Gate.',
          'Level 2: Sequence the 4 engineering stages of Dholavira’s monsoon check-dam & reservoir cascade.',
          'Master all 3 Guardian trials to unlock 3 rich Indus-Saraswati Knowledge Scrolls!',
        ],
      },
      2: {
        gameName: 'Looms of Patan & Rani ki Vav (3 Levels)',
        goal: 'Descend Gujarat’s sculptural stepwell and master Salvi double-ikat Patola weaving across 3 adventure levels.',
        steps: [
          'Level 1 & Level 3: Explore Rani ki Vav’s subterranean galleries and Rajputana’s royal vault to recover 3 relics.',
          'Level 2: Order the 4 mathematical stages of Patan Double-Ikat silk resist-dyeing and weaving.',
          'Pass each Guardian encounter to unlock all 3 Gujarat & Rajasthan Knowledge Scrolls!',
        ],
      },
    },
  },
  4: {
    realmId: 4,
    imageUrl: '/realms/realm-4.jpg',
    imageCaption: 'Ancient Nalanda University Ruins, Bihar',
    eraSummary: '3rd Century BCE – 12th Century CE · Ashokan Magadha & Nalanda',
    culturalContext:
      'Magadha was the cradle of Mauryan statecraft, Ashokan Brahmi rock edicts, and later Nalanda Mahavihara—one of the world’s earliest residential universities. Scholars traveled from China, Korea, and Tibet to study logic, astronomy, medicine, and Indian mathematics (including Aryabhata’s trigonometry and Vedic calculation sutras) in Nalanda’s Dharmaganja libraries.',
    videos: [
      {
        title: 'The Ancient Indian University That Changed the World (Nalanda)',
        channel: 'StickTheory',
        topic: 'Explores Nalanda’s curriculum, international scholars, and monumental library complex.',
        url: 'https://www.youtube.com/results?search_query=The+Ancient+Indian+University+That+Changed+the+World+Nalanda',
      },
      {
        title: 'Takshashila & Nalanda: Great Universities of Ancient India',
        channel: 'Firstpost Vantage',
        topic: 'Context on ancient Indian centers of learning, science, and mathematical traditions.',
        url: 'https://www.youtube.com/results?search_query=Takshashila+Nalanda+Firstpost+Vantage',
      },
    ],
    tutorials: {
      1: {
        gameName: 'Edicts of Emperor Ashoka (3 Levels)',
        goal: 'Walk Sarnath’s Deer Park, raise the polished Chunar Lion Pillar, and master Ashokan Brahmi & Dhamma across 3 levels.',
        steps: [
          'Level 1 & Level 3: Explore Sarnath’s monastic grounds to uncover 3 Mauryan inscriptions and reach the Lion Pillar.',
          'Level 2: Reconstruct the 4 engineering steps behind raising and mirror-polishing a 40-ton Chunar monolith.',
          'Complete all 3 Guardian encounters to collect every Mauryan Knowledge Scroll!',
        ],
      },
      2: {
        gameName: 'Chronicles of Nalanda University (3 Levels)',
        goal: 'Pass Nalanda’s debate gates, archive Dharmaganja’s 3 libraries, and visit Aryabhata’s star terrace across 3 levels.',
        steps: [
          'Level 1 & Level 3: Navigate Nalanda Mahavihara’s red-brick courtyards and observatory cloisters to gather 3 relics.',
          'Level 2: Arrange the 4 milestones of palm-leaf archiving, Ratnasagara libraries, and Magadha mathematics.',
          'Unlock all 3 Nalanda & Aryabhata Knowledge Scrolls to claim your reward!',
        ],
      },
    },
  },
  5: {
    realmId: 5,
    imageUrl: '/realms/realm-5.jpg',
    imageCaption: 'Konark Sun Temple Sundial Wheel, Odisha',
    eraSummary: '13th Century CE · Eastern Ganga Kalinga & Puri',
    culturalContext:
      'Built by King Narasimhadeva I, the Konark Sun Temple in Odisha is sculpted as Surya’s 24-wheeled stone chariot. Each carved wheel acts as an accurate astronomical sundial whose spokes cast shadows marking the hour and minute. Nearby Raghurajpur preserves Pattachitra—intricate mythological scroll paintings made on treated cloth with natural mineral pigments.',
    videos: [
      {
        title: 'Konark Sun Temple Sundial & Astronomical Engineering',
        channel: 'Indian Architecture & Science',
        topic: 'Demonstrates how the 13th-century Konark chariot wheels calculate exact solar time.',
        url: 'https://www.youtube.com/results?search_query=Konark+Sun+Temple+sundial+astronomy+time+calculation',
      },
      {
        title: 'Odisha Pattachitra Art — Raghurajpur Heritage Craft',
        channel: 'Traditional Crafts of India',
        topic: 'Shows artists preparing cloth canvas, stone pigments, and Konark/Jagannath motifs.',
        url: 'https://www.youtube.com/results?search_query=Odisha+Pattachitra+art+Raghurajpur+documentary',
      },
    ],
    tutorials: {
      1: {
        gameName: 'Chariot of the Konark Sun (3 Levels)',
        goal: 'Explore Chandrabhaga shore, calibrate Konark’s 24-wheel stone sundial, and enter Surya’s Sanctum across 3 levels.',
        steps: [
          'Level 1 & Level 3: Explore Odisha’s coastal solar temple to collect 3 architectural relics and reach the Sanctum.',
          'Level 2: Sequence the 4 astronomical steps to read exact solar time down to 3 minutes from a Konark wheel.',
          'Unlock all 3 Kalinga Solar Knowledge Scrolls to complete your expedition!',
        ],
      },
      2: {
        gameName: 'Sadhaba Voyages & Pattachitra (3 Levels)',
        goal: 'Walk Raghurajpur’s artisan village, prepare natural Pattachitra scrolls, and sail Kalinga’s Boita ship to Bali.',
        steps: [
          'Level 1 & Level 3: Explore Raghurajpur’s painted lanes and sail the Kartik Purnima route across 3 relics each.',
          'Level 2: Order the 4 Chitrakar craft stages from tamarind-seed canvas to warm charcoal lacquer glazing.',
          'Pass all 3 Guardians to collect Odisha’s full folk-art & maritime Knowledge Chronicle!',
        ],
      },
    },
  },
  6: {
    realmId: 6,
    imageUrl: '/realms/realm-6.jpg',
    imageCaption: 'Living Root Bridge (Jingkieng Jri), Meghalaya',
    eraSummary: '15th Century – Living Tradition · Majuli Satras & Khasi Hills',
    culturalContext:
      'In Meghalaya’s monsoon canyons, Khasi and Jaintia communities weave living aerial roots of Ficus elastica trees into Jingkieng Jri—living root bridges that grow stronger over centuries. Across the Brahmaputra on Majuli, the world’s largest river island, Srimanta Sankaradeva’s Neo-Vaishnavite Satras preserve Sattriya classical dance, Mukha mask-making, and vibrant Bihu dhol rhythms.',
    videos: [
      {
        title: 'Living Root Bridges of Meghalaya (Jingkieng Jri)',
        channel: 'Northeast Heritage Documentaries',
        topic: 'Explores how Khasi elders train Ficus elastica roots across Nongriat and Mawlynnong gorges.',
        url: 'https://www.youtube.com/results?search_query=Living+Root+Bridges+Meghalaya+documentary',
      },
      {
        title: 'Majuli Island, Sattriya Classical Dance & Bihu Dhol',
        channel: 'Indian Culture & Travel',
        topic: 'Showcases Majuli’s river-island Satras, Sattriya monastery dances, and spring Bihu.',
        url: 'https://www.youtube.com/results?search_query=Majuli+Island+Sattriya+Bihu+documentary',
      },
    ],
    tutorials: {
      1: {
        gameName: 'Bridges of the Living Roots (3 Levels)',
        goal: 'Journey through Meghalaya’s cloud canyons, master Khasi Ficus bio-engineering, and cross the Nongriat Double-Decker Bridge.',
        steps: [
          'Level 1 & Level 3: Navigate Sohra’s monsoon trails and misty gorges to collect 3 ecological relics and reach the Bridge.',
          'Level 2: Order the 4 multi-generational stages of guiding Ficus elastica roots through betel-nut trunks.',
          'Clear every Guardian trial to unlock all 3 Meghalaya Ecological Knowledge Scrolls!',
        ],
      },
      2: {
        gameName: 'Festivals of Majuli & Assam (3 Levels)',
        goal: 'Ferry to Majuli River Island, craft eco-friendly Mukha masks, and join Assam’s Rongali Bihu festival across 3 levels.',
        steps: [
          'Level 1 & Level 3: Explore Majuli’s Satras and spring festival meadows to collect 3 Assamese cultural treasures.',
          'Level 2: Sequence the 4 biodegradable bamboo, river-clay, and Hengul-Haital steps of Samaguri mask craft.',
          'Unlock all 3 Brahmaputra Knowledge Scrolls to master Northeast Indian heritage!',
        ],
      },
    },
  },
}
