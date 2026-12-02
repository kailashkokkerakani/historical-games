export interface ArtifactContextFact {
  label: string
  value: string
}

export interface ArtifactCulturalContext {
  historicalBackground: string
  culturalSignificance: string
  craftAndScience: string
  keyFacts: ArtifactContextFact[]
}

export const ARTIFACT_CONTEXTS: Record<string, ArtifactCulturalContext> = {
  'artifact://ramappa-brick': {
    historicalBackground:
      'Commissioned in 1213 CE by General Recherla Rudra under Kakatiya Emperor Ganapatideva, the Rudreshwara (Ramappa) Temple at Palampet stands as one of the finest achievements of medieval Deccan engineering. Named uniquely after its chief sculptor Ramappa rather than its patron or deity, the temple survived eight centuries of seismic shocks thanks to its sand-box foundation and remarkably light roof masonry.',
    culturalSignificance:
      'The Kakatiya dynasty fostered a vibrant synthesis of Telugu literature, Perini Shivatandavam warrior dance, and temple-centered agrarian towns linked by chain tanks. Ramappa Temple’s bracket figures of black dolerite dancers preserve frozen classical choreography and earned inscription as a UNESCO World Heritage Site in 2021.',
    craftAndScience:
      'Master masons mixed fine river clay with sawdust, paddy husk, and acacia gum before firing. When the organic fibers burned away in the kiln, microscopic air pockets remained—producing bricks weighing less than one-third of ordinary stone bricks that literally float in water while supporting a towering four-story shikharam.',
    keyFacts: [
      { label: 'Dynasty & Patron', value: 'Kakatiya · Gen. Recherla Rudra (1213 CE)' },
      { label: 'Engineering Secret', value: 'Porous floating bricks + sandbox seismic plinth' },
      { label: 'Recognition', value: 'UNESCO World Heritage Site (2021)' },
    ],
  },

  'artifact://kalamkari-scroll': {
    historicalBackground:
      'Flourishing along the Swarnamukhi River in Srikalahasti and coastal Masulipatnam during the Vijayanagara and Qutb Shahi eras, Kalamkari ("pen-craft") evolved into two iconic schools: freehand narrative temple scrolls painted with a bamboo kalam, and block-printed trade chintzes prized across Asia and Europe.',
    culturalSignificance:
      'Before printing presses reached rural South India, massive Kalamkari cloth hangings served as visual storyboards in temple mandapas, illustrating episodes from the Ramayana, Mahabharata, and regional Shaivite legends during nocturnal festivals and folk storytelling performances.',
    craftAndScience:
      'A single authentic scroll requires over 20 painstaking stages: bleaching cotton in cow dung and sunlight, soaking in myrobalan (tannin) and buffalo milk to prevent color bleed, drawing outlines with fermented jaggery-iron liquor (kasim), and painting mordanted reds (madder root), blues (indigo), and yellows (pomegranate rind).',
    keyFacts: [
      { label: 'Tradition Center', value: 'Srikalahasti, Andhra Pradesh' },
      { label: 'Natural Alchemy', value: '23-step botanical mordant & vegetable dyeing' },
      { label: 'Living Heritage', value: 'Protected Geographical Indication (GI) Craft' },
    ],
  },

  'artifact://chola-bronze': {
    historicalBackground:
      'Under Imperial Chola monarchs such as Rajaraja Chola I (985–1014 CE) and Rajendra Chola I, the Cauvery delta became the epicenter of South Indian temple architecture, maritime commerce across Southeast Asia, and some of the world’s most expressive cast-metal sculpture.',
    culturalSignificance:
      'Chola Panchaloha bronzes—especially the iconic Nataraja (Cosmic Dancer)—were crafted as movable festival deities (utsava murtis) carried in grand processions through Thanjavur and Chidambaram, uniting classical Bharatanatyam mudras, Shaiva philosophy, and community devotion.',
    craftAndScience:
      'Hereditary Sthapati sculptors of Swamimalai still follow the Shilpa Shastra treatise using Madhuchishtavidhana (solid lost-wax casting). A detailed beeswax model is encased in fine alluvial Cauvery clay, melted out in a kiln, and replaced with molten five-metal alloy—every mold is broken after one pour, making each sculpture unique.',
    keyFacts: [
      { label: 'Golden Era', value: 'Imperial Chola Dynasty (9th–13th Century CE)' },
      { label: 'Casting Method', value: 'Solid Lost-Wax (Cire Perdue) in Cauvery clay' },
      { label: 'Living Guild', value: 'Swamimalai Sthapatis (GI-tagged Bronze Craft)' },
    ],
  },

  'artifact://aranmula-mirror': {
    historicalBackground:
      'Tracing its origins to the 18th-century temple artisans invited by the Rajas of Pandalam to cast bronze bells for the Aranmula Parthasarathy Temple along Kerala’s Pamba River, craftsmen accidentally discovered a luminous, silvery metal alloy whose reflection rivaled—and surpassed—glass.',
    culturalSignificance:
      'Revered as one of the eight auspicious items (Ashtamangalyam) in traditional Kerala weddings and housewarmings, the Aranmula Kannadi symbolizes clarity, truth, and prosperity. Only a small circle of Vishwakarma artisan families guards its exact alloy formula to this day.',
    craftAndScience:
      'Unlike ordinary glass mirrors that reflect from a silvered back layer (causing subtle double-refraction), the Aranmula mirror is a front-surface speculum alloy of high-tin bronze (~60–65% copper, ~35–40% tin). Days of hand-polishing with fine clay, coconut oil, and velvet yield distortion-free optical fidelity.',
    keyFacts: [
      { label: 'Origin Village', value: 'Aranmula, Pathanamthitta, Kerala' },
      { label: 'Optical Principle', value: 'Zero-distortion front-surface metal reflection' },
      { label: 'Heritage Status', value: 'First GI-tagged craft of Kerala (2004)' },
    ],
  },

  'artifact://indus-seal': {
    historicalBackground:
      'Excavated from the fortified island city of Dholavira in Gujarat’s Rann of Kutch, Mature Harappan steatite seals (c. 2600–1900 BCE) belonged to one of humanity’s earliest urban civilizations—a city famed for stepped stone reservoirs, monsoon check-dams, and a colossal ten-sign Indus signboard.',
    culturalSignificance:
      'Stamped onto wet clay tags sealing bundled textiles, carnelian beads, and grain jars, these miniature masterworks authenticated merchant guilds trading by land and sea from Gujarat and Punjab all the way to Dilmun (Bahrain) and Mesopotamia.',
    craftAndScience:
      'Artisans carved intricate intaglio motifs and undeciphered Indus pictographs into soft white steatite (soapstone) using copper micro-drills and burins, then baked the finished seal at over 800°C—transforming soft stone into hard, glazed enstatite durable enough to survive 4,400 years.',
    keyFacts: [
      { label: 'Civilization', value: 'Mature Harappan / Indus-Saraswati (c. 2400 BCE)' },
      { label: 'Excavation Site', value: 'Dholavira, Kutch — UNESCO World Heritage (2021)' },
      { label: 'Purpose', value: 'Merchant guild authentication & long-distance trade' },
    ],
  },

  'artifact://patola-silk': {
    historicalBackground:
      'Nurtured in the medieval Solanki capital of Patan (Anahilavada)—just steps from the sculptural subterranean stepwell Rani ki Vav—Patan Patola weaving was established by master Salvi families invited by King Kumarpala in the 12th century CE.',
    culturalSignificance:
      'Celebrated in Gujarati folklore ("Padi Patole bhat, phate pan phite nahi" — the weave may tear, yet its pattern never fades), a genuine Patan Patola sari was treasured as a royal heirloom, ceremonial gift, and maritime trade luxury sought as far away as Indonesia.',
    craftAndScience:
      'In true double-ikat weaving, both vertical warp and horizontal weft silk yarns are individually tied and resist-dyed with natural indigo, madder, and turmeric before touching the loom. Each thread intersection must align within fractions of a millimeter, requiring 4 to 6 months for a single reversible textile.',
    keyFacts: [
      { label: 'Master Weavers', value: 'Salvi Families of Patan, Gujarat' },
      { label: 'Technique', value: 'Reversible Double-Ikat pre-dyed warp & weft' },
      { label: 'Craft Duration', value: '4–6 months of precision handloom alignment' },
    ],
  },

  'artifact://nalanda-plate': {
    historicalBackground:
      'Founded in the 5th century CE under Gupta patronage and expanded by Emperor Harshavardhana and the Pala rulers, Nalanda Mahavihara in ancient Magadha (Bihar) thrived for over 700 years as one of the world’s earliest international residential universities, housing up to 10,000 students and 2,000 teachers.',
    culturalSignificance:
      'Scholars including Xuanzang and Yijing journeyed from China, Korea, Japan, Tibet, and Sri Lanka to debate logic, grammar, medicine, astronomy, and philosophy inside Nalanda’s courtyards. Royal copper-plate charters recorded revenue grants from surrounding villages to fund free tuition, lodging, and manuscript copying.',
    craftAndScience:
      'Hammered copper sheets were engraved with chisels in ornate Siddham and Brahmi-derived scripts and sealed with a royal bronze emblem. They preserved legal endowments for Dharmaganja—Nalanda’s legendary three-building library complex comprising Ratnasagara, Ratnodadhi, and Ratnaranjaka.',
    keyFacts: [
      { label: 'Institution', value: 'Nalanda Mahavihara (5th–12th Century CE)' },
      { label: 'Library Complex', value: 'Dharmaganja · 9-story Ratnasagara archive' },
      { label: 'Recognition', value: 'UNESCO World Heritage Site (2016)' },
    ],
  },

  'artifact://sarnath-emblem': {
    historicalBackground:
      'Erected around 250 BCE by Mauryan Emperor Ashoka at Sarnath—the Deer Park near Varanasi where Gautama Buddha delivered his first sermon—the Lion Capital crowned a 15-meter monolithic pillar proclaiming Dhamma (ethical governance, compassion, and religious harmony) across the Indian subcontinent.',
    culturalSignificance:
      'Adopted in 1950 as the State Emblem of the Republic of India with the motto "Satyameva Jayate" (Truth Alone Triumphs), its 24-spoked Ashoka Chakra also sits at the center of India’s national flag, linking ancient Mauryan civic ethics to modern constitutional democracy.',
    craftAndScience:
      'Carved from a single block of buff-colored Chunar sandstone quarried south of Varanasi, Mauryan sculptors achieved an extraordinary glass-like luster known as "Mauryan Polish" using fine abrasive quartz slurries—so smooth it still reflects light over 2,250 years later.',
    keyFacts: [
      { label: 'Patron & Era', value: 'Emperor Ashoka · Mauryan Empire (c. 250 BCE)' },
      { label: 'Symbolism', value: '4 Asiatic Lions & 24-spoked Wheel of Dharma' },
      { label: 'Stone Craft', value: 'Monolithic Chunar sandstone with Mauryan Polish' },
    ],
  },

  'artifact://konark-wheel': {
    historicalBackground:
      'Built around 1250 CE on the Bay of Bengal coast by Eastern Ganga King Narasimhadeva I, the Konark Sun Temple was conceived as a colossal stone chariot of Surya, the Sun God, drawn by seven spirited horses on twenty-four intricately sculpted 3-meter-tall wheels.',
    culturalSignificance:
      'Konark represents the zenith of Kalinga temple architecture, blending maritime celebration, Odissi dance iconography, and astronomical scholarship. Mariners along the Coromandel and Bengal coasts nicknamed it the "Black Pagoda" and used its soaring tower as a coastal navigation landmark.',
    craftAndScience:
      'Each chariot wheel functions as a calibrated sundial: its 8 broad spokes divide the 24-hour day into 3-hour praharas, 8 thinner spokes mark 90-minute intervals, and 30 carved beads along the rim let an observer read solar time down to ~3 minutes from the shadow cast by the central axle.',
    keyFacts: [
      { label: 'Builder & Era', value: 'King Narasimhadeva I · Eastern Ganga (1250 CE)' },
      { label: 'Astronomy', value: '24 stone chariot wheels functioning as sundials' },
      { label: 'Recognition', value: 'UNESCO World Heritage Site (1984)' },
    ],
  },

  'artifact://pattachitra-scroll': {
    historicalBackground:
      'Rooted in the 12th-century temple traditions of Puri’s Jagannath cult and preserved in the heritage artisan village of Raghurajpur, Odisha, Pattachitra ("cloth-picture") chronicles sacred myths alongside Kalinga’s proud maritime heritage of Sadhaba merchants sailing to Bali, Java, and Sumatra.',
    culturalSignificance:
      'Every autumn during Kartik Purnima, Odisha still celebrates Boita Bandana—floating miniature illuminated boats on rivers and coasts in remembrance of ancient Kalinga seafarers whose voyages carried Indian textiles, scripts, and folk art across the Indian Ocean.',
    craftAndScience:
      'Chitrakar artists bind layers of cotton with tamarind-seed gum and chalk, burnish the surface with river pebbles until leather-smooth, and paint exclusively with natural mineral pigments—conch-shell white, lampblack, hingula red, and haritala yellow—before glazing the scroll over charcoal with tree resin.',
    keyFacts: [
      { label: 'Heritage Village', value: 'Raghurajpur Chitrakar Guild, Odisha' },
      { label: 'Maritime Legacy', value: 'Ancient Kalinga Sadhaba voyages to Southeast Asia' },
      { label: 'Pigment Craft', value: '100% natural conch, stone & resin-glazed canvas' },
    ],
  },

  'artifact://muga-silk': {
    historicalBackground:
      'For six centuries (1228–1826 CE), the Ahom kings of Assam patronized the weaving town of Sualkuchi—known as the "Manchester of the East"—making golden Muga silk the ceremonial attire of royal courts, nobles, and Bihu festivities across the Brahmaputra valley.',
    culturalSignificance:
      'Endemic solely to Assam’s humid riverine forests, Muga silk is woven into traditional Mekhela Chador garments adorned with geometric Mirijim, Kaziranga, and Assamese floral motifs. Its legendary longevity means heirloom garments are routinely passed down across three or four generations.',
    craftAndScience:
      'Spun by semi-domesticated Antheraea assamensis silkworms feeding on Som and Soalu tree leaves, Muga fiber possesses a natural golden sheen with zero artificial dye, high tensile strength, and natural UV absorption—famously growing softer and brighter with every wash.',
    keyFacts: [
      { label: 'Weaving Hub', value: 'Sualkuchi, Kamrup, Assam (Ahom Patronage)' },
      { label: 'Natural Fiber', value: 'Endemic golden silk from Antheraea assamensis' },
      { label: 'Recognition', value: 'Protected Geographical Indication (GI) of Assam' },
    ],
  },

  'artifact://majuli-mask': {
    historicalBackground:
      'Born on Majuli—the world’s largest inhabited river island in the Brahmaputra—Mukha Xilpa (mask-making) was pioneered in the late 15th century by saint-reformer Srimanta Sankaradeva within Assam’s Neo-Vaishnavite monasteries (Satras), especially Samaguri Satra.',
    culturalSignificance:
      'Used in traditional Bhaona dance-dramas alongside Sattriya classical dance and Bihu percussion, Mukha masks bring mythological heroes, sages, and cosmic guardians to life. Across nearby Meghalaya’s monsoon hills, Khasi communities similarly harmonize nature and craft by weaving living Ficus elastica root bridges (Jingkieng Jri).',
    craftAndScience:
      'Monk-artisans weave lightweight hexagonal lattices from local Jati bamboo, coat them in fine alluvial kumar-mati clay mixed with cow dung and cotton cloth, dry them in river breezes, and paint expressive faces—some towering over 8 feet tall with articulated jaws—using natural earth pigments.',
    keyFacts: [
      { label: 'Living Center', value: 'Samaguri & Majuli Island Satras, Assam' },
      { label: 'Founder', value: 'Srimanta Sankaradeva (15th-Century Bhaona)' },
      { label: 'Recognition', value: 'Assam Majuli Mask Craft GI Tag (2024)' },
    ],
  },
}
