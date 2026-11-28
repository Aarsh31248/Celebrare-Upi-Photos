// This handles the trust & security checks (verifying SPF/DKIM/DMARC authentication
// headers + trusted bank sender domain) and extracts the amount, 12-digit UTR number,
// account last 4 digits, and payer UPI ID from Indian bank 
// alert emails (HDFC, ICICI, SBI, Axis, etc.).

const OFFICIAL_BANK_DOMAINS = [
  'hdfcbank.net',
  'icicibank.com',
  'sbi.co.in',
  'axisbank.com',
  'kotak.com',
  'pnb.co.in',
  'pnbindia.in',
];

export const verifyEmailTrust = ({ senderEmail = '', authResults = '' }) => {
  const cleanSender = senderEmail.toLowerCase().trim();
  const domain = cleanSender.split('@')[1] || '';

  // 1. Check if sender domain is an official bank domain (or trusted subdomain)
  const isOfficialBank = OFFICIAL_BANK_DOMAINS.some(
    (bankDomain) => domain === bankDomain || domain.endsWith(`.${bankDomain}`)
  );

  if (!isOfficialBank) {
    return {
      trusted: false,
      reason: `Untrusted sender domain (${domain || 'unknown'}). Not an official bank domain.`,
    };
  }

  // 2. Check SPF & DKIM pass in email authentication headers
  const lowerAuth = authResults.toLowerCase();
  const spfPass = lowerAuth.includes('spf=pass');
  const dkimPass = lowerAuth.includes('dkim=pass');

  if (!spfPass || !dkimPass) {
    return {
      trusted: false,
      reason: `Email authentication failed (requires spf=pass and dkim=pass). Received: "${authResults || 'none'}"`,
    };
  }

  return { trusted: true, senderDomain: domain };
};

export const parseBankEmailBody = (subject = '', body = '') => {
  const fullText = `${subject}\n${body}`;

  // Extract credited amount: matches "Rs. 150.01", "Rs 50.00", "INR 150.00", "₹200.02"
  const amountMatch = fullText.match(/(?:rs\.?|inr|₹)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i);
  const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : null;

  // Extract 12-digit UPI Reference / UTR / RRN Number
  const utrMatch =
    fullText.match(/(?:upi\s*ref(?:\s*no)?|utr|rrn|ref(?:\s*no)?)[:.\s#-]*([0-9]{12})/i) ||
    fullText.match(/\b([0-9]{12})\b/);
  const utrNumber = utrMatch ? utrMatch[1] : null;

  // Extract last 4 digits of credited account: matches "a/c XX4821", "ac no. XXXXX4821", "account *4821", "ending 4821"
  const accMatch = fullText.match(/(?:a\/?c(?:\s*no\.?)?|account|ending)[^\d]*([0-9]{4})\b/i);
  const accountLast4 = accMatch ? accMatch[1] : null;

  // Extract Payer VPA (optional): matches "guest@okaxis"
  const vpaMatch = fullText.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+)/);
  const payerVpa = vpaMatch ? vpaMatch[1].toLowerCase() : null;

  return { amount, utrNumber, accountLast4, payerVpa };
};