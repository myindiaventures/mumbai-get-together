const hasVowel = (word) => {
  const latinBaseLetters = word.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return /[aeiou]/i.test(latinBaseLetters) || /[\u0904-\u0914\u093a-\u094c\u0960-\u0961]/u.test(word);
};

export function validateName(value) {
  const name = value.trim();
  if (name.length < 3) return 'Enter your full name (at least 3 characters).';
  if (!/^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+)*$/u.test(name)) return 'Use letters, spaces, apostrophes or hyphens only.';
  if (name.split(/[\s'-]+/).some((word) => !hasVowel(word))) return 'Each name word needs at least one vowel.';
  if (/(.)\1{3,}/iu.test(name)) return 'Please enter a real name, not repeated characters.';
  return '';
}

export function validateIndianMobile(value) {
  if (!/^[6-9]\d{9}$/.test(value)) return 'Enter a 10 digit mobile number starting with 6, 7, 8 or 9.';
  const ascending = value.split('').every((digit, index) => index === 0 || digit === String((Number(value[0]) + index) % 10));
  const descending = value.split('').every((digit, index) => index === 0 || digit === String((Number(value[0]) - index + 10) % 10));
  if (/(\d)\1{4,}/.test(value) || /^(\d{2,5})\1+$/.test(value) || ascending || descending) {
    return 'Enter an active Indian mobile number, not a repeated or predictable number.';
  }
  return '';
}

export function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : 'Enter a valid email address.';
}

export function validateBookingForm(values, rules = {}, eventDate) {
  const errors = {};
  const nameError = validateName(values.name);
  const emailError = validateEmail(values.email);
  const mobileError = validateIndianMobile(values.contact);

  if (nameError) errors.name = nameError;
  if (emailError) errors.email = emailError;
  if (mobileError) errors.contact = mobileError;
  if (rules.minAge != null || rules.maxAge != null) {
    const dob = values.dob;
    const birthDate = new Date(`${dob}T00:00:00Z`);
    if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob) || Number.isNaN(birthDate.getTime()) || birthDate.toISOString().slice(0, 10) !== dob || dob > todayDateInputValue()) {
      errors.dob = 'Enter a valid date of birth.';
    } else {
      const eventDay = indiaDateInputValue(new Date(eventDate));
      let age = Number(eventDay.slice(0, 4)) - birthDate.getUTCFullYear();
      if (eventDay.slice(5) < dob.slice(5)) age -= 1;
      if (age < (rules.minAge ?? 0) || age > (rules.maxAge ?? Infinity)) errors.dob = `You must be ${rules.minAge ?? 0}${rules.maxAge == null ? ' or older' : `–${rules.maxAge} years old`} on the event date.`;
    }
  }
  if (rules.requireGender && !['Male', 'Female', 'Other'].includes(values.gender)) errors.gender = 'Select your gender.';
  return errors;
}

export function todayDateInputValue() {
  return indiaDateInputValue(new Date());
}

function indiaDateInputValue(date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
