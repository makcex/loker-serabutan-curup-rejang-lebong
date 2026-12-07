const nama=document.getElementById('nama')
const username=document.getElementById('username')
const password=document.getElementById('password')
const alamat=document.getElementById('alamat')
const btn=document.getElementById('kirim')

btn.addEventListener('click', function() {
  


    fetch('/register',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
            nama:nama.value,
            username:username.value,
            password:password.value,
            alamat:alamat.value
        })
    })
    .then(res =>res.json())
    .then(data=> {
        if(data.success){
            location.href='/login.html'
        }
    })
})