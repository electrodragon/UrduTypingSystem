export const urdu_set = {
    "alif": "ا",
    "alif_mada": "آ",
    "bay": "ب",
    "pay": "پ",
    "tay": "ت",
    "ttay": "ٹ",
    "saay": "ث",
    "jeem": "ج",
    "chay": "چ",
    "hay": "ح",
    "khay": "خ",
    "dal": "د",
    "Dal": "ڈ",
    "zal": "ذ",
    "ray": "ر",
    "araay": "ڑ",
    "zay": "ز",
    "say": "ژ",
    "seen": "س",
    "sheen": "ش",
    "suad": "ص",
    "zuad": "ض",
    "toay": "ط",
    "zoay": "ظ",
    "ain": "ع",
    "ghain": "غ",
    "fay": "ف",
    "qaf": "ق",
    "kaf": "ک",
    "gaf": "گ",
    "lam": "ل",
    "meem": "م",
    "noon": "ن",
    "noon_ghunna": "ں",
    "wow": "و",
    "hay_choti": "ھ",
    "hay_gol": "ہ",
    "hamza": "ء",
    "ye": "ی",
    "Ye": "ے",
    "ye_baree": "ي",
    "teh_marbuta": "ۃ",
    "hamza_hey": "ۂ",
    "hamza_ye": "ئ",
    "hamza_wow": "ؤ",
    "hamza_meem": "مٔ",
    "hamza_bari_yay": "ۓ",
    "full_stop": "۔",
    "comma": "،",
    "question_mark": "؟",
}

export const getPairsWhereKeysStartLike = (pattern) => {
    if (pattern === '') {
        return []
    }

    const hints = []

    for (const k in urdu_set) {
        if (k.toLowerCase().startsWith(pattern.toLowerCase())) {
            hints.push([k, urdu_set[k]])
        }
    }

    return hints;
}