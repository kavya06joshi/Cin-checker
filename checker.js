// Pure checking logic: text in, result object out. No page code here.
(function (root) {
  const STATES = {
    AN: "Andaman and Nicobar Islands", AP: "Andhra Pradesh", AR: "Arunachal Pradesh", AS: "Assam",
    BR: "Bihar", CH: "Chandigarh", CG: "Chhattisgarh", CT: "Chhattisgarh",
    DD: "Daman and Diu", DH: "Dadra and Nagar Haveli and Daman and Diu", DL: "Delhi",
    DN: "Dadra and Nagar Haveli", GA: "Goa", GJ: "Gujarat", HP: "Himachal Pradesh", HR: "Haryana",
    JH: "Jharkhand", JK: "Jammu and Kashmir", KA: "Karnataka", KL: "Kerala", LA: "Ladakh",
    LD: "Lakshadweep", MH: "Maharashtra", ML: "Meghalaya", MN: "Manipur", MP: "Madhya Pradesh",
    MZ: "Mizoram", NL: "Nagaland", OD: "Odisha", OR: "Odisha", PB: "Punjab", PY: "Puducherry",
    RJ: "Rajasthan", SK: "Sikkim", TG: "Telangana", TN: "Tamil Nadu", TR: "Tripura",
    TS: "Telangana", UK: "Uttarakhand", UP: "Uttar Pradesh", UR: "Uttarakhand", WB: "West Bengal"
  };

  const TYPES = {
    PLC: "Public limited company",
    PTC: "Private limited company",
    OPC: "One-person company",
    GOI: "Government company (Government of India)",
    SGC: "Government company (State Government)",
    FLC: "Financial lease company (public)",
    FTC: "Subsidiary of a foreign company (private)",
    GAP: "General association (public)",
    GAT: "General association (private)",
    NPL: "Not-for-profit company",
    ULL: "Public company with unlimited liability",
    ULT: "Private company with unlimited liability"
  };

  const FIRST_YEAR = 1850;

  const invalid = (input, errors) => ({ input, kind: "INVALID", errors });

  function checkCin(value, currentYear) {
    const listing = value.slice(0, 1);
    const industry = value.slice(1, 6);
    const state = value.slice(6, 8);
    const year = value.slice(8, 12);
    const type = value.slice(12, 15);
    const reg = value.slice(15);
    const errors = [];

    if (listing !== "L" && listing !== "U")
      errors.push(`Character 1 must be L (listed) or U (unlisted), not "${listing}".`);
    if (!/^\d{5}$/.test(industry))
      errors.push(`Characters 2–6 (industry code) must be 5 digits, not "${industry}".`);
    if (!Object.hasOwn(STATES, state))
      errors.push(`Characters 7–8: "${state}" is not a known state code.`);
    if (!/^\d{4}$/.test(year))
      errors.push(`Characters 9–12 (year) must be 4 digits, not "${year}".`);
    else if (+year < FIRST_YEAR || +year > currentYear)
      errors.push(`Characters 9–12: year ${year} is outside ${FIRST_YEAR}–${currentYear}.`);
    if (!Object.hasOwn(TYPES, type))
      errors.push(`Characters 13–15: "${type}" is not a known company type.`);
    if (!/^\d{6}$/.test(reg))
      errors.push(`Characters 16–21 (registration number) must be 6 digits, not "${reg}".`);
    else if (reg === "000000")
      errors.push("Characters 16–21: registration number cannot be all zeros.");

    if (errors.length) return invalid(value, errors);

    return {
      input: value,
      kind: "COMPANY",
      details: [
        ["Listing", listing === "L" ? "Listed" : "Unlisted"],
        ["State", STATES[state]],
        ["Year of incorporation", year],
        ["Company type", TYPES[type]],
        ["Industry code", industry],
        ["Registration number", reg]
      ]
    };
  }

  function check(line, currentYear = new Date().getFullYear()) {
    // Ignore invisible characters that come along when copying from PDFs.
    const value = String(line).replace(/[\u200B-\u200D\uFEFF]/g, "").trim().toUpperCase();

    if (!value) return invalid("", ["Nothing entered."]);

    if (/^[A-Z]{3}-\d{4}$/.test(value))
      return {
        input: value,
        kind: "LLP",
        details: [
          ["LLPIN", value],
          ["Listing", "Unlisted (an LLP cannot list its shares)"],
          ["State", "Not part of an LLPIN"],
          ["Year of incorporation", "Not part of an LLPIN"]
        ]
      };

    if (/\s/.test(value))
      return invalid(value, ["Remove the spaces inside the number, and keep one number on each line."]);
    if (/^[A-Z]{3}\d{4}$/.test(value))
      return invalid(value, [`The hyphen is missing. Did you mean ${value.slice(0, 3)}-${value.slice(3)}?`]);
    if (/[^A-Z0-9]/.test(value) && value.length >= 15)
      return invalid(value, ["A CIN has only letters and digits. Remove any dashes, commas or symbols."]);
    if (/^F\d{5}$/.test(value))
      return invalid(value, ["This looks like a foreign company number (FCRN), not a CIN or LLPIN."]);
    if (value.length === 21) return checkCin(value, currentYear);
    if (value.length >= 15)
      return invalid(value, [`A CIN has 21 characters. This has ${value.length}.`]);
    return invalid(value, ["Not a CIN (21 characters) or an LLPIN (like AAA-1234)."]);
  }

  const api = { check };
  if (typeof module !== "undefined") module.exports = api;
  else root.Checker = api;
})(this);
