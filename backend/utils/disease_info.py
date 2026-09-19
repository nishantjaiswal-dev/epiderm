"""
Epiderma — Disease Knowledge Base
Educational explanations, symptoms, risk factors, and guidance per skin condition.
All content is for educational purposes only — not medical advice.
"""

from typing import Dict, Any

DISEASE_KNOWLEDGE: Dict[str, Dict[str, Any]] = {
    "Melanoma": {
        "full_name": "Melanoma",
        "description": (
            "Melanoma is the most dangerous form of skin cancer, arising from melanocytes "
            "(the cells that produce pigment). Early detection is critical for successful treatment."
        ),
        "symptoms": [
            "Asymmetric mole or lesion",
            "Irregular or ragged border",
            "Multiple colors within the same lesion",
            "Diameter larger than 6 mm (pencil eraser size)",
            "Evolving in size, shape, or color",
            "Itching, bleeding, or oozing",
        ],
        "risk_factors": [
            "Fair skin, freckles, light hair",
            "History of sunburns, especially in childhood",
            "Excessive UV exposure or tanning bed use",
            "Family history of melanoma",
            "Many moles or atypical moles",
            "Weakened immune system",
        ],
        "when_to_consult": (
            "See a dermatologist immediately if you notice any ABCDE warning signs "
            "(Asymmetry, Border, Color, Diameter, Evolving). Do not delay — early melanoma is highly treatable."
        ),
        "prevention": [
            "Apply broad-spectrum SPF 30+ sunscreen daily",
            "Avoid peak UV hours (10 AM – 4 PM)",
            "Wear protective clothing, hats, and UV-blocking sunglasses",
            "Avoid tanning beds",
            "Perform monthly self skin exams",
            "Get annual professional skin exams",
        ],
        "references": [
            "https://www.skincancer.org/skin-cancer-information/melanoma/",
            "https://www.aad.org/public/diseases/skin-cancer/types/common/melanoma",
        ],
        "risk_color": "red",
        "urgency": "high",
    },
    "Nevus": {
        "full_name": "Melanocytic Nevus (Common Mole)",
        "description": (
            "A nevus is a benign (non-cancerous) cluster of pigmented cells (melanocytes). "
            "Most moles are harmless; however, changes in appearance should be monitored."
        ),
        "symptoms": [
            "Round or oval, symmetrical shape",
            "Uniform color (tan, brown, black)",
            "Well-defined borders",
            "Usually smaller than 6 mm",
            "Stable over time",
        ],
        "risk_factors": [
            "Sun exposure",
            "Genetic predisposition",
            "Hormonal changes (puberty, pregnancy)",
        ],
        "when_to_consult": (
            "Consult a dermatologist if the mole changes in size, shape, color, or begins to itch or bleed. "
            "Annual skin checks are recommended."
        ),
        "prevention": [
            "Regular sun protection",
            "Routine self-examination",
            "Annual professional skin exam for those with many moles",
        ],
        "references": [
            "https://www.aad.org/public/diseases/a-z/moles-overview",
        ],
        "risk_color": "green",
        "urgency": "low",
    },
    "Basal Cell Carcinoma": {
        "full_name": "Basal Cell Carcinoma (BCC)",
        "description": (
            "BCC is the most common form of skin cancer. It grows slowly and rarely spreads, "
            "but can cause significant local tissue damage if left untreated."
        ),
        "symptoms": [
            "Pearly or waxy bump, often on the face or neck",
            "Flat flesh-colored or brown scar-like lesion",
            "Bleeding or scabbing sore that heals and returns",
            "Pink growth with raised edges",
            "Translucent bump with visible blood vessels",
        ],
        "risk_factors": [
            "Chronic sun exposure",
            "Fair skin, blue or green eyes",
            "History of radiation therapy",
            "Immune-suppressing medications",
            "Previous BCC or other skin cancer",
        ],
        "when_to_consult": (
            "Seek a dermatologist evaluation for any persistent sore, pearly bump, or unusual skin change. "
            "BCC is highly curable when caught early."
        ),
        "prevention": [
            "Daily broad-spectrum sunscreen",
            "Protective clothing and hats",
            "Avoid tanning beds",
            "Regular skin screenings",
        ],
        "references": [
            "https://www.skincancer.org/skin-cancer-information/basal-cell-carcinoma/",
        ],
        "risk_color": "orange",
        "urgency": "high",
    },
    "Actinic Keratosis": {
        "full_name": "Actinic Keratosis (Solar Keratosis)",
        "description": (
            "Actinic keratosis is a precancerous skin lesion caused by years of sun exposure. "
            "If left untreated, it may progress to squamous cell carcinoma."
        ),
        "symptoms": [
            "Rough, dry, scaly patch (typically < 1 inch)",
            "Flat to slightly raised patch on sun-damaged skin",
            "Pink, red, or brown coloration",
            "Itching, burning, or tenderness",
            "Hard, wart-like surface in some cases",
        ],
        "risk_factors": [
            "Cumulative sun exposure over lifetime",
            "Outdoor occupations",
            "Fair skin, red or blond hair",
            "Weakened immune system",
            "Age (more common after 40)",
        ],
        "when_to_consult": (
            "Consult a dermatologist promptly. AK is a precancer requiring professional evaluation "
            "and treatment to prevent progression to squamous cell carcinoma."
        ),
        "prevention": [
            "Strict daily sun protection",
            "Long-sleeved clothing in sun",
            "Regular dermatologist monitoring",
        ],
        "references": [
            "https://www.aad.org/public/diseases/skin-cancer/actinic-keratosis",
        ],
        "risk_color": "orange",
        "urgency": "high",
    },
    "Benign Keratosis": {
        "full_name": "Seborrheic Keratosis (Benign Keratosis)",
        "description": (
            "Seborrheic keratosis is a common, non-cancerous skin growth. "
            "These are generally harmless and require no treatment unless bothersome."
        ),
        "symptoms": [
            "Waxy, scaly, stuck-on appearance",
            "Round or oval, ranging from very light to very dark",
            "Slightly elevated with a rough texture",
            "Variable size from tiny to over 2.5 cm",
        ],
        "risk_factors": [
            "Aging (very common after age 50)",
            "Genetic predisposition",
            "Not related to sun exposure",
        ],
        "when_to_consult": (
            "While typically harmless, consult a dermatologist if the growth changes rapidly, "
            "bleeds, or is difficult to distinguish from a mole or melanoma."
        ),
        "prevention": [
            "No specific prevention (age-related)",
            "Regular skin checks to differentiate from malignant lesions",
        ],
        "references": [
            "https://www.aad.org/public/diseases/a-z/seborrheic-keratoses-overview",
        ],
        "risk_color": "yellow",
        "urgency": "medium",
    },
    "Dermatofibroma": {
        "full_name": "Dermatofibroma",
        "description": (
            "Dermatofibroma is a common benign fibrous skin nodule that typically appears on the legs. "
            "It is non-cancerous and usually harmless."
        ),
        "symptoms": [
            "Small, hard bump under the skin",
            "Pink, red, gray, or brown coloration",
            "Dimples inward when pinched (dimple sign)",
            "Slightly raised above skin surface",
            "Mild tenderness or itching",
        ],
        "risk_factors": [
            "Minor skin injury (insect bite, thorn prick)",
            "More common in women",
            "Typically appears in adulthood",
        ],
        "when_to_consult": (
            "See a dermatologist if the bump grows rapidly, bleeds, or changes significantly. "
            "Dermatofibromas are usually benign and do not require treatment."
        ),
        "prevention": [
            "No specific prevention known",
        ],
        "references": [
            "https://www.aad.org/public/diseases/a-z/dermatofibroma-overview",
        ],
        "risk_color": "yellow",
        "urgency": "low",
    },
    "Vascular Lesion": {
        "full_name": "Vascular Lesion",
        "description": (
            "Vascular lesions are abnormalities of blood vessels in the skin, including hemangiomas, "
            "port-wine stains, spider veins, and pyogenic granulomas. Most are benign."
        ),
        "symptoms": [
            "Red, blue, or purple discoloration",
            "Flat or raised appearance",
            "May blanch under pressure",
            "Can bleed easily if traumatized",
        ],
        "risk_factors": [
            "Congenital (present from birth) in some cases",
            "Sun exposure for certain types",
            "Hormonal changes",
        ],
        "when_to_consult": (
            "Consult a dermatologist for any rapidly growing vascular lesion, "
            "bleeding lesion, or lesion that changes in appearance."
        ),
        "prevention": [
            "Sun protection to prevent acquired vascular changes",
        ],
        "references": [
            "https://www.aad.org/public/diseases/a-z/hemangiomas-overview",
        ],
        "risk_color": "green",
        "urgency": "low",
    },
    "Squamous Cell Carcinoma": {
        "full_name": "Squamous Cell Carcinoma (SCC)",
        "description": (
            "Squamous cell carcinoma is the second most common form of skin cancer. "
            "It can spread to other parts of the body if not treated early."
        ),
        "symptoms": [
            "Firm, red nodule",
            "Flat lesion with a scaly, crusted surface",
            "New sore or raised area on an old scar",
            "Rough, scaly patch on the lip",
            "Red sore or rough patch inside the mouth",
            "Wart-like sore on or in the anus or genitals",
        ],
        "risk_factors": [
            "Chronic sun exposure or tanning bed use",
            "Fair skin",
            "History of sunburns",
            "Personal or family history of skin cancer",
            "Weakened immune system",
            "HPV infection",
            "Chronic skin ulcers or scars",
        ],
        "when_to_consult": (
            "See a dermatologist promptly for any persistent scaly patch, open sore, or wart-like growth. "
            "SCC can spread if neglected — early treatment is essential."
        ),
        "prevention": [
            "Daily broad-spectrum sunscreen (SPF 30+)",
            "Avoid tanning beds",
            "Protective clothing and hats",
            "Annual dermatologist skin exam",
        ],
        "references": [
            "https://www.skincancer.org/skin-cancer-information/squamous-cell-carcinoma/",
            "https://www.aad.org/public/diseases/skin-cancer/types/common/scc",
        ],
        "risk_color": "red",
        "urgency": "high",
    },
}


def get_disease_info(class_name: str) -> Dict[str, Any]:
    """Return educational info for a given disease class."""
    return DISEASE_KNOWLEDGE.get(class_name, {
        "full_name": class_name,
        "description": "Educational information for this condition is not yet available.",
        "symptoms": [],
        "risk_factors": [],
        "when_to_consult": "Please consult a qualified dermatologist for professional evaluation.",
        "prevention": [],
        "references": [],
        "risk_color": "gray",
        "urgency": "unknown",
    })
