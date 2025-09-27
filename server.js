const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const basicAuth = require('basic-auth');
const cors = require('cors');
const path = require('path');

const app = express();
const db = new sqlite3.Database('./data.db');

app.use(bodyParser.json());
app.use(cors());
app.use(express.static('public'));

// Basic auth middleware for admin (username: admin, password: mala)
function adminAuth(req,res,next){
  const user = basicAuth(req);
  if(!user || user.name !== 'admin' || user.pass !== 'mala'){
    res.set('WWW-Authenticate','Basic realm="Admin Area"');
    return res.status(401).send({error:'Unauthorized'});
  }
  next();
}

// Channels API
app.get('/api/channels', (req,res)=>{
  db.all("SELECT * FROM channels ORDER BY id", (err, rows)=>{
    if(err) return res.status(500).json({error:err.message});
    res.json(rows);
  });
});
app.post('/api/channels', adminAuth, (req,res)=>{
  const {title,url} = req.body;
  if(!title||!url) return res.status(400).json({error:'title and url required'});
  db.run("INSERT INTO channels(title,url) VALUES(?,?)",[title,url], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({id:this.lastID, title, url});
  });
});
app.put('/api/channels/:id', adminAuth, (req,res)=>{
  const id = req.params.id;
  const {title,url} = req.body;
  db.run("UPDATE channels SET title=?, url=? WHERE id=?", [title,url,id], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({changed:this.changes});
  });
});
app.delete('/api/channels/:id', adminAuth, (req,res)=>{
  const id = req.params.id;
  db.run("DELETE FROM channels WHERE id=?", [id], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({deleted:this.changes});
  });
});

// Claim submission
app.post('/api/claim', (req,res)=>{
  const {upi,channels_joined} = req.body;
  if(!upi) return res.status(400).json({error:'UPI required'});
  const joinedJSON = JSON.stringify(channels_joined || []);
  db.run("INSERT INTO claims(upi,channels_joined) VALUES(?,?)",[upi,joinedJSON], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({id:this.lastID, message:'submitted'});
  });
});

// Admin endpoints to view claims and users
app.get('/api/claims', adminAuth, (req,res)=>{
  db.all("SELECT * FROM claims ORDER BY created_at DESC", (err, rows)=>{
    if(err) return res.status(500).json({error:err.message});
    // parse channels_joined
    rows = rows.map(r=>({...r, channels_joined: JSON.parse(r.channels_joined||'[]')}));
    res.json(rows);
  });
});
app.get('/api/stats', adminAuth, (req,res)=>{
  db.get("SELECT COUNT(*) as total_claims FROM claims", (e1,r1)=>{
    db.get("SELECT COUNT(*) as total_channels FROM channels", (e2,r2)=>{
      res.json({total_claims: r1.total_claims || 0, total_channels: r2.total_channels || 0});
    });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Server running on',PORT));