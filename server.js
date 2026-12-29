const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors()); // Erlaubt Anfragen von deiner Base44-App

const upload = multer({ dest: '/tmp/' });

app.get('/', (req, res) => {
  res.send('FFmpeg Worker läuft!');
});

app.post('/process', upload.single('video'), (req, res) => {
  if (!req.file) return res.status(400).send('Kein Video hochgeladen.');

  // Standardmäßig 60 FPS (itsscale 2), optional 120 FPS (itsscale 6)
  const scale = req.body.fps === '120' ? '6' : '2';
  const inputPath = req.file.path;
  const outputPath = path.join('/tmp/', `output_${Date.now()}.mp4`);

  const cmd = `ffmpeg -itsscale ${scale} -i "${inputPath}" -c:v copy -c:a copy "${outputPath}"`;

  exec(cmd, (error) => {
    fs.unlink(inputPath, () => {}); // Temporäre Eingabedatei löschen
    if (error) {
      return res.status(500).send('FFmpeg Fehler: ' + error.message);
    }

    res.download(outputPath, 'tiktok_ready.mp4', () => {
      fs.unlink(outputPath, () => {}); // Temporäre Ausgabedatei löschen
    });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server läuft auf Port ${PORT}`));
