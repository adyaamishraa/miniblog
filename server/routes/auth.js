const express = require('express');
const router = express.Router();   // Router ek mini app hai, app is poora server, router  = ek specific section (sirf auth ka kaam)
const { register, login, logout } = require('../controllers/authController');


// teeno post hai kyuki data bhej rahe hai!
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// isme middleware nahi lagaya kyunki - token humesha login ke baad milta hai.

module.exports = router;