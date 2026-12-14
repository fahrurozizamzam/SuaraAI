
const express = require("express");
const app = express();

app.use(express.json({limit:"20mb"}));
app.use(express.static(__dirname));

const API_KEY = process.env.GOOGLE_TTS_API_KEY;

app.post("/api/tts", async (req,res)=>{
 try {
  const {text,voice,mood} = req.body;

  if (!text || !voice)
   return res.status(400).json({error:"Narasi kosong"});

  if (!API_KEY)
   return res.status(500).json({error:"API Key belum diatur"});

  const moods = {
   natural:[1,0],
   ceria:[1.08,2],
   sedih:[0.88,-2],
   dramatis:[0.91,-1],
   puitis:[0.88,1],
   profesional:[0.96,0]
  };

  const [speakingRate,pitch] = moods[mood] || moods.natural;

  const response = await fetch(
   "https://texttospeech.googleapis.com/v1/text:synthesize?key="+API_KEY,
   {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
     input:{text},
     voice:{languageCode:"id-ID",name:voice},
     audioConfig:{
      audioEncoding:"MP3",
      speakingRate,
      pitch
     }
    })
   }
  );

  const data = await response.json();

  if(!response.ok)
   throw new Error(data.error?.message || "TTS gagal");

  const audio = Buffer.from(data.audioContent,"base64");

  res.setHeader("Content-Type","audio/mpeg");
  res.setHeader("Content-Disposition",'attachment; filename="SuaraAI.mp3"');
  res.send(audio);

 } catch(e) {
  res.status(500).json({error:e.message});
 }
});

app.listen(process.env.PORT || 3000);
