import pdfParse from 'pdf-parse';
import multipart from 'parse-multipart-data';

export async function handler(event, context) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const boundary = multipart.getBoundary(event.headers['content-type']);
    const parts = multipart.parse(Buffer.from(event.body, 'base64'), boundary);
    
    const pdfFile = parts.find(part => part.name === 'pdf');
    
    if (!pdfFile) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Aucun fichier uploadé' })
      };
    }

    const data = await pdfParse(pdfFile.data);
    const text = data.text;
    
    const extractedData = {
      texteComplet: text,
      nombrePages: data.numpages,
      donneesStructurees: parseData(text),
      nomFichier: pdfFile.filename
    };
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(extractedData)
    };
  } catch (error) {
    console.error('Erreur:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Erreur lors de l\'extraction: ' + error.message })
    };
  }
}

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
