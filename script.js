const profil = document.getElementById('keterangan-profil')
const profilUtama = document.getElementById('profil-utama')
const postingan =document.getElementById('content-posting')

let arrayBadge = []
let idSaya = null

 // variabel untuk idnotif
        let idNotif=null

function loadProfil() {

    fetch('/profil/saya')

    .then(res => res.json())

    .then(saya => {

        idSaya=saya.id
         profil.innerHTML = ''
          
        console.log('DATA PROFIL DARI SERVER:', saya)
        renderUser(saya)
        loadPosting()

    })

    .catch(error => {
        console.log(error)
    })
}
function renderUser(saya) {
let html=""
    

     html = `<div class='profil-saya'>

        <div class='nama'>
           Edit Profil Kamu Disini
           @${saya.username}
        </div>

       

    </div>`

    profil.innerHTML = html

    profilUtama.innerHTML = `<div class='profil-saya'>

        <div class='foto'>
            Foto
        </div>

        <div class='nama-utama'>
            ${saya.nama}
        </div>

        <div class='username'>
            ${saya.id}
        </div>

        <div class='alamat'>
            Alamat : ${saya.alamat || ''}
        </div>

    </div>`
}

let badge=document.getElementById('badge')

function loadPosting() {
    console.log('LOAD POSTING DIJALANKAN')
    fetch('/postingan')
    .then(res => res.json())
    .then(post => {
        console.log('DATA POSTING TERBARU:', post)
        if(!post) return

        // notif postingan
       let postingBaru = false
       
        post.forEach(p => {

            const sama = arrayBadge.find(i => i.id === p.id)

            if(!sama && p.userId !== idSaya) {
                postingBaru = true
                idNotif=p.id
            }

        })

        arrayBadge = post

        if(postingBaru) {
            badge.style.display = 'block'
        }

        postingan.innerHTML =''

        renderPosting(post)
    })
}

// TOMBOL NOTIF

const btn = document.getElementById('btn')
btn.addEventListener('click',function() {
    badge.style.display='none'
    btn.style.display='none'
    const postid=document.getElementById(`post-${idNotif}`)
    if(postid){
        postid.scrollIntoView({
            behavior:'smooth',
            block:'center'
        })
    }
})

function renderPosting(post)
{
post.forEach(i => {
    postingan.innerHTML +=`
    <div class='post-content' id="post-${i.id}">
        <div class='post-body'>
        <div class='img'>
            FOTO
        </div>
        <div class='nama'>
            <p>${i.nama}</p>
            <p>${i.tanggal}</p>
        </div>
        </div>

        <div class='post-text'>
            ${i.text}
        </div>

        <button id="comment" onclick="popUpPesan(${i.id})" >Pesan</button>

        <div class='popup-pesan' id="container-${i.id}" style='display:none;min-width:300px;'>
            <div class='container-pesan' id='pesan-${i.id}'></div>
            <div class='input-balasan'>
                <input type='text' id='inputPesan-${i.id}' placeholder='tulis pesan'>
                <button onclick='kirimPesan(${i.id})'>Kirim</button>
            </div>
        </div>
    </div>`
});
}

function kirimPostingan(){
    const text=document.getElementById('text-post')

     fetch('/postingan',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({text:text.value})
    })
    .then(res =>res.json())
    .then(data=> {
         console.log('HASIL POST:', data)
        if(data.success){
            text.value=''
             console.log('MEMANGGIL LOAD POSTING')
           loadPosting()
        }
    })
}

// PESAN/KOMENTAR

function popUpPesan(id) {
    const container = document.getElementById(`container-${id}`)
    const containerPesan = document.getElementById(`pesan-${id}`)
        container.style.display='block'

        fetch('/comment?postId=' + id)

        .then(res => res.json())

        .then(data => {
            if(!data) return

            containerPesan.innerHTML=''

            renderComment(data,null,containerPesan)
        })

}

// TUTP MODAL
document.addEventListener('click', function(e) {

    const semuaPopup = document.querySelectorAll('.popup-pesan')

    semuaPopup.forEach(popup => {

        if(
            !popup.contains(e.target) &&
            !e.target.closest('#comment')
        ) {

            popup.style.display = 'none'

        }

    })

})

function kirimPesan(id) {
            const inputPesan = document.getElementById(`inputPesan-${id}`)
 const containerPesan = document.getElementById(`pesan-${id}`)


            fetch('/comment',{
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({
                    postId:id,
                    text:inputPesan.value,
                    parrentId:null
                })
            })

            .then(res => res.json())

            .then(data => {
                console.log(data)
                
            if(data.success) {
        inputPesan.value = ''

        fetch('/comment?postId=' + id)
        .then(res => res.json())
        .then(komentar => {
            containerPesan.innerHTML = ''
            renderComment(komentar, null, containerPesan)
        })
    }
        })
        }
        

            
        

function renderComment(data,parrentId,tempat) {

    const indukPesan= data.filter(i => i.parrentId === parrentId)
    indukPesan.forEach(d => {
        tempat.innerHTML +=`
            <div class="comment-utama">
                
                <div class='nama'>
                    <p>${d.nama}</p>
                    <span>${d.tanggal}</span>
                </div>

                <div class='comment-text'>
                    <p>${d.text}</p>
                    <button onclick='modalBalasPesan(${d.id})'>Balas</button>
                </div>
               
                

                <div class='balasan' id='balasPesan-${d.id}' style='display:none;' >
                    <input type='text' id='input-${d.id}' placeholder='tulis pesan'>
                    <button onclick='kirimBalasan(${d.id},${d.postId})'>Kirim</button>
                </div>

                <div class='container-balasan' id='containerBalasan-${d.id}'></div>
            </div>
        `
        const containerBalasan=document.getElementById(`containerBalasan-${d.id}`)
        renderComment(data,d.id,containerBalasan)
    })
}

function modalBalasPesan(id) {
    const Balasan=document.getElementById(`balasPesan-${id}`)

    Balasan.style.display='block'
}


function kirimBalasan(id, postId) {

    const inputBalasan = document.getElementById(`input-${id}`)

    fetch('/comment', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
            postId: postId,
            text: inputBalasan.value,
            parrentId: id
        })
    })

    .then(res => res.json())

    .then(data => {

        if(data.success) {

            inputBalasan.value = ''

            const tempat = document.getElementById(`containerBalasan-${id}`)

            fetch('/comment?postId=' + postId)

            .then(res => res.json())

            .then(komentar => {

                tempat.innerHTML = ''

                renderComment(komentar, id, tempat)

            })

        }

    })
}

// LogOut

function logout() {
    fetch('/logout',{
        method:"POST"
    })

    .then(res => res.json())
    .then(data => {
        if(data.success) {
            console.log(data.message)

            location.href ='/register.html'
        }
    })
}

loadProfil()
function cekPosting() {
    loadPosting()
    setTimeout(cekPosting,3000)
}

cekPosting()