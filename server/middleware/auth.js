const jwt = require('jsonwebtoken');  //JWT ka kaam hai — token banana aur verify karna - kya? kyu? token.
require('dotenv').config();           //JWT_SECRET use karna hai verify ke liye — isliye .env load karna zaroori hai!

//1. user ne request ke naam pe lets say regis/login kiya.
//2. info backend ko send ki from browser (frontend) -> req.body me aayega
//3. backend ne cookie di browser ko. token humesha login ke baad milta hai.
//4. browser ne cookie store karli. 
//5. ab jab bhi user koi protected route pe request karega — toh browser automatically cookie bhejega backend ko  data ke sath.
//6. backend me middleware chalega - token lega cookie ke andar se - verify karega - agar token valid hua toh user ko access dega, warna error dega.

const authenticateToken = (req, res, next) => {     // req  → request (jo user ne bheja), res  → response (jo hum bhejenge),next → agle step pe jaao (controller tak)
 
  const token = req.cookies.token;                  // Browser ne jo cookie bheji — usme se token nikaal rahe hai!

  if (!token) {
    return res.status(401).json({ message: 'Not logged in!' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token!' });  //403 = Forbidden = "Yeh token galat hai!"
    }
    req.user = user; //Token verify hone ke baad — JWT token ke andar jo data tha woh user mein aa jaata hai!
                     //Token ke andar tha → { id: 1, username: 'adya23' }
                     //Ab req.user = { id: 1, username: 'adya23' }
    next();     //Security guard ne approve kar diya — ab controller tak jaao!
  });
};

module.exports = authenticateToken;