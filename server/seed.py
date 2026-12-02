import sys
import logging
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from server.database import SessionLocal, init_db, ACTIVE_DB_URL
from server.models import Explorer, Realm, Quest, Artifact, ExplorerProgress

logger = logging.getLogger("server.seed")
logging.basicConfig(level=logging.INFO)


def seed_database(db: Session, force: bool = False) -> dict:
    """
    Seeds the database with normalized Pan-Indian Heritage Expedition data:
    Explorers, 6 Realms, 12 Quests, 12 Artifacts, and Explorer_Progress.
    """
    existing_realms = db.query(Realm).count()
    if existing_realms > 0 and not force:
        logger.info("Database already contains data (%d realms found). Skipping seed.", existing_realms)
        return {
            "status": "skipped",
            "message": "Database already populated.",
            "realms_count": existing_realms
        }

    if force:
        logger.warning("Force re-seed requested. Clearing existing records...")
        db.query(ExplorerProgress).delete()
        db.query(Quest).delete()
        db.query(Artifact).delete()
        db.query(Realm).delete()
        db.query(Explorer).delete()
        db.commit()

    logger.info("Seeding Pan-Indian Heritage database on: %s", ACTIVE_DB_URL)

    # ---------------------------------------------------------
    # 1. Six Pan-Indian Heritage Realms
    # ---------------------------------------------------------
    realm_deccan = Realm(
        name="Deccan & Kakatiya Heartland",
        slug="deccan-kakatiya-heartland",
        description="Explore the floating-brick engineering of Ramappa Temple, the monolithic Kakatiya Kala Thoranam gateways, and centuries-old Kalamkari scroll art.",
        theme="Stone Architecture & Hydraulic Engineering",
        difficulty_tier="Novice",
        order_index=1,
        is_active=True,
        region="Telangana & Andhra Pradesh",
        era="1163–1323 CE",
        map_x=375,
        map_y=555,
        banner_url="realm://deccan",
        translations={
            "en": {
                "name": "Deccan & Kakatiya Heartland",
                "description": "Explore the floating-brick engineering of Ramappa Temple, the monolithic Kakatiya Kala Thoranam gateways, and centuries-old Kalamkari scroll art.",
                "theme": "Stone Architecture & Hydraulic Engineering",
                "region": "Telangana & Andhra Pradesh"
            },
            "te": {
                "name": "దక్కన్ & కాకతీయ హృదయభూమి",
                "description": "రామప్ప దేవాలయ తేలియాడే ఇటుకల నిర్మాణ విజ్ఞానం, కాకతీయ కళా తోరణం మరియు శ్రీకాళహస్తి కలంకారీ కళను అన్వేషించండి.",
                "theme": "శిల్పకళ & జల నిర్వహణ ఇంజనీరింగ్",
                "region": "తెలంగాణ & ఆంధ్రప్రదేశ్"
            },
            "hi": {
                "name": "दक्कन और काकतीय हृदयभूमि",
                "description": "रामप्पा मंदिर की तैरती ईंटों की वास्तुकला, काकतीय कला तोरण द्वार और सदियों पुरानी कलमकारी कला की खोज करें।",
                "theme": "पाषाण वास्तुकला और जल अभियांत्रिकी",
                "region": "तेलंगाना और आंध्र प्रदेश"
            }
        }
    )

    realm_chola = Realm(
        name="Chola Bronze & Sangam Coast",
        slug="chola-sangam-coast",
        description="Voyage across the Cauvery delta and Malabar spice ports—home to Brihadeeswara's grand granite vimana, lost-wax Chola bronzes, and Aranmula metal mirrors.",
        theme="Maritime Guilds & Lost-Wax Metallurgy",
        difficulty_tier="Novice",
        order_index=2,
        is_active=True,
        region="Tamil Nadu & Kerala",
        era="300 BCE–1279 CE",
        map_x=345,
        map_y=745,
        banner_url="realm://chola",
        translations={
            "en": {
                "name": "Chola Bronze & Sangam Coast",
                "description": "Voyage across the Cauvery delta and Malabar spice ports—home to Brihadeeswara's grand granite vimana, lost-wax Chola bronzes, and Aranmula metal mirrors.",
                "theme": "Maritime Guilds & Lost-Wax Metallurgy",
                "region": "Tamil Nadu & Kerala"
            },
            "te": {
                "name": "చోళ కాంస్య & సంగం తీరప్రాంతం",
                "description": "కావేరీ డెల్టా మరియు మలబార్ సుగంధ ద్రవ్య రేవుల గుండా ప్రయాణించి బృహదీశ్వర ఆలయ విమానం, చోళ కాంస్య శిల్పాలు మరియు ఆరన్ముల దర్పణ రహస్యాలను తెలుసుకోండి.",
                "theme": "సముద్ర వాణిజ్యం & మైనపు లోహవిద్య",
                "region": "తమిళనాడు & కేరళ"
            },
            "hi": {
                "name": "चोल कांस्य और संगम तट",
                "description": "कावेरी डెల్्टा और मालाबार मसाला बंदरगाहों की यात्रा करें—बृहदीश्वर मंदिर के विशाल विमान, चोल कांस्य मूर्तियों और आरनमुला धातु दर्पण का अन्वेषण करें।",
                "theme": "समुद्री व्यापार और लुप्त-मोम धातुकर्म",
                "region": "तमिलनाडु और केरल"
            }
        }
    )

    realm_rajputana = Realm(
        name="Rajputana & Indus-Saraswati Dunes",
        slug="rajputana-indus-dunes",
        description="Uncover Harappan urban hydraulics at Dholavira, subterranean stepwells at Rani ki Vav, and Sawai Jai Singh's monumental astronomical yantras.",
        theme="Stepwell Hydraulics & Celestial Observatories",
        difficulty_tier="Intermediate",
        order_index=3,
        is_active=True,
        region="Rajasthan & Gujarat",
        era="2600 BCE–1734 CE",
        map_x=205,
        map_y=360,
        banner_url="realm://rajputana",
        translations={
            "en": {
                "name": "Rajputana & Indus-Saraswati Dunes",
                "description": "Uncover Harappan urban hydraulics at Dholavira, subterranean stepwells at Rani ki Vav, and Sawai Jai Singh's monumental astronomical yantras.",
                "theme": "Stepwell Hydraulics & Celestial Observatories",
                "region": "Rajasthan & Gujarat"
            },
            "te": {
                "name": "రాజపుతానా & సింధు-సరస్వతి ఇసుకతిన్నెలు",
                "description": "ధోలావీర హరప్పా జల వ్యవస్థలు, రాణీ కీ వావ్ మెట్ల బావులు మరియు జంతర్ మంతర్ ఖగోళ యంత్రాల విజ్ఞానాన్ని కనుగొనండి.",
                "theme": "మెట్ల బావుల జలవిద్య & ఖగోళ పరిశీలన",
                "region": "రాజస్థాన్ & గుజరాత్"
            },
            "hi": {
                "name": "राजपुताना और सिंधु-सरस्वती मरुभूमि",
                "description": "धोलावीरा की हड़प्पा जल प्रणाली, रानी की वाव की स्थापत्य कला और जंतर मंतर के खगोलीय यंत्रों के रहस्यों को उजागर करें।",
                "theme": "बावड़ी जल अभियांत्रिकी और खगोल वेधशालाएँ",
                "region": "राजस्थान और गुजरात"
            }
        }
    )

    realm_magadha = Realm(
        name="Magadha & Himalayan Monastic Trail",
        slug="magadha-himalayan-trail",
        description="Walk the scholarly cloisters of Nalanda Mahavihara, decode Ashokan stone edicts at Sarnath, and trace Aryabhata's astronomical treatises.",
        theme="Ancient Universities & Mathematical Treatises",
        difficulty_tier="Intermediate",
        order_index=4,
        is_active=True,
        region="Bihar, Uttar Pradesh & Uttarakhand",
        era="500 BCE–1193 CE",
        map_x=455,
        map_y=305,
        banner_url="realm://magadha",
        translations={
            "en": {
                "name": "Magadha & Himalayan Monastic Trail",
                "description": "Walk the scholarly cloisters of Nalanda Mahavihara, decode Ashokan stone edicts at Sarnath, and trace Aryabhata's astronomical treatises.",
                "theme": "Ancient Universities & Mathematical Treatises",
                "region": "Bihar, Uttar Pradesh & Uttarakhand"
            },
            "te": {
                "name": "మగధ & హిమాలయ విద్యాపీఠ మార్గం",
                "description": "నలంద మహావిహార ప్రాంగణాల్లో నడిచి, సారనాథ్ అశోక శాసనాలు మరియు ఆర్యభట్టుని గణిత-ఖగోళ గ్రంథాలను అధ్యయనం చేయండి.",
                "theme": "ప్రాచీన విశ్వవిద్యాలయాలు & గణిత శాస్త్రాలు",
                "region": "బీహార్, ఉత్తరప్రదేశ్ & ఉత్తరాఖండ్"
            },
            "hi": {
                "name": "मगध और हिमालयी ज्ञान पथ",
                "description": "नालंदा महाविहार के प्राचीन प्रांगणों में चलें, सारनाथ के अशोक शिलालेखों को पढ़ें और आर्यभट के गणितीय व खगोलीय ग्रंथों का अध्ययन करें।",
                "theme": "प्राचीन विश्वविद्यालय और गणितीय ग्रंथ",
                "region": "बिहार, उत्तर प्रदेश और उत्तराखंड"
            }
        }
    )

    realm_kalinga = Realm(
        name="Kalinga & Sundarban Tideways",
        slug="kalinga-bengal-tideways",
        description="Decode the 24 carved chariot sundial wheels of Konark Sun Temple, Bishnupur's intricate terracotta reliefs, and maritime Sadhaba voyages.",
        theme="Solar Architecture & Terracotta Crafts",
        difficulty_tier="Advanced",
        order_index=5,
        is_active=True,
        region="Odisha & West Bengal",
        era="261 BCE–1650 CE",
        map_x=520,
        map_y=460,
        banner_url="realm://kalinga",
        translations={
            "en": {
                "name": "Kalinga & Sundarban Tideways",
                "description": "Decode the 24 carved chariot sundial wheels of Konark Sun Temple, Bishnupur's intricate terracotta reliefs, and maritime Sadhaba voyages.",
                "theme": "Solar Architecture & Terracotta Crafts",
                "region": "Odisha & West Bengal"
            },
            "te": {
                "name": "కళింగ & సుందర్బన్ తరంగ తీరం",
                "description": "కోణార్క్ సూర్య దేవాలయ 24 రథ చక్రాల సూర్యగడియారం, బిష్ణుపూర్ టెర్రకోట శిల్పాలు మరియు ప్రాచీన కళింగ నావిక యాత్రలను అన్వేషించండి.",
                "theme": "సౌర వాస్తుశిల్పం & టెర్రకోట కళలు",
                "region": "ఒడిశా & పశ్చిమ బెంగాల్"
            },
            "hi": {
                "name": "कलिंग और सुंदरबन तटीय क्षेत्र",
                "description": "कोणार्क सूर्य मंदिर के 24 रथ चक्रों की सूर्य घड़ी, बिष्णुपुर की टेराकोटा नक्काशी और प्राचीन कलिंग समुद्री यात्राओं का रहस्य सुलझाएँ।",
                "theme": "सौर वास्तुकला और टेराकोटा शिल्प",
                "region": "ओडिशा और पश्चिम बंगाल"
            }
        }
    )

    realm_brahmaputra = Realm(
        name="Brahmaputra & Seven Sisters Mistlands",
        slug="brahmaputra-mistlands",
        description="Discover Meghalaya's centuries-old living root bridges, Majuli island's monastic mask craft, and golden Ahom Muga silk traditions.",
        theme="Living Bio-Engineering & Bamboo Traditions",
        difficulty_tier="Master",
        order_index=6,
        is_active=True,
        region="Assam, Meghalaya & Arunachal Pradesh",
        era="1228 CE–Present",
        map_x=655,
        map_y=295,
        banner_url="realm://brahmaputra",
        translations={
            "en": {
                "name": "Brahmaputra & Seven Sisters Mistlands",
                "description": "Discover Meghalaya's centuries-old living root bridges, Majuli island's monastic mask craft, and golden Ahom Muga silk traditions.",
                "theme": "Living Bio-Engineering & Bamboo Traditions",
                "region": "Assam, Meghalaya & Arunachal Pradesh"
            },
            "te": {
                "name": "బ్రహ్మపుత్ర & ఈశాన్య మేఘసీమలు",
                "description": "మేఘాలయలోని సజీవ వృక్ష వేర్ల వంతెనలు, మజులి ద్వీప ముఖాభినయ ముసుగు కళ మరియు అస్సాం బంగారు ముగా పట్టు వారసత్వాన్ని సందర్శించండి.",
                "theme": "సజీవ జీవ-నిర్మాణ విజ్ఞానం & వెదురు కళ",
                "region": "అస్సాం, మేఘాలయ & అరుణాచల్ ప్రదేశ్"
            },
            "hi": {
                "name": "ब्रह्मपुत्र और पूर्वोत्तर मेघभूमि",
                "description": "मेघालय के सजीव जड़ सेतुओं (लिविंग रूट ब्रिज), माजुली द्वीप की मुखौटा कला और असम के सुनहरे मूगा रेशम की परंपरा का अनुभव करें।",
                "theme": "जीवित जैव-अभियांत्रिकी और बाँस शिल्प",
                "region": "असम, मेघालय और अरुणाचल प्रदेश"
            }
        }
    )

    db.add_all([realm_deccan, realm_chola, realm_rajputana, realm_magadha, realm_kalinga, realm_brahmaputra])
    db.flush()

    # ---------------------------------------------------------
    # 2. Twelve Trilingual Pan-Indian Heritage Artifacts
    # ---------------------------------------------------------
    art_ramappa = Artifact(
        name="Kakatiya Floating Brick",
        description="Ultra-lightweight porous clay brick engineered with sawdust and acacia gum that floats on water while sustaining monumental temple vaults.",
        rarity="Rare",
        power_attribute="+20% Structural Buoyancy & Vault Mastery",
        icon_url="artifact://ramappa-brick",
        lore="Crafted under General Recherla Rudra in 1213 CE for the UNESCO-listed Ramappa Temple roof.",
        origin_region="Palampet, Mulugu, Telangana",
        era="1213 CE",
        material="Porous Fired Clay & Botanical Binders",
        realm_id=realm_deccan.id,
        translations={
            "en": {
                "name": "Kakatiya Floating Brick",
                "description": "Ultra-lightweight porous clay brick engineered with sawdust and acacia gum that floats on water while sustaining monumental temple vaults.",
                "lore": "Crafted under General Recherla Rudra in 1213 CE for the UNESCO-listed Ramappa Temple roof.",
                "power_attribute": "+20% Structural Buoyancy & Vault Mastery",
                "origin_region": "Palampet, Mulugu, Telangana",
                "era": "1213 CE",
                "material": "Porous Fired Clay & Botanical Binders"
            },
            "te": {
                "name": "కాకతీయ తేలియాడే ఇటుక",
                "description": "రంపపు పొట్టు మరియు తుమ్మ జిగురుతో తయారు చేసిన అతి తేలికైన మట్టి ఇటుక. నీటిపై తేలుతూనే భారీ దేవాలయ గోపుర భారాన్ని మోస్తుంది.",
                "lore": "క్రీ.శ. 1213లో రేచర్ల రుద్రుని ఆధ్వర్యంలో యునెస్కో గుర్తింపు పొందిన రామప్ప ఆలయ నిర్మాణంలో దీనిని ఉపయోగించారు.",
                "power_attribute": "+20% నిర్మాణ సమతుల్యత & తేలికదనం",
                "origin_region": "పాలంపేట, ములుగు, తెలంగాణ",
                "era": "క్రీ.శ. 1213",
                "material": "రంధ్రయుత మట్టి & సహజ బైండర్లు"
            },
            "hi": {
                "name": "काकतीय तैरती ईंट",
                "description": "लकड़ी के बुरादे और बबूल के गोंद से निर्मित अत्यंत हल्की छिद्रयुक्त मिट्टी की ईंट, जो पानी पर तैरती है और मंदिर के विशाल गुंबद का भार सहती है।",
                "lore": "1213 ईस्वी में सेनापति रेचर्ला रुद्र के संरक्षण में यूनेस्को विश्व धरोहर रामप्पा मंदिर की छत के लिए निर्मित।",
                "power_attribute": "+20% संरचनात्मक संतुलन और हल्कापन",
                "origin_region": "पालमपेट, मुलुगु, तेलंगाना",
                "era": "1213 ईस्वी",
                "material": "छिद्रयुक्त पकी मिट्टी और वनस्पति गोंद"
            }
        }
    )

    art_kalamkari = Artifact(
        name="Srikalahasti Kalamkari Scroll",
        description="Hand-painted cotton scroll rendered with a bamboo kalam using myrobalan, jaggery-iron dye, and indigo botanical pigments.",
        rarity="Epic",
        power_attribute="+30% Narrative & Natural Dye Alchemy",
        icon_url="artifact://kalamkari-scroll",
        lore="Preserves oral epics across Andhra and Telangana temple corridors through natural mordant chemistry.",
        origin_region="Srikalahasti, Andhra Pradesh",
        era="16th Century CE",
        material="Hand-spun Cotton & Botanical Mordants",
        realm_id=realm_deccan.id,
        translations={
            "en": {
                "name": "Srikalahasti Kalamkari Scroll",
                "description": "Hand-painted cotton scroll rendered with a bamboo kalam using myrobalan, jaggery-iron dye, and indigo botanical pigments.",
                "lore": "Preserves oral epics across Andhra and Telangana temple corridors through natural mordant chemistry.",
                "power_attribute": "+30% Narrative & Natural Dye Alchemy",
                "origin_region": "Srikalahasti, Andhra Pradesh",
                "era": "16th Century CE",
                "material": "Hand-spun Cotton & Botanical Mordants"
            },
            "te": {
                "name": "శ్రీకాళహస్తి కలంకారీ వస్త్రచిత్రం",
                "description": "కరక్కాయ, బెల్లం-ఇనుము మరియు నీలిమందు వంటి సహజ రంగులతో వెదురు కలంతో చేతితో గీసిన కథా వస్త్రచిత్రం.",
                "lore": "ఆంధ్ర మరియు తెలంగాణ ఆలయ ప్రాంగణాల్లో పురాణ గాథలను సహజ వర్ణ రసాయన శాస్త్రంతో సజీవంగా నిలిపింది.",
                "power_attribute": "+30% కథన నైపుణ్యం & సహజ వర్ణ రసాయనం",
                "origin_region": "శ్రీకాళహస్తి, ఆంధ్రప్రదేశ్",
                "era": "16వ శతాబ్దం",
                "material": "చేనేత నూలు వస్త్రం & సహజ రంగులు"
            },
            "hi": {
                "name": "श्रीकालहस्ती कलमकारी पटचित्र",
                "description": "बाँस की कलम और हरड़, गुड़-लोहा व नील के प्राकृतिक रंगों से हाथ से चित्रित सूती वस्त्र।",
                "lore": "प्राकृतिक रंग रसायन के माध्यम से आंध्र और तेलंगाना के मंदिरों में महाकाव्यों की कथाओं को सहेजने वाली परंपरा।",
                "power_attribute": "+30% कथा कौशल और प्राकृतिक रंग विज्ञान",
                "origin_region": "श्रीकालहस्ती, आंध्र प्रदेश",
                "era": "16वीं शताब्दी",
                "material": "हाथ से काता सूती वस्त्र और वानस्पतिक रंग"
            }
        }
    )

    art_nataraja = Artifact(
        name="Chola Panchaloha Medallion",
        description="Solid-cast five-metal sacred alloy emblem forged by the Cire Perdue (lost-wax) technique of Swamimalai master sthapathis.",
        rarity="Legendary",
        power_attribute="+45% Metallurgical Precision & Rhythm",
        icon_url="artifact://chola-bronze",
        lore="Cast during the golden age of Rajaraja Chola I using copper, silver, gold, brass, and lead.",
        origin_region="Thanjavur & Swamimalai, Tamil Nadu",
        era="1010 CE",
        material="Panchaloha (5-Metal Sacred Alloy)",
        realm_id=realm_chola.id,
        translations={
            "en": {
                "name": "Chola Panchaloha Medallion",
                "description": "Solid-cast five-metal sacred alloy emblem forged by the Cire Perdue (lost-wax) technique of Swamimalai master sthapathis.",
                "lore": "Cast during the golden age of Rajaraja Chola I using copper, silver, gold, brass, and lead.",
                "power_attribute": "+45% Metallurgical Precision & Rhythm",
                "origin_region": "Thanjavur & Swamimalai, Tamil Nadu",
                "era": "1010 CE",
                "material": "Panchaloha (5-Metal Sacred Alloy)"
            },
            "te": {
                "name": "చోళ పంచలోహ ముద్రిక",
                "description": "స్వామిమలై శిల్పులు మైనపు పోత (లాస్ట్-వాక్స్) విధానంలో ఐదు లోహాలతో రూపొందించిన అద్భుత కాంస్య కళాఖండం.",
                "lore": "రాజరాజ చోళుని స్వర్ణయుగంలో రాగి, వెండి, బంగారం, ఇత్తడి మరియు సీసం మిశ్రమంతో పోతపోయబడింది.",
                "power_attribute": "+45% లోహశిల్ప నైపుణ్యం & లయ",
                "origin_region": "తంజావూరు & స్వామిమలై, తమిళనాడు",
                "era": "క్రీ.శ. 1010",
                "material": "పంచలోహ మిశ్రమం"
            },
            "hi": {
                "name": "चोल पंचलोहा पदक",
                "description": "स्वामीमलाई के निपुण स्थपतियों द्वारा लुप्त-मोम (लॉस्ट-वैक्स) विधि से ढाला गया पांच धातुओं का पवित्र प्रतीक।",
                "lore": "राजराज चोल प्रथम के स्वर्ण युग में तांबा, चांदी, सोना, पीतल और सीसा के मिश्रण से निर्मित।",
                "power_attribute": "+45% धातुकर्म परिशुद्धता और लय",
                "origin_region": "तंजावुर और स्वामीमलाई, तमिलनाडु",
                "era": "1010 ईस्वी",
                "material": "पंचलोहा (पांच धातुओं की मिश्रधातु)"
            }
        }
    )

    art_kannadi = Artifact(
        name="Aranmula Kannadi Mirror",
        description="Front-surface specular metal mirror polished to optical perfection using a secret copper-tin alloy ratio without any glass.",
        rarity="Epic",
        power_attribute="+35% Specular Clarity & Optical Craft",
        icon_url="artifact://aranmula-mirror",
        lore="Protected as a Geographical Indication heritage secret by artisan families along the Pamba River in Kerala.",
        origin_region="Aranmula, Pathanamthitta, Kerala",
        era="18th Century CE",
        material="High-Tin Speculum Copper Alloy",
        realm_id=realm_chola.id,
        translations={
            "en": {
                "name": "Aranmula Kannadi Mirror",
                "description": "Front-surface specular metal mirror polished to optical perfection using a secret copper-tin alloy ratio without any glass.",
                "lore": "Protected as a Geographical Indication heritage secret by artisan families along the Pamba River in Kerala.",
                "power_attribute": "+35% Specular Clarity & Optical Craft",
                "origin_region": "Aranmula, Pathanamthitta, Kerala",
                "era": "18th Century CE",
                "material": "High-Tin Speculum Copper Alloy"
            },
            "te": {
                "name": "ఆరన్ముల కన్నాడి లోహ దర్పణం",
                "description": "గాజు లేకుండానే రహస్య రాగి-తగర లోహ మిశ్రమంతో అద్దంలా మెరుగుదిద్దబడిన శుద్ధ ప్రతిబింబ లోహ దర్పణం.",
                "lore": "కేరళలోని పంబా నదీ తీర కళాకారుల కుటుంబాలు తరతరాలుగా కాపాడుతున్న భౌగోళిక గుర్తింపు (GI) పొందిన కళాసంపద.",
                "power_attribute": "+35% దృష్టి స్పష్టత & లోహ కళా నైపుణ్యం",
                "origin_region": "ఆరన్ముల, కేరళ",
                "era": "18వ శతాబ్దం",
                "material": "తగరం-రాగి మిశ్రమ లోహం"
            },
            "hi": {
                "name": "आरनमुला कन्नाडी धातु दर्पण",
                "description": "बिना किसी कांच के, तांबे और टिन की गुप्त मिश्रधातु को चमकाकर बनाया गया पूर्ण प्रतिबिंबित धातु दर्पण।",
                "lore": "केरल की पंबा नदी के किनारे शिल्पकार परिवारों द्वारा पीढ़ियों से संरक्षित भौगोलिक संकेतक (GI) धरोहर।",
                "power_attribute": "+35% प्रकाशीय स्पष्टता और धातु शिल्प",
                "origin_region": "आरनमुला, केरल",
                "era": "18वीं शताब्दी",
                "material": "उच्च-टिन तांबा मिश्रधातु"
            }
        }
    )

    art_seal = Artifact(
        name="Indus Unicorn Steatite Seal",
        description="Intaglio-carved soapstone stamp bearing a mythical one-horned bovine motif and five undeciphered Indus Valley pictographs.",
        rarity="Legendary",
        power_attribute="+50% Ancient Epigraphy & Trade Insight",
        icon_url="artifact://indus-seal",
        lore="Excavated along the fortified citadel reservoirs of Dholavira, dating back to the Mature Harappan phase.",
        origin_region="Dholavira, Kutch, Gujarat",
        era="2400 BCE",
        material="Fired White Steatite (Soapstone)",
        realm_id=realm_rajputana.id,
        translations={
            "en": {
                "name": "Indus Unicorn Steatite Seal",
                "description": "Intaglio-carved soapstone stamp bearing a mythical one-horned bovine motif and five undeciphered Indus Valley pictographs.",
                "lore": "Excavated along the fortified citadel reservoirs of Dholavira, dating back to the Mature Harappan phase.",
                "power_attribute": "+50% Ancient Epigraphy & Trade Insight",
                "origin_region": "Dholavira, Kutch, Gujarat",
                "era": "2400 BCE",
                "material": "Fired White Steatite (Soapstone)"
            },
            "te": {
                "name": "సింధు నాగరికత ఏకశృంగ శిలా ముద్ర",
                "description": "ఏకశృంగ జంతువు మరియు ఐదు ప్రాచీన సింధు లిపి చిహ్నాలతో సబ్బురాయిపై చెక్కబడిన హరప్పా వాణిజ్య ముద్ర.",
                "lore": "గుజరాత్ లోని ధోలావీర కోట జలాశయాల వద్ద లభించిన పరిణత హరప్పా కాలపు అపురూప ఆధారం.",
                "power_attribute": "+50% ప్రాచీన లిపి & వాణిజ్య విజ్ఞానం",
                "origin_region": "ధోలావీర, కచ్, గుజరాత్",
                "era": "క్రీ.పూ. 2400",
                "material": "కాల్చిన తెల్ల సబ్బురాయి"
            },
            "hi": {
                "name": "सिंधु एकशृंगी सेलखड़ी मुहर",
                "description": "एकशृंगी पशु आकृति और पांच प्राचीन सिंधु लिपि संकेतों के साथ सेलखड़ी पत्थर पर तराशी गई व्यापारिक मुहर।",
                "lore": "गुजरात के धोलावीरा के किलेबंद जलाशयों के पास से प्राप्त परिपक्व हड़प्पा काल की दुर्लभ धरोहर।",
                "power_attribute": "+50% प्राचीन अभिलेख और व्यापार ज्ञान",
                "origin_region": "धोलावीरा, कच्छ, गुजरात",
                "era": "2400 ईसा पूर्व",
                "material": "पकी हुई सफेद सेलखड़ी (स्टीटाइट)"
            }
        }
    )

    art_patola = Artifact(
        name="Patan Double-Ikat Patola Fragment",
        description="Mathematically aligned resist-dyed silk textile where both warp and weft threads are individually dyed prior to weaving.",
        rarity="Epic",
        power_attribute="+35% Geometric Symmetry & Textile Logic",
        icon_url="artifact://patola-silk",
        lore="Woven by the Salvi community near Rani ki Vav with precision tolerances measured down to fractions of a millimeter.",
        origin_region="Patan, Gujarat",
        era="12th Century Tradition",
        material="Mulberry Silk & Natural Vegetal Dyes",
        realm_id=realm_rajputana.id,
        translations={
            "en": {
                "name": "Patan Double-Ikat Patola Fragment",
                "description": "Mathematically aligned resist-dyed silk textile where both warp and weft threads are individually dyed prior to weaving.",
                "lore": "Woven by the Salvi community near Rani ki Vav with precision tolerances measured down to fractions of a millimeter.",
                "power_attribute": "+35% Geometric Symmetry & Textile Logic",
                "origin_region": "Patan, Gujarat",
                "era": "12th Century Tradition",
                "material": "Mulberry Silk & Natural Vegetal Dyes"
            },
            "te": {
                "name": "పటాన్ డబుల్-ఇకత్ పటోలా పట్టు",
                "description": "నేతకు ముందే నిలువు, అడ్డు దారాలకు గణిత ఖచ్చితత్వంతో రంగులద్ది నేసే అరుదైన డబుల్-ఇకత్ పట్టు వస్త్రం.",
                "lore": "రాణీ కీ వావ్ సమీపంలోని సాల్వీ చేనేత కళాకారులు మిల్లీమీటర్ లోపు ఖచ్చితత్వంతో దీనిని నేస్తారు.",
                "power_attribute": "+35% జ్యామితీయ సమరూపత & వస్త్ర గణితం",
                "origin_region": "పటాన్, గుజరాత్",
                "era": "12వ శతాబ్దపు సంప్రదాయం",
                "material": "మల్బరీ పట్టు & సహజ వర్ణాలు"
            },
            "hi": {
                "name": "पाटन डबल-इकत पटोला रेशम",
                "description": "बुनाई से पहले ताने और बाने दोनों धागों को गणितीय सटीकता से रंगकर बुना गया दुर्लभ डबल-इकत रेशमी वस्त्र।",
                "lore": "रानी की वाव के पास साल्वी समुदाय द्वारा मिलीमीटर के अंशों तक सटीक माप के साथ बुना गया।",
                "power_attribute": "+35% ज्यामितीय समरूपता और वस्त्र तर्क",
                "origin_region": "पाटन, गुजरात",
                "era": "12वीं शताब्दी की परंपरा",
                "material": "शहतूत रेशम और प्राकृतिक वानस्पतिक रंग"
            }
        }
    )

    art_nalanda = Artifact(
        name="Nalanda Copper Plate Charter",
        description="Engraved royal grant etched in Brahmi-derived Siddham script documenting library endowments for Dharmaganja's nine-story Ratnasagara.",
        rarity="Epic",
        power_attribute="+40% Archival Scholarship & Paleography",
        icon_url="artifact://nalanda-plate",
        lore="Discovered among the monastic ruins of ancient Nalanda Mahavihara, a beacon for scholars across Asia.",
        origin_region="Nalanda, Bihar",
        era="7th–9th Century CE",
        material="Inscribed Hammered Copper Alloy",
        realm_id=realm_magadha.id,
        translations={
            "en": {
                "name": "Nalanda Copper Plate Charter",
                "description": "Engraved royal grant etched in Brahmi-derived Siddham script documenting library endowments for Dharmaganja's nine-story Ratnasagara.",
                "lore": "Discovered among the monastic ruins of ancient Nalanda Mahavihara, a beacon for scholars across Asia.",
                "power_attribute": "+40% Archival Scholarship & Paleography",
                "origin_region": "Nalanda, Bihar",
                "era": "7th–9th Century CE",
                "material": "Inscribed Hammered Copper Alloy"
            },
            "te": {
                "name": "నలంద తామ్ర శాసనం",
                "description": "ధర్మగంజ గ్రంథాలయంలోని తొమ్మిది అంతస్తుల రత్నసాగర భవనానికి ఇచ్చిన దానధర్మాలను తెలిపే సిద్ధం లిపి తామ్ర శాసనం.",
                "lore": "ఆసియా ఖండమంతటి పండితులకు జ్ఞానదీపికగా వెలిగిన ప్రాచీన నలంద మహావిహార అవశేషాల్లో లభించింది.",
                "power_attribute": "+40% ప్రాచీన గ్రంథాలయ & లిపి శాస్త్ర విజ్ఞానం",
                "origin_region": "నలంద, బీహార్",
                "era": "7–9వ శతాబ్దం",
                "material": "చెక్కబడిన రాగి పలక"
            },
            "hi": {
                "name": "नालंदा ताम्रपत्र अभिलेख",
                "description": "सिद्धम लिपि में उत्कीर्ण शाही दानपत्र, जिसमें धर्मगंज पुस्तकालय के नौ-मंजिला रत्नसागर के अनुदान का वर्णन है।",
                "lore": "संपूर्ण एशिया के विद्वानों के ज्ञान केंद्र प्राचीन नालंदा महाविहार के अवशेषों से प्राप्त।",
                "power_attribute": "+40% अभिलेखीय ज्ञान और पुरालिपि विज्ञान",
                "origin_region": "नालंदा, बिहार",
                "era": "7वीं–9वीं शताब्दी",
                "material": "उत्कीर्ण ताँबे की पट्टी"
            }
        }
    )

    art_sarnath = Artifact(
        name="Sarnath Dharmachakra Emblem",
        description="Miniature polished Chunar sandstone carving featuring the 24-spoked wheel of law beneath four royal lions.",
        rarity="Legendary",
        power_attribute="+50% Civic Wisdom & Mauryan Polish",
        icon_url="artifact://sarnath-emblem",
        lore="Inspired by Emperor Ashoka's monolithic pillar at Sarnath, exhibiting mirror-smooth Mauryan stone polishing.",
        origin_region="Sarnath, Varanasi, Uttar Pradesh",
        era="250 BCE",
        material="Mirror-Polished Chunar Sandstone",
        realm_id=realm_magadha.id,
        translations={
            "en": {
                "name": "Sarnath Dharmachakra Emblem",
                "description": "Miniature polished Chunar sandstone carving featuring the 24-spoked wheel of law beneath four royal lions.",
                "lore": "Inspired by Emperor Ashoka's monolithic pillar at Sarnath, exhibiting mirror-smooth Mauryan stone polishing.",
                "power_attribute": "+50% Civic Wisdom & Mauryan Polish",
                "origin_region": "Sarnath, Varanasi, Uttar Pradesh",
                "era": "250 BCE",
                "material": "Mirror-Polished Chunar Sandstone"
            },
            "te": {
                "name": "సారనాథ్ ధర్మచక్ర చిహ్నం",
                "description": "నాలుగు సింహాల క్రింద 24 ఆకుల ధర్మచక్రంతో చునార్ ఇసుకరాయిపై మౌర్య కాలపు అద్దం మెరుగుతో చెక్కిన ప్రతిమ.",
                "lore": "సారనాథ్ లోని అశోక చక్రవర్తి ఏకశిలా స్తంభం స్ఫూర్తితో రూపొందించబడిన జాతీయ వారసత్వ ప్రతీక.",
                "power_attribute": "+50% పౌర విజ్ఞానం & మౌర్య శిల్ప నైపుణ్యం",
                "origin_region": "సారనాథ్, వారణాసి, ఉత్తరప్రదేశ్",
                "era": "క్రీ.పూ. 250",
                "material": "మెరుగుదిద్దిన చునార్ ఇసుకరాయి"
            },
            "hi": {
                "name": "सारनाथ धर्मचक्र प्रतीक",
                "description": "चार सिंहों के नीचे 24 तीलियों वाले धर्मचक्र के साथ मौर्यकालीन दर्पण-चमक वाले चुनार बलुआ पत्थर की नक्काशी।",
                "lore": "सारनाथ में सम्राट अशोक के एकाश्म स्तंभ से प्रेरित, जिसमें अद्वितीय मौर्य पाषाण पॉलिश झलकती है।",
                "power_attribute": "+50% नागरिक प्रज्ञा और मौर्य शिल्प",
                "origin_region": "सारनाथ, वाराणसी, उत्तर प्रदेश",
                "era": "250 ईसा पूर्व",
                "material": "दर्पण-चमक युक्त चुनार बलुआ पत्थर"
            }
        }
    )

    art_konark = Artifact(
        name="Konark Solar Wheel Astrolabe",
        description="Precision bronze replica of a Konark Sun Temple chariot wheel with 8 major and 8 minor spokes calibrated as a solar chronometer.",
        rarity="Legendary",
        power_attribute="+55% Solar Chronometry & Celestial Alignment",
        icon_url="artifact://konark-wheel",
        lore="Engineered by Narasimhadeva I's royal architects in 1250 CE so a shadow cast across its hub tells time to the minute.",
        origin_region="Konark, Puri, Odisha",
        era="1250 CE",
        material="Khondalite Stone & Cast Bronze",
        realm_id=realm_kalinga.id,
        translations={
            "en": {
                "name": "Konark Solar Wheel Astrolabe",
                "description": "Precision bronze replica of a Konark Sun Temple chariot wheel with 8 major and 8 minor spokes calibrated as a solar chronometer.",
                "lore": "Engineered by Narasimhadeva I's royal architects in 1250 CE so a shadow cast across its hub tells time to the minute.",
                "power_attribute": "+55% Solar Chronometry & Celestial Alignment",
                "origin_region": "Konark, Puri, Odisha",
                "era": "1250 CE",
                "material": "Khondalite Stone & Cast Bronze"
            },
            "te": {
                "name": "కోణార్క్ సూర్య చక్ర ఖగోళ గడియారం",
                "description": "8 ప్రధాన, 8 ఉప ఆకులతో నిమిషాల ఖచ్చితత్వంతో సమయాన్ని కొలిచే కోణార్క్ సూర్య దేవాలయ రథ చక్ర ప్రతిరూపం.",
                "lore": "క్రీ.శ. 1250లో నరసింహదేవ-I ఆస్థాన శిల్పులు రూపొందించిన అద్భుత సౌర కాలగణన యంత్రం.",
                "power_attribute": "+55% సౌర కాలగణన & ఖగోళ సమన్వయం",
                "origin_region": "కోణార్క్, పూరి, ఒడిశా",
                "era": "క్రీ.శ. 1250",
                "material": "ఖోండలైట్ శిల & కాంస్యం"
            },
            "hi": {
                "name": "कोणार्क सूर्य चक्र खगोल यंत्र",
                "description": "8 प्रमुख और 8 उप-तीलियों वाला कोणार्क सूर्य मंदिर रथ चक्र का सटीक कांस्य मॉडल, जो सूर्य घड़ी की तरह सटीक समय बताता है।",
                "lore": "1250 ईस्वी में राजा नरसिंहदेव प्रथम के राजशिल्पियों द्वारा निर्मित अद्वितीय सौर कालमापक।",
                "power_attribute": "+55% सौर कालगणना और खगोलीय सटीकता",
                "origin_region": "कोणार्क, पुरी, ओडिशा",
                "era": "1250 ईस्वी",
                "material": "खोंडालाइट पाषाण और ढलवाँ कांस्य"
            }
        }
    )

    art_pattachitra = Artifact(
        name="Raghurajpur Pattachitra Scroll",
        description="Natural mineral-painted cloth panel glazed with tree resin, depicting ancient Kalinga Sadhaba merchant ships sailing to Bali.",
        rarity="Rare",
        power_attribute="+25% Maritime Cartography & Folk Art",
        icon_url="artifact://pattachitra-scroll",
        lore="Prepared with tamarind-seed paste and conch-shell white pigment by Chitrakar guilds of Odisha.",
        origin_region="Raghurajpur, Odisha",
        era="12th Century Tradition",
        material="Treated Cotton, Conch Pigment & Lacquer",
        realm_id=realm_kalinga.id,
        translations={
            "en": {
                "name": "Raghurajpur Pattachitra Scroll",
                "description": "Natural mineral-painted cloth panel glazed with tree resin, depicting ancient Kalinga Sadhaba merchant ships sailing to Bali.",
                "lore": "Prepared with tamarind-seed paste and conch-shell white pigment by Chitrakar guilds of Odisha.",
                "power_attribute": "+25% Maritime Cartography & Folk Art",
                "origin_region": "Raghurajpur, Odisha",
                "era": "12th Century Tradition",
                "material": "Treated Cotton, Conch Pigment & Lacquer"
            },
            "te": {
                "name": "రఘురాజ్ పూర్ పట్టచిత్ర లేఖనం",
                "description": "చింతగింజల జిగురు, శంఖు పొడి రంగులతో కళింగ సాధబ నావికుల సముద్ర యాత్రలను చిత్రీకరించిన సంప్రదాయ పటచిత్రం.",
                "lore": "ఒడిశా చిత్రకారుల శ్రేణి సహజ ఖనిజ వర్ణాలతో రూపొందించిన అపురూప జానపద కళా సంపద.",
                "power_attribute": "+25% సముద్ర పటచిత్రం & జానపద కళ",
                "origin_region": "రఘురాజ్ పూర్, ఒడిశా",
                "era": "12వ శతాబ్దపు సంప్రదాయం",
                "material": "నూలు వస్త్రం, శంఖు వర్ణం & లక్క"
            },
            "hi": {
                "name": "रघुराजपुर पट्टचित्र पट",
                "description": "इमली के बीज के लेप और शंख के चूर्ण से बने प्राकृतिक खनिज रंगों में कलिंग साधब नाविकों की समुद्री यात्रा का चित्रण।",
                "lore": "ओडिशा के चित्रकार शिल्पियों द्वारा वृक्ष राल की चमक के साथ तैयार पारंपरिक कला।",
                "power_attribute": "+25% समुद्री मानचित्रण और लोक कला",
                "origin_region": "रघुराजपुर, ओडिशा",
                "era": "12वीं शताब्दी की परंपरा",
                "material": "सूती पट, शंख वर्ण और लाख"
            }
        }
    )

    art_muga = Artifact(
        name="Ahom Royal Muga Tapestry",
        description="Naturally lustrous golden silk woven from wild Antheraea assamensis cocoons, gleaming brighter with every wash over centuries.",
        rarity="Epic",
        power_attribute="+40% Golden Bio-Fiber Resilience",
        icon_url="artifact://muga-silk",
        lore="Patronized by the Ahom Dynasty of Assam as the prized fabric of Sualkuchi master weavers.",
        origin_region="Sualkuchi, Kamrup, Assam",
        era="16th Century CE",
        material="Wild Golden Muga Silk",
        realm_id=realm_brahmaputra.id,
        translations={
            "en": {
                "name": "Ahom Royal Muga Tapestry",
                "description": "Naturally lustrous golden silk woven from wild Antheraea assamensis cocoons, gleaming brighter with every wash over centuries.",
                "lore": "Patronized by the Ahom Dynasty of Assam as the prized fabric of Sualkuchi master weavers.",
                "power_attribute": "+40% Golden Bio-Fiber Resilience",
                "origin_region": "Sualkuchi, Kamrup, Assam",
                "era": "16th Century CE",
                "material": "Wild Golden Muga Silk"
            },
            "te": {
                "name": "అహోం రాజ ముగా బంగారు పట్టు",
                "description": "ప్రకృతిసిద్ధమైన బంగారు మెరుపుతో కూడిన అస్సాం ప్రత్యేక ముగా పట్టు వస్త్రం. ఉతికిన కొద్దీ దీని కాంతి పెరుగుతుంది.",
                "lore": "అస్సాం అహోం రాజవంశం పోషించిన సువల్కుచి చేనేత కళాకారుల విశిష్ట జీవ-పట్టు సంపద.",
                "power_attribute": "+40% స్వర్ణ పట్టు ధృడత్వం & సహజ కాంతి",
                "origin_region": "సువల్కుచి, కామరూప్, అస్సాం",
                "era": "16వ శతాబ్దం",
                "material": "సహజ బంగారు ముగా పట్టు"
            },
            "hi": {
                "name": "अहोम शाही मूगा स्वर्ण रेशम",
                "description": "असम के विशेष कोसों से बुना प्राकृतिक सुनहरी चमक वाला मूगा रेशम, जिसकी आभा हर धुलाई के साथ बढ़ती है।",
                "lore": "असम के अहोम राजवंश द्वारा संरक्षित सुआलकुची के बुनकरों का गौरवशाली जैव-वस्त्र।",
                "power_attribute": "+40% स्वर्ण जैव-रेशम टिकाऊपन",
                "origin_region": "सुआलकुची, कामरूप, असम",
                "era": "16वीं शताब्दी",
                "material": "प्राकृतिक सुनहरा मूगा रेशम"
            }
        }
    )

    art_majuli = Artifact(
        name="Majuli Satra Mukha Mask",
        description="Lightweight split-bamboo and alluvial clay ceremonial mask crafted in the riverine Vaishnavite satras of Majuli Island.",
        rarity="Legendary",
        power_attribute="+55% Living Heritage & Ecological Harmony",
        icon_url="artifact://majuli-mask",
        lore="Combines bio-degradable bamboo latticework and natural earth pigments rooted in Srimanta Sankardev's 15th-century Bhaona tradition.",
        origin_region="Majuli River Island, Assam",
        era="15th Century Tradition",
        material="Split Bamboo, Kumhar Clay & Cowdung Binder",
        realm_id=realm_brahmaputra.id,
        translations={
            "en": {
                "name": "Majuli Satra Mukha Mask",
                "description": "Lightweight split-bamboo and alluvial clay ceremonial mask crafted in the riverine Vaishnavite satras of Majuli Island.",
                "lore": "Combines bio-degradable bamboo latticework and natural earth pigments rooted in Srimanta Sankardev's 15th-century Bhaona tradition.",
                "power_attribute": "+55% Living Heritage & Ecological Harmony",
                "origin_region": "Majuli River Island, Assam",
                "era": "15th Century Tradition",
                "material": "Split Bamboo, Kumhar Clay & Cowdung Binder"
            },
            "te": {
                "name": "మజులి సత్ర ముఖ కళా ముసుగు",
                "description": "మజులి నదీ ద్వీపంలోని సత్రాలలో వెదురు బద్దలు మరియు నదీ ఒండ్రు మట్టితో తయారు చేసిన తేలికపాటి నాట్య ముసుగు.",
                "lore": "15వ శతాబ్దపు శ్రీమంత శంకరదేవుని భావనా నాట్య సంప్రదాయంలో భాగమైన పర్యావరణ హిత కళాఖండం.",
                "power_attribute": "+55% సజీవ వారసత్వం & పర్యావరణ సామరస్యం",
                "origin_region": "మజులి నదీ ద్వీపం, అస్సాం",
                "era": "15వ శతాబ్దపు సంప్రదాయం",
                "material": "వెదురు చీలికలు & నదీ ఒండ్రు మట్టి"
            },
            "hi": {
                "name": "माजुली सत्र मुखा मुखौटा",
                "description": "माजुली नदी द्वीप के वैष्णव सत्रों में बाँस की खपच्चियों और जलोढ़ मिट्टी से निर्मित हल्का पारंपरिक नाट्य मुखौटा।",
                "lore": "15वीं शताब्दी में श्रीमंत शंकरदेव की भाओना परंपरा से जुड़ी पर्यावरण-अनुकूल शिल्पकला।",
                "power_attribute": "+55% जीवित धरोहर और पारिस्थितिक संतुलन",
                "origin_region": "माजुली नदी द्वीप, असम",
                "era": "15वीं शताब्दी की परंपरा",
                "material": "बाँस की पट्टियाँ और जलोढ़ मिट्टी"
            }
        }
    )

    db.add_all([
        art_ramappa, art_kalamkari,
        art_nataraja, art_kannadi,
        art_seal, art_patola,
        art_nalanda, art_sarnath,
        art_konark, art_pattachitra,
        art_muga, art_majuli
    ])
    db.flush()

    # ---------------------------------------------------------
    # 3. Twelve Pan-Indian Heritage Quests (2 per Realm)
    # ---------------------------------------------------------
    quests_data = [
        # Realm 1: Deccan
        Quest(
            realm_id=realm_deccan.id,
            title="Floating Bricks of Ramappa Temple",
            description="Investigate how Kakatiya engineers blended porous clay, sawdust, and botanical binders to reduce roof dead-load over the sandbox foundation.",
            objectives="1. Measure buoyant density below 1.0 g/cm3\n2. Inspect sandbox seismic isolation layer\n3. Reconstruct sandbox-pillar load distribution",
            xp_reward=180,
            difficulty="Easy",
            order_index=1,
            artifact_id=art_ramappa.id,
            translations={
                "en": {
                    "title": "Floating Bricks of Ramappa Temple",
                    "description": "Investigate how Kakatiya engineers blended porous clay, sawdust, and botanical binders to reduce roof dead-load over the sandbox foundation.",
                    "objectives": "1. Measure buoyant density below 1.0 g/cm3\n2. Inspect sandbox seismic isolation layer\n3. Reconstruct sandbox-pillar load distribution"
                },
                "te": {
                    "title": "రామప్ప ఆలయ తేలియాడే ఇటుకల రహస్యం",
                    "description": "కాకతీయ ఇంజనీర్లు ఇసుక పునాది పైకప్పు భారాన్ని తగ్గించేందుకు తేలియాడే ఇటుకలను ఎలా నిర్మించారో పరిశోధించండి.",
                    "objectives": "1. 1.0 g/cm3 కంటే తక్కువ సాంద్రతను కొలవండి\n2. సాండ్‌బాక్స్ భూకంప నిరోధక పునాదిని పరిశీలించండి\n3. స్తంభాల భార విభజనను విశ్లేషించండి"
                },
                "hi": {
                    "title": "रामप्पा मंदिर की तैरती ईंटों का विज्ञान",
                    "description": "काकतीय अभियंताओं ने सैंडबॉक्स नींव पर छत का भार कम करने हेतु छिद्रयुक्त तैरती ईंटें कैसे बनाईं, इसका अध्ययन करें।",
                    "objectives": "1. 1.0 g/cm3 से कम घनत्व की जांच करें\n2. भूकंपरोधी सैंडबॉक्स नींव का निरीक्षण करें\n3. स्तंभ भार वितरण का मॉडल बनाएं"
                }
            }
        ),
        Quest(
            realm_id=realm_deccan.id,
            title="Natural Mordant Alchemy of Srikalahasti",
            description="Trace the 23-step natural dyeing workflow used in Srikalahasti Kalamkari scrolls using buffalo milk, myrobalan, and fermented iron.",
            objectives="1. Mix myrobalan tannin primer\n2. Draw crisp lines with jaggery-iron ink\n3. Seal crimson madder root mordants",
            xp_reward=260,
            difficulty="Medium",
            order_index=2,
            artifact_id=art_kalamkari.id,
            translations={
                "en": {
                    "title": "Natural Mordant Alchemy of Srikalahasti",
                    "description": "Trace the 23-step natural dyeing workflow used in Srikalahasti Kalamkari scrolls using buffalo milk, myrobalan, and fermented iron.",
                    "objectives": "1. Mix myrobalan tannin primer\n2. Draw crisp lines with jaggery-iron ink\n3. Seal crimson madder root mordants"
                },
                "te": {
                    "title": "శ్రీకాళహస్తి కలంకారీ సహజ వర్ణ రసాయనం",
                    "description": "గేదె పాలు, కరక్కాయ మరియు పులియబెట్టిన ఇనుప రసాయనంతో 23 దశల కలంకారీ చిత్రకళా విధానాన్ని అన్వేషించండి.",
                    "objectives": "1. కరక్కాయ టానిన్ ద్రావణాన్ని సిద్ధం చేయండి\n2. బెల్లం-ఇనుము సిరాతో రేఖాచిత్రాలు గీయండి\n3. మంజిష్ట వేరుతో ఎరుపు రంగును స్థిరపరచండి"
                },
                "hi": {
                    "title": "श्रीकालहस्ती कलमकारी की प्राकृतिक रंगाई",
                    "description": "भैंस के दूध, हरड़ और किण्वित लोहे के उपयोग से श्रीकालहस्ती कलमकारी की 23-चरणीय प्राकृतिक रंगाई प्रक्रिया का अध्ययन करें।",
                    "objectives": "1. हरड़ टैनिन प्राइमर तैयार करें\n2. गुड़-लोहे की स्याही से रेखाचित्र बनाएं\n3. मंजीठ जड़ से लाल रंग पक्का करें"
                }
            }
        ),
        # Realm 2: Chola
        Quest(
            realm_id=realm_chola.id,
            title="Cire Perdue Lost-Wax Bronze Casting",
            description="Master the ancient Swamimalai sthapathi method of sculpting beeswax models, clay molds, and pouring molten Panchaloha.",
            objectives="1. Sculpt beeswax archetype\n2. Layer alluvial Cauvery clay shells\n3. Execute molten bronze pour",
            xp_reward=220,
            difficulty="Easy",
            order_index=1,
            artifact_id=art_nataraja.id,
            translations={
                "en": {
                    "title": "Cire Perdue Lost-Wax Bronze Casting",
                    "description": "Master the ancient Swamimalai sthapathi method of sculpting beeswax models, clay molds, and pouring molten Panchaloha.",
                    "objectives": "1. Sculpt beeswax archetype\n2. Layer alluvial Cauvery clay shells\n3. Execute molten bronze pour"
                },
                "te": {
                    "title": "స్వామిమలై మైనపు పోత కాంస్య శిల్పవిద్య",
                    "description": "తేనెమైనం నమూనాలు, కావేరీ మట్టి అచ్చులు మరియు పంచలోహ ద్రవాన్ని పోసి చోళ కాంస్య శిల్పాలు చేసే విధానాన్ని నేర్చుకోండి.",
                    "objectives": "1. తేనెమైనం నమూనాను చెక్కండి\n2. కావేరీ ఒండ్రు మట్టితో పొరలు వేయండి\n3. కరిగిన కాంస్యాన్ని అచ్చులో పోయండి"
                },
                "hi": {
                    "title": "लुप्त-मोम (लॉस्ट-वैक्स) चोल कांस्य ढलाई",
                    "description": "स्वामीमलाई स्थपतियों की मधुमक्खी मोम, कावेरी मिट्टी के सांचों और पंचलोहा धातु ढलाई की प्राचीन विधि में दक्षता प्राप्त करें।",
                    "objectives": "1. मोम की प्रतिकृति तराशें\n2. कावेरी मिट्टी की परतें चढ़ाएं\n3. पिघली हुई पंचलोहा धातु की ढलाई करें"
                }
            }
        ),
        Quest(
            realm_id=realm_chola.id,
            title="Metallurgy of the Aranmula Mirror",
            description="Discover the exact copper-to-tin eutectic speculum ratio that eliminates glass refraction to create zero-distortion reflection.",
            objectives="1. Balance high-tin copper melt\n2. Polish alloy plate with velvet and oil\n3. Verify single-plane reflection",
            xp_reward=310,
            difficulty="Medium",
            order_index=2,
            artifact_id=art_kannadi.id,
            translations={
                "en": {
                    "title": "Metallurgy of the Aranmula Mirror",
                    "description": "Discover the exact copper-to-tin eutectic speculum ratio that eliminates glass refraction to create zero-distortion reflection.",
                    "objectives": "1. Balance high-tin copper melt\n2. Polish alloy plate with velvet and oil\n3. Verify single-plane reflection"
                },
                "te": {
                    "title": "ఆరన్ముల కన్నాడి లోహ దర్పణ రహస్యం",
                    "description": "వక్రీభవనం లేని స్పష్టమైన ప్రతిబింబం కోసం రాగి-తగర మిశ్రమ నిష్పత్తిని మరియు మెరుగుదిద్దే విధానాన్ని కనుగొనండి.",
                    "objectives": "1. రాగి-తగర లోహ నిష్పత్తిని సమతుల్యం చేయండి\n2. నూనె, వెల్వెట్ వస్త్రంతో అద్దాన్ని మెరుగుదిద్దండి\n3. దోషరహిత ప్రతిబింబాన్ని పరీక్షించండి"
                },
                "hi": {
                    "title": "आरनमुला कन्नाडी दर्पण का धातुकर्म",
                    "description": "बिना कांच के अपवर्तन के सटीक प्रतिबिंब बनाने वाले तांबा-टिन मिश्रधातु के संतुलन और पॉलिशिंग रहस्य को जानें।",
                    "objectives": "1. तांबा और टिन का सटीक अनुपात मिलाएं\n2. मखमल और तेल से धातु को चमकाएं\n3. एकल-सतह प्रतिबिंब का परीक्षण करें"
                }
            }
        ),
        # Realm 3: Rajputana
        Quest(
            realm_id=realm_rajputana.id,
            title="Harappan Hydraulic Grid of Dholavira",
            description="Map the interconnected monsoon check-dams, rock-cut reservoirs, and tiered drainage channels of the ancient Harappan metropolis.",
            objectives="1. Trace East & South cascade reservoirs\n2. Calculate annual monsoon storage yield\n3. Decode signboard script placement",
            xp_reward=340,
            difficulty="Medium",
            order_index=1,
            artifact_id=art_seal.id,
            translations={
                "en": {
                    "title": "Harappan Hydraulic Grid of Dholavira",
                    "description": "Map the interconnected monsoon check-dams, rock-cut reservoirs, and tiered drainage channels of the ancient Harappan metropolis.",
                    "objectives": "1. Trace East & South cascade reservoirs\n2. Calculate annual monsoon storage yield\n3. Decode signboard script placement"
                },
                "te": {
                    "title": "ధోలావీర హరప్పా జల నిర్వహణ వ్యవస్థ",
                    "description": "ప్రాచీన ధోలావీర నగరంలోని వర్షపు నీటి చెక్-డ్యామ్లు, రాతి జలాశయాలు మరియు భూగర్భ కాలువలను మ్యాప్ చేయండి.",
                    "objectives": "1. తూర్పు & దక్షిణ జలాశయ గొలుసులను గుర్తించండి\n2. వర్షపు నీటి నిల్వ సామర్థ్యాన్ని లెక్కించండి\n3. ప్రవేశ ద్వార శిలాఫలక చిహ్నాలను పరిశీలించండి"
                },
                "hi": {
                    "title": "धोलावीरा की हड़प्पा जल प्रणाली",
                    "description": "प्राचीन धोलावीरा नगर के आपस में जुड़े मानसून बांधों, चट्टानी जलाशयों और जल निकासी नालों का मानचित्रण करें।",
                    "objectives": "1. पूर्वी और दक्षिणी जलाशयों की श्रृंखला जोड़ें\n2. वार्षिक जल संचयन क्षमता की गणना करें\n3. प्रवेश द्वार अभिलेख की स्थिति का विश्लेषण करें"
                }
            }
        ),
        Quest(
            realm_id=realm_rajputana.id,
            title="Algorithmic Symmetry of Patan Patola",
            description="Model the combinatoric pre-dyeing knots across warp and weft grids before a single shuttle pass is woven in Patan.",
            objectives="1. Map resist-knot coordinates\n2. Align 60-inch warp tension\n3. Verify reversible double-ikat pattern",
            xp_reward=420,
            difficulty="Hard",
            order_index=2,
            artifact_id=art_patola.id,
            translations={
                "en": {
                    "title": "Algorithmic Symmetry of Patan Patola",
                    "description": "Model the combinatoric pre-dyeing knots across warp and weft grids before a single shuttle pass is woven in Patan.",
                    "objectives": "1. Map resist-knot coordinates\n2. Align 60-inch warp tension\n3. Verify reversible double-ikat pattern"
                },
                "te": {
                    "title": "పటాన్ పటోలా డబుల్-ఇకత్ జ్యామితి",
                    "description": "నేత ప్రారంభించే ముందే నిలువు, అడ్డు దారాల ముడులను గణిత సమరూపతతో ఎలా అమర్చుతారో నమూనా తయారు చేయండి.",
                    "objectives": "1. రెసిస్ట్-నాట్ స్థానాలను మ్యాప్ చేయండి\n2. 60-అంగుళాల పడుగు బిగుతును సరిచేయండి\n3. రెండు వైపులా ఒకేలా ఉండే నమూనాను నిర్ధారించండి"
                },
                "hi": {
                    "title": "पाटन पटोला की एल्गोरिदमिक समरूपता",
                    "description": "बुनाई से पहले ताने और बाने के धागों पर बांधी जाने वाली रंगाई गांठों के गणितीय ग्रिड का मॉडल तैयार करें।",
                    "objectives": "1. अवरोधक गांठों के निर्देशांक तय करें\n2. 60-इंच ताने का तनाव संतुलित करें\n3. दोनों ओर समान पैटर्न की पुष्टि करें"
                }
            }
        ),
        # Realm 4: Magadha
        Quest(
            realm_id=realm_magadha.id,
            title="Archives of Nalanda Ratnasagara",
            description="Catalog palm-leaf manuscripts and reconstruct the interdisciplinary curriculum of logic, astronomy, and medicine at Nalanda.",
            objectives="1. Index Ratnadadhi & Ratnasagara halls\n2. Preserve birch-bark astronomical folios\n3. Translate Siddham charter inscriptions",
            xp_reward=380,
            difficulty="Medium",
            order_index=1,
            artifact_id=art_nalanda.id,
            translations={
                "en": {
                    "title": "Archives of Nalanda Ratnasagara",
                    "description": "Catalog palm-leaf manuscripts and reconstruct the interdisciplinary curriculum of logic, astronomy, and medicine at Nalanda.",
                    "objectives": "1. Index Ratnadadhi & Ratnasagara halls\n2. Preserve birch-bark astronomical folios\n3. Translate Siddham charter inscriptions"
                },
                "te": {
                    "title": "నలంద రత్నసాగర గ్రంథాలయ పరిశోధన",
                    "description": "తాళపత్ర గ్రంథాలను వర్గీకరించి నలంద విశ్వవిద్యాలయంలోని తర్కం, ఖగోళశాస్త్రం మరియు వైద్య పాఠ్యప్రణాళికను పునర్నిర్మించండి.",
                    "objectives": "1. రత్నదధి & రత్నసాగర మందిరాలను సూచీకరించండి\n2. భూర్జపత్ర ఖగోళ గ్రంథాలను సంరక్షించండి\n3. సిద్ధం లిపి శాసనాలను అనువదించండి"
                },
                "hi": {
                    "title": "नालंदा रत्नसागर पुस्तकालय अभिलेख",
                    "description": "ताड़पत्र पांडुलिपियों को सूचीबद्ध करें और नालंदा के तर्कशास्त्र, खगोल विज्ञान व चिकित्सा पाठ्यक्रम का पुनर्निर्माण करें।",
                    "objectives": "1. रत्नदधि और रत्नसागर कक्षों को वर्गीकृत करें\n2. भोजपत्र खगोलीय ग्रंथों को सुरक्षित करें\n3. सिद्धम लिपि अभिलेखों का अनुवाद करें"
                }
            }
        ),
        Quest(
            realm_id=realm_magadha.id,
            title="Zero, Sine Tables & Mauryan Stone Craft",
            description="Verify Aryabhata's half-chord sine interpolation and inspect the sub-micron polishing physics of Ashokan Chunar sandstone pillars.",
            objectives="1. Compute Aryabhata ardha-jya table\n2. Measure Mauryan surface gloss\n3. Align Sarnath Lion Capital wheel",
            xp_reward=520,
            difficulty="Hard",
            order_index=2,
            artifact_id=art_sarnath.id,
            translations={
                "en": {
                    "title": "Zero, Sine Tables & Mauryan Stone Craft",
                    "description": "Verify Aryabhata's half-chord sine interpolation and inspect the sub-micron polishing physics of Ashokan Chunar sandstone pillars.",
                    "objectives": "1. Compute Aryabhata ardha-jya table\n2. Measure Mauryan surface gloss\n3. Align Sarnath Lion Capital wheel"
                },
                "te": {
                    "title": "ఆర్యభట్టుని త్రికోణమితి & మౌర్య శిలా మెరుగు",
                    "description": "ఆర్యభట్టుని అర్ధ-జ్యా (సైన్) పట్టికలను గణించి సారనాథ్ అశోక స్తంభం యొక్క అద్భుత అద్దం మెరుగును పరిశోధించండి.",
                    "objectives": "1. ఆర్యభట్టుని అర్ధ-జ్యా పట్టికను లెక్కించండి\n2. మౌర్య రాయి మెరుగుదలను అంచనా వేయండి\n3. సారనాథ్ ధర్మచక్రాన్ని అమర్చండి"
                },
                "hi": {
                    "title": "आर्यभट की ज्या तालिका और मौर्य पाषाण कला",
                    "description": "आर्यभट के अर्ध-ज्या त्रिकोणमिति सिद्धांत को सत्यापित करें और सारनाथ अशोक स्तंभ की दर्पण-पॉलिश का अध्ययन करें।",
                    "objectives": "1. आर्यभट की अर्ध-ज्या तालिका की गणना करें\n2. मौर्य सतह चमक का मापन करें\n3. सारनाथ धर्मचक्र का संरेखण करें"
                }
            }
        ),
        # Realm 5: Kalinga
        Quest(
            realm_id=realm_kalinga.id,
            title="Sundial Wheels of Konark Chariot",
            description="Calibrate the shadow angle cast by a central gnomon across the 8 major spokes and 60 perimeter beads of Konark's Sun Wheel.",
            objectives="1. Track equinox sunrise alignment\n2. Read 3-hour major spoke intervals\n3. Compute 1.5-minute bead precision",
            xp_reward=500,
            difficulty="Hard",
            order_index=1,
            artifact_id=art_konark.id,
            translations={
                "en": {
                    "title": "Sundial Wheels of Konark Chariot",
                    "description": "Calibrate the shadow angle cast by a central gnomon across the 8 major spokes and 60 perimeter beads of Konark's Sun Wheel.",
                    "objectives": "1. Track equinox sunrise alignment\n2. Read 3-hour major spoke intervals\n3. Compute 1.5-minute bead precision"
                },
                "te": {
                    "title": "కోణార్క్ రథ చక్రాల సూర్య గడియారం",
                    "description": "కోణార్క్ సూర్య చక్రంలోని 8 ప్రధాన ఆకులు మరియు అంచు పూసలపై పడే నీడ కోణాన్ని ఉపయోగించి సమయాన్ని ఖచ్చితంగా లెక్కించండి.",
                    "objectives": "1. విషువత్తు సూర్యోదయ కోణాన్ని ట్రాక్ చేయండి\n2. 3 గంటల ఆకు విరామాలను చదవండి\n3. 1.5 నిమిషాల ఖచ్చితత్వాన్ని లెక్కించండి"
                },
                "hi": {
                    "title": "कोणार्क रथ के सूर्य घड़ी चक्र",
                    "description": "कोणार्क सूर्य चक्र की 8 मुख्य तीलियों और परिधि मनकों पर पड़ने वाली छाया से समय मापन का अंशांकन करें।",
                    "objectives": "1. विषुव सूर्योदय संरेखण का पता लगाएं\n2. 3-घंटे के तीली अंतराल पढ़ें\n3. 1.5-मिनट सटीकता की गणना करें"
                }
            }
        ),
        Quest(
            realm_id=realm_kalinga.id,
            title="Maritime Voyages of Kalinga Sadhabas",
            description="Chart seasonal monsoon trade winds from Chilika and Tamralipti to Bali and Java as illustrated on traditional Pattachitra scrolls.",
            objectives="1. Plot Kartik Purnima departure winds\n2. Prepare tamarind-gum patti canvas\n3. Illustrate coastal navigation landmarks",
            xp_reward=580,
            difficulty="Hard",
            order_index=2,
            artifact_id=art_pattachitra.id,
            translations={
                "en": {
                    "title": "Maritime Voyages of Kalinga Sadhabas",
                    "description": "Chart seasonal monsoon trade winds from Chilika and Tamralipti to Bali and Java as illustrated on traditional Pattachitra scrolls.",
                    "objectives": "1. Plot Kartik Purnima departure winds\n2. Prepare tamarind-gum patti canvas\n3. Illustrate coastal navigation landmarks"
                },
                "te": {
                    "title": "కళింగ సాధబ నావికుల సముద్ర యాత్రలు",
                    "description": "చిల్కా మరియు తామ్రలిప్తి రేవుల నుండి బాలి, జావా ద్వీపాలకు రుతుపవన గాలుల ఆధారంగా సాగిన వాణిజ్య మార్గాలను పట్టచిత్రంలో రూపొందించండి.",
                    "objectives": "1. కార్తీక పూర్ణిమ ప్రయాణ పవనాలను గీయండి\n2. చింతగింజల జిగురుతో వస్త్ర పట్టికను సిద్ధం చేయండి\n3. తీరప్రాంత మార్గదర్శక గుర్తులను చిత్రించండి"
                },
                "hi": {
                    "title": "कलिंग साधब नाविकों की समुद्री यात्राएं",
                    "description": "पट्टचित्र पट पर दर्शाए गए चिल्का और ताम्रलिप्ति से बाली व जावा तक मानसूनी व्यापारिक समुद्री मार्गों का मानचित्रण करें।",
                    "objectives": "1. कार्तिक पूर्णिमा प्रस्थान पवन मार्ग बनाएं\n2. इमली गोंद से पट्टी कैनवास तैयार करें\n3. तटीय नौवहन चिह्नों का चित्रण करें"
                }
            }
        ),
        # Realm 6: Brahmaputra
        Quest(
            realm_id=realm_brahmaputra.id,
            title="Bio-Engineering Living Root Bridges",
            description="Study how Khasi and Jaintia communities weave Ficus elastica aerial roots across hollowed betel-nut guides to span torrential rivers.",
            objectives="1. Guide primary Ficus aerial tendrils\n2. Reinforce lateral tension over 15 years\n3. Test multi-ton flood resilience",
            xp_reward=640,
            difficulty="Hard",
            order_index=1,
            artifact_id=art_muga.id,
            translations={
                "en": {
                    "title": "Bio-Engineering Living Root Bridges",
                    "description": "Study how Khasi and Jaintia communities weave Ficus elastica aerial roots across hollowed betel-nut guides to span torrential rivers.",
                    "objectives": "1. Guide primary Ficus aerial tendrils\n2. Reinforce lateral tension over 15 years\n3. Test multi-ton flood resilience"
                },
                "te": {
                    "title": "సజీవ వృక్ష వేర్ల వంతెనల జీవ-ఇంజనీరింగ్",
                    "description": "ఖాసీ మరియు జైంతియా తెగల వారు పోక చెట్టు కాండాల సహాయంతో రబ్బరు చెట్టు వేర్లను నదులపై బలమైన వంతెనలుగా ఎలా అల్లుతారో అధ్యయనం చేయండి.",
                    "objectives": "1. ప్రధాన ఫైకస్ గాలి వేర్లను మార్గనిర్దేశం చేయండి\n2. పార్శ్వ తన్యతను బలోపేతం చేయండి\n3. వరద నీటి తట్టుకునే శక్తిని పరీక్షించండి"
                },
                "hi": {
                    "title": "जीवित जड़ सेतु की जैव-अभियांत्रिकी",
                    "description": "खासी और जयंतिया समुदाय द्वारा सुपारी के तने के सहारे फिकस वृक्ष की जड़ों को नदियों के ऊपर मजबूत पुल में बुनने की कला को समझें।",
                    "objectives": "1. मुख्य जड़ तंतुओं को दिशा दें\n2. पार्श्व तनाव को सुदृढ़ करें\n3. बाढ़ प्रतिरोध क्षमता का परीक्षण करें"
                }
            }
        ),
        Quest(
            realm_id=realm_brahmaputra.id,
            title="Ecological Mask Craft of Majuli Island",
            description="Assemble split-bamboo lattices coated in Majuli riverbed clay to preserve the living Bhaona theater tradition of Assam.",
            objectives="1. Weave hexagonal bamboo frame\n2. Coat Kumarimati alluvial clay layers\n3. Paint mineral earth pigments",
            xp_reward=750,
            difficulty="Legendary",
            order_index=2,
            artifact_id=art_majuli.id,
            translations={
                "en": {
                    "title": "Ecological Mask Craft of Majuli Island",
                    "description": "Assemble split-bamboo lattices coated in Majuli riverbed clay to preserve the living Bhaona theater tradition of Assam.",
                    "objectives": "1. Weave hexagonal bamboo frame\n2. Coat Kumarimati alluvial clay layers\n3. Paint mineral earth pigments"
                },
                "te": {
                    "title": "మజులి ద్వీప పర్యావరణ ముఖాభినయ ముసుగులు",
                    "description": "అస్సాం భావనా నాట్య సంప్రదాయాన్ని కాపాడేందుకు వెదురు చీలికలు మరియు మజులి నదీ మట్టితో ముఖాభినయ ముసుగులను రూపొందించండి.",
                    "objectives": "1. షడ్భుజ వెదురు చట్రాన్ని అల్లండి\n2. కుమారిమట్టి ఒండ్రు పొరలను పూయండి\n3. సహజ ఖనిజ రంగులతో అలంకరించండి"
                },
                "hi": {
                    "title": "माजुली द्वीप की पारिस्थितिक मुखौटा कला",
                    "description": "असम की जीवित भाओना नाट्य परंपरा को सहेजने हेतु बाँस और माजुली की जलोढ़ मिट्टी से मुखौटे तैयार करें।",
                    "objectives": "1. षट्कोणीय बाँस ढांचा बुनें\n2. कुमारीमाटी जलोढ़ मिट्टी की परत लगाएं\n3. प्राकृतिक खनिज रंगों से चित्रकारी करें"
                }
            }
        ),
    ]

    db.add_all(quests_data)
    db.flush()

    # ---------------------------------------------------------
    # 4. Six Pan-Indian Explorers
    # ---------------------------------------------------------
    e_ananya = Explorer(
        name="Ananya Reddy",
        email="ananya.reddy@bharatexplore.in",
        title="Kakatiya Heritage Fellow",
        avatar_url="explorer://ananya",
        level=7,
        xp=3120,
        smriti_shards=640,
        home_state="Telangana",
        bio="Architecture student documenting Deccan stepwells, Kakatiya vaults, and living Kalamkari ateliers."
    )
    e_aarav = Explorer(
        name="Aarav Sharma",
        email="aarav.sharma@bharatexplore.in",
        title="Astronomical Chronometrist",
        avatar_url="explorer://aarav",
        level=6,
        xp=2690,
        smriti_shards=520,
        home_state="Rajasthan",
        bio="Physics undergraduate studying Jantar Mantar sundials, Harappan reservoirs, and Konark solar geometry."
    )
    e_meera = Explorer(
        name="Meera Krishnan",
        email="meera.krishnan@bharatexplore.in",
        title="Metallurgy Guild Scholar",
        avatar_url="explorer://meera",
        level=5,
        xp=2180,
        smriti_shards=420,
        home_state="Tamil Nadu",
        bio="Materials engineering researcher exploring Panchaloha lost-wax casting and Aranmula mirror alloys."
    )
    e_kabir = Explorer(
        name="Kabir Sen",
        email="kabir.sen@bharatexplore.in",
        title="Maritime Cartographer",
        avatar_url="explorer://kabir",
        level=4,
        xp=1640,
        smriti_shards=310,
        home_state="West Bengal",
        bio="History enthusiast charting ancient Kalinga maritime trade routes and Bishnupur terracotta motifs."
    )
    e_diya = Explorer(
        name="Diya Borah",
        email="diya.borah@bharatexplore.in",
        title="Bio-Heritage Innovator",
        avatar_url="explorer://diya",
        level=4,
        xp=1520,
        smriti_shards=290,
        home_state="Assam",
        bio="Civil engineering student inspired by Meghalaya's living root bridges and Majuli island eco-crafts."
    )
    e_rohan = Explorer(
        name="Rohan Deshmukh",
        email="rohan.deshmukh@bharatexplore.in",
        title="Apprentice Epigraphist",
        avatar_url="explorer://rohan",
        level=2,
        xp=680,
        smriti_shards=130,
        home_state="Maharashtra",
        bio="First-year heritage explorer beginning his Pan-Indian journey across ancient universities and forts."
    )

    db.add_all([e_ananya, e_aarav, e_meera, e_kabir, e_diya, e_rohan])
    db.flush()

    # ---------------------------------------------------------
    # 5. Explorer Progress Records
    # ---------------------------------------------------------
    now_utc = datetime.now(timezone.utc)
    q = quests_data

    progress_records = [
        # Ananya: completed 5 quests, 1 in progress
        ExplorerProgress(explorer_id=e_ananya.id, quest_id=q[0].id, status="COMPLETED", score=98, completed_at=now_utc, notes="Verified porous clay density and sandbox acoustic resonance."),
        ExplorerProgress(explorer_id=e_ananya.id, quest_id=q[1].id, status="COMPLETED", score=96, completed_at=now_utc, notes="Completed 23-stage Srikalahasti botanical mordant mapping."),
        ExplorerProgress(explorer_id=e_ananya.id, quest_id=q[2].id, status="COMPLETED", score=95, completed_at=now_utc, notes="Documented Swamimalai beeswax casting tolerances."),
        ExplorerProgress(explorer_id=e_ananya.id, quest_id=q[4].id, status="COMPLETED", score=92, completed_at=now_utc, notes="Analyzed Dholavira cascading stone reservoir gates."),
        ExplorerProgress(explorer_id=e_ananya.id, quest_id=q[8].id, status="COMPLETED", score=99, completed_at=now_utc, notes="Calibrated Konark Sun Wheel spokes to 90-second precision."),
        ExplorerProgress(explorer_id=e_ananya.id, quest_id=q[11].id, status="IN_PROGRESS", score=65, notes="Studying Kumhar clay layering in Majuli satras."),

        # Aarav: completed 4 quests, 1 in progress
        ExplorerProgress(explorer_id=e_aarav.id, quest_id=q[4].id, status="COMPLETED", score=97, completed_at=now_utc, notes="Mapped Harappan check-dam flow rates."),
        ExplorerProgress(explorer_id=e_aarav.id, quest_id=q[5].id, status="COMPLETED", score=94, completed_at=now_utc, notes="Simulated double-ikat mathematical warp offsets."),
        ExplorerProgress(explorer_id=e_aarav.id, quest_id=q[7].id, status="COMPLETED", score=99, completed_at=now_utc, notes="Verified Aryabhata ardha-jya trigonometric increments."),
        ExplorerProgress(explorer_id=e_aarav.id, quest_id=q[8].id, status="COMPLETED", score=96, completed_at=now_utc, notes="Recorded Konark gnomon shadow trajectories."),
        ExplorerProgress(explorer_id=e_aarav.id, quest_id=q[6].id, status="IN_PROGRESS", score=70, notes="Cataloging Ratnasagara architectural archives."),

        # Meera: completed 3 quests
        ExplorerProgress(explorer_id=e_meera.id, quest_id=q[0].id, status="COMPLETED", score=91, completed_at=now_utc, notes="Measured Ramappa brick thermal insulation."),
        ExplorerProgress(explorer_id=e_meera.id, quest_id=q[2].id, status="COMPLETED", score=98, completed_at=now_utc, notes="Analyzed Panchaloha copper-tin-gold phase balance."),
        ExplorerProgress(explorer_id=e_meera.id, quest_id=q[3].id, status="COMPLETED", score=97, completed_at=now_utc, notes="Validated Aranmula speculum optical reflectivity."),

        # Kabir: completed 2 quests, 1 in progress
        ExplorerProgress(explorer_id=e_kabir.id, quest_id=q[6].id, status="COMPLETED", score=95, completed_at=now_utc, notes="Indexed Siddham script monastic charters."),
        ExplorerProgress(explorer_id=e_kabir.id, quest_id=q[9].id, status="COMPLETED", score=93, completed_at=now_utc, notes="Mapped ancient Kalinga maritime monsoon corridors."),
        ExplorerProgress(explorer_id=e_kabir.id, quest_id=q[8].id, status="IN_PROGRESS", score=55, notes="Cross-referencing Konark solar calendar markings."),

        # Diya: completed 1 quest, 1 in progress
        ExplorerProgress(explorer_id=e_diya.id, quest_id=q[10].id, status="COMPLETED", score=98, completed_at=now_utc, notes="Calculated Ficus elastica tensile root bridge load distribution."),
        ExplorerProgress(explorer_id=e_diya.id, quest_id=q[11].id, status="IN_PROGRESS", score=80, notes="Shaping hexagonal bamboo mask frame."),

        # Rohan: completed 1 quest, 1 in progress
        ExplorerProgress(explorer_id=e_rohan.id, quest_id=q[0].id, status="COMPLETED", score=90, completed_at=now_utc, notes="First heritage quest completed in Deccan realm!"),
        ExplorerProgress(explorer_id=e_rohan.id, quest_id=q[2].id, status="IN_PROGRESS", score=40, notes="Inspecting Thanjavur Chola bronze specimens."),
    ]

    db.add_all(progress_records)
    db.commit()

    logger.info(
        "Successfully seeded Pan-Indian database with %d realms, %d artifacts, %d quests, %d explorers, and %d progress records.",
        db.query(Realm).count(), db.query(Artifact).count(), db.query(Quest).count(),
        db.query(Explorer).count(), db.query(ExplorerProgress).count()
    )

    return {
        "status": "success",
        "message": "Pan-Indian Heritage database seeded successfully.",
        "counts": {
            "realms": db.query(Realm).count(),
            "artifacts": db.query(Artifact).count(),
            "quests": db.query(Quest).count(),
            "explorers": db.query(Explorer).count(),
            "progress_records": db.query(ExplorerProgress).count()
        }
    }


if __name__ == "__main__":
    init_db()
    with SessionLocal() as session:
        force_flag = "--force" in sys.argv
        result = seed_database(session, force=force_flag)
        print(result)
