import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pdfParse from 'pdf-parse';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function extractPdfData(pdfPath) {
  try {
    const dataBuffer = fs.readFileSync(pdfPath);
    const data = await pdfParse(dataBuffer);
    
    const text = data.text;
    
    console.log('=== TEXTE BRUT EXTRAIT ===\n');
    console.log(text);
    console.log('\n=== FIN DU TEXTE ===\n');
    
    const extractedData = {
      texteComplet: text,
      nombrePages: data.numpages,
      info: data.info
    };
    
    return extractedData;
  } catch (error) {
    console.error('Erreur lors de l\'extraction:', error);
    throw error;
  }
}

const pdfPath = path.join(__dirname, '..', 'Mission formation GESTION ET PILOTAGE D\'UN SITE WEB 60H Farid CHALAL.pdf');

console.log('Extraction des données du PDF...\n');
console.log('Fichier:', pdfPath, '\n');

extractPdfData(pdfPath)
  .then(data => {
    console.log('\n=== DONNÉES EXTRAITES ===');
    console.log('Nombre de pages:', data.nombrePages);
    console.log('Métadonnées:', JSON.stringify(data.info, null, 2));
    
    const outputPath = path.join(__dirname, '..', 'extracted-data.json');
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
    console.log('\nDonnées sauvegardées dans:', outputPath);
  })
  .catch(error => {
    console.error('Échec de l\'extraction:', error);
    process.exit(1);
  });
