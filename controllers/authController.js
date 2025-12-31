const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// INSCRIPTION
exports.signUp = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // 1. Validation de base
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Veuillez remplir tous les champs" });
    }

    // 2. Vérifier si l'utilisateur existe
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Cet email est déjà utilisé" });
    }

    // 3. Cryptage du mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Création
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword
    });

    // 5. Génération du Token JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(201).json({
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de l'inscription" });
  }
};

// CONNEXION
exports.signIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Identifiants invalides" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Identifiants invalides" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.json({
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email }
    });

  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la connexion" });
  }
};