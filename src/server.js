import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pdfParse from 'pdf-parse';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

const upload = multer({ 
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Seuls les fichiers PDF sont acceptés'));
    }
  }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.post('/api/upload', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier uploadé' });
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(dataBuffer);
    
    const text = data.text;
    
    const extractedData = {
      texteComplet: text,
      nombrePages: data.numpages,
      donneesStructurees: parseData(text),
      nomFichier: req.file.originalname
    };
    
    fs.unlinkSync(req.file.path);
    
    res.json(extractedData);
  } catch (error) {
    console.error('Erreur:', error);
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Erreur lors de l\'extraction' });
  }
});

app.get('/api/extract', async (req, res) => {
  try {
    const pdfPath = path.join(__dirname, '..', 'Mission formation GESTION ET PILOTAGE D\'UN SITE WEB 60H Farid CHALAL.pdf');
    const dataBuffer = fs.readFileSync(pdfPath);
    const data = await pdfParse(dataBuffer);
    
    const text = data.text;
    
    const extractedData = {
      texteComplet: text,
      nombrePages: data.numpages,
      donneesStructurees: parseData(text)
    };
    
    res.json(extractedData);
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur lors de l\'extraction' });
  }
});

function parseData(text) {
  const data = {};
  
  const patterns = {
    entreprise: /Entreprise\s*:\s*([^\n]+)/i,
    intituleFormation: /Intitulé de la formation\s*:\s*([^\n]+)/i,
    adresseFormation: /Adresse de la formation\s*:\s*([^\n]+)/i,
    dureeHeures: /Durée totale de la formation en heures\s*:\s*([\d.]+)\s*heures/i
  };
  
  for (const [key, pattern] of Object.entries(patterns)) {
    const match = text.match(pattern);
    if (match) {
      data[key] = match[1]?.trim();
    }
  }
  
  const stagiairesRegex = /Nom & Prénom du\/des\s+stagiaire\(s\)\s*:\s*([\s\S]*?)Durée totale/i;
  const stagiairesMatch = text.match(stagiairesRegex);
  if (stagiairesMatch) {
    const stagiairesText = stagiairesMatch[1];
    const lignes = stagiairesText.split('\n').filter(l => l.trim());
    data.stagiaires = lignes.map(l => l.trim());
  }
  
  return data;
}

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
