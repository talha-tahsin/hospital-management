// server/scripts/generate-hash.js
const bcrypt = require('bcrypt');

async function generateHash() {
    const password = 'admin@123';
    const saltRounds = 10;
    
    try {
        const hash = await bcrypt.hash(password, saltRounds);
        console.log('Password:', password);
        console.log('Hash:', hash);
        console.log('Hash length:', hash.length);
        
        // Verify the hash works
        const isValid = await bcrypt.compare(password, hash);
        console.log('Verification:', isValid ? 'SUCCESS ✅' : 'FAILED ❌');
    } catch (error) {
        console.error('Error:', error);
    }
}

generateHash();

// To run this script, use the command: 
// cd server
// node server/scripts/generate-hash.js