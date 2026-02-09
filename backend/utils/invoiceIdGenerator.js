/**
 * Generate unique invoice ID
 * Format: INVC + 6 random alphanumeric characters
 * Example: INVC224830
 */
function generateInvoiceId() {
  const prefix = 'INVC';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let randomPart = '';
  
  // Generate 6 random alphanumeric characters
  for (let i = 0; i < 6; i++) {
    randomPart += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  
  return prefix + randomPart;
}

module.exports = { generateInvoiceId };
