const express = require("express");
const cors = require("cors");
const path = require("path");
const session = require("express-session");
const fs=require("fs")


const app = express();

app.use(express.static(__dirname))

app.use(cors());
app.use(express.json());

app.use(session({
    secret: 'kunci-rahasia-server',
    resave: false,
    saveUninitialized: false,
    
}));

let usersJson=path.join(__dirname,'users.json')
let postsJson=path.join(__dirname,'posts.json')
let commentsJson=path.join(__dirname,'comments.json')
 
function baca(file){
  try{
   
  const data=fs.readFileSync(file,'utf8')
  return JSON.parse(data)
  }catch(error){
    console.log('gagal membaca file' + error.message)
    return []
  }
  
}

function simpan(file, data){
   try{
  
  const chat=JSON.stringify(data,null,2)
 fs.writeFileSync(file,chat)
  }catch(error){
    console.log('gagal menyimpan file' + error.message)
    
  }
}


// tampilkan index.html
app.get("/", (req, res) => {

   

    res.sendFile(
        path.join(__dirname, "index.html")
    )

})
app.post('/register',(req,res) => {
  
  console.log('REGISTER DIPANGGIL')
    console.log('SESSION SEBELUM REGISTER:', req.session)
  const {nama,username,password,alamat}=req.body

  if(!nama || !username ||!password ||!alamat){
    return res.status(400).json({
      success:false,
      message:'harus di isi'
    })
  }

  const users = baca(usersJson)

  const sama =users.find(i => i.username === username)

  if(sama){
    return res.status(409).json({
      success:false,
      message:'username sudah di gunakan'
    })
  }

  const saya={
    id:Date.now(),
    nama:nama ,
    username:username ,
    password:password ,
    alamat:alamat 
  }

    users.push(saya)
  simpan(usersJson,users)

 req.session.userId = saya.id
req.session.nama = saya.nama


console.log('SETELAH REGISTER:')
console.log(req.session.userId)
console.log(req.session.nama)

  res.json({
    success:true,
    message:'registrasi berhasil'
  })

})


app.post('/login',(req,res)=>{

  console.log('LOGIN BERJALAN JALAN JAUH')
  const {username,password}=req.body

  if(!username || !password){
    return res.status(400).json({
      success:false,
      message:'data harus di isi'
    })
  }

  const users = baca(usersJson)

  const ada=users.find(i => i.username === username)

  if(!ada){
    return res.status(400).json({
      success:false,
      message:'username tidak di temukan'
    })
  }

  if(ada.password !== password){
    return res.status(400).json({
      success:false,
      message:'password anda salah'
    })
  }

 req.session.userId = ada.id


console.log('INI SESSION' +" " + req.session)
  res.json({
    success:true,
    message:'login berhasil'
  })

})

// ANONYMOUS

app.get('/profil/saya', (req, res) => {

    if (!req.session.userId) {
        return res.json({
            id: Date.now(),
            nama: 'Anonymous',
            username:'Galau',
            alamat:'Dimana-mana',
            status: 'anonymous'
        })
    }

    const users = baca(usersJson)

    const saya = users.find(i => i.id === req.session.userId)

    if (!saya) {
        return res.json({
            id: null,
            nama: 'Anonymous',
            status: 'anonymous'
        })
    }

    res.json({
        id: saya.id,
        nama: saya.nama,
        username: saya.username,
        alamat: saya.alamat,
        status: 'registered'
    })

})

app.post('/postingan',(req,res)=>{
   

  const {text}=req.body

  if(!text || !text.trim()){
    return res.status(400).json({
      success:false,
      message:'tidak boleh kosong'
    })
  }
  const posts=baca(postsJson)

 const lowongan = {
    id: Date.now(),
    text: text,
    userId: req.session.userId,
    nama: req.session.nama || '',
    tanggal: new Date().toLocaleDateString('id-ID')
}
posts.unshift(lowongan)
simpan(postsJson,posts)

res.json({
  success:true,
  message:'berhasil posting'
})
  

})

app.get('/postingan',(req,res)=>{

  const users=baca(usersJson)
  const posts=baca(postsJson)

  const postingan=posts.map(i => {

    const user=users.find(data => data.id === i.userId)

    return{
      id:i.id,
      text:i.text,
      nama:user ? user.nama : i.nama,
      tanggal:i.tanggal
    }

  })

  res.json(postingan)

})

// COMMENTAR

app.post('/comment', (req,res) => {
  const {postId,text,parrentId} =req.body

  if(!postId || !text ) {
    return res.status(400).json({
      success:false,
      message:'isi data lengkap'
    })
  }

  const komentar=baca(commentsJson)

  const komen={
    id:Date.now(),
    userId:req.session.userId,
    postId:postId,
    text:text,
    parrentId:parrentId,
    tanggal:new Date().toLocaleDateString('id-ID')
  }

  komentar.push(komen)
  simpan(commentsJson,komentar)

  res.json({
    success:true,
    message:'comment menunggu balasan'
  })
})

app.get('/comment', (req,res) => {
  const id =Number(req.query.postId)

  const posts =baca(postsJson)
  const users =baca(usersJson)
  const comments=baca(commentsJson)

  const ada =posts.find(i => i.id === id)

  if(!ada){
    return res.status(404).json({
      success:false,
      message:'postingan tidak di temukan'
    })
  }

  const komentar=comments.filter(i => i.postId === id).map(data => {
    const user =users.find(i => i.id === data.userId)
    return {
      id:data.id,
      nama:user?user.nama:'anonym',
      text:data.text,
      tanggal:data.tanggal,
      parrentId:data.parrentId,
      postId:data.postId
    }
  })

  res.json(komentar)
})

// logout

app.post('/logout', (req,res) => {
  req.session.destroy(error => {
    if(error) {
      return res.status(400).json({
        success:false,
        message:'logout gagal'
      })
    }

    res.json({
      success:true,
      message:'logout berhasil'
    })
  })
})
app.listen(3000, () => {
  console.log("jalan");
});