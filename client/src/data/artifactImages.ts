export const ARTIFACT_IMAGES: Record<string, { src: string; alt: string }> = {
  'artifact://ramappa-brick': {
    src: '/artifacts/ramappa-brick.jpg',
    alt: 'Kakatiya Floating Brick from Ramappa Temple, Palampet, Telangana',
  },
  'artifact://kalamkari-scroll': {
    src: '/artifacts/kalamkari-scroll.jpg',
    alt: 'Hand-painted Srikalahasti Kalamkari narrative cotton scroll',
  },
  'artifact://chola-bronze': {
    src: '/artifacts/chola-bronze.jpg',
    alt: 'Imperial Chola Panchaloha bronze Nataraja sculpture and medallion',
  },
  'artifact://aranmula-mirror': {
    src: '/artifacts/aranmula-mirror.jpg',
    alt: 'Aranmula Kannadi handcrafted Kerala front-surface metal mirror',
  },
  'artifact://indus-seal': {
    src: '/artifacts/indus-seal.jpg',
    alt: 'Dholavira Mature Harappan carved steatite unicorn bull seal',
  },
  'artifact://patola-silk': {
    src: '/artifacts/patola-silk.jpg',
    alt: 'Patan Double-Ikat Patola silk woven heirloom textile',
  },
  'artifact://nalanda-plate': {
    src: '/artifacts/nalanda-plate.jpg',
    alt: 'Nalanda Mahavihara engraved copper-plate royal charter with monastic seal',
  },
  'artifact://sarnath-emblem': {
    src: '/artifacts/sarnath-emblem.svg',
    alt: 'Mauryan Ashoka Lion Capital of Sarnath carved in Chunar sandstone',
  },
  'artifact://konark-wheel': {
    src: '/artifacts/konark-wheel.jpg',
    alt: 'Konark Sun Temple carved stone chariot sundial wheel, Odisha',
  },
  'artifact://pattachitra-scroll': {
    src: '/artifacts/pattachitra-scroll.jpg',
    alt: 'Raghurajpur Odisha Pattachitra maritime scroll of Kalinga Sadhaba boita ship',
  },
  'artifact://muga-silk': {
    src: '/artifacts/muga-silk.jpg',
    alt: 'Sualkuchi Assam natural Golden Muga Silk Mekhela Chador textile',
  },
  'artifact://majuli-mask': {
    src: '/artifacts/majuli-mask.jpg',
    alt: 'Majuli Island Assam Satra Mukha handcrafted Bhaona theatrical mask',
  },
}

export function getArtifactImage(iconUrl: string | null | undefined): { src: string; alt: string } | null {
  if (!iconUrl) return null
  return ARTIFACT_IMAGES[iconUrl] ?? null
}
