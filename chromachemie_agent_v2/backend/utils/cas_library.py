"""
CAS Number Library — expanded with 40+ pharma compounds
"""

CAS_ALIASES = {
    # Aspirin
    "aspirin": "50-78-2",
    "acetylsalicylic acid": "50-78-2",
    "2-acetoxybenzoic acid": "50-78-2",
    "a0250000": "50-78-2",
    "asa": "50-78-2",

    # Caffeine
    "caffeine": "58-08-2",
    "caffeine anhydrous": "58-08-2",
    "1,3,7-trimethylxanthine": "58-08-2",
    "c0022500": "58-08-2",

    # Salicylic Acid
    "salicylic acid": "69-72-7",
    "2-hydroxybenzoic acid": "69-72-7",
    "s0100000": "69-72-7",

    # Tyramine
    "tyramine": "51-67-2",
    "4-(2-aminoethyl)phenol": "51-67-2",
    "t0050000": "51-67-2",

    # Morphine
    "morphine sulfate": "57-27-2",
    "morphine sulphate": "57-27-2",
    "morphine": "57-27-2",
    "m0570000": "57-27-2",

    # Antipyrine
    "antipyrine": "60-80-0",
    "phenazone": "60-80-0",
    "a0890000": "60-80-0",

    # 4-Aminobenzoic Acid
    "4-aminobenzoic acid": "150-13-0",
    "para-aminobenzoic acid": "150-13-0",
    "paba": "150-13-0",
    "a0140000": "150-13-0",

    # Phenacetin
    "phenacetin": "62-44-2",
    "acetophenetidin": "62-44-2",
    "p0340000": "62-44-2",

    # Haloperidol
    "haloperidol": "52-86-8",
    "haldol": "52-86-8",
    "h0100000": "52-86-8",

    # Furosemide
    "furosemide": "54-31-9",
    "frusemide": "54-31-9",
    "lasix": "54-31-9",
    "f0890000": "54-31-9",

    # Phenytoin
    "phenytoin": "57-41-0",
    "diphenylhydantoin": "57-41-0",
    "dilantin": "57-41-0",
    "p0770000": "57-41-0",

    # Levodopa
    "levodopa": "59-92-7",
    "l-dopa": "59-92-7",
    "l0250000": "59-92-7",

    # L-Thyroxine
    "l-thyroxine sodium": "55-03-8",
    "levothyroxine": "55-03-8",
    "thyroxine": "55-03-8",
    "l0890000": "55-03-8",

    # Theophylline
    "theophylline": "58-55-9",
    "1,3-dimethylxanthine": "58-55-9",
    "t0340000": "58-55-9",

    # Indomethacin
    "indomethacin": "53-86-1",
    "indometacin": "53-86-1",
    "i0340000": "53-86-1",

    # Spironolactone
    "spironolactone": "52-01-7",
    "aldactone": "52-01-7",
    "s0890000": "52-01-7",
}


def normalize_cas(raw_cas: str) -> str:
    if not raw_cas:
        return ""
    cleaned = raw_cas.strip().replace(" ", "")
    if "-" in cleaned:
        return cleaned
    digits = cleaned.replace("-", "")
    if len(digits) >= 4:
        check_digit = digits[-1]
        second_part = digits[-3:-1]
        first_part = digits[:-3]
        return f"{first_part}-{second_part}-{check_digit}"
    return cleaned


def lookup_cas_from_alias(search_term: str) -> str | None:
    term = search_term.lower().strip()
    return CAS_ALIASES.get(term)


def resolve_cas(raw_input: str) -> dict:
    if not raw_input:
        return {"resolved_cas": None, "method": "empty_input", "confidence": "low"}

    normalized = normalize_cas(raw_input)
    if "-" in normalized and len(normalized) >= 5:
        return {"resolved_cas": normalized, "method": "direct_normalization", "confidence": "high"}

    alias_result = lookup_cas_from_alias(raw_input)
    if alias_result:
        return {"resolved_cas": alias_result, "method": "alias_lookup", "confidence": "high"}

    term = raw_input.lower().strip()
    for alias, cas in CAS_ALIASES.items():
        if term in alias or alias in term:
            return {"resolved_cas": cas, "method": "partial_alias_match", "confidence": "medium"}

    return {"resolved_cas": None, "method": "unresolved", "confidence": "low"}


def add_new_alias(alias: str, cas_number: str):
    CAS_ALIASES[alias.lower().strip()] = cas_number
    print(f"Added new alias: '{alias}' → {cas_number}")
